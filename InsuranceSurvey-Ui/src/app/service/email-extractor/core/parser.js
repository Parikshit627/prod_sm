/**
 * The generic extraction engine.
 *
 * It knows NOTHING about "policy number" or "claim number" specifically.
 * It only knows:
 *   - how to find labels (from the registry)
 *   - how to cut a value out of the text around a label
 *   - how to validate a value against a shape
 *   - how to score competing candidates
 *
 * Adding a field, a document type or a language = registry change only.
 */

import {
  FIELDS,
  FIELDS_BY_KEY,
  ID_CONTEXT_KEYWORDS,
  ID_TOKEN_SHAPE,
} from "./registry.js";
import { findOccurrences } from "./labels.js";
import {
  comparable,
  isPhoneLike,
  normalizeValue,
  trimToShape,
  valueRegion,
} from "./values.js";

/**
 * @typedef {Object} Candidate
 * @property {string} field
 * @property {string} value
 * @property {string} raw
 * @property {number} line
 * @property {string} labelText
 * @property {string} source      'label' | 'context'
 * @property {number} strength
 * @property {number} score
 * @property {number} repeats
 * @property {string} snippet
 * @property {number} start
 * @property {number} end
 */

/** Maximum achievable score, used to turn the score into a 0..1 confidence. */
const MAX_SCORE = 1.35;

/**
 * Normalise raw input (clipboard text) into something we can reason about.
 * @param {string} raw
 * @returns {string}
 */
export function normalizeText(raw) {
  return String(raw ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[\u200b-\u200f\ufeff]/g, "")
    .replace(/[ \t]+$/gm, "");
}

/**
 * Pre-compute line offsets so we can report "line 12" cheaply.
 * @param {string} text
 * @returns {{lineAt:(i:number)=>number}}
 */
function buildLineIndex(text) {
  const offsets = [0];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "\n") offsets.push(i + 1);
  }
  return {
    lineAt(index) {
      let lo = 0;
      let hi = offsets.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (offsets[mid] <= index) lo = mid;
        else hi = mid - 1;
      }
      return lo + 1;
    },
  };
}

/**
 * Subject lines carry a lot of signal (both policy and claim number are
 * often in the subject). We detect them so we can (a) mine them and
 * (b) slightly discount them, because a subject often glues extra data
 * onto the identifier.
 *
 * @param {string} text
 * @returns {Array<{start:number,end:number}>}
 */
function subjectRanges(text) {
  const ranges = [];
  const lines = text.split("\n");
  let pos = 0;
  for (const line of lines) {
    const isSubject =
      /^\s*subject\s*:/i.test(line) ||
      /^\s*(re|fw|fwd)\s*[:\-]/i.test(line) ||
      /^\s*(re|fw|fwd)\s+[a-z0-9\[\(]/i.test(line);
    if (isSubject) ranges.push({ start: pos, end: pos + line.length });
    pos += line.length + 1;
  }
  return ranges;
}

/**
 * @param {number} index
 * @param {Array<{start:number,end:number}>} ranges
 * @returns {boolean}
 */
function inRanges(index, ranges) {
  return ranges.some((r) => index >= r.start && index < r.end);
}

/**
 * @param {string} text
 * @param {number} index
 * @returns {string}
 */
function lineSnippet(text, index) {
  const start = text.lastIndexOf("\n", index) + 1;
  let end = text.indexOf("\n", index);
  if (end === -1) end = text.length;
  const line = text.slice(start, end).trim();
  return line.length > 180 ? `${line.slice(0, 180)}…` : line;
}

/**
 * Remove a trailing value of another identifier field from a candidate.
 * Example: "212100/31/2027/PRTL/33088805/HR10AU8589" minus the vehicle
 * number "HR 10 AU 8589" = "212100/31/2027/PRTL/33088805".
 *
 * Only identifiers are trimmed — a text field like the workshop address
 * legitimately ends with a place name that is also the place of loss.
 *
 * @param {string} value
 * @param {Array<{value:string, type:string}>} others
 * @returns {string}
 */
function trimTrailingForeignId(value, others) {
  let result = value;
  for (const other of others) {
    if (other.type !== "id") continue;
    const target = comparable(other.value);
    if (target.length < 6) continue;
    for (let i = 0; i < result.length; i++) {
      const suffix = result.slice(i);
      if (comparable(suffix) === target) {
        const cut = result.slice(0, i).replace(/[/\-\s]+$/, "");
        if (cut.length >= 6) {
          result = cut;
          break;
        }
      }
    }
  }
  return result;
}

/**
 * Harvest identifier-shaped tokens that have no label, and try to place
 * them using the surrounding context ("... on policy no 3614003126 ...").
 *
 * @param {string} text
 * @param {Array<{start:number,end:number}>} usedSpans
 * @param {Array<{start:number,end:number}>} labelSpans
 * @returns {Candidate[]}
 */
function harvestContextualIds(
  text,
  usedSpans,
  labelSpans,
  explicitLabelKeys = new Set(),
) {
  // E-mail addresses are masked out: they contain words like "policy"
  // ("policybazaar.com") and names that look like identifiers
  // ("om.prakash6@nic.co.in").
  const masked = text.replace(
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
    (m) => " ".repeat(m.length),
  );

  const candidates = [];
  const re = new RegExp(ID_TOKEN_SHAPE.source, "gi");
  let m;

  while ((m = re.exec(masked)) !== null) {
    const token = m[0];
    const start = m.index;
    const end = start + token.length;
    const upper = token.toUpperCase();

    if (!/[0-9]/.test(upper)) continue; // must contain a digit
    if (isPhoneLike(upper)) continue; // looks like a mobile number
    if (/^\d{1,2}[-/.][A-Za-z0-9]{1,4}[-/.]\d{2,4}$/.test(upper)) continue; // looks like a date
    if (/^https?$/i.test(text.slice(Math.max(0, start - 8), start))) continue;

    // never harvest something that belongs to a label or to a value we
    // already extracted ("policy no36140031266806800482" -> "no3614...")
    const touchesLabel = labelSpans.some(
      (s) => start < s.end + 2 && s.start < end,
    );
    if (touchesLabel) continue;
    if (usedSpans.some((s) => s.start <= start && s.end >= end)) continue;

    // the keyword must be close to the token, not somewhere in the mail
    const context = masked
      .slice(Math.max(0, start - 60), Math.min(masked.length, start + 20))
      .toLowerCase();

    let best = null;
    for (const entry of ID_CONTEXT_KEYWORDS) {
      for (const keyword of entry.keywords) {
        if (context.includes(keyword)) {
          if (!best || entry.weight > best.weight) {
            best = { key: entry.key, weight: entry.weight, keyword };
          }
        }
      }
    }
    if (!best) continue;
    if (explicitLabelKeys.has(best.key)) {
      continue;
    }

    const field = FIELDS_BY_KEY[best.key];
    if (!field) continue;

    const trimmed = trimToShape(upper, field);
    if (!trimmed) continue;

    candidates.push({
      field: best.key,
      value: trimmed,
      raw: trimmed,
      line: 0,
      labelText: `…${best.keyword}… (no label)`,
      source: "context",
      strength: best.weight * 0.6,
      score: 0,
      repeats: 1,
      snippet: lineSnippet(text, start),
      start,
      end,
    });
  }

  return candidates;
}

/**
 * Parse a pasted email and extract every registered field.
 *
 * @param {string} raw
 * @param {{fields?:import('./registry.js').FieldSpec[]}} [options]
 * @returns {{
 *   fields: Array<{key:string,label:string,value:string,confidence:number,source:string|null,snippet:string,line:number,alternatives:Array<{value:string,confidence:number,source:string,snippet:string,line:number}>}>,
 *   conflicts: Array<{key:string,label:string,value:string,snippet:string,line:number}>,
 *   text: string,
 * }}
 */
export function parseEmail(raw, options = {}) {
  const fields = options.fields ?? FIELDS;
  const text = normalizeText(raw);
  const subjectMatterMatch = text.match(
    /^\s*[-*]\s*Subject\s*:\s*([A-Z0-9-]+)\s*$/im,
  );

  const subjectMatter = subjectMatterMatch?.[1]?.trim() ?? "";
  const { lineAt } = buildLineIndex(text);
  const subjects = subjectRanges(text);

  const occurrences = findOccurrences(text, fields);
  for (const occ of occurrences) occ.line = lineAt(occ.start);

  /** @type {Map<string,Candidate[]>} */
  const byField = new Map();
  /** @type {Array<{start:number,end:number}>} */
  const usedSpans = [];

  // ---- 1. labelled candidates ------------------------------------------
  for (const occ of occurrences) {
    const field = FIELDS_BY_KEY[occ.field];
    if (!field) continue;

    const region = valueRegion(text, occ, occurrences, lineAt);
    if (!region) continue;

    const trimmed = trimToShape(region.raw, field);
    if (!trimmed) continue;

    const value = normalizeValue(trimmed, field);
    if (!value) continue;

    const candidate = {
      field: occ.field,
      value,
      raw: trimmed,
      line: region.line,
      labelText: occ.labelText.trim(),
      source: "label",
      strength: occ.strength,
      score: 0,
      repeats: 1,
      snippet: lineSnippet(text, region.start),
      start: region.start,
      end: region.end,
      tight: region.tight,
    };
    byField.set(occ.field, [...(byField.get(occ.field) ?? []), candidate]);
    usedSpans.push({ start: region.start, end: region.end });
  }

  // ---- 2. cross-field cleanup ------------------------------------------
  // An identifier that swallowed another identifier is trimmed back.
  const allCandidates = [...byField.values()].flat();
  for (const candidate of allCandidates) {
    const others = allCandidates
      .filter((c) => c.field !== candidate.field && c !== candidate)
      .map((c) => ({ value: c.value, type: FIELDS_BY_KEY[c.field]?.type }));
    const trimmed = trimTrailingForeignId(candidate.value, others);
    if (trimmed && trimmed !== candidate.value) {
      candidate.value = normalizeValue(trimmed, FIELDS_BY_KEY[candidate.field]);
    }
  }

  // ---- 3. unlabelled but contextual identifiers -------------------------
  const labelSpans = occurrences.map((o) => ({
    start: o.start,
    end: o.end,
  }));

  // Do not contextually guess a value when that field
  // already has an explicit label in the email.
  // This protects empty Claim No from being populated
  // with the following Registration Number.
  const explicitLabelKeys = new Set(
    occurrences.map((occurrence) => occurrence.field),
  );

  for (const candidate of harvestContextualIds(
    text,
    usedSpans,
    labelSpans,
    explicitLabelKeys,
  )) {
    candidate.line = lineAt(candidate.start);
    byField.set(candidate.field, [
      ...(byField.get(candidate.field) ?? []),
      candidate,
    ]);
    usedSpans.push({ start: candidate.start, end: candidate.end });
  }

  // ---- 4. score ----------------------------------------------------------
  /** @type {Map<string,Candidate[]>} */
  const scored = new Map();
  for (const [key, candidates] of byField) {
    const counts = new Map();
    for (const c of candidates) {
      const k = comparable(c.value);
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }

    for (const candidate of candidates) {
      const repeats = counts.get(comparable(candidate.value)) ?? 1;
      candidate.repeats = repeats;
      const subjectBonus = inRanges(candidate.start ?? 0, subjects)
        ? -0.05
        : 0.05;
      const corroboration = Math.min(0.16, (repeats - 1) * 0.08);
      const tightBonus = candidate.tight ? 0.05 : 0;
      candidate.score =
        candidate.strength + 0.15 + subjectBonus + corroboration + tightBonus;
    }
    scored.set(key, candidates);
  }

  // a value claimed by two different fields is suspicious for both
  const valueOwners = new Map();
  for (const [key, candidates] of scored) {
    for (const c of candidates) {
      const k = comparable(c.value);
      const owners = valueOwners.get(k) ?? new Set();
      owners.add(key);
      valueOwners.set(k, owners);
    }
  }
  for (const [, candidates] of scored) {
    for (const c of candidates) {
      const owners = valueOwners.get(comparable(c.value));
      if (owners && owners.size > 1) c.score -= 0.12;
    }
  }

  // ---- 5. pick the winner per field -------------------------------------
  const resultFields = [];
  const conflicts = [];

  for (const field of fields) {
    const candidates = scored.get(field.key) ?? [];

    // keep the best candidate per distinct value
    const byValue = new Map();
    for (const c of candidates) {
      const k = comparable(c.value);
      const current = byValue.get(k);
      if (!current || c.score > current.score) byValue.set(k, c);
    }
    const groups = [...byValue.values()].sort((a, b) => b.score - a.score);

    const toResult = (c) => ({
      value: c.value,
      confidence: Number(
        Math.max(0, Math.min(1, c.score / MAX_SCORE)).toFixed(2),
      ),
      source: c.source,
      snippet: c.snippet,
      line: c.line,
    });

    if (!groups.length) {
      resultFields.push({
        key: field.key,
        label: field.label,
        value: "",
        confidence: 0,
        source: null,
        snippet: "",
        line: 0,
        alternatives: [],
      });
      continue;
    }

    const best = groups[0];
    resultFields.push({
      key: field.key,
      label: field.label,
      value: best.value,
      confidence: toResult(best).confidence,
      source: best.source,
      snippet: best.snippet,
      line: best.line,
      alternatives: groups
        .slice(1)
        .filter((c) => c.score >= best.score - 0.15)
        .map(toResult),
    });

    for (const other of groups.slice(1)) {
      conflicts.push({
        key: field.key,
        label: field.label,
        value: other.value,
        snippet: other.snippet,
        line: other.line,
      });
    }
  }

  return { fields: resultFields, conflicts, text, subjectMatter };
}

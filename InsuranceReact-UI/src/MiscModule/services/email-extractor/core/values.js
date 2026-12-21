/**
 * Value extraction + normalisation.
 *
 * A value is never taken blindly from "the rest of the line": the region
 * is cut at the next known label (boundary) and then trimmed token by
 * token until the remainder matches the field's shape. That is what turns
 *
 *     CLAIM NO : 98000031260391242733 DATE OF ACCIDENT : 27-OCT-26
 *
 * into `98000031260391242733` and
 *
 *     उक्त दावे का ओ डी एच नं - 361400312691117487 है ।
 *
 * into `361400312691117487`.
 */

/** Characters that may sit between a label and its value. */
const SEPARATORS = new Set([' ', '\t', ':', '-', '–', '—', '=', '.', '?', ',']);

/**
 * @typedef {Object} Region
 * @property {string} raw    the untrimmed region text
 * @property {number} start
 * @property {number} end
 * @property {number} line   1-based line of the region start
 * @property {boolean} tight true when the value follows the label directly
 *                           ("LABEL:value" with no space) — a strong signal
 *                           that this really is the value of that label
 */

/**
 * Find the text region that belongs to a label occurrence.
 *
 * Rules:
 *  - skip separators right after the label ("POLICY NO-", "CLAIM NO :")
 *  - stop at the end of the line
 *  - stop at the next label occurrence (any field) on the same line
 *  - if nothing is left on the label's line, use the next non-empty line
 *    (very common: "CLAIM NO :" on one line, value on the next)
 *
 * @param {string} text
 * @param {import('./labels.js').Occurrence} occ
 * @param {import('./labels.js').Occurrence[]} occurrences
 * @param {(index:number)=>number} lineAt
 * @returns {Region|null}
 */
export function valueRegion(text, occ, occurrences, lineAt) {
  let start = occ.end;
  const tight = text[start] === ':';

  // 1. consume separators on the same line only (never cross a newline)
  while (start < text.length && SEPARATORS.has(text[start])) start++;

  if (start >= text.length || text[start] === '\n') {
    // 2. value lives on a following line
    const next = nextNonEmptyLine(text, start);
    if (!next) return null;
    start = next.start;
    const lineEnd = next.end;
    const boundary = boundaryAfter(occurrences, start, occ.field);
    const end = Math.min(lineEnd, boundary ?? lineEnd);
    if (end <= start) return null;
    return { raw: text.slice(start, end), start, end, line: lineAt(start), tight: false };
  }

  // 3. value is inline
  const lineEnd = lineEndAt(text, start);
  const boundary = boundaryAfter(occurrences, start, occ.field);
  const end = Math.min(lineEnd, boundary ?? lineEnd);
  if (end <= start) return null;
  return { raw: text.slice(start, end), start, end, line: lineAt(start), tight };
}

/**
 * @param {string} text
 * @param {number} from
 * @returns {{start:number,end:number}|null}
 */
function nextNonEmptyLine(text, from) {
  let i = from;
  while (i < text.length) {
    const eol = text.indexOf('\n', i);
    const end = eol === -1 ? text.length : eol;
    const line = text.slice(i, end);
    if (line.trim().length > 0) return { start: i, end };
    if (eol === -1) return null;
    i = eol + 1;
  }
  return null;
}

/**
 * @param {string} text
 * @param {number} from
 * @returns {number}
 */
function lineEndAt(text, from) {
  const eol = text.indexOf('\n', from);
  return eol === -1 ? text.length : eol;
}

/**
 * @param {import('./labels.js').Occurrence[]} occurrences
 * @param {number} from
 * @returns {number|null}
 */
function boundaryAfter(occurrences, from, fieldKey) {
  for (const occ of occurrences) {
    if (occ.start >= from && occ.field !== fieldKey) return occ.start;
  }
  return null;
}

/**
 * Trim a region down to the longest prefix of whitespace separated tokens
 * that matches the field shape.
 *
 * Longest-prefix (rather than first-fit) matters: "HR 10 AU 8589" fails
 * the shape as "HR" but matches as a whole, while
 * "26/10/2026 11:00[24Hrs]" matches only up to the date.
 *
 * @param {string} raw
 * @param {import('./registry.js').FieldSpec} field
 * @returns {string}
 */
export function trimToShape(raw, field) {
  let source = raw;

  // strip a leading currency / boilerplate token ("Rs", "INR", "₹")
  if (field.stripPrefix) {
    source = source.replace(field.stripPrefix, '');
  }

  const tokens = source.split(/\s+/).filter((t) => t.length > 0);
  const limit = field.maxTokens ? Math.min(tokens.length, field.maxTokens) : tokens.length;

  let best = '';
  for (let n = 1; n <= limit; n++) {
    const candidate = tokens.slice(0, n).join(' ');
    if (field.shape.test(candidate)) {
      best = candidate;
      continue;
    }
    // the same value with trailing punctuation removed ("36140031266806800482.")
    const cleaned = candidate.replace(/[.,;:!?]+$/, '');
    if (cleaned !== candidate && field.shape.test(cleaned)) best = cleaned;
  }

  if (!best && field.type === 'id' && tokens.length) {
    // A single over-long identifier token (e.g. a subject line that glued
    // the policy number and the vehicle number together). Cut it back at
    // the last separator that produces a valid identifier.
    best = cutIdentifier(tokens[0], field);
  }

  return best;
}

/**
 * Cut an over-long identifier at its last '/' or '-' separator until it
 * fits the field shape.
 *
 * @param {string} token
 * @param {import('./registry.js').FieldSpec} field
 * @returns {string}
 */
function cutIdentifier(token, field) {
  for (let i = token.length - 1; i > 0; i--) {
    const ch = token[i];
    if (ch !== '/' && ch !== '-') continue;
    const head = token.slice(0, i);
    if (field.shape.test(head)) return head;
  }
  return '';
}

/**
 * Normalise the raw value for storage / comparison.
 *
 * @param {string} value
 * @param {import('./registry.js').FieldSpec} field
 * @returns {string}
 */
export function normalizeValue(value, field) {
  let v = value.trim();
  v = v.replace(/[;:,]+$/,'').trim();
  if (field.type === 'id' || field.type === 'phone') {
    v = v.replace(/\s+/g, ' ').toUpperCase();
  }
  if (field.type === 'name' || field.type === 'text') {
    v = v.replace(/\s+/g, ' ').replace(/\.$/,'').trim();
  }
  if (field.type === 'amount') {
    v = v.replace(/\s+/g, ' ').toUpperCase();
  }
  return v;
}

/**
 * Comparison form used to detect that two fields hold the same token
 * (e.g. a policy number that ends with the vehicle number).
 *
 * @param {string} value
 * @returns {string}
 */
export function comparable(value) {
  return String(value ?? '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
}

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isEmailLike(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isPhoneLike(value) {
  return /^\+?\d{10}$/.test(value.replace(/[\s-]/g, ''));
}

/**
 * Label engine.
 *
 * Responsibilities:
 *  1. Turn alias strings into tolerant, word-safe regular expressions.
 *  2. Find every label occurrence in a text.
 *  3. Resolve overlapping occurrences (longest match wins) and produce a
 *     sorted list of "boundaries" — boundaries are what tell the value
 *     extractor where a value ENDS when several labels share one line.
 */

const RESERVED = /[.*+?^${}()|[\]\\]/g;

/**
 * Build a tolerant matcher for one alias.
 * - case insensitive
 * - whitespace flexible ("policy  no" == "policy no")
 * - must not end in the middle of a word ("claim" does not match "claimant",
 *   "policy no" does not match "policy number")
 *
 * @param {string} alias
 * @returns {RegExp}
 */
export function aliasPattern(alias) {
  const body = alias
    .replace(RESERVED, '\\$&')
    // Labels are frequently written without spaces ("dateofintimation"),
    // with repeated spaces, underscores, or hyphens. Accept all of them.
    .replace(/[\s_]+/g, '[\\s_]*')
    .replace(/-/g, '[-\\s]*')
    .replace(/[–—]/g, '[-–—]');
  // The alias may not start or end in the middle of a word ("claim" must not
  // match "claimant", "policy no" must not match "policy number"). A digit is
  // allowed to follow, because emails often glue the label and the value
  // together: "policy no36140031266806800482".
  return new RegExp(`(?<![\\p{L}])${body}(?![\\p{L}])`, 'giu');
}

/**
 * @typedef {Object} Occurrence
 * @property {string} field       field key the label belongs to
 * @property {string} alias       alias text that matched
 * @property {number} start       index in text
 * @property {number} end         index after the label
 * @property {string} labelText   the actual matched text
 * @property {number} strength    0..1 label confidence
 * @property {number} line        1-based line number
 */

/**
 * Find every label occurrence in the text.
 *
 * @param {string} text
 * @param {import('./registry.js').FieldSpec[]} fields
 * @returns {Occurrence[]}
 */
export function findOccurrences(text, fields) {
  /** @type {Occurrence[]} */
  const found = [];

  for (const field of fields) {
    const weak = new Set((field.weakAliases ?? []).map((a) => a.toLowerCase()));
    const aliases = [...(field.aliases ?? []), ...(field.weakAliases ?? [])];

    for (const alias of aliases) {
      const re = aliasPattern(alias);
      let m;
      while ((m = re.exec(text)) !== null) {
        if (m[0].length === 0) {
          re.lastIndex++;
          continue;
        }
        found.push({
          field: field.key,
          alias,
          start: m.index,
          end: m.index + m[0].length,
          labelText: m[0],
          strength: weak.has(alias.toLowerCase()) ? 0.6 : 0.95,
          line: 0, // filled in later
        });
      }
    }
  }

  return resolveOverlaps(found);
}

/**
 * When two labels overlap (e.g. "FULL WORKSHOP ADDRESS" vs
 * "WORKSHOP ADDRESS", or "POLICY NUMBER" vs "POLICY NO"), keep the longer
 * one — it carries more information and avoids the shorter label cutting
 * the longer one in half.
 *
 * @param {Occurrence[]} occurrences
 * @returns {Occurrence[]}
 */
export function resolveOverlaps(occurrences) {
  const sorted = [...occurrences].sort((a, b) => {
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  /** @type {Occurrence[]} */
  const kept = [];
  for (const occ of sorted) {
    const clash = kept.some(
      (k) => occ.start < k.end && k.start < occ.end,
    );
    if (!clash) kept.push(occ);
  }

  kept.sort((a, b) => a.start - b.start);
  return kept;
}

/**
 * Index of the first occurrence that starts at or after `from`.
 *
 * @param {Occurrence[]} occurrences
 * @param {number} from
 * @returns {Occurrence|null}
 */
export function nextOccurrence(occurrences, from) {
  for (const occ of occurrences) {
    if (occ.start >= from) return occ;
  }
  return null;
}

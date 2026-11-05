/**
 * Table extraction — standalone module.
 *
 * Takes whatever the user copied (an Excel range, a table in a PDF, a CSV,
 * a web page) and turns it into a rectangular grid of strings.
 *
 * Four flavours are tried, best first:
 *   1. HTML  — an actual <table> (Excel, Word, web page)      → keep structure
 *   2. TSV   — tab separated plain text (Excel range copy)
 *   3. CSV   — comma separated, RFC 4180 (quotes, embedded commas/newlines)
 *   4. Records — single-space / wrapped PDF rows reconstructed from codes and numeric cells
 *   5. Aligned — columns separated by runs of spaces (copy from a PDF)
 *
 * Nothing here depends on the mail extraction code.
 */

import {
  parseRecords,
  parseTataMotorsRecords,
  parseEicherRecords,
  parseMarutiRecords,
} from "./records.js";

const NUMERIC = /^[-(]?\s*[\d,]+(\.\d+)?\s*%?$/;
const SEPARATOR_ROW = /^[-_=.\s]+$/;

/* ------------------------------------------------------------------ */
/* entry point                                                         */
/* ------------------------------------------------------------------ */

/**
 * @param {string} html   clipboard "text/html" payload (may be empty)
 * @param {string} text   clipboard "text/plain" payload
 * @returns {{
 *   headers: string[],
 *   rows: string[][],
 *   columns: Array<{index:number, numeric:boolean}>,
 *   source: string,
 *   stats: {rows:number, columns:number, ignoredLines:number}
 * }|null}
 */
export function parseClipboard(html, text) {
  if (html && /<table[\s>]/i.test(html)) {
    const grid = parseHtmlTable(html);
    if (grid && grid.length)
      return finalize(grid, "HTML table (Excel / Word / web)");
  }

  const plain = String(text ?? "").replace(/\r\n/g, "\n");

  if (plain.includes("\t")) {
    return finalize(parseTsv(plain), "tab separated (Excel)", {
      dropSparse: true,
    });
  }
  if (looksLikeCsv(plain)) {
    return finalize(parseCsv(plain), "comma separated (CSV)", {
      dropSparse: true,
    });
  }
  // Tata Motors PDF: use its dedicated parser first.
  const tataRecords = parseTataMotorsRecords(plain);

  if (tataRecords) {
    const result = buildResult(
      tataRecords.headers,
      tataRecords.rows,
      tataRecords.source,
    );

    result.stats.ignoredLines += tataRecords.ignored;
    return result;
  }

  // Existing generic PDF record parser — unchanged.
  const records = parseRecords(plain);

  if (records) {
    const result = buildResult(records.headers, records.rows, records.source);

    result.stats.ignoredLines += records.ignored;
    return result;
  }

  return finalize(parseAligned(plain), "space aligned (copied from a PDF)", {
    dropSparse: true,
  });
}

/**
 * Build the standard result from a grid that is already shaped.
 *
 * @param {string[]} headers
 * @param {string[][]} rows
 * @param {string} source
 */
export function buildResult(headers, rows, source) {
  const width = Math.max(headers.length, ...rows.map((row) => row.length), 0);
  const paddedHeaders = [...headers, ...Array(width - headers.length).fill("")];
  const paddedRows = rows.map((row) => [
    ...row,
    ...Array(width - row.length).fill(""),
  ]);

  return {
    headers: paddedHeaders,
    rows: paddedRows,
    columns: Array.from({ length: width }, (_, index) => ({
      index,
      numeric: isNumericColumn(paddedRows, index),
    })),
    source,
    stats: { rows: paddedRows.length, columns: width, ignoredLines: 0 },
  };
}

/* ------------------------------------------------------------------ */
/* 1. HTML tables                                                      */
/* ------------------------------------------------------------------ */

/**
 * @param {string} html
 * @returns {string[][]}
 */
export function parseHtmlTable(html) {
  if (typeof DOMParser === "undefined") return parseHtmlTableFallback(html);

  const doc = new DOMParser().parseFromString(html, "text/html");
  const table = doc.querySelector("table");
  if (!table) return [];

  const rows = [];
  for (const tr of table.querySelectorAll("tr")) {
    const cells = [];
    // only direct children — a nested table must not leak into the cell text
    for (const cell of tr.children) {
      if (cell.tagName !== "TH" && cell.tagName !== "TD") continue;
      cells.push({
        text: cellText(cell),
        colspan: Math.max(1, Number(cell.getAttribute("colspan") ?? 1)),
        rowspan: Math.max(1, Number(cell.getAttribute("rowspan") ?? 1)),
      });
    }
    if (cells.length) rows.push(cells);
  }

  return expandSpans(rows);
}

/**
 * Regex based HTML table reader — used when no DOM is available (Node
 * tests) and as a safety net. Handles rowspan/colspan the same way.
 *
 * @param {string} html
 * @returns {string[][]}
 */
export function parseHtmlTableFallback(html) {
  const tableMatch = String(html ?? "").match(/<table[^>]*>[\s\S]*?<\/table>/i);
  if (!tableMatch) return [];

  const rows = [];
  const rowPattern = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let rowMatch;
  while ((rowMatch = rowPattern.exec(tableMatch[0])) !== null) {
    // drop nested tables so their rows are not counted twice
    const content = rowMatch[1].replace(/<table[^>]*>[\s\S]*?<\/table>/gi, "");

    const cells = [];
    const cellPattern = /<(th|td)([^>]*)>([\s\S]*?)<\/\1>/gi;
    let cellMatch;
    while ((cellMatch = cellPattern.exec(content)) !== null) {
      const attributes = cellMatch[2] ?? "";
      cells.push({
        text: htmlToText(cellMatch[3]),
        colspan: Math.max(
          1,
          Number(attributes.match(/colspan\s*=\s*"?(\d+)/i)?.[1] ?? 1),
        ),
        rowspan: Math.max(
          1,
          Number(attributes.match(/rowspan\s*=\s*"?(\d+)/i)?.[1] ?? 1),
        ),
      });
    }
    if (cells.length) rows.push(cells);
  }

  return expandSpans(rows);
}

/**
 * @param {string} html
 * @returns {string}
 */
function htmlToText(html) {
  return String(html ?? "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

/**
 * @param {Element} cell
 * @returns {string}
 */
function cellText(cell) {
  const clone = cell.cloneNode(true);
  for (const br of clone.querySelectorAll("br")) br.replaceWith("\n");
  return String(clone.textContent ?? "")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .trim();
}

/**
 * Materialise a table with merged cells into a rectangular grid.
 *
 * @param {Array<Array<{text:string,colspan:number,rowspan:number}>>} rows
 * @returns {string[][]}
 */
export function expandSpans(rows) {
  /** @type {(string|undefined)[][]} */
  const grid = [];

  rows.forEach((cells, r) => {
    if (!grid[r]) grid[r] = [];
    let col = 0;
    for (const cell of cells) {
      while (grid[r][col] !== undefined) col++; // occupied by a rowspan
      for (let dr = 0; dr < cell.rowspan; dr++) {
        const target = r + dr;
        if (!grid[target]) grid[target] = [];
        for (let dc = 0; dc < cell.colspan; dc++) {
          grid[target][col + dc] = dr === 0 && dc === 0 ? cell.text : "";
        }
      }
      col += cell.colspan;
    }
  });

  const width = grid.reduce((max, row) => Math.max(max, row.length), 0);
  return grid.map((row) => {
    const out = [];
    for (let i = 0; i < width; i++) out.push(row[i] ?? "");
    return out;
  });
}

/* ------------------------------------------------------------------ */
/* 2. TSV                                                              */
/* ------------------------------------------------------------------ */

/**
 * @param {string} text
 * @returns {string[][]}
 */
export function parseTsv(text) {
  return text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => line.split("\t").map((cell) => cell.trim()));
}

/* ------------------------------------------------------------------ */
/* 3. CSV                                                              */
/* ------------------------------------------------------------------ */

/**
 * RFC 4180 CSV: quoted fields, escaped quotes, embedded commas and newlines.
 *
 * @param {string} text
 * @returns {string[][]}
 */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

/**
 * A comma split that tore a thousands number in half ("A 2" + "368.00").
 *
 * @param {string[]} cells
 * @returns {boolean}
 */
function hasNumberFragment(cells) {
  for (let i = 0; i + 1 < cells.length; i++) {
    const tail = (cells[i].match(/(\d{1,3})\s*$/) ?? [])[1];
    const head = (cells[i + 1].match(/^\s*(\d{3}(?:\.\d+)?)(?!\d)/) ?? [])[1];
    if (tail && head) return true;
  }
  return false;
}

/**
 * CSV is detected by parsing, not by counting commas: the text must split
 * into a consistent grid (every row the same width) and the first row must
 * not be a thousands number torn in half ("2,368.00" is one number, and
 * "FLOOR,RR" inside a description is not a column separator either).
 *
 * @param {string} text
 * @returns {boolean}
 */
export function looksLikeCsv(text) {
  const grid = parseCsv(text);
  const rows = grid.filter((row) => row.some((cell) => cell.trim() !== ""));
  if (rows.length < 2) return false;

  const width = rows[0].length;
  if (width < 2) return false;
  if (hasNumberFragment(rows[0])) return false;

  const matching = rows.filter((row) => row.length === width).length;
  return matching >= Math.max(2, Math.ceil(rows.length * 0.6));
}

/* ------------------------------------------------------------------ */
/* 4. space aligned (copied from a PDF)                                */
/* ------------------------------------------------------------------ */

/**
 * Columns in a PDF copy are separated by runs of spaces. The exact column
 * positions drift from line to line (a longer part number pushes everything
 * to the right), so we do NOT rely on pixel positions:
 *
 *   1. count the gap runs of every line — the most common count is the
 *      real number of columns,
 *   2. lines with that many gaps are cut at all of their gaps (the columns
 *      are in the same ORDER, which is what matters),
 *   3. other lines (headings, notes, checklist blocks) are cut only where a
 *      gap sits near a real column boundary; if that fails they stay a
 *      single cell and are treated as free text.
 *
 * @param {string} text
 * @returns {string[][]}
 */
export function parseAligned(text) {
  const lines = text
    .split("\n")
    .map((line) => line.replace(/\s+$/, ""))
    .filter((line) => line.trim() !== "");

  if (!lines.length) return [];

  const gapRuns = lines.map((line) =>
    [...line.matchAll(/\s{2,}/g)].map((match) => match.index),
  );

  // most common gap count = the column count of the table
  const counts = new Map();
  for (const runs of gapRuns) {
    if (!runs.length) continue;
    counts.set(runs.length, (counts.get(runs.length) ?? 0) + 1);
  }
  let mode = 0;
  let best = 0;
  for (const [count, occurrences] of counts) {
    if (occurrences > best) {
      best = occurrences;
      mode = count;
    }
  }

  const boundaries = detectBoundaries(lines);

  return lines.map((line, index) => {
    const runs = gapRuns[index];
    let cells;

    if (mode && runs.length === mode) {
      cells = cutAt(line, runs);
    } else {
      cells = cutNear(line, runs, boundaries);
    }

    return cells.length > 1 ? cells : [cells[0] ?? ""];
  });
}

/**
 * Gap positions that repeat on at least 30 % of the lines.
 *
 * @param {string[]} lines
 * @returns {number[]}
 */
function detectBoundaries(lines) {
  const clusters = [];

  for (const line of lines) {
    const seen = new Set();
    for (const match of line.matchAll(/\s{2,}/g)) {
      const position = match.index;
      if (seen.has(position)) continue;
      seen.add(position);

      const cluster = clusters.find(
        (c) => Math.abs(c.position - position) <= 4,
      );
      if (cluster) {
        cluster.count += 1;
        cluster.position = Math.round(
          (cluster.position * (cluster.count - 1) + position) / cluster.count,
        );
      } else {
        clusters.push({ position, count: 1 });
      }
    }
  }

  const minimum = Math.max(2, Math.ceil(lines.length * 0.3));
  return clusters
    .filter((c) => c.count >= minimum)
    .map((c) => c.position)
    .sort((a, b) => a - b);
}

/**
 * Cut a line at the given positions.
 *
 * @param {string} line
 * @param {number[]} cuts
 * @returns {string[]}
 */
function cutAt(line, cuts) {
  const cells = [];
  let start = 0;
  for (const cut of cuts) {
    if (cut <= start) continue;
    cells.push(line.slice(start, cut).trim());
    start = cut;
  }
  cells.push(line.slice(start).trim());
  return cells;
}

/**
 * Cut a line only at the gaps that sit near a known column boundary.
 *
 * @param {string} line
 * @param {number[]} runs
 * @param {number[]} boundaries
 * @returns {string[]}
 */
function cutNear(line, runs, boundaries) {
  const cuts = runs.filter((position) =>
    boundaries.some((b) => Math.abs(b - position) <= 4),
  );
  if (!cuts.length) return [line.trim()];
  return cutAt(line, cuts);
}

/* ------------------------------------------------------------------ */
/* normalisation                                                       */
/* ------------------------------------------------------------------ */

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isNumeric(value) {
  const text = String(value ?? "").trim();
  if (!text || !/\d/.test(text)) return false;
  return NUMERIC.test(text);
}

/**
 * @param {string[][]} grid
 * @returns {number} index of the header row, -1 when there is none
 */
export function detectHeader(grid) {
  for (let i = 0; i < Math.min(grid.length, 5); i++) {
    const filled = grid[i].filter((cell) => cell.trim() !== "");
    if (filled.length < 2) continue;
    if (filled.every((cell) => !isNumeric(cell))) return i;
  }
  return -1;
}

/**
 * @param {string[][]} grid
 * @param {number} index
 * @returns {boolean}
 */
function isNumericColumn(grid, index) {
  const values = grid
    .map((row) => row[index])
    .filter((value) => value && value.trim() !== "");
  if (!values.length) return false;
  const numeric = values.filter((value) => isNumeric(value)).length;
  return numeric / values.length >= 0.6;
}

/**
 * @param {string[][]} grid
 * @param {string} source
 * @param {{dropSparse?:boolean}} [options]
 */
export function finalize(grid, source, options = {}) {
  const { dropSparse = false } = options;

  const cleaned = grid
    .map((row) => (row ?? []).map((cell) => String(cell ?? "").trim()))
    .filter((row) => row.some((cell) => cell !== ""));

  const width = cleaned.reduce((max, row) => Math.max(max, row.length), 0);
  if (!width) return null;

  const padded = cleaned.map((row) => [
    ...row,
    ...Array(width - row.length).fill(""),
  ]);

  const headerIndex = detectHeader(padded);
  const headers =
    headerIndex >= 0
      ? padded[headerIndex].map((cell, i) => cell || `Column ${i + 1}`)
      : Array.from({ length: width }, (_, i) => `Column ${i + 1}`);

  let body = padded
    .slice(headerIndex + 1)
    .filter(
      (row) => !row.every((cell) => cell === "" || SEPARATOR_ROW.test(cell)),
    );

  // Free text that survived the copy (check boxes, notes, signatures) has
  // fewer filled cells than the table itself — those lines are dropped.
  if (dropSparse && body.length) {
    const filledCounts = body.map(
      (row) => row.filter((cell) => cell !== "").length,
    );
    const typical = mode(filledCounts.filter((count) => count > 0));
    if (typical > 1)
      body = body.filter(
        (row) => row.filter((cell) => cell !== "").length >= typical,
      );
  }

  const columns = Array.from({ length: width }, (_, index) => ({
    index,
    numeric: isNumericColumn(body, index),
  }));

  return {
    headers,
    rows: body,
    columns,
    source,
    stats: {
      rows: body.length,
      columns: width,
      ignoredLines: Math.max(
        0,
        padded.length - body.length - (headerIndex >= 0 ? 1 : 0),
      ),
    },
  };
}

/**
 * @param {number[]} values
 * @returns {number}
 */
function mode(values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  let best = 0;
  let bestCount = 0;
  for (const [value, count] of counts) {
    if (count > bestCount) {
      bestCount = count;
      best = value;
    }
  }
  return best;
}

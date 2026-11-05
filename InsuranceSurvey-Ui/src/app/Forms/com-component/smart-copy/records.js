/**
 * Record-oriented parser.
 *
 * Some PDF copies have NO column padding and wrap long cells over several
 * lines, e.g.
 *
 *     1 MIS_ELECTRICAL1
 *     ELECTRICAL LABOUR
 *      998729 1.000 8,500.00 8,500.00 18.00%
 *     1,530.00
 *     10,030.00
 *
 * There is no column grid to detect, so the text is read as RECORDS:
 *
 *   1. a record starts at a line that begins with a code
 *      ("52119PNP …", "1 MIS_ELECTRICAL1") — everything until the next
 *      such line belongs to that record (wrapped cells),
 *   2. inside a record the trailing NUMBERS form the numeric columns
 *      (SAC/HSN, qty, rate, amount, tax %, …) and everything in front of
 *      them is the leading text: optional index, optional code, description,
 *   3. numbers that were split by the line break are glued back together
 *      ("175,000.0" + "0" → "175,000.00"),
 *   4. the header lines (everything before the first record) are split into
 *      the same columns with a small keyword table.
 */

/**
 * A code such as "52119PNP", "MIS_ELECTRICAL1", "MIS_MECHANICAL".
 * It needs letters plus a digit or an underscore — plain words such as
 * "ELECTRICAL" or "REPAIR" are description text, not codes.
 */
const CODE_LIKE = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z0-9_./-]+$/;

/** a small whole number (an index or a quantity) */
const INTEGER = /^\d{1,4}$/;

/** anything that can be a cell of a numeric column */
const NUMBER_LIKE = /^[-(]?[\d,]*\.?\d+%?$/;

/** an amount: "4,662.00", "8500", "18.00%" */
const AMOUNT_LIKE = /^[-(]?[\d,]*\.?\d+%?$/;

/**
 * Header labels we understand — extend this for other document types.
 * The `start` pattern finds where a column label begins; a label runs up
 * to the next label, so multi-word labels ("Code / Part No",
 * "Labour/Part Price") are kept whole.
 */
const HEADER_ROLES = [
  {
    key: "code",
    name: "Code",
    keywords: ["code", "part no", "part number", "item code"],
    start: /\bcode\b|part\s*\.?\s*(?:no|number)\b|item\s*code/i,
  },
  {
    key: "description",
    name: "Description",
    keywords: ["description", "desc", "particulars", "item name"],
    start: /description|particulars|\bdesc\b|item\s*name/i,
  },
  {
    key: "index",
    name: "#",
    keywords: ["s no", "sl no", "sr no"],
    start: /\bs\.?\s*no\.?\b|\bsl\s*no\b|\bsr\s*no\b/i,
  },
  {
    key: "pivot",
    name: "SAC / HSN",
    keywords: ["sac", "hsn", "hsn/sac", "sac/hsn"],
    start: /\b(?:hsn|sac)(?:\s*[/&-]\s*(?:hsn|sac))?\b/i,
  },
  {
    key: "qty",
    name: "Qty",
    keywords: ["qty", "quantity", "hours", "hrs"],
    start: /\bqty\b|\bquantity\b|\bhours?\b|\bhrs?\b/i,
  },
  {
    key: "mrp",
    name: "MRP",
    keywords: ["mrp", "maximum retail price"],
    start: /\bmrp\b|maximum\s*retail\s*price/i,
  },
  {
    key: "price",
    name: "Price",
    keywords: ["price", "unit price", "labour price", "part price"],
    start: /\bunit\s*price\b|\blabou?r\s*price\b|\bpart\s*price\b|\bprice\b/i,
  },
  {
    key: "discount",
    name: "Discount",
    keywords: ["discount", "discount amount", "discount value"],
    start: /\bdiscount(?:\s*(?:amount|value|%|percentage))?\b/i,
  },
  {
    key: "taxableValue",
    name: "Taxable Value",
    keywords: ["taxable value", "taxable amount"],
    start: /\btaxable\s*(?:value|amount)\b/i,
  },
  {
    key: "taxRate",
    name: "Tax %",
    keywords: ["gst rate", "tax rate", "igst rate"],
    start: /\b(?:gst|tax|igst)\s*(?:rate|%)\b/i,
  },
  {
    key: "cgst",
    name: "CGST",
    keywords: ["cgst"],
    start: /\bcgst\b/i,
  },
  {
    key: "sgst",
    name: "SGST",
    keywords: ["sgst"],
    start: /\bsgst\b/i,
  },
  {
    key: "igstRate",
    name: "IGST Rate",
    keywords: ["igst rate", "igst percentage"],
    start: /\bigst\s*(?:rate|percentage|%)\b/i,
  },
  {
    key: "igstAmount",
    name: "IGST Amount",
    keywords: ["igst amount"],
    start: /\bigst\s*amount\b/i,
  },
  {
    key: "igst",
    name: "IGST",
    keywords: ["igst"],
    start: /\bigst\b/i,
  },
  {
    key: "insurance",
    name: "Insurance Amount",
    keywords: ["insurance amount", "allowed amount"],
    start: /\binsurance\s*amount\b|\ballowed\s*amount\b/i,
  },
  {
    key: "amount",
    name: "Amount",
    keywords: ["amount"],
    start: /\bamount\b/i,
  },
  {
    key: "total",
    name: "Total",
    keywords: ["total", "grand total"],
    start: /\bgrand\s*total\b|\btotal\b/i,
  },
];

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isCodeLike(value) {
  return CODE_LIKE.test(String(value ?? "").trim());
}

/**
 * A code strong enough to be trusted at the END of a description, next to
 * the numbers ("…FLOOR,RR 65513BV050 2,850.87 …"). Short tokens such as
 * "4X4" stay part of the description — they are ambiguous even for a human.
 *
 * @param {string} value
 * @returns {boolean}
 */
export function isStrongCode(value) {
  const text = String(value ?? "").trim();
  if (!isCodeLike(text)) return false;
  const digits = (text.match(/\d/g) ?? []).length;
  return text.length >= 6 || digits >= 4;
}

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isNumberLike(value) {
  const text = String(value ?? "").trim();
  if (!text || !/\d/.test(text)) return false;
  return NUMBER_LIKE.test(text);
}

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isAmountLike(value) {
  const text = String(value ?? "").trim();
  if (!text || !/\d/.test(text)) return false;
  return AMOUNT_LIKE.test(text);
}

/**
 * Glue tokens that were broken by a line break and attach a stray "%".
 *
 * @param {string[]} tokens
 * @returns {string[]}
 */
export function mergeBrokenNumbers(tokens) {
  const out = [];

  for (const token of tokens) {
    const previous = out[out.length - 1];

    if (previous !== undefined) {
      // "175,000.0" + "0" -> "175,000.00"
      if (/[\d,]*\.\d$/.test(previous) && /^\d$/.test(token)) {
        out[out.length - 1] = previous + token;
        continue;
      }
      // "18.00" + "%" -> "18.00%"
      if (token === "%") {
        out[out.length - 1] = `${previous}%`;
        continue;
      }
    }

    out.push(token);
  }

  return out;
}

/**
 * @param {string[]} tokens
 * @returns {boolean}
 */
function isRecordStart(tokens) {
  if (!tokens.length) return false;
  // "52119PNP Front Bumper Cover …"
  if (isCodeLike(tokens[0])) return true;
  // "1 MIS_ELECTRICAL1" / "2 MIS_MECHANICAL" — an index in front of the code
  if (INTEGER.test(tokens[0]) && tokens.length > 1 && !isNumberLike(tokens[1]))
    return true;
  return false;
}

/**
 * The longest run of numeric tokens inside a record.
 *
 * @param {string[]} tokens
 * @returns {{start:number, end:number}}
 */
function findNumberRun(tokens) {
  let best = { start: -1, end: -1 };
  let start = -1;

  for (let i = 0; i <= tokens.length; i++) {
    const numeric = i < tokens.length && isNumberLike(tokens[i]);
    if (numeric && start < 0) start = i;
    if (!numeric && start >= 0) {
      if (i - start > best.end - best.start) best = { start, end: i };
      start = -1;
    }
  }

  return best;
}

/**
 * @param {string} text
 * @returns {{headers:string[], rows:string[][], source:string, ignored:number}|null}
 */

const HONDA_HEADERS = [
  "P/L",
  "Part Code",
  "HSN / SAC",
  "Description",
  "Issue Type",
  "Qty",
  "UoM",
  "Job Value / RTLP",
  "Item Discount",
  "Discount %",
  "Insurer %",
  "Insurer Amount",
  "Insured %",
  "Insured Amount",
  "Insurer Discount Amount",
  "Taxable Amount",
  "CGST %",
  "CGST Amount",
  "SGST %",
  "SGST Amount",
  "Total Amount",
];

function parseHondaRecords(text) {
  const lines = String(text ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  // Only activate this parser for Honda-style headers.
  const allText = lines.join(" ").toLowerCase();

  if (
    !allText.includes("hsn") ||
    !allText.includes("taxable") ||
    !allText.includes("insurer")
  ) {
    return null;
  }

  const records = [];
  let current = null;

  for (const line of lines) {
    const tokens = line.split(/\s+/);

    // Honda record starts with P or L.
    if (/^[PL]$/i.test(tokens[0])) {
      if (current) records.push(current);

      current = {
        type: tokens[0].toUpperCase(),
        tokens: tokens.slice(1),
      };
    } else if (current) {
      current.tokens.push(...tokens);
    }
  }

  if (current) records.push(current);

  if (records.length < 2) return null;

  const rows = [];

  for (const record of records) {
    const tokens = record.tokens
      .map((token) => token.replace(/^[₹$€£]+|[₹$€£]+$/g, "").trim())
      .filter(Boolean);

    if (tokens.length < 8) continue;

    // First token is the actual part/labour code.
    const code = tokens.shift();

    // HSN/SAC may be split across lines:
    // 870810 + 90 => 87081090
    let hsn = "";

    if (/^\d{6}$/.test(tokens[0] ?? "")) {
      hsn = tokens.shift();

      if (/^\d{2,4}$/.test(tokens[0] ?? "")) {
        hsn += tokens.shift();
      }
    } else if (/^\d{8,10}$/.test(tokens[0] ?? "")) {
      hsn = tokens.shift();
    }

    // Description continues until the Issue Type.
    const paidIndex = tokens.findIndex((token) => /^paid$/i.test(token));

    if (paidIndex === -1) continue;

    const description = tokens.slice(0, paidIndex).join(" ").trim();

    const issueType = tokens[paidIndex];

    let values = tokens.slice(paidIndex + 1);

    // Remove isolated currency symbols.
    values = values.filter((token) => !/^[₹$€£]+$/.test(token));

    // Split a collapsed labour value such as 1-60000.
    // Treat it as quantity 1 and job value 60000.
    if (
      record.type === "L" &&
      values.length &&
      /^(\d+)-([\d,]+(?:\.\d+)?)$/.test(values[0])
    ) {
      const match = values[0].match(/^(\d+)-([\d,]+(?:\.\d+)?)$/);

      values.splice(0, 1, match[1], "", match[2]);
    }

    // Expected values:
    // Qty, UoM, Job Value, Item Discount, Discount %,
    // Insurer %, Insurer Amount, Insured Amount,
    // Insurer Discount, Taxable, CGST %, CGST Amount,
    // SGST %, SGST Amount, Total.
    const numericValues = values.slice(0, 16);

    while (numericValues.length < 16) {
      numericValues.push("");
    }

    rows.push([
      record.type,
      code,
      hsn,
      description,
      issueType,
      ...numericValues,
    ]);
  }

  if (!rows.length) return null;

  return {
    headers: HONDA_HEADERS,
    rows,
    source: "Honda PDF (P/L record parser)",
    ignored: records.length - rows.length,
  };
}
function parseKiaRecords(text) {
  const raw = String(text ?? "");

  // Identify only the Kia estimate format.
  const hasKiaHeaders =
    /Seq\.?\s+Part\s+Description\s+Part\s+No\s+Part\s+Amt/i.test(raw) &&
    /Part\s+Detail/i.test(raw);

  if (!hasKiaHeaders) return null;

  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const rows = [];
  let insideParts = false;

  const isNumber = (value) => /^\d[\d,]*(?:\.\d+)?$/.test(value);

  for (const line of lines) {
    // Start reading only after the actual parts section.
    if (/^Part\s+Detail$/i.test(line)) {
      insideParts = true;
      continue;
    }

    // Never include labour rows in the parts assessment.
    if (/^Labour\s+Detail$/i.test(line)) {
      break;
    }

    if (!insideParts) continue;

    const tokens = line.split(/\s+/);

    // Expected:
    // Seq | Description | Part No | Part Amt | Qty | Tax | Total
    if (tokens.length < 7) continue;

    const seq = tokens[0];
    const total = tokens[tokens.length - 1];
    const tax = tokens[tokens.length - 2];
    const qty = tokens[tokens.length - 3];
    const partAmt = tokens[tokens.length - 4];
    const partNo = tokens[tokens.length - 5];

    // Validate the complete row before accepting it.
    if (!/^\d+$/.test(seq)) continue;

    if (!/^[A-Z0-9/-]{7,}$/i.test(partNo)) continue;

    if (
      !isNumber(partAmt) ||
      !isNumber(qty) ||
      !isNumber(tax) ||
      !isNumber(total)
    ) {
      continue;
    }

    const description = tokens.slice(1, -5).join(" ").trim();

    if (!description) continue;

    rows.push([seq, partNo, description, partAmt.replace(/,/g, "")]);
  }

  if (!rows.length) return null;

  return {
    headers: ["Seq", "Part No", "Description", "Part Amt"],
    rows,
    source: "Kia Parts PDF (dedicated parser)",
    ignored: 0,
  };
}
/**
 * Ashok Leyland-specific parser.
 *
 * Keeps service CODE separate from HSN/SAC CODE.
 * Only runs when the clipboard contains the Ashok Leyland
 * header structure.
 */
function parseAshokLeylandRecords(text) {
  const raw = String(text ?? "");

  // Do not interfere with Honda or Royal Enfield.
  const isAshokLeyland =
    /CODE\s*\/\s*DESCRIPTION/i.test(raw) &&
    /HSN\s*\/\s*SAC\s*CODE/i.test(raw) &&
    /TAXABLE\s*VALUE/i.test(raw);

  if (!isAshokLeyland) return null;

  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const rows = [];
  let current = null;

  for (const line of lines) {
    // Ashok Leyland records generally begin with serial number + code.
    const start = line.match(/^(\d+)\s+([A-Z0-9_/-]+)\s+(.*)$/i);

    if (start) {
      if (current) rows.push(current);

      current = {
        serial: start[1],
        code: start[2],
        content: start[3],
      };
    } else if (current) {
      current.content += " " + line;
    }
  }

  if (current) rows.push(current);

  if (!rows.length) return null;

  const parsedRows = [];

  for (const row of rows) {
    const tokens = mergeBrokenNumbers(row.content.split(/\s+/));

    // HSN/SAC is the first six/eight digit numeric token.
    const hsnIndex = tokens.findIndex((token) => /^\d{6,8}$/.test(token));

    if (hsnIndex === -1) continue;

    const hsn = tokens[hsnIndex];

    // Everything before HSN is the description.
    const description = tokens.slice(0, hsnIndex).join(" ").trim();

    const numericTokens = tokens.slice(hsnIndex + 1);

    // Taxable value is before GST and final amount.
    // Prefer the amount immediately after the MRP/price/discount
    // fields when the source provides the full row.
    const amounts = numericTokens.filter((token) =>
      /^-?[\d,]+(?:\.\d{1,2})?$/.test(token),
    );

    if (!amounts.length) continue;

    // The source's taxable value is the amount before GST.
    // Do not use the final GST-inclusive amount.
    const estimated =
      amounts.length >= 2 ? amounts[amounts.length - 2] : amounts[0];

    parsedRows.push([row.serial, row.code, hsn, description, estimated]);
  }

  if (!parsedRows.length) return null;

  return {
    headers: ["S.NO", "Code", "HSN / SAC Code", "Description", "Taxable Value"],
    rows: parsedRows,
    source: "Ashok Leyland PDF (specific parser)",
    ignored: rows.length - parsedRows.length,
  };
}

export function parseEicherRecords(text) {
  const plain = String(text ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");

  // Only handle Eicher estimates.
  const isEicher =
    /EICHER/i.test(plain) ||
    /Labour\s+Details/i.test(plain) ||
    /Spare\s+Part\s+Details/i.test(plain);

  if (!isEicher) return null;

  const isLabour = /Labour\s+Details/i.test(plain);

  const lines = plain
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  // Eicher row starts:
  // Parts:  39 ID356937
  // Labour: 1 0117170099
  const rowStartRegex = /^\s*(\d{1,3})\s+([A-Z0-9][A-Z0-9/_-]*)\s*$/i;

  const records = [];
  let current = null;

  const isFooterOrHeader = (line) =>
    /^(Opp Govt|ROHTAK|GST No|GST NO|Ph No|Ph\. No|Email:|CIN\s*:|Shree Motors|Authorised Dealer|Labour Details|Spare Part Details|Sr\.?\s*No|Labour code|Labour Description|Part No\.?|Part Description|Total Taxable Amount|Total Discount|CGST|SGST|Spare Sub Total|[-_]{5,})/i.test(
      line,
    );

  for (const line of lines) {
    if (isFooterOrHeader(line)) {
      // Do not allow footer text to become part of a record.
      continue;
    }

    const startMatch = line.match(rowStartRegex);

    if (startMatch) {
      if (current) records.push(current);
      current = {
        serial: startMatch[1],
        code: startMatch[2],
        lines: [],
      };
      continue;
    }

    if (current) {
      current.lines.push(line);
    }
  }

  if (current) records.push(current);

  if (!records.length) return null;

  const rows = [];

  // Handles comma-separated amounts and decimal values.
  const amountRegex = /(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?/g;

  for (const record of records) {
    const content = record.lines.join(" ");

    // HSN is printed on a separate line inside parentheses.
    const hsnMatch = content.match(/\(\s*(\d{6,8})\s*\)/);
    const hsn = hsnMatch ? hsnMatch[1] : "";

    // Remove HSN from the remaining content.
    let remaining = content
      .replace(/\(\s*\d{6,8}\s*\)/, " ")
      .replace(/\s+/g, " ")
      .trim();

    // Remove repeated table headings if they occur between pages.
    remaining = remaining
      .replace(/Labour\s+Details/gi, " ")
      .replace(/Spare\s+Part\s+Details/gi, " ")
      .replace(/Sr\.?\s*No\.?/gi, " ")
      .replace(/Labour\s+Description/gi, " ")
      .replace(/Part\s+Description/gi, " ")
      .replace(/\s+/g, " ")
      .trim();

    const amounts = remaining.match(amountRegex) || [];

    // Labour rows contain:
    // Gross, Discount, Taxable, CGST, SGST, Total.
    //
    // Parts rows contain:
    // Qty, Net/unit, Discount, Taxable, CGST, SGST, Total.
    const expectedAmountCount = isLabour ? 6 : 7;

    if (amounts.length < expectedAmountCount) {
      continue;
    }

    const values = amounts.slice(-expectedAmountCount);

    // Description appears before the numeric columns.
    let description = remaining;

    for (const value of values.slice().reverse()) {
      const index = description.lastIndexOf(value);

      if (index !== -1) {
        description = description.substring(0, index).trim();
      }
    }

    if (!isLabour) {
      // Parts format:
      // Description NOS Qty Net/unit Discount Taxable CGST SGST Total
      description = description
        .replace(/\bNOS\b/gi, " ")
        .replace(/\bEACH\b/gi, " ")
        .replace(/\s+/g, " ")
        .trim();

      const [qty, netAmount, discount, taxableAmount, cgst, sgst, total] =
        values;

      rows.push([
        record.serial,
        hsn,
        record.code,
        description,
        qty,
        netAmount,
        discount,
        taxableAmount,
        cgst,
        sgst,
        total,
      ]);
    } else {
      // Labour format:
      // Description Gross Discount Taxable CGST SGST Total
      const [grossAmount, discount, taxableAmount, cgst, sgst, total] = values;

      rows.push([
        record.serial,
        hsn,
        record.code,
        description,
        grossAmount,
        discount,
        taxableAmount,
        cgst,
        sgst,
        total,
      ]);
    }
  }

  if (!rows.length) return null;

  if (isLabour) {
    return {
      headers: [
        "Sr No",
        "HSN/SAC",
        "Labour Code",
        "Labour Description",
        "Gross Amount",
        "Discount Amount",
        "Taxable Amount",
        "CGST Amt",
        "SGST Amt",
        "Total Amt",
      ],
      rows,
      source: "Eicher Labour PDF (dedicated parser)",
      ignored: records.length - rows.length,
    };
  }

  return {
    headers: [
      "Sr No",
      "HSN/SAC",
      "Part No",
      "Particulars",
      "Qty",
      "Net Amount",
      "Discount Amount",
      "Taxable Amount",
      "CGST Amt",
      "SGST Amt",
      "Total Amt",
    ],
    rows,
    source: "Eicher Parts PDF (dedicated parser)",
    ignored: records.length - rows.length,
  };
}

export function parseMarutiRecords(text) {
  const lines = String(text ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const normalized = lines.join(" ").toLowerCase();

  // Identify Maruti estimate table
  const hasMarutiHeaders =
    /part\s*no\b/i.test(normalized) &&
    /part\s*description/i.test(normalized) &&
    /\bmrp\b/i.test(normalized) &&
    /\bdemand\s*type\b/i.test(normalized);

  if (!hasMarutiHeaders) return null;

  const headers = ["Part No", "Part Description", "MRP"];
  const rows = [];

  const partNoPattern = /^\d{4,}[A-Z0-9]*$/i;
  const variantPattern = /^[A-Z0-9][A-Z0-9-]{1,9}$/i;
  const demandTypePattern = /\b(REPLACE|REPAIR)\b/i;
  const numberPattern = /^\d[\d,]*(?:\.\d+)?$/;

  for (let i = 0; i < lines.length; i++) {
    let partNo = lines[i].replace(/\s/g, "");

    // Handle split part numbers, e.g. 11216 + 90J00
    if (/^\d{4,}$/.test(partNo) && i + 1 < lines.length) {
      const next = lines[i + 1].replace(/\s/g, "");

      if (/^\d{1,}[A-Z][A-Z0-9]*$/i.test(next)) {
        partNo += next;
        i++;
      }
    }

    if (!partNoPattern.test(partNo)) continue;

    let cursor = i + 1;

    // Skip separate variant code, e.g. P01, R10, MA0
    if (
      cursor < lines.length &&
      variantPattern.test(lines[cursor]) &&
      !numberPattern.test(lines[cursor])
    ) {
      cursor++;
    }

    const recordTokens = [];
    let demandFound = false;

    // Collect description and numeric columns until REPLACE / REPAIR
    while (cursor < lines.length) {
      const line = lines[cursor];
      const compactLine = line.replace(/\s/g, "");

      // Stop if the next part starts
      if (partNoPattern.test(compactLine)) break;

      const match = line.match(demandTypePattern);

      if (match) {
        const before = line.slice(0, match.index).trim();

        if (before) {
          recordTokens.push(...before.split(/\s+/));
        }

        demandFound = true;
        break;
      }

      recordTokens.push(...line.split(/\s+/));
      cursor++;
    }

    if (!demandFound || recordTokens.length < 3) continue;

    // Before Demand Type:
    // Description | MRP | Qty
    const mrp = recordTokens[recordTokens.length - 2];
    const qty = recordTokens[recordTokens.length - 1];

    const description = recordTokens.slice(0, -2).join(" ").trim();

    if (!description || !numberPattern.test(mrp) || !numberPattern.test(qty)) {
      continue;
    }

    rows.push([partNo, description, mrp.replace(/,/g, "")]);

    i = cursor;
  }

  if (!rows.length) return null;

  return {
    headers,
    rows,
    source: "Maruti Parts PDF (dedicated parser)",
    ignored: 0,
  };
}

export function parseRecords(text) {
  // Honda-specific parser must run before the generic record parser.
  const hondaResult = parseHondaRecords(text);
  // Ashok Leyland-specific parsing.
  // Honda and Royal Enfield continue through the existing parser.
  const ashokResult = parseAshokLeylandRecords(text);

  if (ashokResult) {
    return ashokResult;
  }
  if (hondaResult) {
    return hondaResult;
  }
  const eicherResult = parseEicherRecords(text);

  if (eicherResult) {
    return eicherResult;
  }
  const marutiResult = parseMarutiRecords(text);
  if (marutiResult) return marutiResult;
  const kiaResult = parseKiaRecords(text);

  if (kiaResult) {
    return kiaResult;
  }

  const lines = String(text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");

  if (lines.length < 2) return null;

  const headerLines = [];
  const records = [];
  let current = null;

  for (const line of lines) {
    const tokens = line.split(/\s+/);
    if (isRecordStart(tokens)) {
      if (current) records.push(current);
      current = { tokens: [tokens] };
    } else if (current) {
      current.tokens.push(tokens);
    } else {
      headerLines.push(tokens);
    }
  }
  if (current) records.push(current);

  if (records.length < 2) return null;

  // ---- split every record into leading text + numeric columns ---------
  const parsed = records.map((record) => {
    const tokens = mergeBrokenNumbers(
      record.tokens
        .flat()
        .filter((token) => !/^[₹$€£¥]+$/.test(token))
        .map((token) => token.replace(/^[₹$€£¥]+/, "").replace(/[₹$€£¥]+$/, ""))
        .filter(Boolean),
    );
    const run = findNumberRun(tokens);

    const numbers = run.start >= 0 ? tokens.slice(run.start, run.end) : [];
    const leading = run.start >= 0 ? tokens.slice(0, run.start) : tokens;
    const trailing = run.end >= 0 ? tokens.slice(run.end) : [];

    let index = "";
    let code = "";
    let description = leading;

    if (description.length && INTEGER.test(description[0])) {
      index = description[0];
      description = description.slice(1);
    }
    if (description.length && isCodeLike(description[0])) {
      code = description[0];
      description = description.slice(1);
    } else if (
      description.length >= 2 &&
      isStrongCode(description[description.length - 1])
    ) {
      // the code sits at the END of the text, right before the numbers:
      // "PANEL ASSY-REAR FLOOR,RR 65513BV050 2,850.87 …"
      code = description[description.length - 1];
      description = description.slice(0, -1);
    }

    return {
      index,
      code,
      description: description.join(" "),
      numbers,
      trailing: trailing.length,
    };
  });

  // ---- how many numeric columns? -------------------------------------
  const counts = parsed
    .map((row) => row.numbers.length)
    .filter((count) => count > 0);
  if (!counts.length) return null;
  const numericColumns = mode(counts);

  const hasIndex = parsed.some((row) => row.index !== "");
  const hasCode = parsed.some((row) => row.code !== "");

  const slots = [];
  if (hasIndex) slots.push("index");
  if (hasCode) slots.push("code");
  slots.push("description");
  for (let i = 0; i < numericColumns; i++) slots.push(`n${i}`);

  // ---- header --------------------------------------------------------
  const headerTokens = headerLines.flat();
  const headers = buildHeaders(headerTokens, slots, parsed, numericColumns);

  // ---- rows ----------------------------------------------------------
  const rows = parsed.map((row) => {
    const values = {
      index: row.index,
      code: row.code,
      description: row.description,
    };
    row.numbers.forEach((value, i) => {
      values[`n${i}`] = value;
    });
    return slots.map((slot) => values[slot] ?? "");
  });

  return {
    headers,
    rows,
    source: "records (single-space / wrapped PDF copy)",
    ignored: parsed.reduce((sum, row) => sum + row.trailing, 0),
  };
}

/**
 * Tata Motors PDF parser.
 * Handles serial-number + HSN rows, wrapped descriptions,
 * split HSN values, split part numbers and split decimal amounts.
 *
 * Does not modify the generic parseRecords() implementation.
 */

export function parseTataMotorsRecords(text) {
  const plain = String(text ?? "").replace(/\r\n/g, "\n");

  const hasTataHeaders =
    /HSN\/S\s*AC/i.test(plain) &&
    /Part\s*#/i.test(plain) &&
    /Particulars/i.test(plain) &&
    /Extra\s*chrg/i.test(plain);

  if (!hasTataHeaders) return null;

  const lines = plain
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const records = [];
  let current = [];

  // Supports both decimal HSN (8708.99) and six-digit HSN (998714).
  const isTataRowStart = (line) =>
    /^\d{1,3}\s+(?:\d{4}\.\d{2}|\d{6})\b/.test(line);

  for (const line of lines) {
    if (isTataRowStart(line)) {
      if (current.length) {
        records.push(current.join(" "));
      }
      current = [line];
    } else if (current.length) {
      current.push(line);
    }
  }

  if (current.length) {
    records.push(current.join(" "));
  }

  if (!records.length) return null;

  const rows = [];

  for (const record of records) {
    const normalized = record
      .replace(/&amp;/gi, "&")
      .replace(/\s+/g, " ")
      .trim();

    /*
     * Parts:
     * 1 8708.99 .00 508831000 140 FRAME ASSY ... Paid Each 1 ...
     *
     * Labour:
     * 7 998714 990004 SPECIAL CHARGE ... PAID 1 0.00 19000 ...
     */
    const match = normalized.match(
      /^(\d{1,3})\s+(\d{4}\.\d{2}|\d{6})(?:\s*(\.\d{2}))?\s+([A-Z0-9][A-Z0-9/_-]{3,})(?:\s+(\d{2,3}))?\s+(.*?)\s+PAID\s+(?:Each\s+)?(\d+(?:\.\d+)?)\s+(.*)$/i,
    );

    if (!match) continue;

    const [
      ,
      serial,
      hsnFirst,
      hsnDecimal,
      partFirst,
      partSuffix,
      description,
      qty,
      numericText,
    ] = match;

    const hsn = `${hsnFirst}${hsnDecimal || ""}`;

    const partNumber = `${partFirst}${partSuffix || ""}`;

    // Reconstruct numbers split across PDF clipboard lines:
    // 401,384 .75 -> 401384.75
    const numericTokens = numericText
      .replace(/,/g, "")
      .split(/\s+/)
      .filter(Boolean);

    const amounts = [];

    for (let i = 0; i < numericTokens.length; i++) {
      const token = numericTokens[i];

      if (/^\.\d{1,2}$/.test(token) && amounts.length) {
        amounts[amounts.length - 1] += token;
      } else if (/^\d+(?:\.\d+)?$/.test(token)) {
        amounts.push(token);
      }
    }

    /*
     * Parts: first amount is Part Amt / Rate.
     * Labour: Rate is 0.00, so use the next non-zero amount
     * (Extra Charge / taxable value in the supplied rows).
     */
    const estimated =
      amounts.find((value) => Number(value) > 0) || amounts[0] || "";

    rows.push([serial, hsn, partNumber, description.trim(), qty, estimated]);
  }

  if (!rows.length) return null;

  return {
    headers: ["Sr No", "HSN/SAC", "Part No", "Particulars", "Qty", "Rate"],
    rows,
    source: "Tata Motors PDF (dedicated parser)",
    ignored: records.length - rows.length,
  };
}

/**
 * A name for a numeric column when the document has no header for it.
 *
 * @param {string[]} values
 * @returns {string}
 */
export function defaultNumericName(values) {
  const present = values
    .map((value) => String(value ?? "").trim())
    .filter(Boolean);
  if (!present.length) return "Value";
  if (present.every((value) => /^\d{6}$/.test(value))) return "SAC / HSN";
  if (present.every((value) => /^\d{1,4}$/.test(value))) return "Qty";
  if (present.every((value) => /^\d{1,4}\.\d{3}$/.test(value))) return "Qty";
  if (present.every((value) => value.endsWith("%"))) return "Tax %";
  if (present.every((value) => isAmountLike(value))) return "Amount";
  return "Value";
}

/**
 * Name the numeric columns by verifying the arithmetic between them:
 *   Amount = Qty × Rate,  Tax = Amount × Tax% / 100,  Total = Amount + Tax.
 * A role is assigned only when the relation holds for EVERY row, so a
 * wrong guess is impossible — at worst the column keeps its shape name.
 *
 * @param {Array<{numbers:string[]}>} parsed
 * @param {string[]} numericSlots
 * @returns {Map<string,string>}
 */
function verifyNumericRoles(parsed, numericSlots) {
  const at = (row, slot) => row.numbers[Number(slot.slice(1))] ?? "";
  const num = (row, slot) => toNumber(at(row, slot));
  const names = new Map();

  const unnamed = () => numericSlots.filter((slot) => !names.has(slot));
  const finite = (slot) =>
    parsed.every((row) => Number.isFinite(num(row, slot)));

  // SAC / HSN: six digits in every row
  for (const slot of unnamed()) {
    if (
      finite(slot) &&
      parsed.every((row) => /^\d{6}$/.test(at(row, slot).trim()))
    ) {
      names.set(slot, "SAC / HSN");
    }
  }

  // Tax %: the raw value ends with %
  for (const slot of unnamed()) {
    if (parsed.every((row) => String(at(row, slot)).includes("%"))) {
      names.set(slot, "Tax %");
    }
  }

  // Qty × Rate = Amount, checked as a triple so a lone small column can
  // never be mistaken for a quantity
  const triple = findTriple(parsed, unnamed(), num);
  if (triple) {
    if (triple.qty) names.set(triple.qty, "Qty");
    names.set(triple.rate, "Rate");
    names.set(triple.amount, "Amount");
  }

  const named = (name) => [...names].find(([, value]) => value === name)?.[0];
  const amountSlot = named("Amount");
  const pctSlot = named("Tax %");

  // Tax = Amount × Tax% / 100
  let taxSlot = null;
  if (amountSlot && pctSlot) {
    for (const slot of unnamed()) {
      if (!finite(slot)) continue;
      const holds = parsed.every((row, i) =>
        close(
          num(row, slot),
          (num(parsed[i], amountSlot) * num(parsed[i], pctSlot)) / 100,
        ),
      );
      if (holds) {
        names.set(slot, "Tax");
        taxSlot = slot;
        break;
      }
    }
  }

  // Total = Amount + Tax
  if (amountSlot && taxSlot) {
    for (const slot of unnamed()) {
      if (!finite(slot)) continue;
      const holds = parsed.every((row, i) =>
        close(
          num(row, slot),
          num(parsed[i], amountSlot) + num(parsed[i], taxSlot),
        ),
      );
      if (holds) {
        names.set(slot, "Total");
        break;
      }
    }
  }

  // No amount column at all: the amount is implicit (Rate × Qty). The full
  // chain Rate × Qty → Tax (constant round ratio) → Total (sum) must verify.
  if (!named("Amount")) {
    verifyImplicitChain(parsed, numericSlots, num, names);
  }

  return names;
}

/**
 * Name Rate / Qty / Tax / Total when there is no amount column: the amount
 * is implicit (Rate × Qty), the tax is a constant round percentage of it,
 * and the total is their sum. All three relations must hold for EVERY row.
 *
 * @param {Array<{numbers:string[]}>} parsed
 * @param {string[]} numericSlots
 * @param {(row:object, slot:string)=>number} num
 * @param {Map<string,string>} names
 */
function verifyImplicitChain(parsed, numericSlots, num, names) {
  const unnamed = () => numericSlots.filter((slot) => !names.has(slot));
  const finite = (slot) =>
    parsed.every((row) => Number.isFinite(num(row, slot)));
  const cols = unnamed().filter(finite);
  if (cols.length < 4) return;

  const distinct = (slot) => new Set(parsed.map((row) => num(row, slot))).size;
  const maxAbs = (slot) =>
    Math.max(...parsed.map((row) => Math.abs(num(row, slot))));

  for (const a of cols) {
    for (const b of cols) {
      if (a === b) continue;
      // the quantity repeats and stays small, the rate varies
      const qtyFirst =
        distinct(a) < distinct(b) ||
        (distinct(a) === distinct(b) && maxAbs(a) <= maxAbs(b));
      const qty = qtyFirst ? a : b;
      const rate = qtyFirst ? b : a;
      const amount = (i) => num(parsed[i], rate) * num(parsed[i], qty);

      for (const tax of cols) {
        if (tax === a || tax === b) continue;
        const ratios = parsed.map((_, i) => {
          const base = amount(i);
          return base === 0 ? NaN : num(parsed[i], tax) / base;
        });
        if (!ratios.every(Number.isFinite)) continue;
        const mean = ratios.reduce((sum, x) => sum + x, 0) / ratios.length;
        const percent = mean * 100;
        if (Math.abs(percent - Math.round(percent * 2) / 2) > 0.05) continue;
        if (
          !parsed.every((_, i) => close(num(parsed[i], tax), amount(i) * mean))
        )
          continue;

        for (const total of cols) {
          if (total === a || total === b || total === tax) continue;
          if (
            !parsed.every((_, i) =>
              close(num(parsed[i], total), amount(i) + num(parsed[i], tax)),
            )
          ) {
            continue;
          }
          names.set(qty, "Qty");
          names.set(rate, "Rate");
          names.set(tax, "Tax");
          names.set(total, "Total");
          return;
        }
      }
    }
  }
}

/**
 * Find (qty?, rate, amount) such that amount = qty × rate in every row.
 * The quantity may be a real column or the constant 1 (no quantity column).
 *
 * @param {Array<{numbers:string[]}>} parsed
 * @param {string[]} slots
 * @param {(row:object, slot:string)=>number} num
 * @returns {{qty:string|null, rate:string, amount:string}|null}
 */
function findTriple(parsed, slots, num) {
  const finite = (slot) =>
    parsed.every((row) => Number.isFinite(num(row, slot)));

  for (const qty of [...slots, null]) {
    for (const rate of slots) {
      if (rate === qty || (qty && !finite(qty)) || !finite(rate)) continue;
      for (const amount of slots) {
        if (amount === rate || amount === qty || !finite(amount)) continue;
        const factor = (row) => (qty ? num(row, qty) : 1);
        const holds = parsed.every((row, i) =>
          close(num(row, amount), num(row, rate) * factor(row)),
        );
        if (holds) return { qty, rate, amount };
      }
    }
  }

  return null;
}

/**
 * @param {string} raw
 * @returns {number}
 */
function toNumber(raw) {
  const text = String(raw ?? "")
    .replace(/[, ]/g, "")
    .replace(/%$/, "");
  if (text === "" || text === "-" || text === "(" || text === ")") return NaN;
  const value = Number(text);
  return Number.isFinite(value) ? value : NaN;
}

/**
 * @param {number} actual
 * @param {number} expected
 * @returns {boolean}
 */
function close(actual, expected) {
  if (!Number.isFinite(actual) || !Number.isFinite(expected)) return false;
  return Math.abs(actual - expected) <= Math.max(1, Math.abs(expected) * 0.001);
}

/**
 * Make repeated names unique ("Amount 1", "Amount 2").
 *
 * @param {string[]} names
 * @returns {string[]}
 */
function uniquify(names) {
  const totals = new Map();
  for (const name of names) totals.set(name, (totals.get(name) ?? 0) + 1);
  const counters = new Map();

  return names.map((name) => {
    if ((totals.get(name) ?? 0) < 2) return name;
    const next = (counters.get(name) ?? 0) + 1;
    counters.set(name, next);
    return `${name} ${next}`;
  });
}

/**
 * @param {string[]} headerTokens
 * @param {string[]} slots
 * @param {Array<{numbers:string[]}>} parsed
 * @param {number} numericColumns
 * @returns {string[]}
 */
function buildHeaders(headerTokens, slots, parsed, numericColumns) {
  const groups = groupHeader(headerTokens);
  const numericSlots = slots.filter((slot) => slot.startsWith("n"));

  // No usable header labels: infer numeric columns from their values.
  if (!groups.length) {
    const verified = verifyNumericRoles(parsed, numericSlots);

    return uniquify(
      slots.map((slot) => {
        if (slot.startsWith("n")) {
          const name = verified.get(slot);

          if (name) return name;

          const index = Number(slot.slice(1));

          return defaultNumericName(
            parsed.map((row) => row.numbers[index] ?? ""),
          );
        }

        const fallback = HEADER_ROLES.find((role) => role.key === slot);

        return fallback?.name ?? slot;
      }),
    );
  }

  const nonNumericRoles = ["code", "description", "index"];

  const numericGroups = groups.filter(
    (group) => !nonNumericRoles.includes(group.role),
  );

  const assignment = new Map();

  /*
   * Preserve document order when the number of recognised numeric
   * headers matches the number of numeric columns.
   *
   * If the counts differ, do not shift all subsequent columns blindly.
   */
  if (numericGroups.length === numericSlots.length) {
    numericSlots.forEach((slot, index) => {
      assignment.set(slot, numericGroups[index]);
    });
  }

  const verified = verifyNumericRoles(parsed, numericSlots);

  const names = slots.map((slot) => {
    if (!slot.startsWith("n")) {
      const group = groups.find((item) => item.role === slot);

      if (group) return group.text;

      const fallback = HEADER_ROLES.find((role) => role.key === slot);

      return fallback?.name ?? slot;
    }

    const assignedGroup = assignment.get(slot);

    if (assignedGroup) {
      return assignedGroup.text;
    }

    // When headers and numeric columns do not line up, use arithmetic
    // verification rather than shifting the remaining header labels.
    const verifiedName = verified.get(slot);

    if (verifiedName) return verifiedName;

    const index = Number(slot.slice(1));

    return defaultNumericName(parsed.map((row) => row.numbers[index] ?? ""));
  });

  return uniquify(names);
}

/**
 * Split the header text into one label per column. A label runs from the
 * start of its role match to the start of the next role match, so
 * multi-word labels ("Code / Part No", "Labour/Part Price") stay whole
 * and trailing junk ("Labour Charges") is dropped.
 *
 * @param {string[]} tokens
 * @returns {Array<{role:string, text:string}>}
 */
function groupHeader(tokens) {
  const text = tokens.join(" ").replace(/\s+/g, " ").trim();

  if (!text) return [];

  /*
   * Match longer/composite headers before shorter ones.
   * This prevents "IGST AMOUNT" from being split into
   * "IGST" and "AMOUNT", and "TAXABLE VALUE" from being lost.
   */
  const pattern =
    /\bgrand\s*total\b|\b(?:insurance|allowed)\s*amount\b|\btaxable\s*(?:value|amount)\b|\bigst\s*amount\b|\bigst\s*(?:rate|percentage|%)\b|\bcgst\s*[/&+]\s*sgst(?:\s*%?)?\b|\b(?:gst|tax)\s*(?:rate|%)\b|\bunit\s*price\b|\blabou?r\s*price\b|\bpart\s*price\b|\bmaximum\s*retail\s*price\b|\bmrp\b|\bdiscount(?:\s*(?:amount|value|%|percentage))?\b|\bpart\s*(?:no|number)\b|\bitem\s*code\b|\bitem\s*name\b|\bdescription\b|\bparticulars\b|\bquantity\b|\bhours?\b|\bhrs?\b|\bqty\b|\bhsn\b|\bsac\b|\bcgst\b|\bsgst\b|\bigst\b|\bprice\b|\brate\b|\bamount\b|\btotal\b|\bcode\b|\bs\.?\s*no\.?\b|\bsl\s*no\b|\bsr\s*no\b/gi;

  const roleFor = (label) => {
    const value = label.toLowerCase().replace(/\s+/g, " ").trim();

    if (/^grand\s*total$/.test(value)) return "total";

    if (/^(insurance|allowed)\s*amount$/.test(value)) {
      return "insurance";
    }

    if (/^taxable\s*(value|amount)$/.test(value)) {
      return "taxableValue";
    }

    if (/^igst\s*amount$/.test(value)) {
      return "igstAmount";
    }

    if (/^igst\s*(rate|percentage|%)$/.test(value)) {
      return "igstRate";
    }

    if (/^cgst\s*[/&+]\s*sgst/.test(value)) {
      return "taxRate";
    }

    if (/^(gst|tax)\s*(rate|%)$/.test(value)) {
      return "taxRate";
    }

    if (/^maximum\s*retail\s*price$|^mrp$/.test(value)) {
      return "mrp";
    }

    if (/^discount/.test(value)) {
      return "discount";
    }

    if (/^unit\s*price$|^labou?r\s*price$|^part\s*price$/.test(value)) {
      return "price";
    }

    if (/^description$|^particulars$|^item\s*name$/.test(value)) {
      return "description";
    }

    if (/^quantity$|^qty$|^hours?$|^hrs?$/.test(value)) {
      return "qty";
    }

    if (/^hsn$|^sac$/.test(value)) {
      return "pivot";
    }

    if (/^cgst$/.test(value)) return "cgst";

    if (/^sgst$/.test(value)) return "sgst";

    if (/^igst$/.test(value)) return "igst";

    if (/^amount$/.test(value)) return "amount";

    if (/^total$/.test(value)) return "total";

    if (/^s\.?\s*no\.?$|^sl\s*no$|^sr\s*no$/.test(value)) {
      return "index";
    }

    if (/^code$|^part\s*(no|number)$|^item\s*code$/.test(value)) {
      return "code";
    }

    if (/^price$|^rate$/.test(value)) {
      return "price";
    }

    return null;
  };

  const matches = [...text.matchAll(pattern)];

  const groups = [];

  for (const match of matches) {
    const label = match[0].trim();
    const role = roleFor(label);

    if (!role) continue;

    groups.push({
      role,
      text: label,
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  return groups;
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

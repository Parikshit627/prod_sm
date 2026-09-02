import type { CellData, SheetData } from './ceramicTemplate';

// Convert column letters (A, B, AA …) to 0-indexed number
function colToIdx(s: string): number {
  let n = 0;
  for (const ch of s.toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64;
  return n - 1;
}

// Parse "A1" → {row:0, col:0} (0-indexed), or null
function parseRef(ref: string): { row: number; col: number } | null {
  const m = /^([A-Z]+)(\d+)$/i.exec(ref.trim());
  if (!m) return null;
  return { col: colToIdx(m[1]), row: parseInt(m[2], 10) - 1 };
}

function toNum(v: unknown): number {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  const n = parseFloat(String(v ?? '').replace(/,/g, '').replace(/[^\d.\-e]/gi, ''));
  return isFinite(n) ? n : 0;
}

// Split top-level comma-separated args (respects nested parens)
function splitArgs(s: string): string[] {
  const args: string[] = [];
  let depth = 0, start = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') depth--;
    else if (s[i] === ',' && depth === 0) {
      args.push(s.slice(start, i).trim());
      start = i + 1;
    }
  }
  args.push(s.slice(start).trim());
  return args;
}

// Sum all numeric values in a range string like "E5:E14"
function sumRange(range: string, get: (r: number, c: number) => string | number): number {
  const parts = range.split(':');
  const s = parseRef(parts[0]);
  const e = parseRef(parts[1] || parts[0]);
  if (!s || !e) return 0;
  let total = 0;
  for (let r = s.row; r <= e.row; r++)
    for (let c = s.col; c <= e.col; c++)
      total += toNum(get(r, c));
  return total;
}

// Evaluate a condition string (Excel-style = means ===, <> means !==)
function evalCond(cond: string, get: (r: number, c: number) => string | number): boolean {
  let expr = cond.trim();

  // Replace LOWER(ref) → lowercased string literal
  expr = expr.replace(/\bLOWER\(([A-Z]+\d+)\)/gi, (_, ref) => {
    const r = parseRef(ref);
    return r ? `"${String(get(r.row, r.col)).toLowerCase()}"` : '""';
  });

  // Replace cell refs with numeric values
  expr = expr.replace(/\b([A-Z]+\d+)\b/gi, (match) => {
    const r = parseRef(match);
    return r ? String(toNum(get(r.row, r.col))) : '0';
  });

  // Excel equality = → JS strict ===, Excel <> → !==
  expr = expr.replace(/<>/g, '!==').replace(/([^<>!=])=([^=>])/g, '$1===$2');

  try {
    return Boolean(new Function('"use strict"; return (' + expr + ')')());
  } catch {
    return false;
  }
}

// Core expression evaluator (recursive)
function evalExpr(
  expr: string,
  get: (r: number, c: number) => string | number,
  depth = 0
): string | number {
  if (depth > 20) return '#REF!';
  expr = expr.trim();
  if (!expr) return '';

  // Numeric literal
  if (/^-?[\d.]+([eE][+-]?\d+)?$/.test(expr)) return parseFloat(expr);

  // String literal
  if (expr.startsWith('"') && expr.endsWith('"')) return expr.slice(1, -1);

  // SUM(range or multiple ranges)
  const sumM = /^SUM\(([^)]+)\)$/i.exec(expr);
  if (sumM) {
    return splitArgs(sumM[1]).reduce((acc, arg) => {
      const trimmed = arg.trim();
      return acc + (trimmed.includes(':') ? sumRange(trimmed, get) : toNum(evalExpr(trimmed, get, depth + 1)));
    }, 0);
  }

  // ROUND(val, dec)
  const rndM = /^ROUND\((.+),\s*(-?\d+)\s*\)$/i.exec(expr);
  if (rndM) {
    const val = toNum(evalExpr(rndM[1], get, depth + 1));
    const dec = parseInt(rndM[2], 10);
    const factor = Math.pow(10, dec);
    return Math.round(val * factor) / factor;
  }

  // IF(cond, then, else) — find the matching closing paren
  const ifM = /^IF\((.+)\)$/i.exec(expr);
  if (ifM) {
    const args = splitArgs(ifM[1]);
    if (args.length === 3) {
      const ok = evalCond(args[0], get);
      return evalExpr(ok ? args[1] : args[2], get, depth + 1);
    }
  }

  // LOWER(expr)
  const lowM = /^LOWER\((.+)\)$/i.exec(expr);
  if (lowM) return String(evalExpr(lowM[1], get, depth + 1)).toLowerCase();

  // Pure cell reference A1
  if (/^[A-Z]+\d+$/i.test(expr)) {
    const ref = parseRef(expr);
    return ref ? get(ref.row, ref.col) : 0;
  }

  // Arithmetic expression containing cell refs
  let jsExpr = expr;

  // Replace SUM(…) sub-expressions first
  jsExpr = jsExpr.replace(/\bSUM\(([^)]+)\)/gi, (_, range) => String(sumRange(range, get)));

  // Replace cell refs with numeric values
  jsExpr = jsExpr.replace(/\b([A-Z]+\d+)\b/gi, (match) => {
    const ref = parseRef(match);
    return ref ? String(toNum(get(ref.row, ref.col))) : '0';
  });

  try {
    const result = new Function('"use strict"; return (' + jsExpr + ')')();
    if (typeof result === 'number') return isFinite(result) ? result : '#ERR';
    return String(result);
  } catch {
    return '#ERR';
  }
}

// Public API — evaluate a formula (with or without leading =)
export function evalFormula(formula: string, sheet: SheetData): string | number {
  if (!formula) return '';
  const expr = formula.startsWith('=') ? formula.slice(1) : formula;

  const get = (r: number, c: number): string | number => {
    const cell = sheet.cells[`${r}_${c}`];
    if (!cell) return 0;
    if (cell.formula) {
      const result = evalFormula(cell.formula, sheet);
      return typeof result === 'number' ? result : toNum(result);
    }
    return cell.value !== undefined && cell.value !== null ? cell.value : 0;
  };

  try {
    return evalExpr(expr, get);
  } catch {
    return '#ERR';
  }
}

// Format a cell's numeric value for display
export function formatCell(cell: CellData, rawValue: string | number): string {
  const n = typeof rawValue === 'number' ? rawValue : parseFloat(String(rawValue).replace(/,/g, ''));
  if (!isFinite(n)) return String(rawValue);

  switch (cell.numFormat) {
    case 'currency': {
      // Indian number format ₹
      const fixed = Math.abs(n).toFixed(2);
      const [intPart, dec] = fixed.split('.');
      let formatted = intPart.length <= 3 ? intPart : '';
      if (intPart.length > 3) {
        const last3 = intPart.slice(-3);
        const rest = intPart.slice(0, -3);
        const groups: string[] = [];
        let rem = rest;
        while (rem.length > 0) { groups.unshift(rem.slice(-2)); rem = rem.slice(0, -2); }
        formatted = groups.join(',') + ',' + last3;
      }
      return (n < 0 ? '-' : '') + formatted + '.' + dec;
    }
    case 'percent':
      return (n * 100).toFixed(2) + '%';
    case 'number2':
      return n.toFixed(2);
    case 'integer':
      return Math.round(n).toString();
    default:
      return typeof rawValue === 'number' ? rawValue.toFixed(2) : String(rawValue);
  }
}

// Get the display value for a cell (formula-evaluated + formatted)
export function getCellDisplay(r: number, c: number, sheet: SheetData): string {
  const key = `${r}_${c}`;
  const cell = sheet.cells[key];
  if (!cell) return '';

  let raw: string | number;
  if (cell.formula) {
    raw = evalFormula(cell.formula, sheet);
  } else {
    raw = cell.value !== undefined && cell.value !== null ? cell.value : '';
  }

  if (raw === '' || raw === undefined || raw === null) return '';
  if (typeof raw === 'number' && !isFinite(raw)) return String(raw);

  if (cell.numFormat) return formatCell(cell, raw);

  // Auto-format numbers without a specific numFormat
  if (typeof raw === 'number') {
    // Strip floating-point dust (e.g. 0.1+0.2 = 0.30000000000000004 → 0.30)
    const clean = Math.round(raw * 1e10) / 1e10;
    // Pure integers (no fractional component) stay as whole numbers;
    // anything with decimals gets exactly 2 decimal places.
    return Number.isInteger(clean) ? String(clean) : clean.toFixed(2);
  }

  return String(raw);
}

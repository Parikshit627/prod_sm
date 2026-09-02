import type { CellData, CellStyle } from './ceramicTemplate';

// ─── CSS Color → Hex ─────────────────────────────────────────────────────────
function cssColorToHex(color: string): string | undefined {
  if (!color) return undefined;
  const c = color.trim().toLowerCase();
  if (c === 'transparent' || c === 'rgba(0, 0, 0, 0)' || c === 'windowtext' || c === 'window') return undefined;

  if (c.startsWith('#')) {
    // Skip pure white/black defaults
    const h = c.slice(1).padStart(6, '0');
    if (h === '000000' || h === 'ffffff') return undefined;
    return c.length === 4 ? '#' + h[0]+h[0]+h[1]+h[1]+h[2]+h[2] : c;
  }

  const m = c.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
  if (m) {
    const r = Math.round(parseFloat(m[1]));
    const g = Math.round(parseFloat(m[2]));
    const b = Math.round(parseFloat(m[3]));
    if ((r === 0 && g === 0 && b === 0) || (r === 255 && g === 255 && b === 255)) return undefined;
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
  }

  // Named colors - map common ones
  const namedColors: Record<string, string> = {
    red: '#ff0000', blue: '#0000ff', green: '#008000', yellow: '#ffff00',
    orange: '#ffa500', purple: '#800080', pink: '#ffc0cb', brown: '#a52a2a',
    cyan: '#00ffff', magenta: '#ff00ff', lime: '#00ff00', navy: '#000080',
    teal: '#008080', silver: '#c0c0c0', gray: '#808080', maroon: '#800000',
  };
  return namedColors[c];
}

// ─── Parse CSS classes from <style> block ─────────────────────────────────────
function parseCssClasses(doc: Document): Map<string, Record<string, string>> {
  const map = new Map<string, Record<string, string>>();
  doc.querySelectorAll('style').forEach(styleEl => {
    const text = styleEl.textContent || '';
    // Match .className { ... } or td.xl65 { ... }
    const classRegex = /(?:td\.|tr\.)?\.?([a-zA-Z][a-zA-Z0-9_-]*)\s*\{([^}]*)\}/g;
    let match;
    while ((match = classRegex.exec(text)) !== null) {
      const className = match[1];
      const props: Record<string, string> = {};
      const propRegex = /([a-zA-Z-]+)\s*:\s*([^;!\n]+)/g;
      let propMatch;
      while ((propMatch = propRegex.exec(match[2])) !== null) {
        props[propMatch[1].trim()] = propMatch[2].trim();
      }
      map.set(className, props);
    }
  });
  return map;
}

// ─── Apply raw CSS property map to CellStyle ──────────────────────────────────
function applyCssProps(result: CellStyle, props: Record<string, string>) {
  const fw = props['font-weight'];
  if (fw === 'bold' || fw === '700' || fw === '600') result.bold = true;
  else if (fw === 'normal' || fw === '400') delete result.bold;

  if (props['font-style'] === 'italic') result.italic = true;
  if (props['text-decoration']?.includes('underline')) result.underline = true;

  const color = props['color'];
  if (color) { const hex = cssColorToHex(color); if (hex) result.color = hex; }

  const bg = props['background-color'] || props['background'];
  if (bg) { const hex = cssColorToHex(bg); if (hex) result.bgColor = hex; }

  const ta = props['text-align'];
  if (ta && ['left', 'center', 'right'].includes(ta)) result.textAlign = ta as CellStyle['textAlign'];

  const fs = props['font-size'];
  if (fs) {
    const n = parseFloat(fs);
    if (isFinite(n) && n > 0) result.fontSize = Math.round(n);
  }
}

// ─── Extract style from a table cell element ──────────────────────────────────
function extractCellStyle(el: HTMLElement, classStyles: Map<string, Record<string, string>>): CellStyle {
  const result: CellStyle = {};

  // 1. Class-based styles (from <style> block)
  const className = el.getAttribute('class') || '';
  className.split(/\s+/).forEach(cls => {
    const cprops = classStyles.get(cls.trim());
    if (cprops) applyCssProps(result, cprops);
  });

  // 2. Inline styles override class styles
  const s = el.style;
  if (s.fontWeight === 'bold' || s.fontWeight === '700' || s.fontWeight === '600') result.bold = true;
  else if (s.fontWeight === 'normal' || s.fontWeight === '400') delete result.bold;
  if (s.fontStyle === 'italic') result.italic = true;
  if (s.textDecoration?.includes('underline')) result.underline = true;

  if (s.color) { const hex = cssColorToHex(s.color); if (hex) result.color = hex; }
  if (s.backgroundColor && s.backgroundColor !== 'transparent') {
    const hex = cssColorToHex(s.backgroundColor);
    if (hex) result.bgColor = hex;
  }
  if (s.textAlign && ['left', 'center', 'right'].includes(s.textAlign)) {
    result.textAlign = s.textAlign as CellStyle['textAlign'];
  }
  if (s.fontSize) {
    const n = parseFloat(s.fontSize);
    if (isFinite(n) && n > 0) result.fontSize = Math.round(n);
  }

  // 3. Check for bold/italic child elements (some Excel versions nest them)
  if (!result.bold && (el.querySelector('b, strong'))) result.bold = true;
  if (!result.italic && (el.querySelector('i, em'))) result.italic = true;

  return result;
}

// ─── Parse cell text value ─────────────────────────────────────────────────────
function parseCellValue(text: string): string | number | undefined {
  const t = text.trim();
  if (!t) return undefined;
  // Try number (remove commas for Indian/English formatting)
  const cleaned = t.replace(/,/g, '');
  const n = parseFloat(cleaned);
  if (isFinite(n) && (String(n) === cleaned || t.replace(/,/g, '') === String(n))) return n;
  return t;
}

// ─── Main HTML paste parser ───────────────────────────────────────────────────
export interface ParsedTable {
  cells: Record<string, CellData>;
  numRows: number;
  numCols: number;
}

export function parseExcelHtml(html: string): ParsedTable {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const table = doc.querySelector('table');
  if (!table) return { cells: {}, numRows: 0, numCols: 0 };

  const classStyles = parseCssClasses(doc);
  const cells: Record<string, CellData> = {};

  // Use a grid to track which cells are occupied (for rowspan/colspan)
  // grid[r][c] = true means occupied
  const occupied: boolean[][] = [];
  const ensureRow = (r: number) => { while (occupied.length <= r) occupied.push([]); };

  let numRows = 0;
  let numCols = 0;

  const rows = table.querySelectorAll('tr');
  let ri = 0;

  rows.forEach((tr) => {
    ensureRow(ri);
    let ci = 0;

    tr.querySelectorAll('td, th').forEach((tdEl) => {
      const td = tdEl as HTMLTableCellElement;

      // Advance past occupied cells from previous rowspans
      while (occupied[ri]?.[ci]) ci++;

      const colSpan = Math.max(1, td.colSpan || 1);
      const rowSpan = Math.max(1, td.rowSpan || 1);

      // Mark all covered cells as occupied
      for (let dr = 0; dr < rowSpan; dr++) {
        ensureRow(ri + dr);
        for (let dc = 0; dc < colSpan; dc++) {
          occupied[ri + dr][ci + dc] = true;
        }
      }

      const key = `${ri}_${ci}`;
      const value = parseCellValue(td.textContent ?? '');
      const style = extractCellStyle(td as HTMLElement, classStyles);

      cells[key] = {
        ...(value !== undefined ? { value } : {}),
        ...(Object.keys(style).length > 0 ? { style } : {}),
        ...(colSpan > 1 ? { colSpan } : {}),
        ...(rowSpan > 1 ? { rowSpan } : {}),
      };

      numCols = Math.max(numCols, ci + colSpan);
      ci += colSpan;
    });

    ri++;
    numRows = ri;
  });

  return { cells, numRows, numCols };
}

// ─── TSV paste (plain text from clipboard) ────────────────────────────────────
export function parseTsv(text: string): ParsedTable {
  const cells: Record<string, CellData> = {};
  const lines = text.split(/\r?\n/);
  // Remove trailing empty line
  while (lines.length > 0 && lines[lines.length - 1].trim() === '') lines.pop();

  let numRows = 0;
  let numCols = 0;

  lines.forEach((line, ri) => {
    const cols = line.split('\t');
    cols.forEach((val, ci) => {
      const v = parseCellValue(val);
      if (v !== undefined) {
        cells[`${ri}_${ci}`] = { value: v };
      }
      numCols = Math.max(numCols, ci + 1);
    });
    numRows = ri + 1;
  });

  return { cells, numRows, numCols };
}

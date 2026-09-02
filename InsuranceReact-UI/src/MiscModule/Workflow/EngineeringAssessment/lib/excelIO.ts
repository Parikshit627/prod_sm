import * as XLSX from 'xlsx';
import type { SheetData, CellData, CellStyle } from './ceramicTemplate';

function rgbToHex(rgb: string | undefined): string | undefined {
  if (!rgb) return undefined;
  const clean = rgb.replace(/^FF/i, '').slice(-6);
  if (clean.toLowerCase() === '000000' || clean.toLowerCase() === 'ffffff') return undefined;
  return '#' + clean;
}

function xlsxStyleToCellStyle(s: any): CellStyle {
  if (!s) return {};
  const result: CellStyle = {};
  const f = s.font;
  const fill = s.fill;
  const align = s.alignment;
  if (f?.bold) result.bold = true;
  if (f?.italic) result.italic = true;
  if (f?.underline) result.underline = true;
  if (f?.sz) result.fontSize = f.sz;
  if (f?.name) result.fontFamily = f.name;
  const fc = rgbToHex(f?.color?.rgb);
  if (fc) result.color = fc;
  const bg = rgbToHex(fill?.fgColor?.rgb);
  if (bg && fill?.patternType && fill.patternType !== 'none') result.bgColor = bg;
  if (align?.horizontal && ['left','center','right'].includes(align.horizontal)) {
    result.textAlign = align.horizontal as 'left' | 'center' | 'right';
  }
  if (align?.wrapText) result.wrapText = true;
  return result;
}

export async function importExcel(file: File): Promise<SheetData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('File read failed'));
    reader.onload = (e) => {
      try {
        const buf = new Uint8Array(e.target!.result as ArrayBuffer);
        const wb = XLSX.read(buf, {
          type: 'array',
          cellStyles: true,
          cellFormula: true,
          cellDates: false,
          cellNF: false,
        });

        const sheets: SheetData[] = wb.SheetNames.map(sheetName => {
          const ws = wb.Sheets[sheetName];
          const ref = ws['!ref'];
          if (!ref) {
            return {
              id: 'imp-' + Date.now() + '-' + sheetName,
              name: sheetName,
              cells: {},
              colWidths: Array(12).fill(84),
              rowHeights: Array(35).fill(22),
              numRows: 35,
              numCols: 12,
            };
          }

          const range = XLSX.utils.decode_range(ref);
          const numRows = range.e.r + 1;
          const numCols = range.e.c + 1;
          const cells: Record<string, CellData> = {};

          // Process merges first — mark origin cells with span info
          const merges: XLSX.Range[] = ws['!merges'] || [];
          for (const m of merges) {
            const key = `${m.s.r}_${m.s.c}`;
            if (!cells[key]) cells[key] = {};
            cells[key].colSpan = m.e.c - m.s.c + 1;
            cells[key].rowSpan = m.e.r - m.s.r + 1;
          }

          // Build covered-by-merge set
          const coveredByMerge = new Set<string>();
          for (const m of merges) {
            for (let r = m.s.r; r <= m.e.r; r++) {
              for (let c = m.s.c; c <= m.e.c; c++) {
                if (r !== m.s.r || c !== m.s.c) coveredByMerge.add(`${r}_${c}`);
              }
            }
          }

          // Process cells
          for (let r = 0; r <= range.e.r; r++) {
            for (let c = 0; c <= range.e.c; c++) {
              const addr = XLSX.utils.encode_cell({ r, c });
              const xlCell = ws[addr];
              if (!xlCell) continue;
              if (coveredByMerge.has(`${r}_${c}`)) continue;

              const key = `${r}_${c}`;
              const existing = cells[key] ?? {};
              const style = xlsxStyleToCellStyle((xlCell as any).s);

              let value: string | number | undefined;
              let formula: string | undefined;
              let numFormat: CellData['numFormat'] | undefined;

              if (xlCell.f) {
                formula = xlCell.f;
                value = (xlCell.v !== undefined && xlCell.v !== null) ? xlCell.v as string | number : undefined;
              } else if (xlCell.v !== undefined && xlCell.v !== null) {
                value = xlCell.v as string | number;
              }

              // Detect numFormat from Excel format string (.z property)
              const fmtStr = String((xlCell as any).z ?? '');
              if (fmtStr) {
                if (fmtStr.includes('%'))                                        numFormat = 'percent';
                else if (fmtStr.includes(',') && fmtStr.includes('.'))          numFormat = 'currency';
                else if (fmtStr.includes('.') && !fmtStr.includes(','))         numFormat = 'number2';
                else if (/^[0#@]+$/.test(fmtStr.replace(/[_*"\\]/g, '')))      numFormat = 'integer';
              }

              cells[key] = {
                ...existing,
                ...(value !== undefined ? { value } : {}),
                ...(formula ? { formula } : {}),
                ...(Object.keys(style).length > 0 ? { style } : {}),
                ...(numFormat ? { numFormat } : {}),
              };
            }
          }

          // Column widths
          const colsInfo: XLSX.ColInfo[] = ws['!cols'] || [];
          const colWidths = Array.from({ length: numCols }, (_, i) => {
            const col = colsInfo[i];
            if (!col) return 84;
            if ((col as any).wpx) return Math.max(20, (col as any).wpx);
            if (col.wch) return Math.max(20, Math.round(col.wch * 7.5));
            return 84;
          });

          // Row heights
          const rowsInfo: XLSX.RowInfo[] = ws['!rows'] || [];
          const rowHeights = Array.from({ length: numRows }, (_, i) => {
            const row = rowsInfo[i];
            if (!row) return 22;
            if ((row as any).hpx) return Math.max(14, (row as any).hpx);
            if (row.hpt) return Math.max(14, Math.round(row.hpt * 1.333));
            return 22;
          });

          return {
            id: 'imp-' + Date.now() + '-' + sheetName,
            name: sheetName,
            cells,
            colWidths,
            rowHeights,
            numRows: Math.max(numRows, 20),
            numCols: Math.max(numCols, 8),
          };
        });

        resolve(sheets);
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsArrayBuffer(file);
  });
}

function cellStyleToXlsx(s: CellStyle | undefined): any {
  const result: any = {};

  // Always apply default font so Excel doesn't fall back to Calibri
  result.font = {
    name: s?.fontFamily ?? 'Arial Narrow',
    sz:   s?.fontSize   ?? 11,
  };
  if (s?.bold)      result.font.bold = true;
  if (s?.italic)    result.font.italic = true;
  if (s?.underline) result.font.underline = true;
  if (s?.color)     result.font.color = { rgb: 'FF' + s.color.replace('#', '').toUpperCase().padStart(6, '0') };

  if (s?.bgColor) {
    result.fill = {
      patternType: 'solid',
      fgColor: { rgb: 'FF' + s.bgColor.replace('#', '').toUpperCase().padStart(6, '0') },
    };
  }

  if (s?.textAlign || s?.wrapText) {
    result.alignment = {};
    if (s.textAlign) result.alignment.horizontal = s.textAlign;
    if (s.wrapText)  result.alignment.wrapText = true;
  }

  // Map semantic border values to XLSX border format
  if (s?.border === 'box' || s?.border === 'thick') {
    const style = s.border === 'thick' ? 'thick' : 'medium';
    const side  = { style, color: { rgb: 'FF0A1F33' } };
    result.border = { top: side, bottom: side, left: side, right: side };
  } else if (s?.border === 'none') {
    result.border = {
      top: { style: 'none' }, bottom: { style: 'none' },
      left: { style: 'none' }, right: { style: 'none' },
    };
  }

  return result;
}

export function exportExcel(sheets: SheetData[], filename = 'SurveyMaster_Assessment.xlsx'): void {
  const wb = XLSX.utils.book_new();

  for (const sheet of sheets) {
    const ws: Record<string, any> = {};
    let maxR = 0;
    let maxC = 0;
    const merges: XLSX.Range[] = [];

    for (const [key, cell] of Object.entries(sheet.cells)) {
      const parts = key.split('_');
      const r = parseInt(parts[0], 10);
      const c = parseInt(parts[1], 10);
      if (!isFinite(r) || !isFinite(c)) continue;
      maxR = Math.max(maxR, r);
      maxC = Math.max(maxC, c);

      const addr = XLSX.utils.encode_cell({ r, c });
      const xlCell: any = {};

      if (cell.formula) {
        xlCell.f = cell.formula;
        xlCell.v = cell.value ?? 0;
        xlCell.t = typeof cell.value === 'number' ? 'n' : 's';
      } else if (cell.value !== undefined && cell.value !== null && cell.value !== '') {
        xlCell.v = cell.value;
        xlCell.t = typeof cell.value === 'number' ? 'n' : 's';
      } else {
        xlCell.v = '';
        xlCell.t = 's';
      }

      // Always apply style (includes default Arial Narrow 11pt even for unstyled cells)
      xlCell.s = cellStyleToXlsx(cell.style);

      // Write Excel number format so the download preserves decimal display
      if (cell.numFormat) {
        switch (cell.numFormat) {
          case 'currency': xlCell.z = '#,##0.00'; break;
          case 'number2':  xlCell.z = '0.00';     break;
          case 'percent':  xlCell.z = '0.00%';    break;
          case 'integer':  xlCell.z = '0';         break;
        }
      }

      ws[addr] = xlCell;

      if ((cell.colSpan ?? 1) > 1 || (cell.rowSpan ?? 1) > 1) {
        merges.push({
          s: { r, c },
          e: { r: r + (cell.rowSpan ?? 1) - 1, c: c + (cell.colSpan ?? 1) - 1 },
        });
      }
    }

    ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: maxR, c: maxC } });
    if (merges.length > 0) ws['!merges'] = merges;

    ws['!cols'] = sheet.colWidths.map(w => ({ wpx: w, wch: Math.round(w / 7.5) }));
    ws['!rows'] = sheet.rowHeights.map(h => ({ hpx: h, hpt: Math.round(h / 1.333) }));

    XLSX.utils.book_append_sheet(wb, ws as XLSX.WorkSheet, sheet.name);
  }

  XLSX.writeFile(wb, filename);
}

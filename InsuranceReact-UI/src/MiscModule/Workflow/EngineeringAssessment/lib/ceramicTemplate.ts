export interface CellStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  color?: string;
  bgColor?: string;
  fontSize?: number;
  fontFamily?: string;
  wrapText?: boolean;
  border?: 'none' | 'box' | 'thick';
}

export interface CellData {
  value?: string | number;
  formula?: string; // 1-indexed Excel-style formula without leading =
  style?: CellStyle;
  colSpan?: number;
  rowSpan?: number;
  numFormat?: 'currency' | 'percent' | 'number2' | 'integer';
}

export interface SheetData {
  id: string;
  name: string;
  cells: Record<string, CellData>; // key = "r_c" (0-indexed)
  colWidths: number[];
  rowHeights: number[];
  numRows: number;
  numCols: number;
}

const CREAM = '#ffffcc';
const RED = '#c00000';
const GREEN = '#003300';
const MAROON = '#800000';

export function createCeramicSheet(): SheetData {
  const cells: Record<string, CellData> = {};

  const set = (r: number, c: number, d: CellData) => { cells[`${r}_${c}`] = d; };

  // Row 0 — Title
  set(0, 0, { value: 'Assessment', colSpan: 11, style: { bold: true, textAlign: 'center', bgColor: CREAM, fontSize: 14 } });

  // Row 1 — Claimant / Vehicle
  set(1, 0, { value: 'Claimant:', style: { bold: true } });
  set(1, 1, { value: 'ABC Traders Pvt Ltd', colSpan: 5 });
  set(1, 6, { value: 'Vehicle No.:', style: { bold: true } });
  set(1, 7, { value: 'UP-17AT-1008', colSpan: 3 });

  // Row 2 — Invoice / GR
  set(2, 0, { value: 'Invoice no.', style: { bold: true } });
  set(2, 1, { value: '22/05/2026' });
  set(2, 2, { value: 'SIPL/2627/003551' });
  set(2, 6, { value: 'GR/LR No.:', style: { bold: true } });
  set(2, 7, { value: 'ABC-253045', colSpan: 3 });
  set(2, 10, { value: '22/05/2026' });

  // Row 3 — Column headers
  const headers = [
    'Invoice no.', 'Invoice Date', 'Description of Items', 'Size(mm)',
    'Damage(Boxes)', 'Bill Qty(Boxes)', 'Bill Qty(SQM)', 'Qty/Box',
    'Dmg Qty(SQM)', 'Unit Price', 'Total Amt(Rs)',
  ];
  headers.forEach((h, ci) =>
    set(3, ci, { value: h, style: { bold: true, textAlign: 'center', bgColor: CREAM } })
  );

  // Rows 4-13 — 10 data items
  const items = [
    { inv: 'SIPL/2627/003551', date: '22/05/2026', desc: '300X300 OPV Orient EC Cool Tiles 10Pcs Prem',   size: '300x300', dmg: 1,  bill: 100, sqm: 90,   qty: 0.90, dSqm: 0.90,  unit: 390, total: 351.00  },
    { inv: 'SIPL/2627/003553', date: '22/05/2026', desc: '300X300 Glacier (EC) White 10Pcs Prem',         size: '300x300', dmg: 3,  bill: 100, sqm: 90,   qty: 0.90, dSqm: 2.70,  unit: 265, total: 715.50  },
    { inv: 'SIPL/2627/003555', date: '22/05/2026', desc: '300X600 ODH Baroque Floral Light 5Pcs',         size: '300x600', dmg: 6,  bill: 20,  sqm: 18,   qty: 0.90, dSqm: 5.40,  unit: 368, total: 1987.20 },
    { inv: 'SIPL/2627/003555', date: '22/05/2026', desc: '300X600 OEM Grove Brown 5Pcs',                  size: '300x600', dmg: 3,  bill: 30,  sqm: 27,   qty: 0.90, dSqm: 2.70,  unit: 368, total: 993.60  },
    { inv: 'SIPL/2627/003555', date: '22/05/2026', desc: '300X600 ODG Williams Beige LT 5Pcs',            size: '300x600', dmg: 2,  bill: 25,  sqm: 22.5, qty: 0.90, dSqm: 1.80,  unit: 368, total: 662.40  },
    { inv: 'SIPL/2627/003555', date: '22/05/2026', desc: '300X600 ODG Williams Beige DK 5Pcs',            size: '300x600', dmg: 19, bill: 50,  sqm: 45,   qty: 0.90, dSqm: 17.10, unit: 368, total: 6292.80 },
    { inv: 'SIPL/2627/003555', date: '22/05/2026', desc: '600X600 BDF Smoky Blue LT FT 4Pcs',             size: '600x600', dmg: 1,  bill: 40,  sqm: 57.6, qty: 1.44, dSqm: 1.44,  unit: 385, total: 554.40  },
    { inv: 'SIPL/2627/003555', date: '22/05/2026', desc: '600X600 GFT Admas Crema 4Pcs',                  size: '600x600', dmg: 1,  bill: 50,  sqm: 72,   qty: 1.44, dSqm: 1.44,  unit: 394, total: 567.36  },
    { inv: 'SIPL/2627/003608', date: '22/05/2026', desc: '300X450 ODG Brushed Marble Blue Grey 6Pcs',     size: '300x450', dmg: 1,  bill: 100, sqm: 81,   qty: 0.81, dSqm: 0.81,  unit: 290, total: 234.90  },
    { inv: 'SIPL/2627/003641', date: '23/05/2026', desc: '300X300 Galexy (EC) Crema 10Pcs Prem',          size: '300x300', dmg: 1,  bill: 100, sqm: 90,   qty: 0.90, dSqm: 0.90,  unit: 282, total: 253.80  },
  ];

  items.forEach((item, i) => {
    const r = i + 4; // 0-indexed rows 4–13
    const row1 = r + 1; // 1-indexed for formula strings
    set(r, 0,  { value: item.inv });
    set(r, 1,  { value: item.date });
    set(r, 2,  { value: item.desc });
    set(r, 3,  { value: item.size, style: { textAlign: 'center' } });
    set(r, 4,  { value: item.dmg,  style: { color: RED, bold: true, textAlign: 'center' } });
    set(r, 5,  { value: item.bill, style: { textAlign: 'right' } });
    set(r, 6,  { value: item.sqm,  style: { textAlign: 'right' }, numFormat: 'number2' });
    set(r, 7,  { value: item.qty,  formula: `G${row1}/F${row1}`, style: { textAlign: 'right' }, numFormat: 'number2' });
    set(r, 8,  { value: item.dSqm, formula: `E${row1}*H${row1}`, style: { textAlign: 'right' }, numFormat: 'number2' });
    set(r, 9,  { value: item.unit, style: { textAlign: 'right' } });
    set(r, 10, { value: item.total, formula: `I${row1}*J${row1}`, style: { textAlign: 'right', bold: true }, numFormat: 'currency' });
  });

  // Row 14 — Totals (1-indexed row 15)
  set(14, 0, { value: '' });
  set(14, 1, { value: '' });
  set(14, 2, { value: 'Total Gross Loss Arrived', colSpan: 2, style: { bold: true, textAlign: 'right', bgColor: CREAM } });
  set(14, 4, { value: 38,       formula: 'SUM(E5:E14)', style: { bold: true, textAlign: 'center', bgColor: CREAM } });
  set(14, 5, { value: 615,      formula: 'SUM(F5:F14)', style: { bold: true, textAlign: 'right',  bgColor: CREAM } });
  set(14, 6, { value: 593.1,    formula: 'SUM(G5:G14)', style: { bold: true, textAlign: 'right',  bgColor: CREAM }, numFormat: 'number2' });
  set(14, 7, { value: '' });
  set(14, 8, { value: 35.19,    formula: 'SUM(I5:I14)', style: { bold: true, textAlign: 'right',  bgColor: CREAM }, numFormat: 'number2' });
  set(14, 9, { value: '' });
  set(14, 10, { value: 12612.96, formula: 'SUM(K5:K14)', style: { bold: true, textAlign: 'right', bgColor: CREAM }, numFormat: 'currency' });

  // Calculation chain — rows 15-27 (0-indexed), 1-indexed refs in formulas
  // Row 15: Less – Cash discount
  set(15, 0,  { value: 'Less', style: { color: RED, bold: true } });
  set(15, 1,  { value: 'Cash discount @ %', colSpan: 2 });
  set(15, 8,  { value: 0, style: { textAlign: 'right' }, numFormat: 'percent' });
  set(15, 10, { value: 0, formula: 'K15*I16', style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });

  // Row 16: Subtotal
  set(16, 8,  { value: 'Subtotal', style: { bold: true, textAlign: 'right' } });
  set(16, 10, { value: 12612.96, formula: 'K15-K16', style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });

  // Row 17: Less – Trade discount
  set(17, 0,  { value: 'Less', style: { color: RED, bold: true } });
  set(17, 1,  { value: 'Trade discount @ %', colSpan: 2 });
  set(17, 8,  { value: 0, style: { textAlign: 'right' }, numFormat: 'percent' });
  set(17, 10, { value: 0, formula: 'K17*I18', style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });

  // Row 18: Subtotal
  set(18, 8,  { value: 'Subtotal', style: { bold: true, textAlign: 'right' } });
  set(18, 10, { value: 12612.96, formula: 'K17-K18', style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });

  // Row 19: Add – Insurance 1%
  set(19, 0,  { value: 'Add', style: { color: GREEN, bold: true } });
  set(19, 1,  { value: 'Insurance', colSpan: 2 });
  set(19, 8,  { value: 0.01, style: { textAlign: 'right' }, numFormat: 'percent' });
  set(19, 10, { value: 126.13, formula: 'K19*I20', style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });

  // Row 20: Subtotal
  set(20, 8,  { value: 'Subtotal', style: { bold: true, textAlign: 'right' } });
  set(20, 10, { value: 12739.09, formula: 'K19+K20', style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });

  // Row 21: Add – Invoice-GSTN +20%
  set(21, 0,  { value: 'Add', style: { color: GREEN, bold: true } });
  set(21, 1,  { value: '(Invoice-GSTN) +20%', colSpan: 2 });
  set(21, 8,  { value: 0.2, style: { textAlign: 'right' }, numFormat: 'percent' });
  set(21, 10, { value: 2547.82, formula: 'K21*I22', style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });

  // Row 22: Subtotal
  set(22, 8,  { value: 'Subtotal', style: { bold: true, textAlign: 'right' } });
  set(22, 10, { value: 15286.91, formula: 'K21+K22', style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });

  // Row 23: [Waived] Less – Non-submission Recovery @5%
  set(23, 0,  { value: '[Waived]', style: { color: RED, bold: true } });
  set(23, 1,  { value: 'Less @ 5%', style: { color: RED, bold: true } });
  set(23, 2,  { value: 'Non-submission Recovery @5%' });
  set(23, 8,  { value: 0.05, style: { textAlign: 'right' }, numFormat: 'percent' });
  set(23, 10, { value: 0, formula: 'IF(LOWER(A24)="[waived]",0,K23*I24)', style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });

  // Row 24: Subtotal
  set(24, 8,  { value: 'Subtotal', style: { bold: true, textAlign: 'right' } });
  set(24, 10, { value: 15286.91, formula: 'K23-K24', style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });

  // Row 25: Less – Excess Rs 5000/-
  set(25, 0,  { value: 'Less', style: { color: RED, bold: true } });
  set(25, 1,  { value: 'Excess: Rs 5000/- Each & Every Loss', colSpan: 2 });
  set(25, 10, { value: 5000, style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });

  // Row 26: Net Loss Assessed
  set(26, 3,  { value: 'Net Loss Assessed', style: { bold: true, textAlign: 'right' } });
  set(26, 4,  { value: 38,    formula: 'E15', style: { bold: true, textAlign: 'center' } });
  set(26, 8,  { value: 35.19, formula: 'I15', style: { bold: true, textAlign: 'right' }, numFormat: 'number2' });
  set(26, 10, { value: 10286.91, formula: 'K25-K26', style: { bold: true, textAlign: 'right', color: MAROON }, numFormat: 'currency' });

  // Row 27: Roundoff
  set(27, 0,  { value: 'Roundoff:', colSpan: 10, style: { bold: true, textAlign: 'right', bgColor: CREAM } });
  set(27, 10, { value: 10287, formula: 'ROUND(K27,0)', style: { bold: true, textAlign: 'right', bgColor: CREAM, color: MAROON }, numFormat: 'currency' });

  const numRows = 35;
  return {
    id: 'ceramic-' + Date.now(),
    name: 'Ceramic Tiles',
    cells,
    colWidths: [98, 84, 268, 70, 76, 76, 72, 64, 78, 72, 90],
    rowHeights: Array(numRows).fill(22),
    numRows,
    numCols: 11,
  };
}

// 756px available height / 22px row height = 34 rows (default numRows)
export function createBlankSheet(name: string, numCols = 12, numRows = 34): SheetData {
  // Compute colWidths to fill the A4 content area (297mm − 2×5mm = 1084 px)
  const A4_CONTENT_W = 1084;
  const base = Math.floor(A4_CONTENT_W / numCols);
  const rem  = A4_CONTENT_W - base * numCols;
  const colWidths = Array(numCols).fill(0).map((_: number, i: number) => (i === numCols - 1 ? base + rem : base));
  return {
    id: 'sheet-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    name,
    cells: {},
    colWidths,
    rowHeights: Array(numRows).fill(22),
    numRows,
    numCols,
  };
}

// ─── OLD MACHINE TEMPLATE ────────────────────────────────────────────────────
export function createOldMachineSheet(): SheetData {
  const cells: Record<string, CellData> = {};
  const set = (r: number, c: number, d: CellData) => { cells[`${r}_${c}`] = d; };

  set(0, 0, { value: 'Assessment – Old/Used Machinery', colSpan: 9, style: { bold: true, textAlign: 'center', bgColor: CREAM, fontSize: 14 } });
  set(1, 0, { value: 'Claimant:', style: { bold: true } });
  set(1, 1, { value: 'M/s Industrial Equipment Corp.', colSpan: 4 });
  set(1, 5, { value: 'Claim No.:', style: { bold: true } });
  set(1, 6, { value: 'MC-00456', colSpan: 2 });
  set(2, 0, { value: 'Invoice No.:', style: { bold: true } });
  set(2, 1, { value: 'IEC/2026/0782' });
  set(2, 2, { value: '15/05/2026' });
  set(2, 5, { value: 'Vehicle No.:', style: { bold: true } });
  set(2, 6, { value: 'MH-04-BT-7712', colSpan: 2 });

  const hdrs = ['Item No.', 'Description of Machine', 'Make/Model', 'Sr. No.', 'Condition Before', 'Damage Description', 'Insured Value', 'Depreciation%', 'Assessed Value'];
  hdrs.forEach((h, ci) => set(3, ci, { value: h, style: { bold: true, textAlign: 'center', bgColor: CREAM } }));

  const items = [
    { item: '1', desc: 'Industrial Rotary Air Compressor', make: 'Atlas Copco GA45', sr: 'AC-7812-5G', cond: 'Working', dmg: 'Frame buckled, motor burnt', ins: 650000, dep: 35, assessed: 422500 },
    { item: '2', desc: 'Hydraulic Press (200 Ton)', make: 'Rexroth HP200', sr: 'RX-9023-HP', cond: 'Good', dmg: 'Hydraulic cylinder cracked', ins: 480000, dep: 25, assessed: 360000 },
    { item: '3', desc: 'CNC Lathe Machine', make: 'ACE Micromatic LT-20', sr: 'ACE-3341-LT', cond: 'Good', dmg: 'Spindle damaged, bed cracked', ins: 920000, dep: 20, assessed: 736000 },
    { item: '4', desc: 'Vertical Milling Machine', make: 'Bharat Fritz Werner', sr: 'BFW-5590-VM', cond: 'Fair', dmg: 'Table damaged, gearbox cracked', ins: 310000, dep: 40, assessed: 186000 },
    { item: '5', desc: 'Industrial Welding Set (Set of 3)', make: 'Lincoln Electric', sr: 'LE-7764-WS', cond: 'Working', dmg: 'Wire feed mechanism broken', ins: 125000, dep: 30, assessed: 87500 },
    { item: '6', desc: 'Pneumatic Shot Blast Cabinet', make: 'Clemco Model 3824', sr: 'CL-4478-SB', cond: 'Good', dmg: 'Cabinet deformed, blower seized', ins: 215000, dep: 25, assessed: 161250 },
  ];

  items.forEach((item, i) => {
    const r = i + 4;
    set(r, 0, { value: item.item, style: { textAlign: 'center' } });
    set(r, 1, { value: item.desc });
    set(r, 2, { value: item.make });
    set(r, 3, { value: item.sr });
    set(r, 4, { value: item.cond, style: { textAlign: 'center' } });
    set(r, 5, { value: item.dmg });
    set(r, 6, { value: item.ins, style: { textAlign: 'right' }, numFormat: 'currency' });
    set(r, 7, { value: item.dep, style: { textAlign: 'right', color: RED }, numFormat: 'integer' });
    set(r, 8, { value: item.assessed, style: { textAlign: 'right', bold: true }, numFormat: 'currency' });
  });

  const startRow = 4 + items.length;
  set(startRow, 0, { value: 'Total Gross Loss', colSpan: 8, style: { bold: true, textAlign: 'right', bgColor: CREAM } });
  set(startRow, 8, { value: items.reduce((s, x) => s + x.assessed, 0), formula: `SUM(I5:I${startRow})`, style: { bold: true, textAlign: 'right', bgColor: CREAM }, numFormat: 'currency' });

  set(startRow + 1, 0, { value: 'Less', style: { color: RED, bold: true } });
  set(startRow + 1, 1, { value: 'Excess: Rs 10,000/- Each & Every Loss', colSpan: 7 });
  set(startRow + 1, 8, { value: 10000, style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });

  set(startRow + 2, 6, { value: 'Net Loss Assessed', colSpan: 2, style: { bold: true, textAlign: 'right' } });
  set(startRow + 2, 8, { value: items.reduce((s, x) => s + x.assessed, 0) - 10000, formula: `I${startRow + 1}-I${startRow + 2}`, style: { bold: true, textAlign: 'right', color: MAROON }, numFormat: 'currency' });

  set(startRow + 3, 6, { value: 'Rounded Off', colSpan: 2, style: { bold: true, textAlign: 'right', bgColor: CREAM } });
  set(startRow + 3, 8, { value: Math.round(items.reduce((s, x) => s + x.assessed, 0) - 10000), formula: `ROUND(I${startRow + 3},0)`, style: { bold: true, textAlign: 'right', bgColor: CREAM, color: MAROON }, numFormat: 'currency' });

  return {
    id: 'machine-' + Date.now(),
    name: 'Old Machine',
    cells,
    colWidths: [60, 220, 140, 110, 80, 190, 90, 90, 95],
    rowHeights: Array(startRow + 6).fill(22),
    numRows: startRow + 8,
    numCols: 9,
  };
}

// ─── PAPER/PLASTIC ROLLS TEMPLATE ────────────────────────────────────────────
export function createPaperRollsSheet(): SheetData {
  const cells: Record<string, CellData> = {};
  const set = (r: number, c: number, d: CellData) => { cells[`${r}_${c}`] = d; };

  set(0, 0, { value: 'Assessment – Paper / Plastic Rolls', colSpan: 10, style: { bold: true, textAlign: 'center', bgColor: CREAM, fontSize: 14 } });
  set(1, 0, { value: 'Claimant:', style: { bold: true } });
  set(1, 1, { value: 'Premier Paper Mills Ltd.', colSpan: 4 });
  set(1, 5, { value: 'GR/LR No.:', style: { bold: true } });
  set(1, 6, { value: 'PPM-GR-20945', colSpan: 3 });
  set(2, 0, { value: 'Invoice No.:', style: { bold: true } });
  set(2, 1, { value: 'PPM/26-27/1109', colSpan: 2 });
  set(2, 5, { value: 'Vehicle No.:', style: { bold: true } });
  set(2, 6, { value: 'HR-55-AB-1234', colSpan: 3 });

  const hdrs = ['Roll No.', 'Grade / Description', 'Width (mm)', 'Dia (mm)', 'Net Wt (Kg)', 'Condition', 'Damage %', 'Unit Price (Rs/Kg)', 'Total Value', 'Assessed Loss'];
  hdrs.forEach((h, ci) => set(3, ci, { value: h, style: { bold: true, textAlign: 'center', bgColor: CREAM, wrapText: true } }));

  const items = [
    { rn: 'R-001', grade: 'Maplitho 70 GSM', w: 1000, dia: 800, wt: 450, cond: 'Wet', dmgPct: 40, upr: 72, total: 32400, loss: 12960 },
    { rn: 'R-002', grade: 'Art Paper 90 GSM', w: 900, dia: 850, wt: 520, cond: 'Torn', dmgPct: 80, upr: 95, total: 49400, loss: 39520 },
    { rn: 'R-003', grade: 'Kraft Brown 120 GSM', w: 1200, dia: 900, wt: 680, cond: 'Wet/Torn', dmgPct: 60, upr: 58, total: 39440, loss: 23664 },
    { rn: 'R-004', grade: 'LDPE Film 200 Micron', w: 1500, dia: 600, wt: 320, cond: 'Torn', dmgPct: 100, upr: 145, total: 46400, loss: 46400 },
    { rn: 'R-005', grade: 'BOPP Film 25 Micron', w: 1200, dia: 700, wt: 280, cond: 'Wet', dmgPct: 30, upr: 188, total: 52640, loss: 15792 },
    { rn: 'R-006', grade: 'Maplitho 60 GSM', w: 800, dia: 750, wt: 380, cond: 'Good', dmgPct: 10, upr: 65, total: 24700, loss: 2470 },
    { rn: 'R-007', grade: 'Coated Duplex 350 GSM', w: 1000, dia: 850, wt: 560, cond: 'Torn', dmgPct: 70, upr: 82, total: 45920, loss: 32144 },
  ];

  items.forEach((item, i) => {
    const r = i + 4;
    set(r, 0, { value: item.rn, style: { textAlign: 'center' } });
    set(r, 1, { value: item.grade });
    set(r, 2, { value: item.w, style: { textAlign: 'right' } });
    set(r, 3, { value: item.dia, style: { textAlign: 'right' } });
    set(r, 4, { value: item.wt, style: { textAlign: 'right' } });
    set(r, 5, { value: item.cond, style: { textAlign: 'center', color: item.cond === 'Good' ? GREEN : RED } });
    set(r, 6, { value: item.dmgPct, style: { textAlign: 'right', color: RED, bold: true } });
    set(r, 7, { value: item.upr, style: { textAlign: 'right' } });
    set(r, 8, { value: item.total, style: { textAlign: 'right' }, numFormat: 'currency' });
    set(r, 9, { value: item.loss, style: { textAlign: 'right', bold: true, color: RED }, numFormat: 'currency' });
  });

  const sr = 4 + items.length;
  set(sr, 0, { value: 'Total Gross Loss', colSpan: 9, style: { bold: true, textAlign: 'right', bgColor: CREAM } });
  set(sr, 9, { value: items.reduce((s, x) => s + x.loss, 0), formula: `SUM(J5:J${sr})`, style: { bold: true, textAlign: 'right', bgColor: CREAM }, numFormat: 'currency' });
  set(sr + 1, 0, { value: 'Less', style: { color: RED, bold: true } });
  set(sr + 1, 1, { value: 'Excess: Rs 5,000/- Per Conveyance', colSpan: 8 });
  set(sr + 1, 9, { value: 5000, style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });
  set(sr + 2, 7, { value: 'Net Loss Assessed', colSpan: 2, style: { bold: true, textAlign: 'right' } });
  set(sr + 2, 9, { value: items.reduce((s, x) => s + x.loss, 0) - 5000, style: { bold: true, textAlign: 'right', color: MAROON }, numFormat: 'currency' });
  set(sr + 3, 7, { value: 'Rounded Off', colSpan: 2, style: { bold: true, textAlign: 'right', bgColor: CREAM } });
  set(sr + 3, 9, { value: Math.round(items.reduce((s, x) => s + x.loss, 0) - 5000), style: { bold: true, textAlign: 'right', bgColor: CREAM, color: MAROON }, numFormat: 'currency' });

  return {
    id: 'paper-' + Date.now(),
    name: 'Paper/Plastic Rolls',
    cells,
    colWidths: [60, 185, 75, 65, 70, 72, 68, 100, 90, 95],
    rowHeights: Array(sr + 6).fill(22),
    numRows: sr + 8,
    numCols: 10,
  };
}

// ─── ALCOHOL CARGO TEMPLATE ───────────────────────────────────────────────────
export function createAlcoholCargoSheet(): SheetData {
  const cells: Record<string, CellData> = {};
  const set = (r: number, c: number, d: CellData) => { cells[`${r}_${c}`] = d; };

  set(0, 0, { value: 'Assessment – Alcohol / Beverage Cargo', colSpan: 10, style: { bold: true, textAlign: 'center', bgColor: CREAM, fontSize: 14 } });
  set(1, 0, { value: 'Claimant:', style: { bold: true } });
  set(1, 1, { value: 'United Spirits Distribution Pvt. Ltd.', colSpan: 4 });
  set(1, 5, { value: 'TP / Permit No.:', style: { bold: true } });
  set(1, 6, { value: 'TP-2026-BOM-4521', colSpan: 3 });
  set(2, 0, { value: 'Invoice No.:', style: { bold: true } });
  set(2, 1, { value: 'USDPL/26/05/1823', colSpan: 2 });
  set(2, 5, { value: 'Vehicle No.:', style: { bold: true } });
  set(2, 6, { value: 'KA-01-AC-9988', colSpan: 3 });

  const hdrs = ['Brand', 'Type / Description', 'Pack Size', 'Damaged Cases', 'Damaged Bottles', 'MRP (Rs/Btl)', 'Excise Value', 'Assessed Loss', 'Remarks'];
  hdrs.forEach((h, ci) => set(3, ci, { value: h, style: { bold: true, textAlign: 'center', bgColor: CREAM, wrapText: true } }));

  const items = [
    { brand: 'Royal Stag', type: 'Indian Whisky 750ml', pack: '12 Btl/Case', dCases: 4, dBtl: 42, mrp: 380, excise: 12600, loss: 15960 },
    { brand: 'McDowell No.1', type: 'Indian Whisky 750ml', pack: '12 Btl/Case', dCases: 6, dBtl: 68, mrp: 295, excise: 14960, loss: 20092 },
    { brand: 'Old Monk', type: 'Dark Rum 750ml', pack: '12 Btl/Case', dCases: 3, dBtl: 28, mrp: 340, excise: 7280, loss: 9520 },
    { brand: 'Kingfisher Strong', type: 'Beer 650ml (Can)', pack: '24 Cans/Case', dCases: 10, dBtl: 205, mrp: 105, excise: 18450, loss: 21525 },
    { brand: 'Blenders Pride', type: 'Premium Whisky 750ml', pack: '12 Btl/Case', dCases: 2, dBtl: 18, mrp: 1350, excise: 18900, loss: 24300 },
    { brand: 'Signature Premier', type: 'Premium Whisky 750ml', pack: '12 Btl/Case', dCases: 1, dBtl: 9, mrp: 1680, excise: 11760, loss: 15120 },
    { brand: 'Bacardi White', type: 'White Rum 750ml', pack: '12 Btl/Case', dCases: 2, dBtl: 22, mrp: 880, excise: 14960, loss: 19360 },
  ];

  items.forEach((item, i) => {
    const r = i + 4;
    set(r, 0, { value: item.brand, style: { bold: true } });
    set(r, 1, { value: item.type });
    set(r, 2, { value: item.pack, style: { textAlign: 'center' } });
    set(r, 3, { value: item.dCases, style: { textAlign: 'center', color: RED, bold: true } });
    set(r, 4, { value: item.dBtl, style: { textAlign: 'center', color: RED, bold: true } });
    set(r, 5, { value: item.mrp, style: { textAlign: 'right' }, numFormat: 'currency' });
    set(r, 6, { value: item.excise, style: { textAlign: 'right' }, numFormat: 'currency' });
    set(r, 7, { value: item.loss, style: { textAlign: 'right', bold: true, color: RED }, numFormat: 'currency' });
    set(r, 8, { value: 'Assessed @ Excise + 10%' });
  });

  const sr = 4 + items.length;
  set(sr, 0, { value: 'Total Gross Loss', colSpan: 7, style: { bold: true, textAlign: 'right', bgColor: CREAM } });
  set(sr, 7, { value: items.reduce((s, x) => s + x.loss, 0), formula: `SUM(H5:H${sr})`, style: { bold: true, textAlign: 'right', bgColor: CREAM }, numFormat: 'currency' });
  set(sr + 1, 0, { value: 'Less', style: { color: RED, bold: true } });
  set(sr + 1, 1, { value: 'Excess: Rs 5,000/- Each Occurrence', colSpan: 6 });
  set(sr + 1, 7, { value: 5000, style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });
  set(sr + 2, 5, { value: 'Net Loss Assessed', colSpan: 2, style: { bold: true, textAlign: 'right' } });
  set(sr + 2, 7, { value: items.reduce((s, x) => s + x.loss, 0) - 5000, style: { bold: true, textAlign: 'right', color: MAROON }, numFormat: 'currency' });
  set(sr + 3, 5, { value: 'Rounded Off', colSpan: 2, style: { bold: true, textAlign: 'right', bgColor: CREAM } });
  set(sr + 3, 7, { value: Math.round(items.reduce((s, x) => s + x.loss, 0) - 5000), style: { bold: true, textAlign: 'right', bgColor: CREAM, color: MAROON }, numFormat: 'currency' });

  return {
    id: 'alcohol-' + Date.now(),
    name: 'Alcohol Cargo',
    cells,
    colWidths: [120, 185, 90, 80, 90, 80, 90, 95, 155],
    rowHeights: Array(sr + 6).fill(22),
    numRows: sr + 8,
    numCols: 9,
  };
}

// ─── NORMAL PACKAGES TEMPLATE ─────────────────────────────────────────────────
export function createNormalPackagesSheet(): SheetData {
  const cells: Record<string, CellData> = {};
  const set = (r: number, c: number, d: CellData) => { cells[`${r}_${c}`] = d; };

  set(0, 0, { value: 'Assessment – General Cargo / Normal Packages', colSpan: 10, style: { bold: true, textAlign: 'center', bgColor: CREAM, fontSize: 14 } });
  set(1, 0, { value: 'Claimant:', style: { bold: true } });
  set(1, 1, { value: 'Sunrise Trading Company', colSpan: 4 });
  set(1, 5, { value: 'Claim Ref.:', style: { bold: true } });
  set(1, 6, { value: 'STC/CLAIM/2026/078', colSpan: 3 });
  set(2, 0, { value: 'Invoice No.:', style: { bold: true } });
  set(2, 1, { value: 'STC/INV/2026/4412', colSpan: 2 });
  set(2, 5, { value: 'Vehicle No.:', style: { bold: true } });
  set(2, 6, { value: 'GJ-01-XY-6677', colSpan: 3 });

  const hdrs = ['Pkg No.', 'Description of Goods', 'Pkg Type', 'Invoiced Qty', 'Damaged Qty', 'Unit Price', 'Total Value', 'Damage %', 'Assessed Loss', 'Remarks'];
  hdrs.forEach((h, ci) => set(3, ci, { value: h, style: { bold: true, textAlign: 'center', bgColor: CREAM, wrapText: true } }));

  const items = [
    { pkg: 'P-001', desc: 'Electronic Components (Mixed Lot)', type: 'Carton', invQty: 50, dmgQty: 8, unit: 4500, total: 225000, dmgPct: 60, loss: 21600 },
    { pkg: 'P-002', desc: 'Automobile Spare Parts (Assorted)', type: 'Wooden Box', invQty: 20, dmgQty: 3, unit: 12000, total: 240000, dmgPct: 80, loss: 28800 },
    { pkg: 'P-003', desc: 'Textiles – Polyester Fabric (Rolls)', type: 'Bale', invQty: 30, dmgQty: 5, unit: 3800, total: 114000, dmgPct: 40, loss: 7600 },
    { pkg: 'P-004', desc: 'Pharmaceutical Products (OTC)', type: 'Carton', invQty: 100, dmgQty: 25, unit: 850, total: 85000, dmgPct: 100, loss: 21250 },
    { pkg: 'P-005', desc: 'Hardware – Fasteners & Fittings', type: 'Metal Box', invQty: 15, dmgQty: 2, unit: 6500, total: 97500, dmgPct: 30, loss: 3900 },
    { pkg: 'P-006', desc: 'Food Grains – Basmati Rice', type: 'Bag (50 Kg)', invQty: 200, dmgQty: 45, unit: 2900, total: 580000, dmgPct: 50, loss: 65250 },
    { pkg: 'P-007', desc: 'Stationery – Paper & Office Items', type: 'Carton', invQty: 40, dmgQty: 10, unit: 1200, total: 48000, dmgPct: 70, loss: 8400 },
    { pkg: 'P-008', desc: 'Plastic Household Articles', type: 'Carton', invQty: 60, dmgQty: 12, unit: 780, total: 46800, dmgPct: 90, loss: 8424 },
  ];

  items.forEach((item, i) => {
    const r = i + 4;
    const row1 = r + 1;
    set(r, 0, { value: item.pkg, style: { textAlign: 'center' } });
    set(r, 1, { value: item.desc });
    set(r, 2, { value: item.type, style: { textAlign: 'center' } });
    set(r, 3, { value: item.invQty, style: { textAlign: 'right' } });
    set(r, 4, { value: item.dmgQty, style: { textAlign: 'right', color: RED, bold: true } });
    set(r, 5, { value: item.unit, style: { textAlign: 'right' }, numFormat: 'currency' });
    set(r, 6, { value: item.total, formula: `D${row1}*F${row1}`, style: { textAlign: 'right' }, numFormat: 'currency' });
    set(r, 7, { value: item.dmgPct, style: { textAlign: 'right', color: RED } });
    set(r, 8, { value: item.loss, formula: `G${row1}*H${row1}/100`, style: { textAlign: 'right', bold: true, color: RED }, numFormat: 'currency' });
    set(r, 9, { value: 'Physical verification done' });
  });

  const sr = 4 + items.length;
  set(sr, 0, { value: 'Total Gross Loss', colSpan: 8, style: { bold: true, textAlign: 'right', bgColor: CREAM } });
  set(sr, 8, { value: items.reduce((s, x) => s + x.loss, 0), formula: `SUM(I5:I${sr})`, style: { bold: true, textAlign: 'right', bgColor: CREAM }, numFormat: 'currency' });
  set(sr + 1, 0, { value: 'Less', style: { color: RED, bold: true } });
  set(sr + 1, 1, { value: 'Cash Discount @ 0%', colSpan: 7 });
  set(sr + 1, 8, { value: 0, style: { textAlign: 'right' }, numFormat: 'currency' });
  set(sr + 2, 0, { value: 'Less', style: { color: RED, bold: true } });
  set(sr + 2, 1, { value: 'Excess: Rs 5,000/- Each Occurrence', colSpan: 7 });
  set(sr + 2, 8, { value: 5000, style: { bold: true, textAlign: 'right' }, numFormat: 'currency' });
  set(sr + 3, 6, { value: 'Net Loss Assessed', colSpan: 2, style: { bold: true, textAlign: 'right' } });
  set(sr + 3, 8, { value: items.reduce((s, x) => s + x.loss, 0) - 5000, style: { bold: true, textAlign: 'right', color: MAROON }, numFormat: 'currency' });
  set(sr + 4, 6, { value: 'Rounded Off', colSpan: 2, style: { bold: true, textAlign: 'right', bgColor: CREAM } });
  set(sr + 4, 8, { value: Math.round(items.reduce((s, x) => s + x.loss, 0) - 5000), formula: `ROUND(I${sr + 4},0)`, style: { bold: true, textAlign: 'right', bgColor: CREAM, color: MAROON }, numFormat: 'currency' });

  return {
    id: 'packages-' + Date.now(),
    name: 'Normal Packages',
    cells,
    colWidths: [60, 210, 80, 75, 75, 80, 80, 65, 90, 140],
    rowHeights: Array(sr + 8).fill(22),
    numRows: sr + 10,
    numCols: 10,
  };
}

// ─── BUILT-IN TEMPLATE REGISTRY ──────────────────────────────────────────────
export const BUILTIN_TEMPLATES: { name: string; create: () => SheetData }[] = [
  { name: 'Ceramic Tiles',    create: createCeramicSheet },
  { name: 'Old Machine',      create: createOldMachineSheet },
  { name: 'Paper/Plastic Rolls', create: createPaperRollsSheet },
  { name: 'Alcohol Cargo',    create: createAlcoholCargoSheet },
  { name: 'Normal Packages',  create: createNormalPackagesSheet },
];

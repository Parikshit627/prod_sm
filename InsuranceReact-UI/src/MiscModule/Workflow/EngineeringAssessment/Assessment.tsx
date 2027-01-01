import React, {
  useState,
  useCallback,
  useEffect,
  useRef,
  useReducer,
  lazy,
  Suspense,
  startTransition,
} from "react";
import { Toaster, toast } from "sonner";
import { CellGrid } from "./CellGrid";
import {
  createBlankSheet,
  BUILTIN_TEMPLATES,
  type SheetData,
  type CellData,
  type CellStyle,
} from "./lib/ceramicTemplate";
import { importExcel, exportExcel } from "./lib/excelIO";
import { parseExcelHtml, parseTsv } from "./lib/pasteParser";
import { miscEngineeringService } from "../../services/misc-engineering-service";
import { fireAssessmentService } from "../../services/fire-assessment-service";
import { fireSurveyService } from "../../services/fire-survey-service";
import { useDispatch as useReduxDispatch } from "react-redux"; //abhi
import { incrementStatusRefreshTrigger } from "../../../store/slices/miscIntimationSlice"; //abhi

const SyncfusionCanvas = lazy(() => import("./SyncfusionCanvas"));

// ─── Font import ─────────────────────────────────────────────────────────────
if (typeof document !== "undefined") {
  if (!document.querySelector('link[href*="fonts.googleapis.com"]')) {
    const fontLink = document.createElement("link");
    fontLink.rel = "stylesheet";
    fontLink.href =
      "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap";
    document.head.appendChild(fontLink);
  }

  if (!document.querySelector('meta[name="viewport"]')) {
    const m = document.createElement("meta");
    m.name = "viewport";
    m.content = "width=device-width, initial-scale=1, maximum-scale=5";
    document.head.appendChild(m);
  }

  if (!document.getElementById("sm-print-css")) {
    const s = document.createElement("style");
    s.id = "sm-print-css";
    s.textContent = `
@media print {
  * { visibility: hidden !important; margin: 0 !important; padding: 0 !important; }
  #sm-print-canvas,
  #sm-print-canvas * { visibility: visible !important; }
  #sm-print-canvas {
    position: fixed !important; left: 0 !important; top: 0 !important;
    width: 297mm !important; height: 210mm !important;
    transform: none !important; box-shadow: none !important;
    background: #fff !important; overflow: hidden !important;
    padding: 5mm !important;
    display: flex !important; flex-direction: column !important;
  }
  #sm-print-canvas .sm-grid-scroll {
    overflow: visible !important; max-height: none !important; max-width: none !important;
  }
  #sm-print-canvas .sm-grid-scroll::-webkit-scrollbar,
  #sm-print-canvas *::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }
  @page { size: A4 landscape; margin: 0; }
}
.sm-viewport::-webkit-scrollbar { width: 7px; height: 7px; }
.sm-viewport::-webkit-scrollbar-track { background: #dde2e6; border-radius: 4px; }
.sm-viewport::-webkit-scrollbar-thumb { background: #aab8bf; border-radius: 4px; }
.sm-viewport::-webkit-scrollbar-thumb:hover { background: #8f9ea8; }
.sm-viewport::-webkit-scrollbar-corner { background: #dde2e6; }`;
    document.head.appendChild(s);
  }
}

// ─── Design tokens ─────────────────────────────────────────────────────────────
const C = {
  navy900: "#0a1f33",
  navy800: "#102c47",
  navy700: "#1b3f5e",
  brass: "#c08a3e",
  brassLight: "#e6c685",
  brassDark: "#8f6526",
  paper: "#fbfaf5",
  desk: "#dde2e6",
  line: "#d6dde1",
  lineStrong: "#aab8bf",
  ink: "#152230",
  muted: "#5c6b75",
  ok: "#2f7d5b",
  warn: "#a8552c",
  err: "#c0392b",
  headBg: "#eef1f2",
};

// ─── Template Store ───────────────────────────────────────────────────────────
const TMPL_KEY = "sm-templates-v1";
interface SavedTemplate {
  name: string;
  sheet: SheetData;
  savedAt: string;
}
function loadSavedTemplates(): SavedTemplate[] {
  try {
    return JSON.parse(localStorage.getItem(TMPL_KEY) || "[]");
  } catch {
    return [];
  }
}
function persistSavedTemplates(t: SavedTemplate[]) {
  try {
    localStorage.setItem(TMPL_KEY, JSON.stringify(t));
  } catch {
    /**/
  }
}

const A4W = Math.round(297 * 3.7795);
const A4H = Math.round(210 * 3.7795);
const SAFE = Math.round(5 * 3.7795);
const A4_CW = A4W - 2 * SAFE;
const A4_CH = A4H - 2 * SAFE;

function makeColWidths(numCols: number): number[] {
  const base = Math.floor(A4_CW / numCols);
  const rem = A4_CW - base * numCols;
  return Array(numCols)
    .fill(0)
    .map((_, i) => (i === numCols - 1 ? base + rem : base));
}

const DENSITY_CFG = {
  compact: { rowH: 16, numCols: 14, numRows: Math.floor(A4_CH / 16) },
  standard: { rowH: 22, numCols: 12, numRows: Math.floor(A4_CH / 22) },
  comfortable: { rowH: 30, numCols: 10, numRows: Math.floor(A4_CH / 30) },
} as const;

type ToolMode = "custom" | "syncfusion";

interface AppState {
  sheets: SheetData[];
  activeIdx: number;
  selRow: number;
  selCol: number;
  editing: boolean;
  editVal: string;
  zoom: number;
  density: "compact" | "standard" | "comfortable";
  activeSample: string | null;
  dirty: boolean;
  assessOpen: boolean;
  loading: boolean;
}

type Action =
  | { type: "DONE_LOADING" }
  | { type: "SELECT"; row: number; col: number }
  | { type: "START_EDIT"; init?: string }
  | { type: "EDIT_CHANGE"; val: string }
  | { type: "COMMIT"; val: string }
  | { type: "CANCEL" }
  | { type: "NAVIGATE"; dr: number; dc: number }
  | { type: "ADD_SHEET" }
  | { type: "DELETE_SHEET"; idx: number }
  | { type: "RENAME_SHEET"; idx: number; name: string }
  | { type: "SWITCH"; idx: number }
  | { type: "SET_ZOOM"; zoom: number }
  | { type: "SET_DENSITY"; d: AppState["density"] }
  | { type: "FORMAT"; style: CellStyle }
  | { type: "TOGGLE_ASSESS" }
  | { type: "SET_DIRTY" }
  | {
      type: "LOAD_SHEETS";
      sheets: SheetData[];
      sample?: string;
      setActiveIdx?: number;
    }
  | { type: "RESIZE_COL"; col: number; width: number }
  | { type: "RESIZE_ROW"; row: number; height: number }
  | {
      type: "PASTE_CELLS";
      cells: Record<string, CellData>;
      startRow: number;
      startCol: number;
    }
  | { type: "INSERT_ROW"; row: number; where: "above" | "below" }
  | { type: "DELETE_ROW"; row: number }
  | { type: "INSERT_COL"; col: number; where: "left" | "right" }
  | { type: "DELETE_COL"; col: number }
  | {
      type: "SET_SPAN";
      row: number;
      col: number;
      rowSpan: number;
      colSpan: number;
    }
  | {
      type: "APPLY_BORDER";
      row: number;
      col: number;
      border: "none" | "box" | "thick" | undefined;
    }
  | { type: "DUPLICATE_SHEET" }
  | { type: "RESTORE_STATE"; state: AppState };

const UNDOABLE_ACTIONS = new Set<Action["type"]>([
  "COMMIT",
  "FORMAT",
  "LOAD_SHEETS",
  "RESIZE_COL",
  "RESIZE_ROW",
  "PASTE_CELLS",
  "INSERT_ROW",
  "DELETE_ROW",
  "INSERT_COL",
  "DELETE_COL",
  "SET_SPAN",
  "APPLY_BORDER",
  "ADD_SHEET",
  "DELETE_SHEET",
  "RENAME_SHEET",
  "SET_DENSITY",
  "DUPLICATE_SHEET",
]);

const {
  numCols: STD_COLS,
  numRows: STD_ROWS,
  rowH: STD_ROW_H,
} = DENSITY_CFG.standard;

const initial: AppState = {
  sheets: [createBlankSheet("Sheet 1", STD_COLS, STD_ROWS)],
  activeIdx: 0,
  selRow: 0,
  selCol: 0,
  editing: false,
  editVal: "",
  zoom: 100,
  density: "standard",
  activeSample: null,
  dirty: false,
  assessOpen: false,
  loading: true,
};

function reducer(st: AppState, act: Action): AppState {
  const active = st.sheets[st.activeIdx];
  switch (act.type) {
    case "DONE_LOADING":
      return { ...st, loading: false };
    case "SELECT":
      return { ...st, selRow: act.row, selCol: act.col, editing: false };
    case "START_EDIT": {
      const cell = active?.cells[`${st.selRow}_${st.selCol}`];
      const init =
        act.init ??
        (cell?.formula ? "=" + cell.formula : String(cell?.value ?? ""));
      return { ...st, editing: true, editVal: init };
    }
    case "EDIT_CHANGE":
      return { ...st, editVal: act.val };
    case "COMMIT": {
      if (!active) return { ...st, editing: false };
      const key = `${st.selRow}_${st.selCol}`;
      const raw = act.val.trim();
      let patch: Partial<CellData> = {};
      if (!raw) patch = { value: undefined, formula: undefined };
      else if (raw.startsWith("="))
        patch = { formula: raw.slice(1), value: undefined };
      else {
        const n = Number(raw.replace(/,/g, ""));
        patch = { value: isFinite(n) ? n : raw, formula: undefined };
      }
      const cells = {
        ...active.cells,
        [key]: { ...(active.cells[key] ?? {}), ...patch },
      };
      return {
        ...st,
        sheets: st.sheets.map((s, i) =>
          i === st.activeIdx ? { ...s, cells } : s,
        ),
        editing: false,
        dirty: true,
      };
    }
    case "CANCEL":
      return { ...st, editing: false };
    case "NAVIGATE": {
      if (!active) return st;
      const nr = Math.max(0, Math.min(active.numRows - 1, st.selRow + act.dr));
      const nc = Math.max(0, Math.min(active.numCols - 1, st.selCol + act.dc));
      return { ...st, selRow: nr, selCol: nc, editing: false };
    }
    case "ADD_SHEET": {
      const cfg = DENSITY_CFG[st.density];
      const s = createBlankSheet(
        "Sheet " + (st.sheets.length + 1),
        cfg.numCols,
        cfg.numRows,
      );
      return {
        ...st,
        sheets: [...st.sheets, s],
        activeIdx: st.sheets.length,
        dirty: true,
        selRow: 0,
        selCol: 0,
      };
    }
    case "DELETE_SHEET": {
      if (st.sheets.length <= 1) return st;
      const sheets = st.sheets.filter((_, i) => i !== act.idx);
      return {
        ...st,
        sheets,
        activeIdx: Math.min(act.idx, sheets.length - 1),
        dirty: true,
        selRow: 0,
        selCol: 0,
      };
    }
    case "RENAME_SHEET":
      return {
        ...st,
        sheets: st.sheets.map((s, i) =>
          i === act.idx ? { ...s, name: act.name } : s,
        ),
      };
    case "SWITCH":
      return {
        ...st,
        activeIdx: act.idx,
        selRow: 0,
        selCol: 0,
        editing: false,
      };
    case "SET_ZOOM":
      return { ...st, zoom: Math.max(50, Math.min(200, act.zoom)) };
    case "SET_DENSITY": {
      const cfg = DENSITY_CFG[act.d];
      const cw = makeColWidths(cfg.numCols);
      const sheets = st.sheets.map((s) => ({
        ...s,
        numRows: cfg.numRows,
        numCols: cfg.numCols,
        rowHeights: Array(cfg.numRows).fill(cfg.rowH),
        colWidths: cw,
      }));
      return { ...st, density: act.d, sheets };
    }
    case "FORMAT": {
      if (!active) return st;
      const key = `${st.selRow}_${st.selCol}`;
      const ex = active.cells[key] ?? {};
      const cells = {
        ...active.cells,
        [key]: { ...ex, style: { ...(ex.style ?? {}), ...act.style } },
      };
      return {
        ...st,
        sheets: st.sheets.map((s, i) =>
          i === st.activeIdx ? { ...s, cells } : s,
        ),
        dirty: true,
      };
    }
    case "TOGGLE_ASSESS":
      return { ...st, assessOpen: !st.assessOpen };
    case "SET_DIRTY":
      return { ...st, dirty: true };
    case "LOAD_SHEETS":
      return {
        ...st,
        sheets: act.sheets,
        activeIdx: act.setActiveIdx ?? 0,
        selRow: 0,
        selCol: 0,
        editing: false,
        dirty: false,
        activeSample: act.sample ?? null,
      };
    case "RESIZE_COL": {
      if (!active) return st;
      const colWidths = active.colWidths.map((w, i) =>
        i === act.col ? Math.max(18, act.width) : w,
      );
      return {
        ...st,
        sheets: st.sheets.map((s, i) =>
          i === st.activeIdx ? { ...s, colWidths } : s,
        ),
        dirty: true,
      };
    }
    case "RESIZE_ROW": {
      if (!active) return st;
      const rowHeights = active.rowHeights.map((h, i) =>
        i === act.row ? Math.max(12, act.height) : h,
      );
      return {
        ...st,
        sheets: st.sheets.map((s, i) =>
          i === st.activeIdx ? { ...s, rowHeights } : s,
        ),
        dirty: true,
      };
    }
    case "PASTE_CELLS": {
      if (!active) return st;
      const { cells: pasted, startRow, startCol } = act;
      const newCells = { ...active.cells };
      for (const [relKey, cell] of Object.entries(pasted)) {
        const [rr, rc] = relKey.split("_").map(Number);
        newCells[`${startRow + rr}_${startCol + rc}`] = {
          ...(newCells[`${startRow + rr}_${startCol + rc}`] ?? {}),
          ...cell,
        };
      }
      return {
        ...st,
        sheets: st.sheets.map((s, i) =>
          i === st.activeIdx ? { ...s, cells: newCells } : s,
        ),
        dirty: true,
      };
    }
    case "INSERT_ROW": {
      if (!active) return st;
      const at = act.where === "below" ? act.row + 1 : act.row;
      const newCells: Record<string, CellData> = {};
      for (const [k, cell] of Object.entries(active.cells)) {
        const [r, c] = k.split("_").map(Number);
        newCells[r >= at ? `${r + 1}_${c}` : k] = cell;
      }
      const rh = [
        ...active.rowHeights.slice(0, at),
        active.rowHeights[at] ?? STD_ROW_H,
        ...active.rowHeights.slice(at),
      ];
      return {
        ...st,
        sheets: st.sheets.map((s, i) =>
          i === st.activeIdx
            ? { ...s, cells: newCells, rowHeights: rh, numRows: s.numRows + 1 }
            : s,
        ),
        selRow: at,
        selCol: st.selCol,
        dirty: true,
      };
    }
    case "DELETE_ROW": {
      if (!active || active.numRows <= 1) return st;
      const r0 = act.row;
      const newCells: Record<string, CellData> = {};
      for (const [k, cell] of Object.entries(active.cells)) {
        const [r, c] = k.split("_").map(Number);
        if (r === r0) continue;
        newCells[r > r0 ? `${r - 1}_${c}` : k] = cell;
      }
      const rh = active.rowHeights.filter((_, i) => i !== r0);
      return {
        ...st,
        sheets: st.sheets.map((s, i) =>
          i === st.activeIdx
            ? { ...s, cells: newCells, rowHeights: rh, numRows: s.numRows - 1 }
            : s,
        ),
        selRow: Math.max(0, Math.min(st.selRow, active.numRows - 2)),
        dirty: true,
      };
    }
    case "INSERT_COL": {
      if (!active) return st;
      const at = act.where === "right" ? act.col + 1 : act.col;
      const newCells: Record<string, CellData> = {};
      for (const [k, cell] of Object.entries(active.cells)) {
        const [r, c] = k.split("_").map(Number);
        newCells[c >= at ? `${r}_${c + 1}` : k] = cell;
      }
      const defW = active.colWidths[at] ?? 84;
      const cw = [
        ...active.colWidths.slice(0, at),
        defW,
        ...active.colWidths.slice(at),
      ];
      return {
        ...st,
        sheets: st.sheets.map((s, i) =>
          i === st.activeIdx
            ? { ...s, cells: newCells, colWidths: cw, numCols: s.numCols + 1 }
            : s,
        ),
        selRow: st.selRow,
        selCol: at,
        dirty: true,
      };
    }
    case "DELETE_COL": {
      if (!active || active.numCols <= 1) return st;
      const c0 = act.col;
      const newCells: Record<string, CellData> = {};
      for (const [k, cell] of Object.entries(active.cells)) {
        const [r, c] = k.split("_").map(Number);
        if (c === c0) continue;
        newCells[c > c0 ? `${r}_${c - 1}` : k] = cell;
      }
      const cw = active.colWidths.filter((_, i) => i !== c0);
      return {
        ...st,
        sheets: st.sheets.map((s, i) =>
          i === st.activeIdx
            ? { ...s, cells: newCells, colWidths: cw, numCols: s.numCols - 1 }
            : s,
        ),
        selCol: Math.max(0, Math.min(st.selCol, active.numCols - 2)),
        dirty: true,
      };
    }
    case "SET_SPAN": {
      if (!active) return st;
      const key = `${act.row}_${act.col}`;
      const ex = active.cells[key] ?? {};
      const cells = {
        ...active.cells,
        [key]: {
          ...ex,
          rowSpan: act.rowSpan > 1 ? act.rowSpan : undefined,
          colSpan: act.colSpan > 1 ? act.colSpan : undefined,
        },
      };
      return {
        ...st,
        sheets: st.sheets.map((s, i) =>
          i === st.activeIdx ? { ...s, cells } : s,
        ),
        dirty: true,
      };
    }
    case "APPLY_BORDER": {
      if (!active) return st;
      const key = `${act.row}_${act.col}`;
      const ex = active.cells[key] ?? {};
      const newStyle = { ...(ex.style ?? {}), border: act.border };
      if (act.border === undefined) delete newStyle.border;
      const cells = { ...active.cells, [key]: { ...ex, style: newStyle } };
      return {
        ...st,
        sheets: st.sheets.map((s, i) =>
          i === st.activeIdx ? { ...s, cells } : s,
        ),
        dirty: true,
      };
    }
    case "DUPLICATE_SHEET": {
      if (!active) return st;
      const dup: SheetData = {
        ...JSON.parse(JSON.stringify(active)),
        id: "sheet-" + Date.now(),
        name: active.name + " (copy)",
      };
      const sheets = [
        ...st.sheets.slice(0, st.activeIdx + 1),
        dup,
        ...st.sheets.slice(st.activeIdx + 1),
      ];
      return {
        ...st,
        sheets,
        activeIdx: st.activeIdx + 1,
        selRow: 0,
        selCol: 0,
        dirty: true,
      };
    }
    case "RESTORE_STATE":
      return { ...act.state, loading: false, editing: false, editVal: "" };
    default:
      return st;
  }
}

// ─── Assessment Types & Formatting ──────────────────────────────────────────
export interface EngineeringAssessmentValues {
  cost: number;
  insurance: number;
  freight: number;
  freightOthers: number;
  excessPercent: number;
  minimumExcess: number;
  grossLoss: number;
  valuationLossInput: number;
  salvage: number;
  charges: number;
  otherDeductible: number;
  lossType: string;
  excessBase: "claim" | "si";
  depMethod: string;
  salvageMethod: string;
  lossMinMethod: string;
  averageClauseMode: "Applicable" | "Waived" | "Adequate";
  otherDeductionType: string;
  notes: string;
}

export const defaultAssessmentValues: EngineeringAssessmentValues = {
  cost: 0,
  insurance: 0,
  freight: 0,
  freightOthers: 0,
  excessPercent: 0,
  minimumExcess: 0,
  grossLoss: 0,
  valuationLossInput: 0,
  salvage: 0,
  charges: 0,
  otherDeductible: 0,
  lossType: "Reinstatement",
  excessBase: "claim",
  depMethod: "Age Wise",
  salvageMethod: "By Quotation",
  lossMinMethod: "Loss Minimisation",
  averageClauseMode: "Applicable",
  otherDeductionType: "Substandard",
  notes:
    "Indemnity assessed is based on the material facts available till date, subject to the policy terms and conditions.",
};

function fmtIN(num: number): string {
  const abs = Math.abs(Math.round((num + Number.EPSILON) * 100) / 100);
  const [ip, dp] = abs.toFixed(2).split(".");
  let fmt = ip.length <= 3 ? ip : "";
  if (ip.length > 3) {
    const last3 = ip.slice(-3);
    let rem = ip.slice(0, -3);
    const groups: string[] = [];
    while (rem.length > 0) {
      groups.unshift(rem.slice(-2));
      rem = rem.slice(0, -2);
    }
    fmt = groups.join(",") + "," + last3;
  }
  return (num < 0 ? "-" : "") + fmt + "." + dp;
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function convertHundreds(n: number): string {
  let str = "";
  if (n > 99) {
    str += ONES[Math.floor(n / 100)] + " Hundred ";
    n %= 100;
  }
  if (n > 19) {
    str += TENS[Math.floor(n / 10)] + " ";
    n %= 10;
  }
  if (n > 0) {
    str += ONES[n] + " ";
  }
  return str.trim();
}

function numberToIndianWords(num: number): string {
  if (num === 0) return "Zero";
  const isNegative = num < 0;
  num = Math.abs(num);
  const rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);
  let words = "";
  if (rupees === 0) {
    words = "Zero";
  } else {
    const crore = Math.floor(rupees / 10000000);
    const lakh = Math.floor((rupees % 10000000) / 100000);
    const thousand = Math.floor((rupees % 100000) / 1000);
    const hundred = rupees % 1000;
    if (crore > 0) words += convertHundreds(crore) + " Crore ";
    if (lakh > 0) words += convertHundreds(lakh) + " Lakh ";
    if (thousand > 0) words += convertHundreds(thousand) + " Thousand ";
    if (hundred > 0) words += convertHundreds(hundred);
  }
  words = words.trim();
  if (isNegative) words = "Minus " + words;
  if (paise > 0) words += " and " + convertHundreds(paise) + " Paise";
  return words;
}

function NInput({
  value,
  onChange,
  right,
  center,
  isPercent,
  className,
  ariaLabel,
  style,
  onCommit,
  disabled,
}: {
  value: number;
  onChange: (v: number) => void;
  right?: boolean;
  center?: boolean;
  isPercent?: boolean;
  className?: string;
  ariaLabel?: string;
  style?: React.CSSProperties;
  onCommit?: () => void;
  disabled?: boolean;
}) {
  const [local, setLocal] = useState<string>(
    isPercent ? value.toFixed(2) : fmtIN(value),
  );
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setLocal(isPercent ? value.toFixed(2) : fmtIN(value));
    }
  }, [value, focused, isPercent]);

  const commit = () => {
    const n = parseFloat(local.replace(/,/g, "").trim());
    const v = Number.isFinite(n) ? n : 0;
    setLocal(isPercent ? v.toFixed(2) : fmtIN(v));
    onChange(v);
    setFocused(false);
    if (onCommit) onCommit();
  };

  return (
    <input
      aria-label={ariaLabel}
      autoComplete="off"
      inputMode="decimal"
      disabled={disabled}
      className={className || "inputLike"}
      style={{
        width: "100%",
        height: "100%",
        border: 0,
        outline: "none",
        background: focused ? "rgba(52, 152, 219, 0.08)" : "transparent",
        boxShadow: focused ? "inset 0 0 0 2px #3498db" : "none",
        font: "inherit",
        fontWeight: 700,
        fontSize: "16px",
        color: "#1a2a3a",
        textAlign: center ? "center" : right ? "right" : "left",
        padding: 0,
        margin: 0,
        borderRadius: 2,
        transition: "background-color 0.15s, box-shadow 0.15s, color 0.15s",
        ...style,
      }}
      value={local}
      onFocus={(e) => {
        setFocused(true);
        e.target.select();
      }}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          (e.target as HTMLInputElement).blur();
        }
        if (e.key === "Escape") {
          setLocal(isPercent ? value.toFixed(2) : fmtIN(value));
          (e.target as HTMLInputElement).blur();
        }
      }}
    />
  );
}

// ─── AssessmentPanel Component ───────────────────────────────────────────────
function InternalAssessmentPanel({
  open,
  vals,
  onUpdate,
  dataIsReal,
  readOnly,
  printMode = false,
  moduleLabel = "Engineering Insurance Loss Assessment",
}: {
  open: boolean;
  vals: EngineeringAssessmentValues;
  onUpdate: (patch: Partial<EngineeringAssessmentValues>) => void;
  dataIsReal: boolean;
  readOnly?: boolean;
  printMode?: boolean;
  moduleLabel?: string;
}) {
  const [confirmedFields, setConfirmedFields] = useState<
    Record<string, boolean>
  >({});

  const markConfirmed = useCallback((fieldKey: string) => {
    setConfirmedFields((prev) => ({ ...prev, [fieldKey]: true }));
  }, []);

  const cif = vals.insurance + vals.freight + vals.freightOthers;
  const averagePercent = cif !== 0 ? (vals.cost / cif) * 100 : 0;
  const subtotal =
    vals.grossLoss - vals.valuationLossInput - vals.salvage + vals.charges;

  let averageClauseDeduction = 0;
  if (vals.averageClauseMode === "Applicable" && cif > vals.cost) {
    averageClauseDeduction = subtotal * (1 - vals.cost / cif);
  }

  const afterAverage = subtotal - averageClauseDeduction;
  const isClaimBase = vals.excessBase === "claim";
  const excessBaseAmount = isClaimBase ? afterAverage : vals.cost;
  const excessAmount = excessBaseAmount * (vals.excessPercent / 100);
  const excessDeduction = Math.max(excessAmount, vals.minimumExcess);
  const netAssessment = afterAverage - excessDeduction - vals.otherDeductible;

  let cifBgClass = "bgLightYellow";
  if (cif > vals.cost) {
    cifBgClass = "bgLightRed";
  } else if (cif < vals.cost) {
    cifBgClass = "bgLightGreen";
  }

  //const isFieldConfirmed = (fieldKey: string) => dataIsReal || confirmedFields[fieldKey];
  const isFieldConfirmed = (fieldKey: string) =>
    printMode || dataIsReal || confirmedFields[fieldKey];

  return (
    <>
      <style>{`
        .sm-eng-sheet {
          --section1-bg: #eef3f9;
          --section1-hover: #e1e8f2;
          --section2-bg: #fefcf8;
          --section2-hover: #fbf5e8;
          font-family: 'Arial Narrow', 'Arial', sans-serif;
          font-weight: 700;
        }

        .sm-eng-sheet .wrap {
          width: 100%;
          margin: 0 auto;
          display: flex;
          align-items: stretch;
        }

        .sm-eng-sheet .separator-bar {
          flex: 0 0 90px;
          align-self: flex-start;
          height: 254px;
          background-color: #ffffff;
          background-image: linear-gradient(180deg, transparent 0, transparent 5px, #c8cdd4 5px, #c8cdd4 8px, transparent 8px, transparent 14px);
          background-repeat: repeat-y;
          background-position: center top;
          background-size: 2px 14px;
          border-left: 1.5px solid #c8cdd4;
          border-right: 1.5px solid #c8cdd4;
        }

        .sm-eng-sheet .table-frame {
          overflow: hidden;
          border-radius: 4px;
          border: 1px solid #d5dbe3;
          background: #ffffff;
          align-self: flex-start;
        }
        .sm-eng-sheet .table-frame.sheet-left { flex: 0 0 394px; }
        .sm-eng-sheet .table-frame.sheet-right { flex: 1 1 436px; }

        .sm-eng-sheet table.sheet {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
          background: #ffffff;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: -0.1px;
          font-family: 'Arial Narrow', 'Arial', sans-serif;
        }

        .sm-eng-sheet .sheet-left colgroup col:nth-child(1) { width: 100px; }
        .sm-eng-sheet .sheet-left colgroup col:nth-child(2) { width: 14px; }
        .sm-eng-sheet .sheet-left colgroup col:nth-child(3) { width: 120px; }
        .sm-eng-sheet .sheet-left colgroup col:nth-child(4) { width: 14px; }
        .sm-eng-sheet .sheet-left colgroup col:nth-child(5) { width: 78px; }
        .sm-eng-sheet .sheet-left colgroup col:nth-child(6) { width: 68px; }

        .sm-eng-sheet .sheet-right colgroup col:nth-child(1) { width: 28px; }
        .sm-eng-sheet .sheet-right colgroup col:nth-child(2) { width: 144px; }
        .sm-eng-sheet .sheet-right colgroup col:nth-child(3) { width: 130px; }
        .sm-eng-sheet .sheet-right colgroup col:nth-child(4) { width: 14px; }
        .sm-eng-sheet .sheet-right colgroup col:nth-child(5) { width: 120px; }

        .sm-eng-sheet .sheet td {
          border: 1px solid #dee3ea;
          height: 28px;
          padding: 0 2px;
          vertical-align: middle;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.2;
          transition: background-color 0.25s ease, box-shadow 0.2s ease;
          position: relative;
        }

        .sm-eng-sheet .sheet-left td { background-color: var(--section1-bg); }
        .sm-eng-sheet .sheet-right td { background-color: var(--section2-bg); }

        .sm-eng-sheet .topBlue {
          background: linear-gradient(180deg, #1f6996 0%, #1a5f8a 100%) !important;
          font-weight: 700; font-size: 15px; color: #fff; text-align: left; padding-left: 6px;
          border-color: #165278 !important; text-shadow: 0 1px 2px rgba(0,0,0,0.15);
        }
        .sm-eng-sheet .topCream {
          background: linear-gradient(180deg, #f5e6c8 0%, #eedbb0 100%) !important;
          font-weight: 700; font-size: 13px; color: #3d2e0a; text-align: center; border-color: #d4bf8a !important;
        }
        .sm-eng-sheet .topCream.rightAlign { text-align: right !important; padding-right: 8px; }
        .sm-eng-sheet .topPeach {
          background: linear-gradient(180deg, #fde8d5 0%, #f9d9be 100%) !important;
          font-weight: 700; font-size: 17px; color: #3d1f08; text-align: right; padding-right: 8px; border-color: #e8c8a8 !important;
        }

        .sm-eng-sheet .label {
          font-weight: 700; font-size: 12px; color: #1e3648; background: var(--section1-bg) !important;
          padding-left: 7px; letter-spacing: -0.2px; white-space: normal; line-height: 1.15;
        }
        .sm-eng-sheet .labelRight {
          font-weight: 700; font-size: 12px; color: #1e3648; background: var(--section2-bg) !important; padding-left: 7px;
        }
        .sm-eng-sheet .colon { text-align: center; font-weight: 800; font-size: 16px; color: #1a2a3a; padding: 0 1px !important; }

        .sm-eng-sheet .valBox {
          background: #fffef9 !important; font-weight: 700; font-size: 17px; text-align: right;
          padding-right: 2px !important; border: 1.5px solid #d5dbe3 !important; border-radius: 2px;
        }
        .sm-eng-sheet .valBoxCream { background: #fff5d6 !important; }

        .sm-eng-sheet .resultBlue { font-weight: 700; color: #0b2f8a; font-size: 17px; text-align: right; padding-right: 2px !important; }
        .sm-eng-sheet .resultCream { background: #fff5d6 !important; }
        .sm-eng-sheet .resultRed { font-weight: 700; color: #b5302a; font-size: 17px; text-align: right; padding-right: 2px !important; }
        .sm-eng-sheet .resultGreen { font-weight: 700; color: #277a32; font-size: 17px; text-align: right; padding-right: 2px !important; }
        .sm-eng-sheet .resultGold { font-weight: 700; color: #8a6d00; font-size: 17px; text-align: right; padding-right: 2px !important; }

        .sm-eng-sheet .boxedSumInsured { border: 2.5px solid #1a5f8a !important; background: #dceeff !important; border-radius: 3px; font-size: 17px; font-weight: 700; text-align: right; padding-right: 2px !important; }
        .sm-eng-sheet .boxedGrossLoss { border: 2.5px solid #e8c8a8 !important; background: #fefaf5 !important; border-radius: 3px; font-size: 17px; font-weight: 700; text-align: right; padding-right: 2px !important; }
        .sm-eng-sheet .boxedSubtotal { border: 2.5px solid #277a32 !important; background: #f0fff0 !important; border-radius: 3px; font-size: 17px; font-weight: 700; text-align: right; padding-right: 2px !important; color: #0b2f8a; }

        .sm-eng-sheet .bgLightRed { background: #ffe0e0 !important; }
        .sm-eng-sheet .bgLightGreen { background: #e0ffe0 !important; }
        .sm-eng-sheet .bgLightYellow { background: #fffde4 !important; }

        .sm-eng-sheet .basisBlack { border: 2.5px solid #1a5f8a !important; font-weight: 700; font-size: 12px; background: #f6f9fc !important; border-radius: 3px; padding: 1px 4px; }
        .sm-eng-sheet .basisRed { border: 2.5px solid #c0392b !important; font-weight: 700; font-size: 12px; background: #f6f9fc !important; border-radius: 3px; padding: 1px 0; }

        .sm-eng-sheet .centerText { text-align: center; }
        .sm-eng-sheet .greenText { color: #277a32; font-weight: 700; }
        .sm-eng-sheet .redText { color: #b5302a; font-weight: 700; }
        .sm-eng-sheet .goldText { color: #8a6d00; font-weight: 700; }
        .sm-eng-sheet .smallItalic { font-style: italic; color: #5f6e7e; font-size: 11px; font-weight: 700; }

        .sm-eng-sheet .iconCell { text-align: center; font-weight: 700; font-size: 17px; background: var(--section2-bg) !important; user-select: none; color: #1a5f8a; padding: 0 1px !important; }
        .sm-eng-sheet .iconCell.greenIcon { color: #277a32 !important; }
        .sm-eng-sheet .iconCell.redIcon { color: #b5302a !important; }

        .sm-eng-sheet .netCell {
          background: #fff3cd !important; font-weight: 700; font-size: 23px; color: #0b2f8a; text-align: right; padding-right: 4px !important;
          border: 2.5px solid #d4a017 !important; border-radius: 2px; box-shadow: inset 0 1px 3px rgba(180, 130, 20, 0.12);
        }

        .sm-eng-sheet .currencyWrap { display: flex; align-items: center; justify-content: flex-end; width: 100%; height: 100%; }
        .sm-eng-sheet .currencySymbol { font-weight: 700; font-size: 17px; color: #6b7a8a; flex-shrink: 0; }
        .sm-eng-sheet .pctWrap { display: flex; align-items: center; justify-content: center; gap: 4px; width: 100%; height: 100%; }
        .sm-eng-sheet .pctSign { font-weight: 700; user-select: none; font-size: 14px; flex-shrink: 0; }
        .sm-eng-sheet .minWrap { display: flex; align-items: center; justify-content: center; gap: 5px; width: 100%; height: 100%; }
        .sm-eng-sheet .minWrap span { user-select: none; font-weight: 700; font-size: 12px; flex-shrink: 0; }

        .sm-eng-sheet select {
          width: 100%; height: 100%; border: none; background: transparent; font: inherit; font-weight: 700; font-size: 11px; color: #2d3a4a;
          padding: 0 3px; appearance: none; WebkitAppearance: none; cursor: pointer; outline: none; text-align: center;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath d='M5 7L1 3h8z' fill='%235a6a7a'/%3E%3C/svg%3E");
          background-repeat: no-repeat; background-position: right 4px center; padding-right: 16px; border-radius: 2px;
        }

        .sm-eng-sheet .wordsCell {
          background: var(--section2-bg); font-weight: 700; font-size: 14px; color: #1e3648; text-align: right; padding: 6px 8px;
          white-space: normal; word-break: break-word; line-height: 1.4; border: none !important; height: 56px; vertical-align: middle;
        }

        .sm-eng-sheet .notes-cell { background: #ffffff !important; border: none !important; height: 56px !important; padding: 4px !important; vertical-align: middle; }
        .sm-eng-sheet .notes-textarea {
          width: 100%; height: 48px; border: 1.5px solid #c8d0db; border-radius: 3px; background: #ffffff;
          font-family: 'Arial Narrow', 'Arial', sans-serif; font-weight: 700; font-size: 14px; color: #1e3648;
          line-height: 1.3; text-align: center; white-space: normal; padding: 4px 10px; box-sizing: border-box;
          display: flex; align-items: center; justify-content: center; outline: none; word-break: break-word; overflow: hidden;
        }

        .dyn-value-dim { opacity: 0.5; filter: saturate(0.4) contrast(0.92); transition: opacity 0.28s, filter 0.28s; }
        .dyn-value-full { opacity: 1; filter: none; transition: opacity 0.28s, filter 0.28s; }
      `}</style>

      <div
        id={printMode ? undefined : "sm-assess-panel"}
        aria-label={`${moduleLabel} Worksheet`}
        role={printMode ? undefined : "dialog"}
        aria-hidden={printMode ? undefined : !open}
        style={{
          position: printMode ? "relative" : "fixed",
          bottom: printMode ? "auto" : 47,
          left: printMode ? "auto" : "50%",
          transform: printMode
            ? "none"
            : open
              ? "translate(-50%, 0)"
              : "translate(-50%, 112%)",

          width: printMode ? "100%" : "min(297mm, 100vw)",
          maxWidth: printMode ? "none" : "100vw",
          maxHeight: printMode ? "none" : "86vh",
          overflow: printMode ? "visible" : "hidden",
          background: "#fff",
          borderRadius: printMode ? 0 : "16px 16px 0 0",
          boxShadow: printMode ? "none" : "0 -20px 55px rgba(15, 30, 50, 0.24)",
          zIndex: printMode ? "auto" : 900,
          display: "flex",
          flexDirection: "column",
          transition: printMode
            ? "none"
            : "transform 420ms cubic-bezier(0.16, 1, 0.3, 1)",
          borderTop: "1px solid #c8d4da",
          borderBottom: "none",
        }}
      >
        <div
          style={{
            height: 4,
            flexShrink: 0,
            background:
              "linear-gradient(90deg, #1a5f8a 0%, #2980b9 28%, #5b9ecf 48%, #d4a017 52%, #c89520 72%, #b8860b 100%)",
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "9px 0 6px",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 44,
              height: 5,
              background: "#d5dbe3",
              borderRadius: 3,
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "0 16px 6px",
          }}
        >
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: "#5c6b75",
              letterSpacing: ".06em",
              textTransform: "uppercase",
            }}
          >
            {moduleLabel}
          </span>
          <div style={{ flex: 1, height: 1, background: "#dde2e6" }} />
          {!dataIsReal ? (
            <span
              style={{
                fontSize: 10.5,
                color: "#b0bcc8",
                fontStyle: "italic",
                background: "#f4f6f8",
                border: "1px solid #e2e6ed",
                borderRadius: 4,
                padding: "2px 8px",
              }}
            >
              Showing placeholder values — edit or fetch data to begin
            </span>
          ) : (
            <span
              style={{ fontSize: 10.5, color: "#8a9eaa", fontStyle: "italic" }}
            >
              Values are loaded
            </span>
          )}
        </div>

        <div
          className="sm-eng-sheet"
          style={{
            padding: "4mm 15mm 10mm",
            flex: "1 1 auto",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              overflowX: "auto",
              width: "100%",
              background: "#fff",
              borderRadius: 4,
            }}
          >
            <div className="wrap">
              {/* SECTION 1 */}
              <div className="table-frame sheet-left">
                <table
                  className="sheet"
                  aria-label="Section 1: Policy & Insured Details"
                >
                  <colgroup>
                    <col />
                    <col />
                    <col />
                    <col />
                    <col />
                    <col />
                  </colgroup>
                  <tbody>
                    <tr>
                      <td className="topBlue">Insured Item</td>
                      <td />
                      <td className="topCream rightAlign">Amount (₹)</td>
                      <td />
                      <td colSpan={2} className="topCream">
                        Basis of Settlement
                      </td>
                    </tr>

                    <tr>
                      <td className="label">[SI]</td>
                      <td className="colon">:</td>
                      <td
                        className={`boxedSumInsured ${isFieldConfirmed("cost") ? "dyn-value-full" : "dyn-value-dim"}`}
                      >
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.cost}
                            onChange={(v) => onUpdate({ cost: v })}
                            onCommit={() => markConfirmed("cost")}
                            disabled={readOnly}
                            right
                            ariaLabel="Sum Insured"
                          />
                        </div>
                      </td>
                      <td />
                      <td colSpan={2} className="centerText">
                        <select
                          value={vals.lossType}
                          onChange={(e) =>
                            onUpdate({ lossType: e.target.value })
                          }
                          disabled={readOnly}
                          aria-label="Basis of Settlement"
                        >
                          <option value="Reinstatement">Reinstatement</option>
                          <option value="Market value">Market value</option>
                          <option value="T/Loss">T/Loss</option>
                          <option value="CTL">CTL</option>
                          <option value="Other">Other</option>
                        </select>
                      </td>
                    </tr>

                    <tr>
                      <td className="label">Current Value</td>
                      <td className="colon">:</td>
                      <td
                        className={`valBox valBoxCream ${isFieldConfirmed("insurance") ? "dyn-value-full" : "dyn-value-dim"}`}
                      >
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.insurance}
                            onChange={(v) => onUpdate({ insurance: v })}
                            onCommit={() => markConfirmed("insurance")}
                            disabled={readOnly}
                            right
                            ariaLabel="Current Value"
                          />
                        </div>
                      </td>
                      <td />
                      <td colSpan={2} className="basisBlack centerText">
                        Policy Excess Clause
                      </td>
                    </tr>

                    <tr>
                      <td className="label">Incidental [C]</td>
                      <td className="colon">:</td>
                      <td
                        className={`valBox valBoxCream ${isFieldConfirmed("freight") ? "dyn-value-full" : "dyn-value-dim"}`}
                      >
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.freight}
                            onChange={(v) => onUpdate({ freight: v })}
                            onCommit={() => markConfirmed("freight")}
                            disabled={readOnly}
                            right
                            ariaLabel="Incidental charges"
                          />
                        </div>
                      </td>
                      <td />
                      <td className="basisRed centerText">
                        <select
                          value={vals.excessBase}
                          onChange={(e) =>
                            onUpdate({
                              excessBase: e.target.value as "claim" | "si",
                            })
                          }
                          disabled={readOnly}
                          aria-label="Policy Excess base"
                        >
                          <option value="claim">Claim @</option>
                          <option value="si">S.I. @</option>
                        </select>
                      </td>
                      <td
                        className={`basisRed ${isFieldConfirmed("excessPercent") ? "dyn-value-full" : "dyn-value-dim"}`}
                      >
                        <div className="pctWrap">
                          <NInput
                            value={vals.excessPercent}
                            onChange={(v) => onUpdate({ excessPercent: v })}
                            onCommit={() => markConfirmed("excessPercent")}
                            disabled={readOnly}
                            center
                            isPercent
                            ariaLabel="Policy excess %"
                            style={{ width: 40, color: "#b5302a" }}
                          />
                          <span className="pctSign redText">%</span>
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td className="label">Freight/Oth.</td>
                      <td className="colon">:</td>
                      <td
                        className={`valBox valBoxCream ${isFieldConfirmed("freightOthers") ? "dyn-value-full" : "dyn-value-dim"}`}
                      >
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.freightOthers}
                            onChange={(v) => onUpdate({ freightOthers: v })}
                            onCommit={() => markConfirmed("freightOthers")}
                            disabled={readOnly}
                            right
                            ariaLabel="Freight/Others amount"
                          />
                        </div>
                      </td>
                      <td />
                      <td />
                      <td />
                    </tr>

                    <tr>
                      <td className="label">RIV</td>
                      <td className="colon">:</td>
                      <td className={`resultBlue resultCream ${cifBgClass}`}>
                        ₹{fmtIN(cif)}
                      </td>
                      <td />
                      <td colSpan={2} className="basisRed centerText redText">
                        ₹{fmtIN(excessAmount)}
                      </td>
                    </tr>

                    <tr>
                      <td className="label">Average %</td>
                      <td className="colon">:</td>
                      <td className="resultBlue">
                        {averagePercent.toFixed(2)}%
                      </td>
                      <td />
                      <td
                        colSpan={2}
                        className={`basisRed centerText redText ${isFieldConfirmed("minimumExcess") ? "dyn-value-full" : "dyn-value-dim"}`}
                      >
                        <div className="minWrap">
                          <span>Min</span>
                          <NInput
                            value={vals.minimumExcess}
                            onChange={(v) => onUpdate({ minimumExcess: v })}
                            onCommit={() => markConfirmed("minimumExcess")}
                            disabled={readOnly}
                            center
                            ariaLabel="Minimum policy excess"
                            style={{ width: 100, color: "#b5302a" }}
                          />
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td colSpan={6} className="notes-cell">
                        <div
                          className="notes-textarea"
                          contentEditable={!readOnly}
                          suppressContentEditableWarning
                          onBlur={(e) =>
                            onUpdate({
                              notes: e.currentTarget.textContent || "",
                            })
                          }
                          aria-label="Assessment notes"
                        >
                          {vals.notes}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="separator-bar" />

              {/* SECTION 2 */}
              <div className="table-frame sheet-right">
                <table
                  className="sheet"
                  aria-label="Section 2: Loss Assessment & Deductions"
                >
                  <colgroup>
                    <col />
                    <col />
                    <col />
                    <col />
                    <col />
                  </colgroup>
                  <tbody>
                    <tr>
                      <td />
                      <td colSpan={2} className="topPeach">
                        Gross Loss Arrived
                      </td>
                      <td className="colon">:</td>
                      <td
                        className={`boxedGrossLoss ${isFieldConfirmed("grossLoss") ? "dyn-value-full" : "dyn-value-dim"}`}
                      >
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.grossLoss}
                            onChange={(v) => onUpdate({ grossLoss: v })}
                            onCommit={() => markConfirmed("grossLoss")}
                            disabled={readOnly}
                            right
                            ariaLabel="Gross Loss Arrived"
                          />
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td className="iconCell redIcon">[−]</td>
                      <td className="labelRight">Less : Dep/Betterment</td>
                      <td className="smallItalic centerText">
                        <select
                          value={vals.depMethod}
                          onChange={(e) =>
                            onUpdate({ depMethod: e.target.value })
                          }
                          disabled={readOnly}
                          aria-label="Depreciation method"
                        >
                          <option value="Age Wise">Age Wise</option>
                          <option value="Limited Life">Limited Life</option>
                          <option value="Better Capacity">
                            Better Capacity
                          </option>
                          <option value="Other">Other</option>
                        </select>
                      </td>
                      <td className="colon">:</td>
                      <td
                        className={`resultBlue ${isFieldConfirmed("valuationLossInput") ? "dyn-value-full" : "dyn-value-dim"}`}
                      >
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.valuationLossInput}
                            onChange={(v) =>
                              onUpdate({ valuationLossInput: v })
                            }
                            onCommit={() => markConfirmed("valuationLossInput")}
                            disabled={readOnly}
                            right
                            ariaLabel="Dep/Betterment amount"
                          />
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td className="iconCell redIcon">[−]</td>
                      <td className="goldText">Less : Salvage Value</td>
                      <td className="smallItalic centerText">
                        <select
                          value={vals.salvageMethod}
                          onChange={(e) =>
                            onUpdate({ salvageMethod: e.target.value })
                          }
                          disabled={readOnly}
                          aria-label="Salvage method"
                        >
                          <option value="By Quotation">By Quotation</option>
                          <option value="By Auction">By Auction</option>
                          <option value="By Insured">By Insured</option>
                          <option value="By Others">By Others</option>
                          <option value="Market practice">
                            Market practice
                          </option>
                        </select>
                      </td>
                      <td className="colon">:</td>
                      <td
                        className={`resultGold ${isFieldConfirmed("salvage") ? "dyn-value-full" : "dyn-value-dim"}`}
                      >
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.salvage}
                            onChange={(v) => onUpdate({ salvage: v })}
                            onCommit={() => markConfirmed("salvage")}
                            disabled={readOnly}
                            right
                            ariaLabel="Salvage value"
                          />
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td className="iconCell greenIcon">[+]</td>
                      <td className="greenText">Add : Charges</td>
                      <td className="smallItalic centerText">
                        <select
                          value={vals.lossMinMethod}
                          onChange={(e) =>
                            onUpdate({ lossMinMethod: e.target.value })
                          }
                          disabled={readOnly}
                          aria-label="Special charges type"
                        >
                          <option value="Loss Minimisation">
                            Loss Minimisation
                          </option>
                          <option value="Protection Charges">
                            Protection Charges
                          </option>
                          <option value="Expediting Charges">
                            Expediting Charges
                          </option>
                          <option value="Professional Fees">
                            Professional Fees
                          </option>
                        </select>
                      </td>
                      <td className="colon">:</td>
                      <td
                        className={`resultGreen ${isFieldConfirmed("charges") ? "dyn-value-full" : "dyn-value-dim"}`}
                      >
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.charges}
                            onChange={(v) => onUpdate({ charges: v })}
                            onCommit={() => markConfirmed("charges")}
                            disabled={readOnly}
                            right
                            ariaLabel="Charges amount"
                          />
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td className="iconCell">[=]</td>
                      <td colSpan={2} className="labelRight">
                        Subtotal
                      </td>
                      <td className="colon">:</td>
                      <td className="boxedSubtotal">₹{fmtIN(subtotal)}</td>
                    </tr>

                    <tr>
                      <td className="iconCell redIcon">[−]</td>
                      <td className="labelRight">Less : Average Clause</td>
                      <td className="smallItalic centerText">
                        <select
                          value={vals.averageClauseMode}
                          onChange={(e) =>
                            onUpdate({
                              averageClauseMode: e.target.value as
                                | "Applicable"
                                | "Waived"
                                | "Adequate",
                            })
                          }
                          disabled={readOnly}
                          aria-label="Average clause applicability"
                        >
                          <option value="Applicable">Applicable</option>
                          <option value="Waived">Waived</option>
                          <option value="Adequate">Adequate</option>
                        </select>
                      </td>
                      <td className="colon">:</td>
                      <td className="resultRed">
                        ₹{fmtIN(averageClauseDeduction)}
                      </td>
                    </tr>

                    <tr>
                      <td className="iconCell redIcon">[−]</td>
                      <td className="redText">Less : Policy Excess</td>
                      <td className="smallItalic centerText">
                        Which is Higher
                      </td>
                      <td className="colon">:</td>
                      <td className="resultRed">₹{fmtIN(excessDeduction)}</td>
                    </tr>

                    <tr>
                      <td className="iconCell">[−]</td>
                      <td className="labelRight">Less : Other Deductions</td>
                      <td className="smallItalic centerText">
                        <select
                          value={vals.otherDeductionType}
                          onChange={(e) =>
                            onUpdate({ otherDeductionType: e.target.value })
                          }
                          disabled={readOnly}
                          aria-label="Other deduction type"
                        >
                          <option value="Substandard">Substandard</option>
                          <option value="Other">Other</option>
                        </select>
                      </td>
                      <td className="colon">:</td>
                      <td
                        className={`resultBlue ${isFieldConfirmed("otherDeductible") ? "dyn-value-full" : "dyn-value-dim"}`}
                      >
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.otherDeductible}
                            onChange={(v) => onUpdate({ otherDeductible: v })}
                            onCommit={() => markConfirmed("otherDeductible")}
                            disabled={readOnly}
                            right
                            ariaLabel="Other deductions amount"
                          />
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td />
                      <td
                        colSpan={2}
                        className="labelRight"
                        style={{ textAlign: "right", paddingRight: 6 }}
                      >
                        Net Adjusted Loss
                      </td>
                      <td className="colon">:</td>
                      <td className="netCell">₹{fmtIN(netAssessment)}</td>
                    </tr>

                    <tr>
                      <td colSpan={5} className="wordsCell">
                        <span
                          style={{ fontWeight: "bold", fontStyle: "italic" }}
                        >
                          {numberToIndianWords(netAssessment)} Only
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Main Props Interface ───────────────────────────────────────────────────
interface AssessmentProps {
  cattleIntimationGenId?: string | number;
  referenceNo?: string;
  readOnly?: boolean;
  printMode?: boolean;
  module?: "engineering" | "fire";
}

function fireAssessmentToPanel(apiData: any): any {
  if (!apiData) return {};
  const additions =
    Number(apiData.professionalFees || 0) +
    Number(apiData.debrisRemoval || 0) +
    Number(apiData.temporaryRepairs || 0) +
    Number(apiData.otherAdditions || 0);
  return {
    cost: Number(apiData.sumInsured ?? 0),
    insurance: Number(apiData.assessedValue ?? 0),
    freight: 0,
    freightOthers: 0,
    excessPercent: 0,
    minimumExcess: Number(apiData.policyExcess ?? 0),
    grossLoss: Number(apiData.totalGrossLoss ?? 0),
    valuationLossInput: Number(apiData.totalDepreciation ?? 0),
    salvage: Number(apiData.totalSalvage ?? 0),
    charges: additions,
    otherDeductible: Number(apiData.otherDeductions ?? 0),
    lossTypeSelect: apiData.basisOfAssessment || "Reinstatement",
    excessBaseSelect: "claim",
    depMethod: "Age Wise",
    salvageMethod: "By Quotation",
    lossMinMethod: "Loss Minimisation",
    averageClauseSelect: "Applicable",
    otherDeductionType: "Substandard",
    assessmentNotes: apiData.assessmentNotes || "",
  };
}

// ─── Main Assessment Component ──────────────────────────────────────────────
export default function Assessment({
  cattleIntimationGenId,
  referenceNo,
  readOnly = false,
  printMode = false,
  module = "engineering",
}: AssessmentProps) {
  const isFire = module === "fire";
  const moduleTitle = isFire
    ? "Fire Insurance Assessment"
    : "Engineering Insurance Assessment";
  const modulePanelTitle = isFire
    ? "Fire Insurance Loss Assessment"
    : "Engineering Insurance Loss Assessment";
  const [st, baseDispatch] = useReducer(reducer, initial);
  const [assessVals, setAssessVals] = useState<EngineeringAssessmentValues>(
    defaultAssessmentValues,
  );
  const [dataIsReal, setDataIsReal] = useState<boolean>(false);
  const [companyGenId, setCompanyGenId] = useState<string | number>("");

  const historyRef = useRef<{ past: AppState[]; future: AppState[] }>({
    past: [],
    future: [],
  });

  const dispatch = useCallback(
    (action: Action) => {
      if (UNDOABLE_ACTIONS.has(action.type)) {
        historyRef.current.past.push(JSON.parse(JSON.stringify(stRef.current)));
        if (historyRef.current.past.length > 50)
          historyRef.current.past.shift();
        historyRef.current.future = [];
      }
      baseDispatch(action);
    },
    [baseDispatch],
  );

  const reduxDispatch = useReduxDispatch(); //abhi

  const [toolMode, setToolMode] = useState<ToolMode>("custom");
  const [sfInitData, setSfInitData] = useState<SheetData[] | null>(null);
  const [savedSyncfusionJson, setSavedSyncfusionJson] =
  useState<object | null>(null);
  const sfRef =
    useRef<import("./SyncfusionCanvas").SyncfusionCanvasHandle>(null);

  const [claimNo, setClaimNo] = useState<string>(referenceNo || "");
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  const isMobile = windowWidth < 768;

  const [fxVal, setFxVal] = useState("");
  const [fxActive, setFxActive] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [helpModal, setHelpModal] = useState(false);
  const [renamingTab, setRenamingTab] = useState<number | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const [savedTemplates, setSavedTemplates] = useState<SavedTemplate[]>(() =>
    loadSavedTemplates(),
  );
  const [tmplDropOpen, setTmplDropOpen] = useState(false);
  const [saveTmplModal, setSaveTmplModal] = useState(false);
  const [saveTmplName, setSaveTmplName] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tmplDropRef = useRef<HTMLDivElement>(null);
  const tabInputRef = useRef<HTMLInputElement>(null);
  const stRef = useRef(st);
  stRef.current = st;

  const sheet = st.sheets[st.activeIdx];

  useEffect(() => {
    if (referenceNo) {
      setClaimNo(referenceNo);
    }
  }, [referenceNo]);

  // ─── Fetch Assessment Data on Mount / Cattle ID change ─────────────────────
  useEffect(() => {
    if (!cattleIntimationGenId) {
      dispatch({ type: "DONE_LOADING" });
      return;
    }

    let isMounted = true;
    const fetchData = async () => {
      const getPayload = { cattleIntimationGenId };
      console.log("GET Assessment Request Payload:", getPayload);

      try {
        const response = isFire
          ? await fireAssessmentService.getAssessmentSheet(
              Number(cattleIntimationGenId),
            )
          : await miscEngineeringService.getEngineeringAssessmentSheet(
              cattleIntimationGenId,
            );

        if (!isMounted) return;

        if (response) {
          const fireData = isFire ? response.data : null;
          const apiData: any = isFire
            ? (() => {
                const fireSheet = (fireData?.sheets || []).find(
                  (s: any) =>
                    String(s?.tabName || "").toLowerCase() === "assessment",
                );
                const td = fireSheet?.tabData || {};
                return {
                  companyGenId:
                    fireData?.companyGenId ||
                    localStorage.getItem("companyGenId") ||
                    "",
                  tabData: td,
                  assessmentPanel:
                    td.assessmentPanel || fireAssessmentToPanel(fireData),
                };
              })()
            : response.data ?? response;
            console.log("FINAL apiData used by Assessment:", apiData);
          if (apiData.companyGenId) {
            setCompanyGenId(apiData.companyGenId);
          }
// Keep Custom Grid loading exactly as before
if (
  apiData.tabData &&
  Array.isArray(apiData.tabData.sheets) &&
  apiData.tabData.sheets.length > 0
) {
  dispatch({
    type: "LOAD_SHEETS",
    sheets: apiData.tabData.sheets,
  });
}

// Load the ORIGINAL Syncfusion workbook if available
if (
  apiData.tabData?.syncfusionJson &&
  typeof apiData.tabData.syncfusionJson === "object"
) {
  console.log(
    "Loaded native Syncfusion JSON from API:",
    apiData.tabData.syncfusionJson
  );

  setSavedSyncfusionJson(apiData.tabData.syncfusionJson);
}
          const hasSavedAssessment =
          apiData.assessmentPanel &&
          Object.keys(apiData.assessmentPanel).length > 0;

          if (hasSavedAssessment) {
          // =======================================================
           // CASE 1: ASSESSMENT ALREADY SAVED
           // =======================================================

          const ap = apiData.assessmentPanel;

          const mappedPanel: EngineeringAssessmentValues = {
              cost: Number(ap.cost ?? 0),
              insurance: Number(ap.insurance ?? 0),
              freight: Number(ap.freight ?? 0),
              freightOthers: Number(ap.freightOthers ?? 0),

               excessPercent: Number(ap.excessPercent ?? 0),
              minimumExcess: Number(ap.minimumExcess ?? 0),

              grossLoss: Number(ap.grossLoss ?? 0),
              valuationLossInput: Number(ap.valuationLossInput ?? 0),
              salvage: Number(ap.salvage ?? 0),
              charges: Number(ap.charges ?? 0),
              otherDeductible: Number(ap.otherDeductible ?? 0),

              lossType:ap.lossTypeSelect ||ap.lossType ||"Reinstatement",
              excessBase: (ap.excessBaseSelect ||ap.excessBase ||"claim") as "claim" | "si",
              depMethod:ap.depMethod ||"Age Wise",
              salvageMethod:ap.salvageMethod ||"By Quotation",
              lossMinMethod:ap.lossMinMethod ||"Loss Minimisation",
              averageClauseMode: (ap.averageClauseSelect ||ap.averageClauseMode ||"Applicable") as "Applicable" | "Waived" | "Adequate",
              otherDeductionType:ap.otherDeductionType ||"Substandard",
              notes:ap.assessmentNotes ||ap.notes ||"",};
              console.log("Assessment already saved. Loading Assessment data:", mappedPanel);
              setAssessVals(mappedPanel);
              // This data came from Assessment API
              setDataIsReal(true);} else {
                console.log("No saved Assessment found. Loading initial values from Field Survey...");
                try {
                  if (isFire) {
                    const fireCaseResponse = await fireSurveyService.getCaseByIntimation(
                      Number(cattleIntimationGenId),
                    );
                    if (!isMounted) return;
                    const fireCase = fireCaseResponse?.data;
                    const fireCost = Number(fireCase?.sumInsured || 0);
                    setAssessVals({
                      ...defaultAssessmentValues,
                      cost: Number.isFinite(fireCost) ? fireCost : 0,
                    });
                    setDataIsReal(!!fireCost);
                  } else {
                    const fieldSurveyResponse =await miscEngineeringService.getEngineeringFieldSurveyDetails(cattleIntimationGenId);
                    if (!isMounted) return;
                    const fieldSurveyData = fieldSurveyResponse?.data;
                    console.log("Field Survey data used for initial Assessment:",fieldSurveyData);
                    setAssessVals({
                       ...defaultAssessmentValues,
                        // Field Survey -> Assessment
                         cost: Number(String(fieldSurveyData?.sumInsuredPolicy ?? "0").replace(/[â‚¹,\s]/g, "")),
                         insurance: Number(String(fieldSurveyData?.currentValueItem ?? "0")  .replace(/[â‚¹,\s]/g, "") ),});
                         // These are valid initial values
                     setDataIsReal(true);
                  }
                } catch (fieldSurveyError) {
                    console.warn("Could not load Field Survey for initial Assessment values:",
                    fieldSurveyError);
                    // Final fallback
                  setAssessVals(defaultAssessmentValues);
                  setDataIsReal(false);
            }
          }
        }
      } catch (err) {
        console.warn("Could not load assessment sheet, using zeros:", err);
        setAssessVals(defaultAssessmentValues);
      } finally {
        if (isMounted) {
          dispatch({ type: "DONE_LOADING" });
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [cattleIntimationGenId, isFire]);

  useEffect(() => {
    if (fxActive) return;
    const cell = sheet?.cells[`${st.selRow}_${st.selCol}`];
    setFxVal(cell?.formula ? "=" + cell.formula : String(cell?.value ?? ""));
  }, [st.selRow, st.selCol, st.activeIdx, st.sheets, fxActive]);

  const handleUndo = () => {
    const { past, future } = historyRef.current;
    if (past.length === 0) {
      toast.info("Nothing to undo");
      return;
    }
    future.unshift(JSON.parse(JSON.stringify(stRef.current)));
    if (future.length > 50) future.pop();
    baseDispatch({ type: "RESTORE_STATE", state: past.pop()! });
    toast.success("Undo");
  };

  const handleRedo = () => {
    const { past, future } = historyRef.current;
    if (future.length === 0) {
      toast.info("Nothing to redo");
      return;
    }
    past.push(JSON.parse(JSON.stringify(stRef.current)));
    if (past.length > 50) past.shift();
    baseDispatch({ type: "RESTORE_STATE", state: future.shift()! });
    toast.success("Redo");
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        doSave();
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.shiftKey &&
        e.key.toLowerCase() === "z"
      ) {
        e.preventDefault();
        handleUndo();
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key.toLowerCase() === "y" ||
          (e.shiftKey && e.key.toLowerCase() === "z"))
      ) {
        e.preventDefault();
        handleRedo();
      }
      if (e.key === "Escape") {
        setOpenModal(false);
        setHelpModal(false);
        setTmplDropOpen(false);
        setSaveTmplModal(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [st.sheets, assessVals, cattleIntimationGenId, companyGenId, claimNo]);

  useEffect(() => {
    const handler = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      )
        return;
      const cur = stRef.current;
      if (cur.editing || toolMode !== "custom") return;
      const html = e.clipboardData?.getData("text/html") ?? "";
      const plain = e.clipboardData?.getData("text/plain") ?? "";
      if (html && (html.includes("<table") || html.includes("<TABLE"))) {
        e.preventDefault();
        const { cells, numRows, numCols } = parseExcelHtml(html);
        if (Object.keys(cells).length === 0) return;
        dispatch({
          type: "PASTE_CELLS",
          cells,
          startRow: cur.selRow,
          startCol: cur.selCol,
        });
        toast.success(`Pasted ${numRows} × ${numCols} cells with formatting`);
      } else if (plain.includes("\t") || plain.includes("\n")) {
        e.preventDefault();
        const { cells, numRows, numCols } = parseTsv(plain);
        if (Object.keys(cells).length === 0) return;
        dispatch({
          type: "PASTE_CELLS",
          cells,
          startRow: cur.selRow,
          startCol: cur.selCol,
        });
        toast.success(`Pasted ${numRows} × ${numCols} cells (plain text)`);
      }
    };
    window.addEventListener("paste", handler);
    return () => window.removeEventListener("paste", handler);
  }, [toolMode]);

  useEffect(() => {
    if (!tmplDropOpen) return;
    const h = (e: MouseEvent) => {
      if (
        tmplDropRef.current &&
        !tmplDropRef.current.contains(e.target as Node)
      )
        setTmplDropOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [tmplDropOpen]);

  const handleCommit = useCallback(
    (v: string) => dispatch({ type: "COMMIT", val: v }),
    [],
  );
  const handleNavigate = useCallback(
    (dr: number, dc: number) => dispatch({ type: "NAVIGATE", dr, dc }),
    [],
  );
  const handleSelect = useCallback(
    (r: number, c: number) => dispatch({ type: "SELECT", row: r, col: c }),
    [],
  );
  const handleStartEdit = useCallback(
    (init?: string) => dispatch({ type: "START_EDIT", init }),
    [],
  );
  const handleResizeCol = useCallback(
    (col: number, w: number) => dispatch({ type: "RESIZE_COL", col, width: w }),
    [],
  );
  const handleResizeRow = useCallback(
    (row: number, h: number) =>
      dispatch({ type: "RESIZE_ROW", row, height: h }),
    [],
  );
  const handleInsertRowAbove = useCallback((row: number) => {
    dispatch({ type: "INSERT_ROW", row, where: "above" });
    toast.success(`Row inserted above row ${row + 1}`);
  }, []);
  const handleInsertRowBelow = useCallback((row: number) => {
    dispatch({ type: "INSERT_ROW", row, where: "below" });
    toast.success(`Row inserted below row ${row + 1}`);
  }, []);
  const handleDeleteRow = useCallback((row: number) => {
    dispatch({ type: "DELETE_ROW", row });
    toast.success("Row deleted");
  }, []);
  const handleInsertColLeft = useCallback((col: number) => {
    dispatch({ type: "INSERT_COL", col, where: "left" });
    toast.success(`Column inserted left of column ${col + 1}`);
  }, []);
  const handleInsertColRight = useCallback((col: number) => {
    dispatch({ type: "INSERT_COL", col, where: "right" });
    toast.success(`Column inserted right of column ${col + 1}`);
  }, []);
  const handleDeleteCol = useCallback((col: number) => {
    dispatch({ type: "DELETE_COL", col });
    toast.success("Column deleted");
  }, []);
  const handleSetSpan = useCallback(
    (row: number, col: number, rowSpan: number, colSpan: number) =>
      dispatch({ type: "SET_SPAN", row, col, rowSpan, colSpan }),
    [],
  );
  const handleApplyBorder = useCallback(
    (row: number, col: number, border: "none" | "box" | "thick" | undefined) =>
      dispatch({ type: "APPLY_BORDER", row, col, border }),
    [],
  );

  const updateAssessVals = useCallback(
    (patch: Partial<EngineeringAssessmentValues>) => {
      setDataIsReal(true);
      setAssessVals((prev) => ({ ...prev, ...patch }));
      dispatch({ type: "SET_DIRTY" });
    },
    [],
  );

  // ─── Save Implementation to Service ─────────────────────────────────────────
  async function doSave() {
    if (readOnly) {
      toast.info("Form is in read-only mode.");
      return;
    }

    // 1. Core Calculations
    const cost = Number(assessVals.cost || 0);
    const insurance = Number(assessVals.insurance || 0);
    const freight = Number(assessVals.freight || 0);
    const freightOthers = Number(assessVals.freightOthers || 0);
    const excessPercent = Number(assessVals.excessPercent || 0);
    const minimumExcess = Number(assessVals.minimumExcess || 0);
    const grossLoss = Number(assessVals.grossLoss || 0);
    const valuationLossInput = Number(assessVals.valuationLossInput || 0);
    const salvage = Number(assessVals.salvage || 0);
    const charges = Number(assessVals.charges || 0);
    const otherDeductible = Number(assessVals.otherDeductible || 0);

    const cif = insurance + freight + freightOthers;
    const averagePercent = cif !== 0 ? (cost / cif) * 100 : 0;
    const subtotal = grossLoss - valuationLossInput - salvage + charges;

    let averageClauseDeduction = 0;
    if (assessVals.averageClauseMode === "Applicable" && cif > cost) {
      averageClauseDeduction = subtotal * (1 - cost / cif);
    }

    const afterAverage = subtotal - averageClauseDeduction;
    const isClaimBase = assessVals.excessBase === "claim";
    const excessBaseAmount = isClaimBase ? afterAverage : cost;
    const excessAmount = excessBaseAmount * (excessPercent / 100);
    const excessDeduction = Math.max(excessAmount, minimumExcess);
    const netAssessment = afterAverage - excessDeduction - otherDeductible;
    const amountInWords = numberToIndianWords(netAssessment) + " Only";

    // 2. Build Payload with Exact Backend Property Names
    let tabData;

if (toolMode === "syncfusion") {
  const syncfusionResult = await sfRef.current?.saveAsJson();

  console.log("FULL SYNCFUSION JSON:", syncfusionResult);

  const jsonObject = (syncfusionResult as any)?.jsonObject;

  console.log("SYNCFUSION JSON OBJECT:", jsonObject);
  console.log("SYNCFUSION WORKBOOK:", jsonObject?.Workbook);

  tabData = {
    sheets: jsonObject?.Workbook?.sheets ?? [],
    syncfusionJson: jsonObject ?? null,
  };
} else {
  // Normal Custom Grid flow
  tabData = {
    sheets: st.sheets,
  };
}
    const assessmentPanel = {
      cost,
      insurance,
      freight,
      freightOthers,
      cif, // ðŸ‘ˆ was 'riv'
      averagePercent,
      lossTypeSelect: assessVals.lossType,
      excessBaseSelect: assessVals.excessBase,
      excessPercent,
      excessAmount, // ðŸ‘ˆ was 'excessCalcAmount'
      minimumExcess,
      assessmentNotes: assessVals.notes,
      grossLoss,
      depMethod: assessVals.depMethod,
      valuationLossInput,
      salvageMethod: assessVals.salvageMethod,
      salvage,
      lossMinMethod: assessVals.lossMinMethod,
      charges,
      subtotal,
      averageClauseSelect: assessVals.averageClauseMode,
      averageClauseDeduction,
      excessDeduction, // ðŸ‘ˆ was 'applicableExcess'
      otherDeductionType: assessVals.otherDeductionType,
      otherDeductible,
      netAssessment, // ðŸ‘ˆ was 'netAdjustedLoss'
      amountInWords, // ðŸ‘ˆ was 'netLossInWords'
      metaData: {
        cattleIntimationGenId: Number(cattleIntimationGenId),
        referenceNo: claimNo || referenceNo || "",
        companyGenId: String(companyGenId || ""),
        formVersion: isFire ? "fire-1.0" : "1.0",
      },
    };

    if (isFire) {
      tabData = { ...tabData, assessmentPanel };
    }

    const savePayload: any = isFire
      ? {
          intimationGenId: Number(cattleIntimationGenId),
          referenceNo: claimNo || referenceNo || "",
          companyGenId:
            companyGenId || localStorage.getItem("companyGenId") || "",
          formVersion: "fire-1.0",
          sumInsured: cost,
          assessedValue: insurance,
          claimedAmount: grossLoss,
          totalGrossLoss: grossLoss,
          totalDepreciation: valuationLossInput,
          totalSalvage: salvage,
          netLossBeforeDeductions: subtotal - charges,
          professionalFees: charges,
          debrisRemoval: 0,
          temporaryRepairs: 0,
          otherAdditions: 0,
          policyExcess: excessDeduction,
          averageClauseDeduction,
          averageClauseOverride: assessVals.averageClauseMode !== "Applicable",
          overrideReason: "",
          otherDeductions: otherDeductible,
          netAssessment,
          amountInWords,
          assessmentNotes: assessVals.notes,
          basisOfAssessment: assessVals.lossType,
          createdBy: localStorage.getItem("userName") || "system",
          updatedBy: localStorage.getItem("userName") || "system",
          sheets: [{ tabName: "Assessment", tabData }],
        }
      : {
          cattleIntimationGenId: cattleIntimationGenId ?? "",
          referenceNo: claimNo || referenceNo || "",
          companyGenId: companyGenId || "",
          tabName: "Assessment",
          tabData: tabData,
          assessmentPanel,
        };

    console.log("SAVE Assessment Request Payload:", savePayload);

    try {
      const response = isFire
        ? await fireAssessmentService.saveAssessmentSheet(savePayload)
        : await miscEngineeringService.saveEngineeringAssessmentSheet(
            savePayload,
          );
      console.log("SAVE Assessment Response:", response);
      toast.success("Assessment saved successfully!");

      // Refresh workflow status immediately after successful Assessment save
      reduxDispatch(incrementStatusRefreshTrigger()); //abhi
    } catch (err: any) {
      console.error("SAVE Assessment Error:", err);
      toast.error(
        "Failed to save assessment: " + (err?.message || "Server error"),
      );
    }
  }

  /* async function handleImportExcel() {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = ".xlsx,.xls";
    inp.onchange = async () => {
      const f = inp.files?.[0];
      if (!f) return;
      const id = toast.loading("Importing Excel file…");
      try {
        setImportError(null);
        if (toolMode === "syncfusion") {
          const buf = await f.arrayBuffer();
          sfRef.current?.openBuffer(buf, f.name);
          toast.success("Excel file opened in Syncfusion Spreadsheet", { id });
        } else {
          const sheets = await importExcel(f);
          if (!sheets.length) {
            toast.error("No sheets found in the file", { id });
            return;
          }
          dispatch({
            type: "LOAD_SHEETS",
            sheets,
            sample: f.name.replace(/\.[^.]+$/, ""),
          });
          toast.success(
            `Imported ${sheets.length} sheet(s) with full formatting`,
            { id },
          );
        }
      } catch (err: any) {
        const msg = "Import failed: " + (err?.message ?? String(err));
        setImportError(msg);
        toast.error(msg, { id });
      }
    };
    inp.click();
  } */

    async function handleImportExcel() {
  const inp = document.createElement("input");
  inp.type = "file";
  inp.accept = ".xlsx,.xls";

  inp.onchange = async () => {
    const f = inp.files?.[0];
    if (!f) return;

    const id = toast.loading("Importing Excel file…");

    try {
      setImportError(null);

      if (toolMode === "syncfusion") {
        // Open Excel in Syncfusion
        const buf = await f.arrayBuffer();
        sfRef.current?.openBuffer(buf, f.name);

        // Also load the same Excel into Custom Grid state
        const sheets = await importExcel(f);

        if (sheets.length > 0) {
          dispatch({
            type: "LOAD_SHEETS",
            sheets,
            sample: f.name.replace(/\.[^.]+$/, ""),
          });
        }

        toast.success(
          "Excel file opened in Syncfusion and loaded into Custom Grid",
          { id }
        );
      } else {
        const sheets = await importExcel(f);

        if (!sheets.length) {
          toast.error("No sheets found in the file", { id });
          return;
        }

        dispatch({
          type: "LOAD_SHEETS",
          sheets,
          sample: f.name.replace(/\.[^.]+$/, ""),
        });

        toast.success(
          `Imported ${sheets.length} sheet(s) with full formatting`,
          { id }
        );
      }
    } catch (err: any) {
      const msg =
        "Import failed: " + (err?.message ?? String(err));

      setImportError(msg);
      toast.error(msg, { id });
    }
  };

  inp.click();
}
    function handleExportExcel() {
    if (toolMode === "syncfusion") {
      sfRef.current?.exportXlsx("SurveyMaster_Assessment.xlsx");
      toast.success("Exported from Syncfusion Spreadsheet");
    } else {
      const name =
        (st.activeSample?.replace(/[^a-zA-Z0-9 _-]/g, "") ?? "Assessment") +
        ".xlsx";
      exportExcel(st.sheets, name);
      toast.success("Excel file downloaded with full formatting");
    }
  }

  async function loadTemplateInSyncfusion(sheets: SheetData[], name: string) {
    const id = toast.loading(`Loading "${name}" in Syncfusion…`);
    try {
      sfRef.current?.openFromData(sheets);
      toast.success(`Template "${name}" loaded in Syncfusion`, { id });
    } catch (e: any) {
      toast.error("Failed to load template: " + (e?.message ?? ""), { id });
    }
  }

  function switchToSyncfusion() {
    startTransition(() => {
      setSfInitData([...st.sheets]);
      setToolMode("syncfusion");
    });
    toast.success("Data transferred to Syncfusion Spreadsheet");
  }

  function switchToCustom() {
    startTransition(() => setToolMode("custom"));
    toast.info(
      "Switched back to Custom Grid. Export from Syncfusion first to retain edits.",
    );
  }

  function applyBuiltinTemplate(name: string) {
    const tmpl = BUILTIN_TEMPLATES.find((t) => t.name === name);
    if (!tmpl) return;
    if (!confirm(`Load template "${name}"? Unsaved changes will be lost.`))
      return;
    const sheet = tmpl.create();
    if (toolMode === "syncfusion") {
      loadTemplateInSyncfusion([sheet], name);
    } else {
      dispatch({ type: "LOAD_SHEETS", sheets: [sheet], sample: name });
      toast.success(`Template "${name}" loaded`);
    }
    setTmplDropOpen(false);
  }

  function applySavedTemplate(t: SavedTemplate) {
    if (!confirm(`Load template "${t.name}"?`)) return;
    const sheet = { ...t.sheet, id: "sheet-" + Date.now() };
    if (toolMode === "syncfusion") {
      loadTemplateInSyncfusion([sheet], t.name);
    } else {
      dispatch({ type: "LOAD_SHEETS", sheets: [sheet], sample: t.name });
      toast.success(`Template "${t.name}" loaded`);
    }
    setTmplDropOpen(false);
  }

  function deleteSavedTemplate(name: string) {
    if (!confirm(`Delete template "${name}"?`)) return;
    const updated = savedTemplates.filter((t) => t.name !== name);
    setSavedTemplates(updated);
    persistSavedTemplates(updated);
  }

  function doSaveTemplate() {
    const name = saveTmplName.trim();
    if (!name) {
      toast.error("Please enter a template name.");
      return;
    }
    const newTmpl: SavedTemplate = {
      name,
      sheet: JSON.parse(JSON.stringify(sheet)),
      savedAt: new Date().toISOString(),
    };
    const updated = [...savedTemplates.filter((t) => t.name !== name), newTmpl];
    setSavedTemplates(updated);
    persistSavedTemplates(updated);
    setSaveTmplModal(false);
    setSaveTmplName("");
    toast.success(`Template "${name}" saved`);
  }

  function applyStyle(s: CellStyle) {
    dispatch({ type: "FORMAT", style: s });
  }
  const cell = sheet?.cells[`${st.selRow}_${st.selCol}`];
  const cs = cell?.style ?? {};
  const isBold = !!cs.bold;
  const isItalic = !!cs.italic;
  const isUnder = !!cs.underline;
  const isWrap = cs.wrapText === true;
  const curFont = cs.fontFamily ?? "Arial Narrow";
  const curFontSz = cs.fontSize ?? 11;

  function startRename(idx: number) {
    setRenamingTab(idx);
    setRenameVal(st.sheets[idx]?.name ?? "");
    setTimeout(() => tabInputRef.current?.focus(), 10);
  }
  function finishRename() {
    if (renamingTab !== null && renameVal.trim())
      dispatch({
        type: "RENAME_SHEET",
        idx: renamingTab,
        name: renameVal.trim(),
      });
    setRenamingTab(null);
  }

  const cellAddr = `R${st.selRow + 1}C${st.selCol + 1}`;
  const zoomVal = Math.round(st.zoom);
  const scale = st.zoom / 100;

  const btn = (active?: boolean): React.CSSProperties => ({
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    background: active ? "rgba(192,138,62,0.28)" : "transparent",
    border: `1px solid ${active ? C.brass : "rgba(255,255,255,0.25)"}`,
    color: active ? C.brassLight : "#eef1f2",
    borderRadius: 5,
    padding: "4px 9px",
    fontSize: 12,
    fontWeight: 500,
    cursor: "pointer",
    whiteSpace: "nowrap",
    fontFamily: "Inter,sans-serif",
    transition: "background .12s",
  });
  const primary: React.CSSProperties = {
    ...btn(),
    background: C.brass,
    borderColor: C.brass,
    color: "#26190a",
    fontWeight: 600,
  };
  const ghost: React.CSSProperties = {
    ...btn(),
    borderColor: "transparent",
    color: "#c9d3da",
  };
  const fmtBtn = (a?: boolean): React.CSSProperties => ({
    ...btn(a),
    padding: "3px 7px",
    fontSize: 12,
  });
  const sep: React.CSSProperties = {
    width: 1,
    height: 20,
    background: "rgba(255,255,255,0.18)",
    margin: "0 1px",
    flexShrink: 0,
  };
  const fmtSel: React.CSSProperties = {
    background: "#1a3a56",
    border: "1px solid rgba(255,255,255,0.28)",
    color: "#eef1f2",
    borderRadius: 4,
    padding: "3px 5px",
    fontSize: 11.5,
    fontFamily: "Inter,sans-serif",
    cursor: "pointer",
    outline: "none",
  };
  const toolRow: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "7px 14px",
    flexWrap: "wrap",
  };

  if (st.loading) {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 999,
          background: C.navy900,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          fontFamily: "Inter,system-ui,sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: "#fff",
            letterSpacing: ".16em",
          }}
        >
          SURVEYMASTER
        </div>
        <div
          style={{
            fontSize: 11,
            color: C.brassLight,
            letterSpacing: ".2em",
            textTransform: "uppercase",
          }}
        >
          {moduleTitle}
        </div>
        <div
          style={{
            width: 240,
            height: 3,
            background: "rgba(255,255,255,0.1)",
            borderRadius: 2,
            overflow: "hidden",
            marginTop: 6,
          }}
        >
          <div
            style={{
              height: "100%",
              background: `linear-gradient(90deg,${C.brassDark},${C.brassLight})`,
              width: `100%`,
              transition: "width 0.4s ease",
              borderRadius: 2,
            }}
          />
        </div>
        <div
          style={{
            fontSize: 10.5,
            color: "#7e8e98",
            fontFamily: '"JetBrains Mono",monospace',
          }}
        >
          Loading assessment sheet...
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width: "100%",
        overflow: "hidden",
        fontFamily: "Inter,system-ui,sans-serif",
        background: C.desk,
        color: C.ink,
      }}
    >
      {!printMode && <Toaster position="top-right" richColors />}

      {/* ═══ TOOLBAR ════════════════════════════════════════════════════════ */}
      <div
        style={{
          background: C.navy900,
          borderBottom: `2px solid ${C.brassDark}`,
          position: "sticky",
          top: 0,
          zIndex: 40,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            ...toolRow,
            flexWrap: isMobile ? "wrap" : "nowrap",
            padding: isMobile ? "6px 10px" : "7px 14px",
            gap: isMobile ? 6 : 8,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              marginRight: 4,
              flexShrink: 0,
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3v4M12 7a3 3 0 1 0 0 0M5 11h14M12 7v13M7 14c0 3 2.2 5 5 6 2.8-1 5-3 5-6"
                stroke={C.brassLight}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <span
                style={{
                  fontWeight: 700,
                  fontSize: isMobile ? 12 : 13.5,
                  letterSpacing: ".05em",
                  color: "#fff",
                  display: "block",
                  lineHeight: 1.1,
                }}
              >
                SURVEYMASTER
              </span>
              {!isMobile && (
                <span
                  style={{
                    fontSize: 9.5,
                    color: C.brassLight,
                    letterSpacing: ".14em",
                    textTransform: "uppercase",
                    display: "block",
                  }}
                >
                  {moduleTitle}
                </span>
              )}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.22)",
              borderRadius: 6,
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            <button
              onClick={() => toolMode === "syncfusion" && switchToCustom()}
              style={{
                padding: isMobile ? "5px 8px" : "5px 10px",
                fontSize: 11.5,
                fontWeight: toolMode === "custom" ? 700 : 500,
                background: toolMode === "custom" ? C.brass : "transparent",
                color: toolMode === "custom" ? "#26190a" : "#aebdc7",
                border: "none",
                cursor: "pointer",
                fontFamily: "Inter,sans-serif",
                borderRight: "1px solid rgba(255,255,255,0.15)",
                whiteSpace: "nowrap",
              }}
            >
              {isMobile ? "⊞ Grid" : "⊞ Custom Grid"}
            </button>
            <button
              onClick={() => toolMode === "custom" && switchToSyncfusion()}
              style={{
                padding: isMobile ? "5px 8px" : "5px 10px",
                fontSize: 11.5,
                fontWeight: toolMode === "syncfusion" ? 700 : 500,
                background:
                  toolMode === "syncfusion" ? "#2563eb" : "transparent",
                color: toolMode === "syncfusion" ? "#fff" : "#aebdc7",
                border: "none",
                cursor: "pointer",
                fontFamily: "Inter,sans-serif",
                whiteSpace: "nowrap",
              }}
            >
              ⚡ Syncfusion
            </button>
          </div>

          {!isMobile && <div style={sep} />}

          <input
            value={claimNo}
            onChange={(e) => setClaimNo(e.target.value)}
            disabled={readOnly}
            placeholder={isMobile ? "Claim No." : "Claim No. e.g. MC-00123"}
            aria-label="Claim number"
            style={{
              background: "rgba(255,255,255,.08)",
              border: "1px solid rgba(255,255,255,.22)",
              color: "#fff",
              borderRadius: 4,
              padding: "5px 8px",
              fontSize: 12,
              width: isMobile ? 110 : 150,
              fontFamily: "Inter,sans-serif",
              outline: "none",
              minWidth: 0,
            }}
          />

          {!isMobile && <div style={sep} />}

          <button
            style={btn()}
            onClick={() => {
              if (readOnly) return;
              if (!confirm("New blank workbook? Unsaved data will be lost."))
                return;
              const cfg = DENSITY_CFG[st.density];
              dispatch({
                type: "LOAD_SHEETS",
                sheets: [createBlankSheet("Sheet 1", cfg.numCols, cfg.numRows)],
              });
            }}
          >
            New
          </button>

          {!isMobile && <div style={sep} />}
          {!readOnly && (
            <button
              style={btn()}
              onClick={handleImportExcel}
              title="Import .xlsx or .xls Excel file"
              aria-label="Import Excel file"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              {isMobile ? "Import" : "Import Excel"}
            </button>
          )}
          {!readOnly && (
            <button
              style={primary}
              onClick={handleExportExcel}
              title="Export .xlsx"
              aria-label="Export Excel file"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {isMobile ? "Export" : "Export Excel"}
            </button>
          )}

          {!readOnly && !isMobile && toolMode === "custom" && (
            <button
              style={btn()}
              onClick={() => window.print()}
              title="Print A4 landscape or Save as PDF"
              aria-label="Print or export PDF"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              Print / PDF
            </button>
          )}

          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: isMobile ? 5 : 7,
              flexShrink: 0,
            }}
          >
            {importError && (
              <span
                role="alert"
                style={{
                  fontSize: 11,
                  color: "#fca5a5",
                  background: "rgba(185,28,28,.25)",
                  padding: "3px 8px",
                  borderRadius: 4,
                  maxWidth: isMobile ? 160 : 260,
                }}
              >
                {importError}
                <button
                  onClick={() => setImportError(null)}
                  aria-label="Dismiss error"
                  style={{
                    background: "none",
                    border: "none",
                    color: "#fca5a5",
                    cursor: "pointer",
                    marginLeft: 4,
                    fontSize: 12,
                  }}
                >
                  ✕
                </button>
              </span>
            )}
            {!isMobile && (
              <span
                aria-live="polite"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 11,
                  color: st.dirty ? "#e0a05a" : "#6dd5a8",
                  fontFamily: '"JetBrains Mono",monospace',
                  padding: "3px 8px",
                  background: "rgba(255,255,255,.05)",
                  borderRadius: 4,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: st.dirty ? "#e0a05a" : "#6dd5a8",
                    display: "inline-block",
                  }}
                />
                {st.dirty ? "Unsaved" : "Saved"}
              </span>
            )}
            <button
              style={btn()}
              onClick={() => setHelpModal(true)}
              title="Help & keyboard shortcuts (F1)"
              aria-label="Help and shortcuts"
            >
              ?
            </button>
            {!readOnly && (
              <button
                style={primary}
                onClick={doSave}
                aria-label="Save assessment"
              >
                Save
              </button>
            )}
          </div>
        </div>

        {/* Row 2 — Format bar */}
        {toolMode === "custom" && (
          <div
            style={{
              ...toolRow,
              background: C.navy800,
              padding: "5px 10px",
              gap: 5,
              flexWrap: "nowrap",
              overflowX: "auto",
              borderTop: "1px solid rgba(255,255,255,.07)",
            }}
          >
            <button
              onClick={handleUndo}
              style={{
                ...ghost,
                opacity: historyRef.current.past.length === 0 ? 0.35 : 1,
              }}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              disabled={historyRef.current.past.length === 0 || readOnly}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 7h13a4 4 0 0 1 0 8H7" />
                <polyline points="4 2 4 7 9 7" />
              </svg>
            </button>
            <button
              onClick={handleRedo}
              style={{
                ...ghost,
                opacity: historyRef.current.future.length === 0 ? 0.35 : 1,
              }}
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
              disabled={historyRef.current.future.length === 0 || readOnly}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 7H7a4 4 0 0 0 0 8h10" />
                <polyline points="20 2 20 7 15 7" />
              </svg>
            </button>

            <div style={sep} />

            <select
              value={curFont}
              style={{ ...fmtSel, width: 120 }}
              onChange={(e) => applyStyle({ fontFamily: e.target.value })}
              disabled={readOnly}
              aria-label="Font family"
            >
              {[
                "Arial Narrow",
                "Arial",
                "Times New Roman",
                "Calibri",
                "Georgia",
                "Verdana",
              ].map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            <select
              value={curFontSz}
              style={{ ...fmtSel, width: 46 }}
              onChange={(e) =>
                applyStyle({ fontSize: parseInt(e.target.value) })
              }
              disabled={readOnly}
              aria-label="Font size"
            >
              {[7, 8, 9, 10, 11, 12, 13, 14, 16, 18, 20].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div style={sep} />

            <button
              style={fmtBtn(isBold)}
              onClick={() => applyStyle({ bold: !isBold })}
              disabled={readOnly}
            >
              <b>B</b>
            </button>
            <button
              style={fmtBtn(isItalic)}
              onClick={() => applyStyle({ italic: !isItalic })}
              disabled={readOnly}
            >
              <i>I</i>
            </button>
            <button
              style={fmtBtn(isUnder)}
              onClick={() => applyStyle({ underline: !isUnder })}
              disabled={readOnly}
            >
              <u>U</u>
            </button>
            <button
              style={fmtBtn(isWrap)}
              onClick={() => applyStyle({ wrapText: !isWrap })}
              disabled={readOnly}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M4 6h16M4 12h12a3 3 0 0 1 0 6h-3" />
                <polyline points="13 15 10 18 13 21" />
              </svg>
              Wrap
            </button>

            <div style={sep} />

            <button
              style={fmtBtn(cs.textAlign === "left")}
              onClick={() => applyStyle({ textAlign: "left" })}
              disabled={readOnly}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <line x1="1" y1="4" x2="15" y2="4" />
                <line x1="1" y1="8" x2="10" y2="8" />
                <line x1="1" y1="12" x2="13" y2="12" />
              </svg>
            </button>
            <button
              style={fmtBtn(cs.textAlign === "center")}
              onClick={() => applyStyle({ textAlign: "center" })}
              disabled={readOnly}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <line x1="1" y1="4" x2="15" y2="4" />
                <line x1="4" y1="8" x2="12" y2="8" />
                <line x1="2" y1="12" x2="14" y2="12" />
              </svg>
            </button>
            <button
              style={fmtBtn(cs.textAlign === "right")}
              onClick={() => applyStyle({ textAlign: "right" })}
              disabled={readOnly}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <line x1="1" y1="4" x2="15" y2="4" />
                <line x1="6" y1="8" x2="15" y2="8" />
                <line x1="3" y1="12" x2="15" y2="12" />
              </svg>
            </button>

            <div style={sep} />

            <label
              title="Text color"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
                border: "1px solid rgba(255,255,255,.22)",
                borderRadius: 4,
                padding: "2px 6px",
                cursor: "pointer",
                position: "relative",
                color: "#eef1f2",
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 700, lineHeight: 1 }}>
                A
              </span>
              <span
                style={{
                  width: 14,
                  height: 3,
                  borderRadius: 1,
                  background: cs.color ?? "#c00000",
                  display: "block",
                }}
              />
              <input
                type="color"
                value={cs.color ?? "#c00000"}
                onChange={(e) => applyStyle({ color: e.target.value })}
                disabled={readOnly}
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: 0,
                  cursor: "pointer",
                  width: "100%",
                  height: "100%",
                }}
              />
            </label>

            <label
              title="Cell fill color"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
                border: "1px solid rgba(255,255,255,.22)",
                borderRadius: 4,
                padding: "2px 6px",
                cursor: "pointer",
                position: "relative",
                color: "#eef1f2",
              }}
            >
              <span style={{ fontSize: 11 }}>▬</span>
              <span
                style={{
                  width: 14,
                  height: 3,
                  borderRadius: 1,
                  background: cs.bgColor ?? "#fff9c4",
                  display: "block",
                }}
              />
              <input
                type="color"
                value={cs.bgColor ?? "#fff9c4"}
                onChange={(e) => applyStyle({ bgColor: e.target.value })}
                disabled={readOnly}
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: 0,
                  cursor: "pointer",
                  width: "100%",
                  height: "100%",
                }}
              />
            </label>

            <div style={sep} />

            <select
              value={cs.border ?? ""}
              style={{ ...fmtSel, width: 72 }}
              onChange={(e) =>
                applyStyle({ border: (e.target.value || undefined) as any })
              }
              disabled={readOnly}
              aria-label="Cell border style"
            >
              <option value="">Grid</option>
              <option value="none">None</option>
              <option value="box">Box</option>
              <option value="thick">Thick</option>
            </select>

            <div style={sep} />

            <span
              style={{
                background: "rgba(192,138,62,.18)",
                border: "1px solid rgba(192,138,62,.5)",
                color: C.brassLight,
                fontSize: 11,
                fontWeight: 600,
                padding: "3px 8px",
                borderRadius: 5,
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              A4 Landscape
            </span>

            <div
              role="group"
              aria-label="Grid density"
              style={{
                display: "flex",
                border: "1px solid rgba(255,255,255,.25)",
                borderRadius: 5,
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              {(["compact", "standard", "comfortable"] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => dispatch({ type: "SET_DENSITY", d })}
                  disabled={readOnly}
                  style={{
                    background: st.density === d ? C.brass : "transparent",
                    border: "none",
                    color: st.density === d ? "#26190a" : "#cfd8dd",
                    padding: "4px 9px",
                    fontSize: 11.5,
                    fontWeight: st.density === d ? 600 : 400,
                    cursor: "pointer",
                    fontFamily: "Inter,sans-serif",
                  }}
                >
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Zoom level"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                flexShrink: 0,
              }}
            >
              <button
                onClick={() =>
                  dispatch({ type: "SET_ZOOM", zoom: st.zoom - 10 })
                }
                style={{
                  background: "rgba(255,255,255,.08)",
                  border: "1px solid rgba(255,255,255,.2)",
                  color: "#cfd8dd",
                  borderRadius: 4,
                  padding: "3px 7px",
                  cursor: "pointer",
                }}
              >
                −
              </button>
              <span
                style={{
                  color: "#cfd8dd",
                  fontSize: 12,
                  minWidth: 40,
                  textAlign: "center",
                  fontFamily: '"JetBrains Mono",monospace',
                }}
              >
                {zoomVal}%
              </span>
              <button
                onClick={() =>
                  dispatch({ type: "SET_ZOOM", zoom: st.zoom + 10 })
                }
                style={{
                  background: "rgba(255,255,255,.08)",
                  border: "1px solid rgba(255,255,255,.2)",
                  color: "#cfd8dd",
                  borderRadius: 4,
                  padding: "3px 7px",
                  cursor: "pointer",
                }}
              >
                +
              </button>
              <button
                onClick={() => dispatch({ type: "SET_ZOOM", zoom: 100 })}
                style={{
                  background: "rgba(255,255,255,.08)",
                  border: "1px solid rgba(255,255,255,.2)",
                  color: "#cfd8dd",
                  borderRadius: 4,
                  padding: "3px 6px",
                  fontSize: 10,
                  cursor: "pointer",
                }}
              >
                1:1
              </button>
            </div>
          </div>
        )}

        {/* Row 3 — Formula bar */}
        {toolMode === "custom" && (
          <div
            style={{
              background: "#0d2540",
              borderBottom: "2px solid rgba(192,138,62,.3)",
              display: "flex",
              alignItems: "center",
              padding: "4px 10px",
              gap: 7,
              minHeight: 33,
            }}
          >
            <input
              value={cellAddr}
              readOnly
              style={{
                background: "rgba(255,255,255,.09)",
                border: "1px solid rgba(255,255,255,.22)",
                color: "#fff",
                borderRadius: 4,
                padding: "3px 6px",
                fontSize: 12,
                fontFamily: '"JetBrains Mono",monospace',
                fontWeight: 600,
                width: 70,
                textAlign: "center",
                outline: "none",
              }}
              aria-label="Cell address"
            />
            <div
              style={{
                width: 1,
                height: 18,
                background: "rgba(255,255,255,.15)",
              }}
            />
            <span
              style={{
                color: C.brassLight,
                fontSize: 13,
                fontStyle: "italic",
                fontWeight: 700,
                fontFamily: '"JetBrains Mono",monospace',
                userSelect: "none",
              }}
            >
              fx
            </span>
            <input
              value={fxVal}
              disabled={readOnly}
              onFocus={() => setFxActive(true)}
              onBlur={() => {
                setFxActive(false);
                handleCommit(fxVal);
              }}
              onChange={(e) => setFxVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleCommit(fxVal);
                  setFxActive(false);
                }
                if (e.key === "Escape") {
                  setFxActive(false);
                  const c2 = sheet?.cells[`${st.selRow}_${st.selCol}`];
                  setFxVal(
                    c2?.formula ? "=" + c2.formula : String(c2?.value ?? ""),
                  );
                }
              }}
              placeholder="Value or =formula…"
              aria-label="Formula bar"
              style={{
                flex: 1,
                background: "rgba(255,255,255,.07)",
                border: "1px solid rgba(255,255,255,.15)",
                color: "#eef1f2",
                borderRadius: 4,
                padding: "3px 8px",
                fontSize: 12.5,
                fontFamily: '"JetBrains Mono",monospace',
                outline: "none",
                minWidth: 0,
              }}
            />
            <button
              onClick={() => handleCommit(fxVal)}
              disabled={readOnly}
              style={{
                background: "none",
                border: "1px solid transparent",
                color: "#7e8e98",
                borderRadius: 4,
                padding: "2px 7px",
                cursor: "pointer",
              }}
            >
              ✓
            </button>
            <button
              onClick={() => {
                setFxActive(false);
                const c2 = sheet?.cells[`${st.selRow}_${st.selCol}`];
                setFxVal(
                  c2?.formula ? "=" + c2.formula : String(c2?.value ?? ""),
                );
              }}
              style={{
                background: "none",
                border: "1px solid transparent",
                color: "#7e8e98",
                borderRadius: 4,
                padding: "2px 7px",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* ═══ SHEET TABS ══════════════════════════════════════════════════════ */}
      {toolMode === "custom" && (
        <div
          style={{
            background: C.desk,
            borderBottom: `1px solid ${C.lineStrong}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "5px 14px",
            gap: 10,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 3,
              overflowX: "auto",
              flex: 1,
            }}
          >
            {st.sheets.map((s, i) => {
              const isAct = i === st.activeIdx,
                isRen = renamingTab === i;
              return (
                <div key={s.id} style={{ position: "relative" }}>
                  <button
                    onClick={() => dispatch({ type: "SWITCH", idx: i })}
                    onDoubleClick={() => !readOnly && startRename(i)}
                    style={{
                      padding: "4px 12px",
                      fontSize: 12,
                      fontWeight: isAct ? 600 : 400,
                      background: isAct ? "rgba(192,138,62,0.16)" : "#fff",
                      border: `1px solid ${isAct ? C.brass : C.line}`,
                      color: isAct ? C.ink : C.muted,
                      borderRadius: 5,
                      whiteSpace: "nowrap",
                      cursor: "pointer",
                      fontFamily: "Inter,sans-serif",
                      display: isRen ? "none" : "block",
                    }}
                  >
                    {s.name}
                  </button>
                  {isRen && (
                    <input
                      ref={tabInputRef}
                      value={renameVal}
                      onChange={(e) => setRenameVal(e.target.value)}
                      onBlur={finishRename}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") finishRename();
                        if (e.key === "Escape") setRenamingTab(null);
                      }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        border: `1px solid ${C.brass}`,
                        borderRadius: 5,
                        fontSize: 12,
                        textAlign: "center",
                        outline: "none",
                        fontFamily: "Inter,sans-serif",
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 3,
              flexShrink: 0,
            }}
          >
            {[
              {
                label: "+",
                title: "Add new sheet",
                fn: () => !readOnly && dispatch({ type: "ADD_SHEET" }),
              },
              {
                label: "📄",
                title: "Duplicate sheet",
                fn: () => !readOnly && dispatch({ type: "DUPLICATE_SHEET" }),
              },
              {
                label: "🗑",
                title: "Delete sheet",
                fn: () => {
                  if (readOnly) return;
                  if (st.sheets.length <= 1) {
                    toast.error("Cannot delete the last sheet.");
                    return;
                  }
                  if (
                    confirm(
                      `Delete sheet "${sheet?.name}"? This cannot be undone.`,
                    )
                  )
                    dispatch({ type: "DELETE_SHEET", idx: st.activeIdx });
                },
              },
            ].map(({ label, title, fn }) => (
              <button
                key={label}
                onClick={fn}
                title={title}
                disabled={readOnly}
                style={{
                  background: "#fff",
                  border: `1px solid ${C.line}`,
                  fontSize: 13,
                  color: C.muted,
                  cursor: "pointer",
                  padding: "3px 8px",
                  lineHeight: 1,
                  borderRadius: 5,
                  fontFamily: "Inter,sans-serif",
                  transition: "background .1s",
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ═══ VIEWPORT ═══════════════════════════════════════════════════════ */}
      <div
        className="sm-viewport"
        style={{
          flex: 1,
          minHeight: 0,
          overflow: toolMode === "syncfusion" ? "hidden" : "auto",
          background: C.desk,
          paddingBottom: toolMode === "custom" ? (isMobile ? 60 : 80) : 48,
        }}
        role="main"
        aria-label="Spreadsheet canvas"
      >
        {toolMode === "syncfusion" ? (
          <Suspense
            fallback={
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  gap: 12,
                  fontFamily: "Inter,sans-serif",
                  color: C.muted,
                  fontSize: 14,
                }}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    border: "3px solid #dde2e6",
                    borderTopColor: C.brass,
                    borderRadius: "50%",
                    animation: "spin 0.8s linear infinite",
                  }}
                />
                <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
                Loading Syncfusion Spreadsheet…
              </div>
            }
          >
            <div
              style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
              }}
            >
              <div
                style={{
                  padding: "5px 14px",
                  background: "#e8edf2",
                  borderBottom: `1px solid ${C.lineStrong}`,
                  fontSize: 11,
                  color: C.muted,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{ fontWeight: 700, color: C.navy700, fontSize: 11.5 }}
                >
                  ⚡ Syncfusion Spreadsheet
                </span>
                <div
                  style={{
                    marginLeft: "auto",
                    display: "flex",
                    gap: 5,
                    flexShrink: 0,
                  }}
                >
                  <button
                    onClick={handleImportExcel}
                    style={{
                      background: C.navy800,
                      color: "#fff",
                      border: "none",
                      borderRadius: 5,
                      padding: "4px 10px",
                      cursor: "pointer",
                      fontFamily: "Inter,sans-serif",
                      fontSize: 11,
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    Import Excel
                  </button>
                  <button
                    onClick={handleExportExcel}
                    style={{
                      background: C.brass,
                      color: "#26190a",
                      border: "none",
                      borderRadius: 5,
                      padding: "4px 10px",
                      cursor: "pointer",
                      fontFamily: "Inter,sans-serif",
                      fontSize: 11,
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    Export Excel
                  </button>
                </div>
              </div>
              <div style={{ flex: 1, minHeight: 0 }}>
                <SyncfusionCanvas
                  ref={sfRef}
                  initialData={sfInitData}
                  initialJson={savedSyncfusionJson}
                  onNativeExcelLoaded={(json) => {
    console.log(
      "Original Excel structure captured:",
      json
    );

    //setSavedSyncfusionJson(json);
  }}
                  height="100%"
                />
              </div>
            </div>
          </Suspense>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-start",
              minHeight: "100%",
              padding: isMobile ? "16px 8px 24px" : "24px 20px 24px",
              gap: 32,
            }}
          >
            {st.sheets.map((s, sheetIdx) => {
              const isActive = sheetIdx === st.activeIdx;
              const canvasW = Math.round(A4W * scale);
              const canvasH = Math.round(A4H * scale);
              return (
                <div
                  key={s.id}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    alignItems: "center",
                  }}
                >
                  <div
                    className="no-print"
                    style={{
                      fontSize: 10,
                      color: C.muted,
                      fontWeight: 600,
                      letterSpacing: ".06em",
                      textTransform: "uppercase",
                      fontFamily: '"JetBrains Mono",monospace',
                      alignSelf: "flex-start",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span style={{ color: C.brassDark }}>
                      Sheet {sheetIdx + 1}
                    </span>
                    <span>—</span>
                    <span>{s.name}</span>
                    {isActive && (
                      <span
                        style={{
                          background: "rgba(192,138,62,.18)",
                          color: C.brassDark,
                          fontSize: 9,
                          padding: "1px 5px",
                          borderRadius: 3,
                          fontWeight: 700,
                        }}
                      >
                        active
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      width: canvasW,
                      height: canvasH,
                      position: "relative",
                      flexShrink: 0,
                    }}
                  >
                    <div
                      id={
                        isActive && !printMode ? "sm-print-canvas" : undefined
                      }
                      data-sm-print-sheet={printMode ? "true" : undefined}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: A4W,
                        height: A4H,
                        background: C.paper,
                        boxShadow: isActive
                          ? `0 0 0 2px ${C.brassDark}, 0 22px 44px -10px rgba(11,34,54,.28)`
                          : "0 1px 2px rgba(11,34,54,.06), 0 14px 28px -8px rgba(11,34,54,.16)",
                        padding: SAFE,
                        display: "flex",
                        flexDirection: "column",
                        transform: `scale(${scale})`,
                        transformOrigin: "top left",
                        boxSizing: "border-box",
                      }}
                    >
                      {isActive ? (
                        <CellGrid
                          sheet={s}
                          selRow={st.selRow}
                          selCol={st.selCol}
                          editing={readOnly ? false : st.editing}
                          editVal={st.editVal}
                          onSelect={handleSelect}
                          onStartEdit={readOnly ? () => {} : handleStartEdit}
                          onEditChange={
                            readOnly
                              ? () => {}
                              : (v) => dispatch({ type: "EDIT_CHANGE", val: v })
                          }
                          onCommit={readOnly ? () => {} : handleCommit}
                          onCancel={() => dispatch({ type: "CANCEL" })}
                          onNavigate={handleNavigate}
                          onResizeCol={readOnly ? () => {} : handleResizeCol}
                          onResizeRow={readOnly ? () => {} : handleResizeRow}
                          onInsertRowAbove={
                            readOnly ? () => {} : handleInsertRowAbove
                          }
                          onInsertRowBelow={
                            readOnly ? () => {} : handleInsertRowBelow
                          }
                          onDeleteRow={readOnly ? () => {} : handleDeleteRow}
                          onInsertColLeft={
                            readOnly ? () => {} : handleInsertColLeft
                          }
                          onInsertColRight={
                            readOnly ? () => {} : handleInsertColRight
                          }
                          onDeleteCol={readOnly ? () => {} : handleDeleteCol}
                          onSetSpan={readOnly ? () => {} : handleSetSpan}
                          onApplyBorder={
                            readOnly
                              ? () => {}
                              : (row, col, border) =>
                                  handleApplyBorder(row, col, border)
                          }
                          onCopySelection={(rows, cols) =>
                            toast.success(
                              `Copied ${rows} × ${cols} cells to clipboard`,
                            )
                          }
                        />
                      ) : (
                        <CellGrid
                          sheet={s}
                          selRow={-1}
                          selCol={-1}
                          editing={false}
                          editVal=""
                          onSelect={() =>
                            dispatch({ type: "SWITCH", idx: sheetIdx })
                          }
                          onStartEdit={() => {}}
                          onEditChange={() => {}}
                          onCommit={() => {}}
                          onCancel={() => {}}
                          onNavigate={() => {}}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ═══ ASSESSMENT PANEL ═══════════════════════════════════════════════ */}
      <InternalAssessmentPanel
        open={st.assessOpen}
        vals={assessVals}
        onUpdate={updateAssessVals}
        dataIsReal={dataIsReal}
        readOnly={readOnly}
        moduleLabel={modulePanelTitle}
      />

      {/* PDF ONLY: SECOND PAGE */}
      {printMode && (
        <div
          id="sm-assessment-print-page"
          style={{
            width: "297mm",
            minHeight: "210mm",
            background: "#ffffff",
            padding: "12mm",
            boxSizing: "border-box",
            pageBreakBefore: "always",
            breakBefore: "page",
          }}
        >
          <InternalAssessmentPanel
            open={true}
            vals={assessVals}
            onUpdate={() => {}}
            dataIsReal={dataIsReal}
            readOnly={true}
            printMode={true}
            moduleLabel={modulePanelTitle}
          />
        </div>
      )}

      {st.assessOpen && !printMode && (
        <div
          onClick={() => dispatch({ type: "TOGGLE_ASSESS" })}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(18,30,50,.22)",
            zIndex: 48,
          }}
        />
      )}

      {/* ═══ STATUS BAR ═════════════════════════════════════════════════════ */}

      {/* ═══ STATUS BAR ═════════════════════════════════════════════════════ */}
      {!printMode && (
        <div
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 50,
            background: "#f0ead4",
            borderTop: `1px solid ${C.lineStrong}`,
            display: "flex",
            alignItems: "center",
            height: isMobile ? 52 : 47,
            padding: isMobile ? "0 8px" : "0 14px",
            fontSize: 12,
            color: C.ink,
            gap: isMobile ? 5 : 8,
            flexShrink: 0,
          }}
        >
          <div
            ref={tmplDropRef}
            style={{ position: "relative", flexShrink: 0 }}
          >
            <button
              onClick={() => setTmplDropOpen((v) => !v)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                background: "#fff",
                border: `1px solid ${C.lineStrong}`,
                color: C.ink,
                borderRadius: 5,
                padding: "5px 10px",
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "Inter,sans-serif",
                flexShrink: 0,
              }}
              title="Assessment Templates"
            >
              <span>📋</span>
              <span
                style={{
                  maxWidth: isMobile ? 80 : 140,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {isMobile
                  ? st.activeSample
                    ? st.activeSample.split(" ")[0]
                    : "Template"
                  : (st.activeSample ?? "Select Template")}
              </span>
              <span
                style={{
                  fontSize: 10,
                  color: C.muted,
                  transform: tmplDropOpen ? "rotate(180deg)" : "none",
                  transition: "transform .2s",
                  display: "inline-block",
                }}
              >
                ▼
              </span>
            </button>

            {tmplDropOpen && (
              <div
                style={{
                  position: "absolute",
                  bottom: "100%",
                  left: 0,
                  marginBottom: 6,
                  background: "#fff",
                  border: `1px solid ${C.lineStrong}`,
                  borderRadius: 8,
                  boxShadow: "0 8px 28px rgba(0,0,0,.16)",
                  minWidth: isMobile ? Math.min(270, windowWidth - 16) : 270,
                  maxWidth: isMobile ? windowWidth - 16 : 320,
                  zIndex: 200,
                  overflow: "hidden",
                  maxHeight: isMobile ? "60vh" : "none",
                  overflowY: isMobile ? "auto" : "visible",
                }}
              >
                <div
                  style={{
                    padding: "6px 10px 3px",
                    fontSize: 10,
                    fontWeight: 700,
                    color: C.muted,
                    textTransform: "uppercase",
                    letterSpacing: ".06em",
                    background: "#f9fafc",
                    borderBottom: `1px solid ${C.line}`,
                  }}
                >
                  Built-in Templates
                </div>
                {BUILTIN_TEMPLATES.map((t) => (
                  <button
                    key={t.name}
                    onClick={() => applyBuiltinTemplate(t.name)}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "8px 14px",
                      background:
                        st.activeSample === t.name
                          ? "rgba(192,138,62,0.1)"
                          : "transparent",
                      border: "none",
                      fontSize: 12.5,
                      color: C.ink,
                      cursor: "pointer",
                      fontFamily: "Inter,sans-serif",
                      fontWeight: st.activeSample === t.name ? 600 : 400,
                      borderBottom: `1px solid ${C.line}`,
                    }}
                  >
                    {st.activeSample === t.name && (
                      <span style={{ color: C.brass, marginRight: 6 }}>✓</span>
                    )}
                    {t.name}
                  </button>
                ))}

                {savedTemplates.length > 0 && (
                  <>
                    <div
                      style={{
                        padding: "6px 10px 3px",
                        fontSize: 10,
                        fontWeight: 700,
                        color: C.muted,
                        textTransform: "uppercase",
                        letterSpacing: ".06em",
                        background: "#f9fafc",
                        borderBottom: `1px solid ${C.line}`,
                      }}
                    >
                      Saved Templates
                    </div>
                    {savedTemplates.map((t) => (
                      <div
                        key={t.name}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          borderBottom: `1px solid ${C.line}`,
                        }}
                      >
                        <button
                          onClick={() => applySavedTemplate(t)}
                          style={{
                            flex: 1,
                            textAlign: "left",
                            padding: "8px 14px",
                            background:
                              st.activeSample === t.name
                                ? "rgba(192,138,62,0.1)"
                                : "transparent",
                            border: "none",
                            fontSize: 12.5,
                            color: C.ink,
                            cursor: "pointer",
                            fontFamily: "Inter,sans-serif",
                          }}
                        >
                          {st.activeSample === t.name && (
                            <span style={{ color: C.brass, marginRight: 6 }}>
                              ✓
                            </span>
                          )}
                          {t.name}
                        </button>
                        <button
                          onClick={() => deleteSavedTemplate(t.name)}
                          title="Delete template"
                          style={{
                            background: "none",
                            border: "none",
                            color: "#bbb",
                            cursor: "pointer",
                            padding: "8px 10px",
                            fontSize: 14,
                            flexShrink: 0,
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </>
                )}

                <div
                  style={{ height: 1, background: C.line, margin: "2px 0" }}
                />
                <button
                  onClick={() => {
                    setSaveTmplName(sheet?.name ?? "");
                    setSaveTmplModal(true);
                    setTmplDropOpen(false);
                  }}
                  style={{
                    display: "flex",
                    width: "100%",
                    alignItems: "center",
                    gap: 7,
                    padding: "9px 14px",
                    background: "transparent",
                    border: "none",
                    fontSize: 12,
                    color: C.ok,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "Inter,sans-serif",
                  }}
                >
                  <span>＋</span> Save current sheet as template…
                </button>
              </div>
            )}
          </div>

          <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
            <button
              onClick={() => dispatch({ type: "TOGGLE_ASSESS" })}
              aria-expanded={st.assessOpen}
              aria-controls="sm-assess-panel"
              aria-label={
                st.assessOpen
                  ? "Close Net Assessment panel"
                  : "Open Net Assessment panel"
              }
              style={{
                background: st.assessOpen ? C.brass : C.navy800,
                color: st.assessOpen ? "#26190a" : "#fff",
                border: `1px solid ${st.assessOpen ? C.brassDark : C.navy700}`,
                borderRadius: 6,
                padding: isMobile ? "5px 10px" : "5px 14px",
                fontSize: isMobile ? 11.5 : 12.5,
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 5,
                fontFamily: "Inter,sans-serif",
                transition: "background .12s",
                whiteSpace: "nowrap",
              }}
            >
              📋 {isMobile ? "Assess" : "Assessment"}{" "}
              <span
                style={{
                  display: "inline-block",
                  transition: "transform .3s",
                  transform: st.assessOpen ? "rotate(180deg)" : "none",
                  fontSize: 10,
                }}
              >
                ▲
              </span>
            </button>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isMobile ? 4 : 7,
              flexShrink: 0,
            }}
          >
            {toolMode === "custom" && !isMobile && (
              <span
                style={{
                  fontSize: 10.5,
                  fontFamily: '"JetBrains Mono",monospace',
                  color: C.muted,
                  padding: "3px 9px",
                  background: "rgba(0,0,0,.04)",
                  border: `1px solid ${C.line}`,
                  borderRadius: 5,
                  whiteSpace: "nowrap",
                }}
              >
                {cellAddr} · Sheet {st.activeIdx + 1}/{st.sheets.length}
              </span>
            )}
            {toolMode === "custom" && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  background: "#fff",
                  border: `1px solid ${C.lineStrong}`,
                  borderRadius: 7,
                  padding: 2,
                }}
              >
                <button
                  onClick={() =>
                    dispatch({
                      type: "SWITCH",
                      idx: Math.max(0, st.activeIdx - 1),
                    })
                  }
                  disabled={st.activeIdx <= 0}
                  style={{
                    background: "none",
                    border: "none",
                    color: C.muted,
                    fontSize: 14,
                    padding: "3px 6px",
                    borderRadius: 5,
                    cursor: "pointer",
                    lineHeight: 1,
                    opacity: st.activeIdx <= 0 ? 0.3 : 1,
                  }}
                >
                  ‹
                </button>
                <span
                  style={{
                    fontFamily: '"JetBrains Mono",monospace',
                    fontWeight: 700,
                    padding: "0 3px",
                    color: C.navy800,
                    fontSize: 11.5,
                  }}
                >
                  {st.activeIdx + 1}
                </span>
                <button
                  onClick={() =>
                    dispatch({
                      type: "SWITCH",
                      idx: Math.min(st.sheets.length - 1, st.activeIdx + 1),
                    })
                  }
                  disabled={st.activeIdx >= st.sheets.length - 1}
                  style={{
                    background: "none",
                    border: "none",
                    color: C.muted,
                    fontSize: 14,
                    padding: "3px 6px",
                    borderRadius: 5,
                    cursor: "pointer",
                    lineHeight: 1,
                    opacity: st.activeIdx >= st.sheets.length - 1 ? 0.3 : 1,
                  }}
                >
                  ›
                </button>
              </div>
            )}
            {!readOnly && (
              <button
                onClick={doSave}
                aria-label="Save assessment"
                style={{
                  background: C.brass,
                  color: "#26190a",
                  border: "none",
                  borderRadius: 6,
                  padding: isMobile ? "5px 10px" : "5px 14px",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  fontFamily: "Inter,sans-serif",
                }}
              >
                💾 {isMobile ? "" : "Save"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Save template modal */}
      {saveTmplModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setSaveTmplModal(false);
          }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(10,20,30,.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 130,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 10,
              width: 400,
              padding: 24,
              boxShadow: "0 24px 60px rgba(0,0,0,.32)",
            }}
          >
            <h3 style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 700 }}>
              Save as Template
            </h3>
            <p
              style={{
                margin: "0 0 14px",
                fontSize: 12.5,
                color: C.muted,
                lineHeight: 1.6,
              }}
            >
              Save the current A4 canvas sheet as a reusable assessment
              template.
            </p>
            <input
              autoFocus
              value={saveTmplName}
              onChange={(e) => setSaveTmplName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") doSaveTemplate();
                if (e.key === "Escape") setSaveTmplModal(false);
              }}
              placeholder="Template name…"
              style={{
                width: "100%",
                border: `1px solid ${C.lineStrong}`,
                borderRadius: 5,
                padding: "9px 10px",
                fontSize: 13,
                outline: "none",
                fontFamily: "Inter,sans-serif",
                boxSizing: "border-box",
                marginBottom: 16,
              }}
            />
            <div
              style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}
            >
              <button
                onClick={() => setSaveTmplModal(false)}
                style={{
                  background: "none",
                  border: `1px solid ${C.line}`,
                  color: C.muted,
                  borderRadius: 5,
                  padding: "7px 14px",
                  cursor: "pointer",
                  fontFamily: "Inter,sans-serif",
                  fontSize: 12.5,
                }}
              >
                Cancel
              </button>
              <button
                onClick={doSaveTemplate}
                style={{
                  background: C.brass,
                  border: "none",
                  color: "#26190a",
                  borderRadius: 5,
                  padding: "7px 18px",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "Inter,sans-serif",
                  fontSize: 13,
                }}
              >
                💾 Save Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Help modal */}
      {helpModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Keyboard shortcuts and features"
          onClick={(e) => {
            if (e.target === e.currentTarget) setHelpModal(false);
          }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(10,20,30,.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 120,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 10,
              width: 560,
              maxHeight: "84vh",
              overflow: "auto",
              boxShadow: "0 24px 60px rgba(0,0,0,.32)",
            }}
          >
            <div
              style={{
                padding: "13px 16px",
                borderBottom: `1px solid ${C.line}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                position: "sticky",
                top: 0,
                background: "#fff",
              }}
            >
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>
                Keyboard Shortcuts & Features
              </h3>
              <button
                onClick={() => setHelpModal(false)}
                aria-label="Close help"
                style={{
                  background: "none",
                  border: "none",
                  fontSize: 17,
                  color: C.muted,
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ padding: 16 }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 12,
                }}
              >
                <tbody>
                  {[
                    ["File & Import/Export", null],
                    ["Ctrl + S", "Save session"],
                    ["Import Excel", "Import .xlsx/.xls"],
                    ["Export Excel", "Export .xlsx"],
                    ["Ctrl+V (table)", "Paste cells with formatting"],
                    ["Print / PDF", "A4 landscape"],
                  ].map(([k, v], i) =>
                    v === null ? (
                      <tr key={i}>
                        <td
                          colSpan={2}
                          style={{
                            padding: "10px 8px 4px",
                            fontSize: 10.5,
                            fontWeight: 700,
                            color: C.muted,
                            textTransform: "uppercase",
                            letterSpacing: ".08em",
                            borderBottom: `1px solid ${C.line}`,
                          }}
                        >
                          {k}
                        </td>
                      </tr>
                    ) : (
                      <tr
                        key={i}
                        style={{ borderBottom: `1px solid ${C.line}` }}
                      >
                        <td
                          style={{
                            padding: "6px 8px",
                            fontFamily: '"JetBrains Mono",monospace',
                            fontSize: 11,
                            color: C.navy700,
                            fontWeight: 600,
                            whiteSpace: "nowrap",
                            width: 230,
                          }}
                        >
                          {k}
                        </td>
                        <td style={{ padding: "6px 8px", color: C.muted }}>
                          {v}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

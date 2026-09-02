import React, { useRef, useEffect, useCallback, useMemo, useState } from 'react';
import ReactDOM from 'react-dom';
import type { SheetData, CellData } from './lib/ceramicTemplate';
import { getCellDisplay } from './lib/formula';

const DEFAULT_FONT = 'Arial Narrow';

export interface CellGridHandle {
  focusTable: () => void;
}

interface Props {
  sheet: SheetData;
  selRow: number;
  selCol: number;
  editing: boolean;
  editVal: string;
  onSelect: (row: number, col: number) => void;
  onStartEdit: (initVal?: string) => void;
  onEditChange: (v: string) => void;
  onCommit: (v: string) => void;
  onCancel: () => void;
  onNavigate: (dr: number, dc: number) => void;
  onResizeCol?: (col: number, newWidth: number) => void;
  onResizeRow?: (row: number, newHeight: number) => void;
  onInsertRowAbove?: (row: number) => void;
  onInsertRowBelow?: (row: number) => void;
  onDeleteRow?: (row: number) => void;
  onInsertColLeft?: (col: number) => void;
  onInsertColRight?: (col: number) => void;
  onDeleteCol?: (col: number) => void;
  onSetSpan?: (row: number, col: number, rowSpan: number, colSpan: number) => void;
  onApplyBorder?: (row: number, col: number, border: 'none' | 'box' | 'thick' | undefined) => void;
  onCopySelection?: (rows: number, cols: number) => void;
}

interface CtxState { x: number; y: number; row: number; col: number; }

// ─── Covered-cell mask ────────────────────────────────────────────────────────
function buildCoverSet(cells: Record<string, CellData>, numRows: number, numCols: number): Set<string> {
  const covered = new Set<string>();
  for (let r = 0; r < numRows; r++) {
    for (let c = 0; c < numCols; c++) {
      const cell = cells[`${r}_${c}`];
      const cs = cell?.colSpan ?? 1;
      const rs = cell?.rowSpan ?? 1;
      if (cs > 1 || rs > 1) {
        for (let dr = 0; dr < rs; dr++) {
          for (let dc = 0; dc < cs; dc++) {
            if (dr !== 0 || dc !== 0) covered.add(`${r + dr}_${c + dc}`);
          }
        }
      }
    }
  }
  return covered;
}

// ─── Context Menu ─────────────────────────────────────────────────────────────
function ContextMenu({
  ctx, sheet, onClose, onResizeCol, onResizeRow,
  onInsertRowAbove, onInsertRowBelow, onDeleteRow,
  onInsertColLeft, onInsertColRight, onDeleteCol,
  onSetSpan, onApplyBorder,
}: {
  ctx: CtxState;
  sheet: SheetData;
  onClose: () => void;
  onResizeCol?: (col: number, w: number) => void;
  onResizeRow?: (row: number, h: number) => void;
  onInsertRowAbove?: (row: number) => void;
  onInsertRowBelow?: (row: number) => void;
  onDeleteRow?: (row: number) => void;
  onInsertColLeft?: (col: number) => void;
  onInsertColRight?: (col: number) => void;
  onDeleteCol?: (col: number) => void;
  onSetSpan?: (row: number, col: number, rowSpan: number, colSpan: number) => void;
  onApplyBorder?: (row: number, col: number, border: 'none' | 'box' | 'thick' | undefined) => void;
}) {
  const menuW = 230, menuH = 400;
  const x = ctx.x + menuW > window.innerWidth  - 8 ? ctx.x - menuW : ctx.x;
  const y = ctx.y + menuH > window.innerHeight - 8 ? ctx.y - menuH : ctx.y;
  const safeX = Math.max(4, x);
  const safeY = Math.max(4, y);

  type Item = { label: string; fn: () => void; danger?: boolean; icon?: string } | null;
  const items: Item[] = [
    { icon: '↑', label: 'Insert Row Above',  fn: () => { onInsertRowAbove?.(ctx.row); onClose(); } },
    { icon: '↓', label: 'Insert Row Below',  fn: () => { onInsertRowBelow?.(ctx.row); onClose(); } },
    { icon: '✕', label: 'Delete This Row',   fn: () => { onDeleteRow?.(ctx.row); onClose(); }, danger: true },
    null,
    { icon: '←', label: 'Insert Column Left',  fn: () => { onInsertColLeft?.(ctx.col); onClose(); } },
    { icon: '→', label: 'Insert Column Right', fn: () => { onInsertColRight?.(ctx.col); onClose(); } },
    { icon: '✕', label: 'Delete This Column',  fn: () => { onDeleteCol?.(ctx.col); onClose(); }, danger: true },
    null,
    { icon: '↔', label: 'Set Column Width…', fn: () => {
      const cur = sheet.colWidths[ctx.col] ?? 84;
      const v = prompt(`Column width in pixels (current: ${cur}px):`, String(cur));
      const n = parseInt(v ?? '', 10);
      if (n > 0) onResizeCol?.(ctx.col, n);
      onClose();
    }},
    { icon: '↕', label: 'Set Row Height…', fn: () => {
      const cur = sheet.rowHeights[ctx.row] ?? 22;
      const v = prompt(`Row height in pixels (current: ${cur}px):`, String(cur));
      const n = parseInt(v ?? '', 10);
      if (n > 0) onResizeRow?.(ctx.row, n);
      onClose();
    }},
    null,
    { icon: '⊞', label: 'Merge / Set Span…', fn: () => {
      const curCell = sheet.cells[`${ctx.row}_${ctx.col}`];
      const curCs = curCell?.colSpan ?? 1;
      const curRs = curCell?.rowSpan ?? 1;
      const v = prompt(
        `Merge cells: enter ColSpan, RowSpan\ne.g. "3,1" = 3 columns wide, 1 row tall\nCurrent: ${curCs},${curRs}`,
        `${curCs},${curRs}`
      );
      if (v === null) { onClose(); return; }
      const parts = v.split(',').map(s => parseInt(s.trim(), 10));
      const cs = Math.max(1, isFinite(parts[0]) ? parts[0] : 1);
      const rs = Math.max(1, isFinite(parts[1]) ? parts[1] : 1);
      onSetSpan?.(ctx.row, ctx.col, rs, cs);
      onClose();
    }},
    { icon: '◻', label: 'Unmerge Cell', fn: () => { onSetSpan?.(ctx.row, ctx.col, 1, 1); onClose(); } },
    null,
    { icon: '▣', label: 'Box Border',          fn: () => { onApplyBorder?.(ctx.row, ctx.col, 'box'); onClose(); } },
    { icon: '═', label: 'Thick Border',         fn: () => { onApplyBorder?.(ctx.row, ctx.col, 'thick'); onClose(); } },
    { icon: '□', label: 'No Border',            fn: () => { onApplyBorder?.(ctx.row, ctx.col, 'none'); onClose(); } },
    { icon: '·', label: 'Grid Border (default)',fn: () => { onApplyBorder?.(ctx.row, ctx.col, undefined); onClose(); } },
  ];

  const menuJsx = (
    <div
      onMouseDown={e => e.stopPropagation()}
      style={{
        position: 'fixed', left: safeX, top: safeY, zIndex: 9999,
        background: '#ffffff', border: '1px solid #c8d0d8',
        borderRadius: 7, boxShadow: '0 10px 32px rgba(0,0,0,.18)',
        minWidth: menuW, overflow: 'hidden',
        fontFamily: `"${DEFAULT_FONT}", Arial, sans-serif`, fontSize: 12.5,
      }}
    >
      <div style={{ padding: '6px 12px 5px', background: '#f0f4fa', borderBottom: '1px solid #dce4ec', fontSize: 10.5, fontWeight: 700, color: '#5c6b75', letterSpacing: '.06em', textTransform: 'uppercase' }}>
        Row {ctx.row + 1} · Column {ctx.col + 1}
      </div>
      {items.map((item, i) =>
        item === null ? (
          <div key={i} style={{ height: 1, background: '#e8ecf0', margin: '3px 0' }} />
        ) : (
          <button
            key={i}
            onClick={item.fn}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              width: '100%', textAlign: 'left',
              padding: '7px 14px', background: 'transparent', border: 'none',
              color: item.danger ? '#c0392b' : '#152230', cursor: 'pointer',
              fontFamily: 'inherit', fontSize: 12.5,
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = item.danger ? '#fef2f2' : '#eef3fb'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
          >
            <span style={{ fontSize: 11, width: 14, textAlign: 'center', flexShrink: 0, opacity: 0.7 }}>{item.icon}</span>
            {item.label}
          </button>
        )
      )}
    </div>
  );

  return ReactDOM.createPortal(menuJsx, document.body);
}

// ─── Main Grid ────────────────────────────────────────────────────────────────
export function CellGrid({
  sheet, selRow, selCol, editing, editVal,
  onSelect, onStartEdit, onEditChange, onCommit, onCancel, onNavigate,
  onResizeCol, onResizeRow,
  onInsertRowAbove, onInsertRowBelow, onDeleteRow,
  onInsertColLeft, onInsertColRight, onDeleteCol,
  onSetSpan, onApplyBorder,
  onCopySelection,
}: Props) {
  const inputRef  = useRef<HTMLInputElement>(null);
  const tableRef  = useRef<HTMLTableElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [ctxMenu, setCtxMenu] = useState<CtxState | null>(null);

  // ── Multi-cell selection state ─────────────────────────────────────────────
  // Anchor = where selection started; selRow/selCol = current end of selection
  const [anchorRow, setAnchorRow] = useState(Math.max(0, selRow));
  const [anchorCol, setAnchorCol] = useState(Math.max(0, selCol));
  const holdAnchorRef = useRef(false); // true → don't reset anchor when selRow/selCol updates
  const isDraggingRef = useRef(false);

  // Sync anchor when parent moves selection (arrows, tab, etc.) — unless extending
  useEffect(() => {
    if (!holdAnchorRef.current) {
      setAnchorRow(Math.max(0, selRow));
      setAnchorCol(Math.max(0, selCol));
    }
    holdAnchorRef.current = false;
  }, [selRow, selCol]);

  // Auto-scroll selected row into view
  useEffect(() => {
    if (selRow < 0 || !scrollRef.current || !tableRef.current) return;
    const tbody = tableRef.current.querySelector('tbody');
    if (!tbody) return;
    const trs = tbody.children;
    if (trs[selRow]) {
      (trs[selRow] as HTMLElement).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selRow, selCol]);

  // Compute selection rectangle
  const rMin = Math.min(anchorRow, Math.max(0, selRow));
  const rMax = Math.max(anchorRow, Math.max(0, selRow));
  const cMin = Math.min(anchorCol, Math.max(0, selCol));
  const cMax = Math.max(anchorCol, Math.max(0, selCol));
  const isMultiSel = rMin < rMax || cMin < cMax;

  // Ctrl+C: copy selection as tab-separated values
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.key.toLowerCase() !== 'c') return;
      if (editing || selRow < 0) return;
      const rows: string[] = [];
      for (let r = rMin; r <= rMax; r++) {
        const cols: string[] = [];
        for (let c = cMin; c <= cMax; c++) {
          cols.push(String(getCellDisplay(r, c, sheet) ?? ''));
        }
        rows.push(cols.join('\t'));
      }
      navigator.clipboard.writeText(rows.join('\n')).catch(() => {});
      if (isMultiSel) {
        onCopySelection?.(rMax - rMin + 1, cMax - cMin + 1);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [rMin, rMax, cMin, cMax, editing, sheet, isMultiSel, selRow, onCopySelection]);

  // End drag on global mouseup
  useEffect(() => {
    const up = () => { isDraggingRef.current = false; };
    document.addEventListener('mouseup', up);
    return () => document.removeEventListener('mouseup', up);
  }, []);

  useEffect(() => { if (editing) inputRef.current?.focus(); }, [editing, selRow, selCol]);

  useEffect(() => {
    if (!ctxMenu) return;
    const close = () => setCtxMenu(null);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [ctxMenu]);

  const covered = useMemo(
    () => buildCoverSet(sheet.cells, sheet.numRows, sheet.numCols),
    [sheet.cells, sheet.numRows, sheet.numCols]
  );

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTableElement>) => {
    if (editing) return;
    const shift = e.shiftKey;
    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        if (shift) holdAnchorRef.current = true;
        onNavigate(-1, 0);
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (shift) holdAnchorRef.current = true;
        onNavigate(1, 0);
        break;
      case 'ArrowLeft':
        e.preventDefault();
        if (shift) holdAnchorRef.current = true;
        onNavigate(0, -1);
        break;
      case 'ArrowRight':
        e.preventDefault();
        if (shift) holdAnchorRef.current = true;
        onNavigate(0, 1);
        break;
      case 'Tab':
        e.preventDefault();
        onNavigate(0, e.shiftKey ? -1 : 1);
        break;
      case 'Enter':
        e.preventDefault();
        onStartEdit();
        break;
      case 'Delete':
      case 'Backspace':
        onCommit('');
        break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) onStartEdit(e.key);
    }
  }, [editing, onNavigate, onStartEdit, onCommit]);

  const handleInputKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter')          { e.preventDefault(); onCommit(editVal); onNavigate(1, 0); }
    else if (e.key === 'Tab')       { e.preventDefault(); onCommit(editVal); onNavigate(0, e.shiftKey ? -1 : 1); }
    else if (e.key === 'Escape')    { e.preventDefault(); onCancel(); }
    else if (e.key === 'ArrowUp')   { e.preventDefault(); onCommit(editVal); onNavigate(-1, 0); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); onCommit(editVal); onNavigate(1, 0); }
  }, [editVal, onCommit, onCancel, onNavigate]);

  // ── Cell visual style ──────────────────────────────────────────────────────
  const cellStyle = useCallback((
    cell: CellData | undefined,
    isFocused: boolean,
    inRange: boolean
  ): React.CSSProperties => {
    const s = cell?.style ?? {};
    const ff = s.fontFamily ?? DEFAULT_FONT;
    const wrapMode = s.wrapText;
    const bdrVal = (() => {
      if (isFocused && !editing) return '2px solid #1565c0';
      if (inRange && !editing)   return '1px solid rgba(21,101,192,0.30)';
      const b = s.border;
      if (b === 'none')  return 'none';
      if (b === 'box')   return '1.5px solid #1a2e3d';
      if (b === 'thick') return '2.5px solid #0a1f33';
      return '1px solid #d0d7de';
    })();
    return {
      border: bdrVal,
      padding: '1px 4px',
      fontSize: s.fontSize ? `${s.fontSize}pt` : '11pt',
      fontWeight:     s.bold      ? 'bold'      : 'normal',
      fontStyle:      s.italic    ? 'italic'    : 'normal',
      textDecoration: s.underline ? 'underline' : 'none',
      textAlign:      s.textAlign ?? 'left',
      color:          s.color ?? '#152230',
      backgroundColor:
        isFocused && !editing ? 'rgba(21,101,192,0.12)'
        : inRange && !editing  ? 'rgba(21,101,192,0.06)'
        : (s.bgColor ?? 'transparent'),
      fontFamily: `"${ff}", Arial, sans-serif`,
      whiteSpace: wrapMode === false ? 'nowrap' : wrapMode === true ? 'pre-wrap' : 'normal',
      wordBreak:  wrapMode === false ? 'normal' : 'break-word',
      overflow:      'hidden',
      textOverflow:  wrapMode === false ? 'ellipsis' : 'clip',
      verticalAlign: 'middle',
      userSelect:    'none',
      cursor:        'default',
      position:      'relative',
    };
  }, [editing]);

  const totalWidth = sheet.colWidths.reduce((s, w) => s + w, 0);

  return (
    <div
      ref={scrollRef}
      className="sm-grid-scroll"
      style={{ position: 'relative', overflow: 'auto', flex: 1, maxHeight: '100%', maxWidth: '100%' }}
    >
      {/* Selection count badge */}
      {isMultiSel && selRow >= 0 && (
        <div style={{
          position: 'sticky', top: 2, left: 2, zIndex: 10,
          display: 'inline-flex', alignItems: 'center', gap: 4,
          background: '#1565c0', color: '#fff', borderRadius: 4,
          fontSize: 10.5, fontWeight: 600, padding: '2px 7px',
          fontFamily: 'Inter,sans-serif', pointerEvents: 'none',
          boxShadow: '0 1px 4px rgba(0,0,0,.25)',
        }}>
          {rMax - rMin + 1} × {cMax - cMin + 1}
          <span style={{ opacity: 0.8, fontWeight: 400 }}>— Ctrl+C to copy</span>
        </div>
      )}

      <table
        ref={tableRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        style={{
          borderCollapse: 'collapse',
          tableLayout: 'fixed',
          width: totalWidth,
          outline: 'none',
          fontFamily: `"${DEFAULT_FONT}", Arial, sans-serif`,
        }}
      >
        <colgroup>
          {sheet.colWidths.map((w, ci) => <col key={ci} style={{ width: w }} />)}
        </colgroup>

        <tbody>
          {Array.from({ length: sheet.numRows }, (_, ri) => {
            const rowH = sheet.rowHeights[ri] ?? 22;
            return (
              <tr key={ri} style={{ height: rowH }}>
                {Array.from({ length: sheet.numCols }, (_, ci) => {
                  if (covered.has(`${ri}_${ci}`)) return null;

                  const key     = `${ri}_${ci}`;
                  const cell    = sheet.cells[key];
                  const isFocus = ri === selRow && ci === selCol && selRow >= 0;
                  const inRange = selRow >= 0 &&
                    ri >= rMin && ri <= rMax &&
                    ci >= cMin && ci <= cMax;
                  const cs      = cell?.colSpan ?? 1;
                  const rs      = cell?.rowSpan ?? 1;
                  const display = getCellDisplay(ri, ci, sheet);

                  const getColW = () => sheet.colWidths[ci] ?? 84;
                  const getRowH = () => sheet.rowHeights[ri] ?? 22;

                  return (
                    <td
                      key={ci}
                      colSpan={cs > 1 ? cs : undefined}
                      rowSpan={rs > 1 ? rs : undefined}
                      style={cellStyle(cell, isFocus, inRange)}
                      // ── Mouse events for selection ─────────────────────
                      onMouseDown={e => {
                        if (e.button !== 0) return;
                        if (e.shiftKey) {
                          // Extend selection: keep anchor, move current
                          holdAnchorRef.current = true;
                          if (editing) onCommit(editVal);
                          onSelect(ri, ci);
                          isDraggingRef.current = true;
                        } else {
                          // New selection: reset anchor
                          setAnchorRow(ri);
                          setAnchorCol(ci);
                          if (editing) onCommit(editVal);
                          onSelect(ri, ci);
                          isDraggingRef.current = true;
                        }
                        e.preventDefault(); // prevent text selection cursor
                      }}
                      onMouseEnter={e => {
                        // Extend selection during drag
                        if (isDraggingRef.current && e.buttons === 1) {
                          holdAnchorRef.current = true;
                          onSelect(ri, ci);
                        }
                      }}
                      onMouseUp={() => { isDraggingRef.current = false; }}
                      onDoubleClick={() => { if (!editing) onStartEdit(); }}
                      onContextMenu={e => {
                        e.preventDefault();
                        setCtxMenu({ x: e.clientX, y: e.clientY, row: ri, col: ci });
                      }}
                    >
                      {isFocus && editing ? (
                        <input
                          ref={inputRef}
                          value={editVal}
                          onChange={e => onEditChange(e.target.value)}
                          onKeyDown={handleInputKeyDown}
                          onBlur={() => onCommit(editVal)}
                          style={{
                            position: 'absolute', inset: -1,
                            width: 'calc(100% + 2px)', height: 'calc(100% + 2px)',
                            border: '2px solid #1565c0',
                            outline: 'none', padding: '1px 4px',
                            fontSize: '11pt',
                            fontFamily: `"${DEFAULT_FONT}", Arial, sans-serif`,
                            background: '#fff', zIndex: 2,
                          }}
                        />
                      ) : (
                        <>
                          {display}

                          {onResizeCol && (
                            <_ColResizeZone
                              colIdx={ci}
                              getWidth={getColW}
                              onResize={onResizeCol}
                            />
                          )}

                          {onResizeRow && (
                            <_RowResizeZone
                              rowIdx={ri}
                              getHeight={getRowH}
                              onResize={onResizeRow}
                            />
                          )}
                        </>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>

      {ctxMenu && (
        <ContextMenu
          ctx={ctxMenu}
          sheet={sheet}
          onClose={() => setCtxMenu(null)}
          onResizeCol={onResizeCol}
          onResizeRow={onResizeRow}
          onInsertRowAbove={onInsertRowAbove}
          onInsertRowBelow={onInsertRowBelow}
          onDeleteRow={onDeleteRow}
          onInsertColLeft={onInsertColLeft}
          onInsertColRight={onInsertColRight}
          onDeleteCol={onDeleteCol}
          onSetSpan={onSetSpan}
          onApplyBorder={onApplyBorder}
        />
      )}
    </div>
  );
}

// ─── Resize zone components ───────────────────────────────────────────────────
function _ColResizeZone({
  colIdx, getWidth, onResize,
}: { colIdx: number; getWidth: () => number; onResize: (c: number, w: number) => void; }) {
  return (
    <div
      onMouseDown={e => {
        e.preventDefault(); e.stopPropagation();
        const startX = e.clientX;
        const startW = getWidth();
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
        const mv = (ev: MouseEvent) => onResize(colIdx, Math.max(18, startW + ev.clientX - startX));
        const up = () => {
          document.body.style.cursor = '';
          document.body.style.userSelect = '';
          document.removeEventListener('mousemove', mv);
          document.removeEventListener('mouseup', up);
        };
        document.addEventListener('mousemove', mv);
        document.addEventListener('mouseup', up);
      }}
      style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 5, cursor: 'col-resize', zIndex: 4 }}
    />
  );
}

function _RowResizeZone({
  rowIdx, getHeight, onResize,
}: { rowIdx: number; getHeight: () => number; onResize: (r: number, h: number) => void; }) {
  return (
    <div
      onMouseDown={e => {
        e.preventDefault(); e.stopPropagation();
        const startY = e.clientY;
        const startH = getHeight();
        document.body.style.cursor = 'row-resize';
        document.body.style.userSelect = 'none';
        const mv = (ev: MouseEvent) => onResize(rowIdx, Math.max(12, startH + ev.clientY - startY));
        const up = () => {
          document.body.style.cursor = '';
          document.body.style.userSelect = '';
          document.removeEventListener('mousemove', mv);
          document.removeEventListener('mouseup', up);
        };
        document.addEventListener('mousemove', mv);
        document.addEventListener('mouseup', up);
      }}
      style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 5, cursor: 'row-resize', zIndex: 4 }}
    />
  );
}

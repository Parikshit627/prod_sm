import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef, useCallback } from 'react';
import { registerLicense } from '@syncfusion/ej2-base';
import {
  SpreadsheetComponent,
  SheetsDirective,
  SheetDirective,
} from '@syncfusion/ej2-react-spreadsheet';
import type { SheetData } from './lib/ceramicTemplate';

// Register Syncfusion license
registerLicense('IAk8BicRIAEqCzQhAR8kAxMHIgRJXmBXf01yQWhYfUFzdUpPaVVYVHdeSFhqQ3taZiUeUn1ecnJVQGJUUUx0VkZZakt4Un1GYA==');

// Syncfusion public service endpoints (used by all Syncfusion demos, publicly available)
const SF_SAVE_URL = 'https://ej2services.syncfusion.com/production/web-services/api/spreadsheet/save';
const SF_OPEN_URL = 'https://ej2services.syncfusion.com/production/web-services/api/spreadsheet/open';

// Inject Syncfusion Material CSS via CDN
function injectSyncfusionCss() {
  if (document.getElementById('sf-material-css')) return;
  const link = document.createElement('link');
  link.id = 'sf-material-css';
  link.rel = 'stylesheet';
  link.href = 'https://cdn.syncfusion.com/ej2/material.css';
  document.head.appendChild(link);
}

/**
 * Convert SheetData[] to Syncfusion workbook JSON for openFromJson.
 * rowCount is set generously so blank rows are visible in the grid.
 */
function sheetDataToSyncfusionJson(sheets: SheetData[]): object {
  const sfSheets = sheets.map((sheet) => {
    const rowMap = new Map<number, Array<{ index: number; cell: any }>>();

    for (const [key, cellData] of Object.entries(sheet.cells)) {
      const [r, c] = key.split('_').map(Number);
      if (!rowMap.has(r)) rowMap.set(r, []);

      const s = cellData.style ?? {};
      const sfStyle: Record<string, any> = {};

      sfStyle.fontFamily = s.fontFamily ?? 'Arial Narrow';

      if (s.fontSize) {
        sfStyle.fontSize = `${s.fontSize}pt`;
      } else {
        sfStyle.fontSize = '11pt';
      }

      if (s.bold)      sfStyle.fontWeight = 'bold';
      if (s.italic)    sfStyle.fontStyle  = 'italic';
      if (s.underline) sfStyle.textDecoration = 'underline';
      if (s.textAlign) sfStyle.textAlign = s.textAlign;
      if (s.color)     sfStyle.color = s.color;
      if (s.bgColor)   sfStyle.backgroundColor = s.bgColor;
      if (s.wrapText)  sfStyle.wrapText = true;

      const sfCell: Record<string, any> = { index: c, style: sfStyle };

      // Number format — controls decimal display in Syncfusion
      const numVal = typeof cellData.value === 'number' ? cellData.value : null;
      if (cellData.numFormat === 'currency') {
        sfCell.format = '#,##0.00';
      } else if (cellData.numFormat === 'number2') {
        sfCell.format = '0.00';
      } else if (cellData.numFormat === 'integer') {
        sfCell.format = '0';
      } else if (cellData.numFormat === 'percent') {
        sfCell.format = '0.00%';
      } else if (numVal !== null && !Number.isInteger(numVal)) {
        sfCell.format = '0.00';
      }

      if (cellData.formula) {
        sfCell.formula = '=' + cellData.formula;
      } else if (cellData.value !== undefined && cellData.value !== '') {
        sfCell.value = cellData.value;
      }

      if ((cellData.rowSpan ?? 1) > 1) sfCell.rowSpan = cellData.rowSpan;
      if ((cellData.colSpan ?? 1) > 1) sfCell.colSpan = cellData.colSpan;

      rowMap.get(r)!.push({ index: c, cell: sfCell });
    }

    const rows: any[] = [];
    const sortedRowIdxs = Array.from(rowMap.keys()).sort((a, b) => a - b);
    for (const ri of sortedRowIdxs) {
      const cells = rowMap.get(ri)!;
      cells.sort((a, b) => a.index - b.index);
      const rowH = sheet.rowHeights[ri] ?? 22;
      rows.push({ index: ri, height: rowH, cells: cells.map((c) => c.cell) });
    }

    const columns = sheet.colWidths.map((w) => ({ width: w }));

    // Use generous row/col counts so the spreadsheet has ample blank rows
    const dataRows = Math.max(...Array.from(rowMap.keys()), sheet.numRows);
    const dataColsMax = Math.max(
      ...Array.from(rowMap.values()).flatMap(cells => cells.map(c => c.index)),
      sheet.numCols - 1
    );

    return {
      name: sheet.name,
      rows,
      columns,
      rowCount: Math.max(dataRows + 100, 200),
      colCount: Math.max(dataColsMax + 10, 26),
    };
  });

  return { Workbook: { sheets: sfSheets } };
}

export interface SyncfusionCanvasHandle {
  exportXlsx: (filename?: string) => void;
  openFromData: (sheets: SheetData[]) => void;
  openBuffer: (buffer: ArrayBuffer, name?: string) => void;
  printSheet: () => void;
  saveAsJson: () => Promise<object | null>;
}

interface Props {
  initialData?: SheetData[] | null;
  initialBuffer?: ArrayBuffer | null;
  height?: number | string;
}

const SyncfusionCanvas = forwardRef<SyncfusionCanvasHandle, Props>(function SyncfusionCanvas(
  { initialData, initialBuffer, height = '100%' },
  ref
) {
  const ssRef        = useRef<SpreadsheetComponent>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady]               = useState(false);
  const [error, setError]               = useState<string | null>(null);
  const [containerHeight, setContainerHeight] = useState(600);

  useEffect(() => { injectSyncfusionCss(); }, []);

  // Measure container height for Syncfusion
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const h = entry.contentRect.height;
        if (h > 50) setContainerHeight(h);
      }
    });
    ro.observe(el);
    const h = el.getBoundingClientRect().height;
    if (h > 50) setContainerHeight(h);
    return () => ro.disconnect();
  }, []);

  // Load initial data once spreadsheet is ready
  useEffect(() => {
    if (!ready) return;
    if (initialData && initialData.length > 0 && ssRef.current) {
      try {
        const json = sheetDataToSyncfusionJson(initialData);
        (ssRef.current as any).openFromJson({ file: json });
      } catch (e: any) {
        setError('Could not load template data: ' + (e?.message ?? String(e)));
      }
    } else if (initialBuffer && ssRef.current) {
      try {
        const file = new File([initialBuffer], 'assessment.xlsx', {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        ssRef.current.open({ file, url: SF_OPEN_URL } as any);
      } catch (e: any) {
        setError('Could not open Excel data: ' + (e?.message ?? String(e)));
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const openFromData = useCallback((sheets: SheetData[]) => {
    if (!ssRef.current) return;
    try {
      const json = sheetDataToSyncfusionJson(sheets);
      (ssRef.current as any).openFromJson({ file: json });
    } catch (e: any) {
      setError('Could not load data: ' + (e?.message ?? String(e)));
    }
  }, []);

  useImperativeHandle(ref, () => ({
    // Export: send to Syncfusion's public service which returns the xlsx binary
    exportXlsx(filename = 'SurveyMaster_Assessment.xlsx') {
      if (!ssRef.current) return;
      (ssRef.current as any).save({
        url: SF_SAVE_URL,
        fileName: filename.replace(/\.xlsx$/i, ''),
        saveType: 'Xlsx',
      });
    },

    openFromData,

    // Import: use Syncfusion's native open service for full fidelity
    openBuffer(buffer: ArrayBuffer, name = 'assessment.xlsx') {
      if (!ssRef.current) return;
      const file = new File([buffer], name, {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      ssRef.current.open({ file, url: SF_OPEN_URL } as any);
    },

    printSheet() {
      (ssRef.current as any)?.print?.();
    },

    async saveAsJson(): Promise<object | null> {
      try {
        const result = await (ssRef.current as any)?.saveAsJson?.();
        return result ?? null;
      } catch {
        return null;
      }
    },
  }), [openFromData]);

  const handleCreated = useCallback(() => {
    setReady(true);
    // Apply A4 landscape page setup after creation
    if (ssRef.current) {
      try {
        (ssRef.current as any).pageSetup = {
          orientation: 'Landscape',
          paperSize: 'A4',
          fitToPage: true,
          leftMargin: 0.3,
          rightMargin: 0.3,
          topMargin: 0.3,
          bottomMargin: 0.3,
        };
      } catch { /* pageSetup may not be writable in all versions */ }
    }
  }, []);

  if (error) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        height: '100%', gap: 12, background: '#fff8f8', color: '#b91c1c',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}>
        <span style={{ fontSize: 32 }}>⚠</span>
        <p style={{ fontSize: 13, textAlign: 'center', maxWidth: 340, margin: 0 }}>{error}</p>
        <button onClick={() => setError(null)} style={{
          background: '#b91c1c', color: '#fff', border: 'none',
          borderRadius: 5, padding: '6px 14px', cursor: 'pointer', fontSize: 12,
        }}>Retry</button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: typeof height === 'number' ? `${height}px` : height,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        flex: 1,
      }}
    >
      {!ready && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(255,255,255,0.95)', zIndex: 5, fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: 13, color: '#5c6b75', gap: 10,
        }}>
          <div style={{
            width: 20, height: 20, border: '3px solid #dde2e6',
            borderTopColor: '#c08a3e', borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          Loading Syncfusion Spreadsheet…
        </div>
      )}

      <SpreadsheetComponent
        ref={ssRef}
        height={containerHeight}
        created={handleCreated}
        allowOpen={true}
        openUrl={SF_OPEN_URL}
        allowSave={true}
        saveUrl={SF_SAVE_URL}
        allowEditing={true}
        allowFormatting={true}
        allowMerge={true}
        enableClipboard={true}
        allowInsert={true}
        allowDelete={true}
        allowSorting={true}
        allowFiltering={true}
        allowUndoRedo={true}
        allowConditionalFormat={true}
        allowFindAndReplace={true}
        showRibbon={true}
        showFormulaBar={true}
        showSheetTabs={true}
        allowPrint={true}
        printSettings={{
          orientation: 'Landscape',
          size: 'A4',
        } as any}
      >
        <SheetsDirective>
          <SheetDirective
            name="Assessment"
            rowCount={200}
            colCount={26}
          />
        </SheetsDirective>
      </SpreadsheetComponent>
    </div>
  );
});

export default SyncfusionCanvas;

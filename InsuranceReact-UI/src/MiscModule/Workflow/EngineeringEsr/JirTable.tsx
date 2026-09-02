import React from 'react';
import { toast } from 'sonner';

export type RowData = {
  row: number;
  batchSerial: string;
  productName: string;
  packingType: string;
  qtyDispatch: string;
  qtyReceived: string;
  short: string;
  natureOfLoss: string;
  isSample?: boolean;
};

interface TableProps {
  tableRows: RowData[];
  setTableRows: React.Dispatch<React.SetStateAction<RowData[]>>;
  overallRemarks: string;
  setOverallRemarks: (val: string) => void;
}

const STATUS_OPTIONS = ['Damage', 'Effected', 'Safe', 'To Check'];

function TableRow({
  data,
  onDelete,
  onChange,
}: {
  data: RowData;
  onDelete: (row: number) => void;
  onChange: (row: number, col: string, val: string) => void;
}) {
  return (
    <tr data-row={data.row}>
      <td className="sr-cell">
        <div className="sr-badge-wrap">
          <span className="sr-badge">{data.row}.</span>
          <button
            type="button"
            className="row-del-btn"
            onClick={() => onDelete(data.row)}
            aria-label="Delete row"
          >
            &times;
          </button>
        </div>
      </td>
      <td>
        <input
          type="text"
          className="cell-input"
          data-col="batchSerial"
          value={data.batchSerial || ''}
          onChange={(e) => onChange(data.row, 'batchSerial', e.target.value)}
        />
      </td>
      <td>
        <input
          type="text"
          className="cell-input black"
          data-col="productName"
          value={data.productName || ''}
          onChange={(e) => onChange(data.row, 'productName', e.target.value)}
        />
      </td>
      <td>
        <select
          className="cell-input center"
          data-col="packingType"
          value={data.packingType || 'To Check'}
          onChange={(e) => onChange(data.row, 'packingType', e.target.value)}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </td>
      <td>
        <input
          type="text"
          className="cell-input center green bold"
          data-col="qtyDispatch"
          value={data.qtyDispatch || ''}
          onChange={(e) => onChange(data.row, 'qtyDispatch', e.target.value)}
        />
      </td>
      <td>
        <input
          type="text"
          className="cell-input right bold"
          data-col="qtyReceived"
          value={data.qtyReceived || ''}
          onChange={(e) => onChange(data.row, 'qtyReceived', e.target.value)}
        />
      </td>
      <td>
        <input
          type="text"
          className="cell-input right darkgrey"
          data-col="short"
          value={data.short || ''}
          onChange={(e) => onChange(data.row, 'short', e.target.value)}
        />
      </td>
      <td>
        <input
          type="text"
          className="cell-input padx"
          data-col="natureOfLoss"
          maxLength={21}
          value={data.natureOfLoss || ''}
          onChange={(e) => onChange(data.row, 'natureOfLoss', e.target.value)}
        />
      </td>
      <td className="pct-loss-fill" />
    </tr>
  );
}

export default function JirTable({
  tableRows,
  setTableRows,
  overallRemarks,
  setOverallRemarks,
}: TableProps) {
  const handleAddRow = () => {
    setTableRows((prev) => [
      ...prev,
      {
        row: prev.length + 1,
        batchSerial: '',
        productName: '',
        packingType: 'To Check',
        qtyDispatch: '1',
        qtyReceived: '0.00',
        short: '0.00',
        natureOfLoss: '',
      },
    ]);
  };

  const handleDeleteRow = (rowNum: number) => {
    if (tableRows.length > 1) {
      setTableRows((prev) =>
        prev
          .filter((r) => r.row !== rowNum)
          .map((r, i) => ({ ...r, row: i + 1 }))
      );
    }
  };

  const handleDeleteLastRow = () => {
    if (tableRows.length > 1) {
      setTableRows((prev) => prev.slice(0, -1));
    }
  };

  const totalQty = tableRows.reduce(
    (sum, row) => sum + (Number(row.qtyDispatch) || 0),
    0
  );
  
  const totalEstimated = tableRows.reduce(
    (sum, row) => sum + (Number(row.qtyReceived) || 0),
    0
  );

  const totalLabour = tableRows.reduce(
    (sum, row) => sum + (Number(row.short) || 0),
    0
  );

  const handleCellInput = (rowNum: number, col: string, val: string) => {
    setTableRows((prev) =>
      prev.map((r) => {
        if (r.row === rowNum) {
          return { ...r, [col]: val };
        }
        return r;
      })
    );
  };

  const exportTableCSV = () => {
    const headers =
      'Sr.,Code,Component,Status,Qty,Estimated,Labour,Damage Observed\n';
    const body = tableRows
      .map(
        (r) =>
          `${r.row},"${r.batchSerial}","${r.productName}",${r.packingType},${r.qtyDispatch},${r.qtyReceived},${r.short},"${r.natureOfLoss}"`
      )
      .join('\n');
    const blob = new Blob([headers + body], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'esr_table_rows.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const triggerImportRows = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
          const text = evt.target?.result as string;
          const lines = text.split('\n').slice(1);
          const imported: RowData[] = lines
            .filter((l) => l.trim().length > 0)
            .map((l, i) => {
              const parts = l.split(',');
              return {
                row: i + 1,
                batchSerial: parts[1]?.replace(/"/g, '') || '',
                productName: parts[2]?.replace(/"/g, '') || '',
                packingType: parts[3] || 'To Check',
                qtyDispatch: parts[4] || '1',
                qtyReceived: parts[5] || '0.00',
                short: parts[6] || '0.00',
                natureOfLoss: parts[7]?.replace(/"/g, '') || '',
              };
            });
          if (imported.length > 0) {
            setTableRows(imported);
            toast.success('Rows imported successfully!');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="jir-table-outer" id="jirTableOuter">
      <table className="jir-table" id="jirItemsTable">
        <colgroup>
          <col style={{ width: '20.76pt' }} />
          <col style={{ width: '62.42pt' }} />
          <col style={{ width: '307.63pt' }} />
          <col style={{ width: '48pt' }} />
          <col style={{ width: '26pt' }} />
          <col style={{ width: '90pt' }} />
          <col style={{ width: '75pt' }} />
          <col style={{ width: '108pt' }} />
          <col style={{ width: '75.73pt' }} />
        </colgroup>
        <thead>
          <tr>
            <th>Sr.</th>
            <th>Code #</th>
            <th>Component / Part Name</th>
            <th>Status?</th>
            <th>Qty?</th>
            <th>Estimated (₹)</th>
            <th>Labour (₹)</th>
            <th>Damage Observed</th>
            <th>Cost &amp; Remarks</th>
          </tr>
        </thead>
        <tbody id="jirTableBody">
          {tableRows.map((row) => (
            <TableRow
              key={row.row}
              data={row}
              onDelete={handleDeleteRow}
              onChange={handleCellInput}
            />
          ))}
        </tbody>
        <tfoot>
          <tr className="total-row">
            <td colSpan={4} className="total-label">
              <div className="tfoot-inner">
                <button
                  type="button"
                  className="table-icon-btn"
                  onClick={handleAddRow}
                  title="Add row (Ctrl+Enter)"
                  aria-label="Add row"
                >
                  +
                </button>
                <button
                  type="button"
                  className="table-icon-btn danger"
                  onClick={handleDeleteLastRow}
                  title="Delete last row"
                  aria-label="Delete last row"
                >
                  &minus;
                </button>
                <button
                  type="button"
                  className="table-icon-btn ghost"
                  onClick={exportTableCSV}
                  title="Export rows as CSV"
                  aria-label="Export rows as CSV"
                >
                  &#8682;
                </button>
                <button
                  type="button"
                  className="table-icon-btn ghost"
                  onClick={triggerImportRows}
                  title="Import rows from CSV or Excel"
                  aria-label="Import rows from CSV or Excel"
                >
                  &#8681;
                </button>
                <span className="total-text">Total</span>
              </div>
            </td>
            <td className="total-num" id="totalQtyDispatchCell">
              {totalQty}
            </td>
            <td className="total-num right" id="totalQtyReceivedCell">
              ₹
              {totalEstimated}
            </td>
            <td className="total-num right" id="totalShortCell">
              ₹
              {totalLabour}
            </td>
            <td colSpan={2} />
          </tr>
        </tfoot>
      </table>
      <textarea
        id="pctLossTextarea"
        className="pct-loss-overlay"
        aria-label="Estimated cost and remarks"
        value={overallRemarks || ''}
        onChange={(e) => setOverallRemarks(e.target.value)}
        style={{
          zIndex: 20,
          pointerEvents: 'auto',
          cursor: 'text',
        }}
      />
    </div>
  );
}
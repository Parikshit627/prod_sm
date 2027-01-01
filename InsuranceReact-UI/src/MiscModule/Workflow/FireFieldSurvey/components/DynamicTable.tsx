import React from 'react';
import { DYN_TABLE_COLS } from '../data/surveyData';
import { useSurveyState, useSurveyDispatch } from '../context/SurveyContext';
import type { DynRow } from '../types';

export default function DynamicTable({ fieldId }: { fieldId: string }) {
  const { dynRows } = useSurveyState();
  const { dispatch } = useSurveyDispatch();
  const rows = dynRows[fieldId] || [];

  const setCell = (i: number, key: string, val: string) => {
    const next = rows.map((r, idx) => (idx === i ? { ...r, [key]: val } : r));
    dispatch({ type: 'SET_DYN_ROWS', fid: fieldId, rows: next });
  };
  const addRow = () => dispatch({ type: 'SET_DYN_ROWS', fid: fieldId, rows: [...rows, {} as DynRow] });
  const removeRow = (i: number) => dispatch({ type: 'SET_DYN_ROWS', fid: fieldId, rows: rows.filter((_, idx) => idx !== i) });

  return (
    <>
      <table className="dynamic-table">
        <thead>
          <tr>{DYN_TABLE_COLS.map(c => <th key={c[0]}>{c[2]}</th>)}<th></th></tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {DYN_TABLE_COLS.map(([key, type]) => (
                <td key={key}>
                  <input type={type} aria-label={key} value={r[key] || ''} onChange={e => setCell(i, key, e.target.value)} />
                </td>
              ))}
              <td><button type="button" className="remove-row-btn" onClick={() => removeRow(i)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" className="add-row-btn" onClick={addRow}>+ Add machine</button>
    </>
  );
}


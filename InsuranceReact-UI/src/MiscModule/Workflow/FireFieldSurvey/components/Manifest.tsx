import React, { useState } from 'react';
import { basicOrder, advancedOrder, advancedFields, getSectionData, ps0Fields } from '../data/surveyData';
import { useSurveyState } from '../context/SurveyContext';
import { fieldIsHidden, answerConcernLevel } from '../utils/logic';
import type { FieldDef, Answers } from '../types';

function manifestRow(f: FieldDef, answers: Answers, totals: { totalMand: number; filledMand: number }) {
  if (fieldIsHidden(f.id, answers)) return null;
  const val = answers[f.id];
  const isMandatory = f.required === 'mandatory';
  if (isMandatory) totals.totalMand++;
  const filled = val !== undefined && val !== '';
  let cls;
  if (!filled) {
    cls = isMandatory ? 'mf-required' : 'mf-empty';
  } else {
    if (isMandatory) totals.filledMand++;
    const concern = answerConcernLevel(f, val);
    cls = concern === 'bad' ? 'mf-flagged' : (concern === 'warn' ? 'mf-required' : 'mf-saved');
  }
  const labelTrunc = String(f.label).slice(0, 40);
  const valTrunc = filled ? String(val).slice(0, 40) : '';
  return (
    <tr key={f.id} className={cls}>
      <td>{f.id}</td>
      <td>{labelTrunc}</td>
      <td>{filled ? valTrunc : (isMandatory ? '— required' : '—')}</td>
    </tr>
  );
}

export default function Manifest() {
  const state = useSurveyState();
  const { ps01, stage, answers } = state;
  const [collapsed, setCollapsed] = useState(false);

  if (!ps01) {
    return (
      <div className={`manifest${collapsed ? ' collapsed' : ''}`}>
        <div className="manifest-strip" onClick={() => setCollapsed(false)}>FIELD MANIFEST</div>
        <div className="manifest-inner">
          <div className="manifest-hdr">
            <div><span>📋 Field Manifest</span><small>Basic Survey · Fire</small></div>
            <button className="manifest-toggle-btn" onClick={() => setCollapsed(c => !c)}>⟨⟩</button>
          </div>
          <table className="manifest-table">
            <tbody><tr className="mf-empty"><td colSpan={3} style={{ textAlign: 'center', padding: 16 }}>Select a peril to load the manifest</td></tr></tbody>
          </table>
        </div>
      </div>
    );
  }

  const totals = { totalMand: 0, filledMand: 0 };
  const rows: React.ReactNode[] = [];

  if (stage === 'basic') {
    rows.push(<tr key="grp-ps0" className="mf-group"><td colSpan={3}>Peril &amp; Coverage Selection</td></tr>);
    ps0Fields.forEach(f => rows.push(manifestRow(f, answers, totals)));
    basicOrder.forEach(k => {
      const sec = getSectionData(k, state.ps01, state.ps02, answers);
      if (!sec) return;
      rows.push(<tr key={`grp-${k}`} className="mf-group"><td colSpan={3}>{(sec.title.split('·')[1] || sec.title).slice(0, 34)}</td></tr>);
      sec.fields.forEach(f => rows.push(manifestRow(f, answers, totals)));
    });
  } else {
    advancedOrder.forEach(k => {
      const sec = advancedFields[k];
      if (!sec) return;
      rows.push(<tr key={`grp-adv-${k}`} className="mf-group"><td colSpan={3}>{(sec.title.split('·')[1] || sec.title).slice(0, 34)}</td></tr>);
      sec.fields.forEach(f => rows.push(manifestRow(f, answers, totals)));
    });
  }

  const pct = totals.totalMand ? Math.round((totals.filledMand / totals.totalMand) * 100) : 0;

  return (
    <div className={`manifest${collapsed ? ' collapsed' : ''}`}>
      <div className="manifest-strip" onClick={() => setCollapsed(false)}>FIELD MANIFEST</div>
      <div className="manifest-inner">
        <div className="manifest-hdr">
          <div>
            <span>📋 Field Manifest</span>
            <small>{stage === 'basic' ? 'Basic Survey' : 'Advanced Survey'} · {ps01 || '—'}</small>
          </div>
          <button className="manifest-toggle-btn" onClick={() => setCollapsed(c => !c)}>⟨⟩</button>
        </div>
        <div className="manifest-progress">
          <div className="mp-text">{totals.filledMand} / {totals.totalMand} mandatory fields filled</div>
          <div className="mp-track"><div className="mp-fill" style={{ width: pct + '%' }} /></div>
        </div>
        <div className="manifest-table-wrap">
          <table className="manifest-table">
            <colgroup><col className="c1" /><col className="c2" /><col className="c3" /></colgroup>
            <thead><tr><th>ID</th><th>Field</th><th>Value</th></tr></thead>
            <tbody>{rows}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


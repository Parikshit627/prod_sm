import React from 'react';
import AccordionItem, { RingInfo } from './AccordionItem';
import { aoChecklist, ecChecklist, gcChecklist } from '../data/surveyData';
import { useSurveyState, useSurveyDispatch } from '../context/SurveyContext';
import { checklistProgress } from '../utils/logic';

const GC_SENTIMENT: Record<string, string> = { GC01: 'inverse', GC02: 'positive', GC03: 'inverse', GC04: 'inverse', GC05: 'neutral', GC06: 'positive', GC07: 'positive', GC08: 'positive', GC09: 'neutral' };

interface ChecklistRowProps {
  kind: 'ao' | 'ec' | 'gc';
  id: string;
  label?: string;
  note?: string;
  sentiment?: string;
}

function ChecklistRow({ kind, id, label, note, sentiment }: ChecklistRowProps) {
  const state = useSurveyState();
  const { dispatch } = useSurveyDispatch();
  const val = (state[(kind + 'Answers') as 'aoAnswers' | 'ecAnswers' | 'gcAnswers'] as Record<string, string>)[id];
  const cls = (optVal: string) => {
    if (val !== optVal) return 'toggle-btn';
    let c = 'toggle-btn selected';
    if (sentiment === 'positive') c += optVal === 'Yes' ? ' sentiment-good' : ' sentiment-bad';
    else if (sentiment === 'inverse') c += optVal === 'Yes' ? ' sentiment-bad' : ' sentiment-good';
    return c;
  };
  return (
    <div className="checklist-row">
      <div>
        <div className="cr-label">{id} — {label}</div>
        <div className="cr-note">{note || ''}</div>
      </div>
      <div className="toggle-group" role="group" aria-label={`${id} — ${label}`} data-sentiment={sentiment || ''}>
        <button type="button" className={cls('Yes')} onClick={() => dispatch({ type: 'SET_CHECKLIST', kind, id, value: 'Yes' })}>Yes</button>
        <button type="button" className={cls('No')} onClick={() => dispatch({ type: 'SET_CHECKLIST', kind, id, value: 'No' })}>No</button>
      </div>
    </div>
  );
}

export default function ChecklistSection({ idxLabel }: { idxLabel: string | number }) {
  const state = useSurveyState();
  const c = checklistProgress(state);
  const ringState: RingInfo['state'] = c.total > 0 && c.filled === c.total ? 'done' : (c.filled > 0 ? 'partial' : 'empty');

  return (
    <AccordionItem
      domId="checklists"
      idxLabel={idxLabel}
      title="Checklists — Add-ons · Exclusions · Conditions"
      ring={{ state: ringState, text: ringState === 'done' ? '✓' : String(c.filled) }}
      fraction={`${c.filled}/${c.total}`}
      complete={ringState === 'done'}
      locked={state.readOnly}
    >
      <div className="checklist-subgroup">
        <span className="checklist-subgroup-hdr">Add-on Covers ({aoChecklist.length}) — relevant to this loss?</span>
        {aoChecklist.map(a => <ChecklistRow key={a.id} kind="ao" id={a.id} label={a.name} note={a.note} sentiment="positive" />)}
      </div>
      <div className="checklist-subgroup">
        <span className="checklist-subgroup-hdr">Exclusions ({ecChecklist.length}) — applicable to this loss?</span>
        {ecChecklist.map(ex => <ChecklistRow key={ex.id} kind="ec" id={ex.id} label={ex.exclusion} note={ex.note} sentiment="inverse" />)}
      </div>
      <div className="checklist-subgroup">
        <span className="checklist-subgroup-hdr">General Conditions ({gcChecklist.length})</span>
        {gcChecklist.map(g => <ChecklistRow key={g.id} kind="gc" id={g.id} label={g.condition} note={g.note} sentiment={GC_SENTIMENT[g.id] || 'neutral'} />)}
      </div>
    </AccordionItem>
  );
}


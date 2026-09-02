import React from 'react';
import AccordionItem from './AccordionItem';
import Field from './Field';
import { psFields, ps0Fields, PS09_FIELD } from '../data/surveyData';
import { useSurveyState, useSurveyDispatch, getAvailablePerilTiles } from '../context/SurveyContext';
import { ps0Completion, computePS07 } from '../utils/logic';
import { useToast } from '../context/ToastContext';
import type { RingInfo } from './AccordionItem';

export default function PerilSelectionSection() {
  const state = useSurveyState();
  const { dispatch } = useSurveyDispatch();
  const { toast } = useToast();
  const { ps01, ps02, ps09, answers, claim, submitted } = state;

  const confirmed = !!ps01;
  const tiles = getAvailablePerilTiles(ps09);
  const c0 = ps0Completion(answers);
  const ringState: RingInfo['state'] = c0.total > 0 && c0.filled === c0.total ? 'done' : (c0.filled > 0 ? 'partial' : 'empty');
  const selectedTile = tiles.find(t => t.key === ps01);
  const ps02options = tiles.filter(t => t.enabled && t.key !== ps01).map(t => t.key);
  const restFields = psFields.filter(f => !['PS09', 'PS03', 'PS07'].includes(f.id));
  const ps07 = computePS07(state);

  const selectPeril = (key: string) => {
    dispatch({ type: 'SELECT_PERIL', key });
    toast('Peril set: ' + key, 'success');
  };
  const pilotNote = () => toast('Earthquake has no dedicated field module yet (no source sheet was available) — use Building Damage (Section 5) and the Advanced Structural section instead.', '');
  const reopenPeril = () => {
    if (!window.confirm('Change the operative peril?\n\nAnswers you\u2019ve already entered will be kept, but the questionnaire sections will collapse again until you reselect a peril.')) return;
    dispatch({ type: 'REOPEN_PERIL' });
  };
  const setPolicyForm = (v: string) => {
    dispatch({ type: 'SET_POLICY_FORM', value: v });
    if (ps01) {
      const stillAvailable = getAvailablePerilTiles(v).some(t => t.key === ps01 && t.enabled);
      if (!stillAvailable) toast('"' + ps01 + '" isn\u2019t offered under this Policy Form — your answers are kept, but re-confirm the peril below.', 'error');
    }
  };
  const setPS02 = (v: string) => {
    dispatch({ type: 'SET_PS02', value: v });
    if (v) toast('Secondary peril set: ' + v + ' — both peril modules now apply', 'success');
  };

  return (
    <AccordionItem
      domId="ps0"
      idxLabel="0"
      title="Peril & Coverage Selection"
      ring={{ state: ringState, text: ringState === 'done' ? '✓' : String(c0.filled) }}
      fraction={`${c0.filled}/${c0.total}`}
      complete={ringState === 'done'}
      psGate
      defaultOpen
      forceOpen
      locked={submitted}
    >
      <div className="fields-grid">
        <div className="policy-form-note full-width" style={{ gridColumn: '1/-1' }}>
          🎯 <strong>Set Policy Form first</strong> — it determines how many perils PS01 offers below (12 under SFSP, 14 under Bharat Laghu/Sookshma Udyam Suraksha) and changes the excess & underinsurance rules used later in this survey.
        </div>

        <div className="field full-width" id="fieldwrap-PS09" data-fid="PS09" style={{ gridColumn: '1/-1' }}>
          <label htmlFor="input-PS09">PS09 — Policy Form / Product Type<span className="required-mark">*</span></label>
          <select id="input-PS09" value={ps09 || ''} onChange={e => setPolicyForm(e.target.value)}>
            <option value="">— Select —</option>
            {(PS09_FIELD.options || []).map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <div className="field-note">{PS09_FIELD.note}</div>
        </div>

        <div className="field full-width" style={{ gridColumn: '1/-1' }}>
          <label>PS01 — Operative Peril (Cause of Loss)<span className="required-mark">*</span></label>
          <div className="peril-tile-grid">
            {tiles.map(t => (
              <div
                key={t.key}
                className={`peril-tile${ps01 === t.key ? ' selected' : ''}${!t.enabled ? ' disabled' : ''}`}
                tabIndex={0} role="button" aria-pressed={ps01 === t.key} aria-disabled={!t.enabled}
                aria-label={t.key + (t.enabled ? '' : ' (coming soon)')}
                onClick={() => (t.enabled ? selectPeril(t.key) : pilotNote())}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.enabled ? selectPeril(t.key) : pilotNote(); } }}
              >
                <span className="pt-icon">{t.icon}</span>
                <span className="pt-label">{t.key}</span>
              </div>
            ))}
          </div>
          <div className="field-note">12 SFSP perils are fully live. Earthquake (Bharat Laghu Udyam Suraksha only) has no dedicated field module yet — use Section 5 (Building Damage) and the Advanced Structural section (FA22-FA27) for those claims in the meantime.</div>
        </div>

        <div className={`ps01-confirmed-summary${confirmed ? ' show' : ''}`}>
          <strong>{selectedTile ? selectedTile.icon : '🔥'} {ps01} selected</strong>
          <button onClick={reopenPeril}>Change</button>
        </div>

        {ps01 && ps07 && (
          <div className={`ps07-check ${ps07.match ? 'match' : 'mismatch'}`}>{ps07.text}</div>
        )}

        {confirmed && (
          <>
            <div className="field full-width" style={{ gridColumn: '1/-1' }}>
              <label>PS02 — Secondary / Concurrent Peril (if any)</label>
              <select value={ps02 || ''} onChange={e => setPS02(e.target.value)}>
                <option value="">None</option>
                {ps02options.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              <div className="field-note">If set, both peril modules apply — union, not replace.</div>
            </div>
            <div className="ao-reference-strip full-width" style={{ gridColumn: '1/-1' }}>
              📎 Add-ons on this policy (pulled from Intimation, PS03): <strong>{claim.addOnsOpted || '—'}</strong> — relevance is confirmed later in the Checklists section, not re-asked here.
            </div>
            {restFields.map(f => <Field key={f.id} field={f} />)}
          </>
        )}
      </div>
    </AccordionItem>
  );
}

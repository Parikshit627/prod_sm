import React, { useRef, useState } from 'react';
import { useSurveyState, useSurveyDispatch } from '../context/SurveyContext';
import { fieldIsHidden, toggleSentimentClass, bespokeGrade, checkCoverageGapAlerts, fmtMoney } from '../utils/logic';
import { useToast } from '../context/ToastContext';
import DynamicTable from './DynamicTable';
import type { FieldDef, ToastType } from '../types';

const NEEDS_EVIDENCE = ['F12', 'F16', 'F42', 'F44', 'F45', 'F79'];
const WIDE_TYPES = ['textarea', 'textarea-voice', 'text-gps', 'dynamic-table', 'multi-select', 'multi-select-auto', 'checkbox-detail'];

function EvidenceButton({ fid }: { fid: string }) {
  const [count, setCount] = useState(0);
  const { toast } = useToast();
  if (!NEEDS_EVIDENCE.includes(fid)) return null;
  return (
    <button
      type="button"
      className="evidence-btn"
      title="Attach photo/video (via Evidence module)"
      onClick={() => { setCount(c => c + 1); toast('Deep-linking to Evidence module for ' + fid + '... (photo would attach here)', 'success'); }}
    >
      📷{count > 0 && <span className="ev-badge" style={{ display: 'inline-block' }}>{count}</span>}
    </button>
  );
}

function GpsButton({ fid, onCapture }: { fid: string; onCapture: (v: string) => void }) {
  const { toast } = useToast();
  const [icon, setIcon] = useState('📍');
  const capture = () => {
    if (!navigator.geolocation) {
      toast('Geolocation isn’t supported on this device — enter coordinates manually.', 'error');
      return;
    }
    setIcon('⏳');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(5), lng = pos.coords.longitude.toFixed(5);
        onCapture(`[GPS: ${lat}, ${lng}]`);
        setIcon('📍');
        toast('Location captured', 'success');
      },
      (err) => { setIcon('📍'); toast('Could not get location (' + err.message + ') — enter manually.', 'error'); },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };
  return <button type="button" className="geo-btn" onClick={capture} title="Capture GPS" aria-label={`Capture GPS for ${fid}`}>{icon}</button>;
}

function MicButton({ fid, value, onChange }: { fid: string; value: string; onChange: (v: string) => void }) {
  const { toast } = useToast();
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const [recording, setRecording] = useState(false);

  const toggleDictation = () => {
    if (recording) { recRef.current?.stop(); return; }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) { toast('Voice dictation isn’t supported in this browser — try Chrome, or type the note manually.', 'error'); return; }
    const rec = new SpeechRec();
    rec.lang = 'en-IN'; rec.continuous = true; rec.interimResults = true;
    const baseText = value ? value.trim() + ' ' : '';
    let finalText = baseText;
    rec.onresult = (e: SpeechRecognitionEventLike) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t + ' '; else interim += t;
      }
      onChange((finalText + interim).trim());
    };
    rec.onerror = (e: SpeechRecognitionErrorEventLike) => { if (e.error !== 'no-speech' && e.error !== 'aborted') toast('Dictation error: ' + e.error, 'error'); };
    rec.onend = () => { setRecording(false); recRef.current = null; };
    try { rec.start(); recRef.current = rec; setRecording(true); toast('Listening… tap the mic again to stop', ''); }
    catch (e) { toast('Could not start dictation — try again.', 'error' as ToastType); }
  };
  return <button type="button" className={`mic-btn${recording ? ' recording' : ''}`} onClick={toggleDictation} title="Dictate" aria-label={`Dictate ${fid}`}>🎙️</button>;
}

export default function Field({ field: f }: { field: FieldDef }) {
  const state = useSurveyState();
  const { dispatch, setAnswer } = useSurveyDispatch();
  const { toast } = useToast();
  const { answers } = state;
  const hidden = fieldIsHidden(f.id, answers);
  const wide = WIDE_TYPES.includes(f.type);
  const isPercentField = /%/.test(f.label);

  const change = (val: any) => {
    setAnswer(f.id, val);
    checkCoverageGapAlerts(f.id, { ...state, answers: { ...answers, [f.id]: val } }).forEach(msg => toast(msg, 'error'));
  };

  const label = f.label.replace(/★ UNIVERSAL|🔴 FIRE-ONLY/g, '').trim();
  const val = answers[f.id];

  let input: React.ReactNode;
  switch (f.type) {
    case 'toggle': {
      const opts = f.options || ['Yes', 'No'];
      input = (
        <div className="toggle-group" role="group" aria-label={f.label} data-sentiment={f.sentiment || ''}>
          {opts.map((o: string) => (
            <button
              key={o} type="button"
              className={`toggle-btn ${val === o ? 'selected ' + toggleSentimentClass(f.id, o, f.sentiment, answers) : ''}`}
              onClick={() => change(o)}
            >{o}</button>
          ))}
        </div>
      );
      break;
    }
    case 'select': {
      const grade = f.bespokeSentiment ? bespokeGrade(f.id, val) : null;
      const style = f.bespokeSentiment ? {
        borderColor: grade === 'good' ? 'var(--good)' : grade === 'warn' ? 'var(--warning)' : grade === 'bad' ? 'var(--concern)' : 'var(--border)',
        background: grade === 'good' ? 'var(--good-bg)' : grade === 'warn' ? 'var(--warning-bg)' : grade === 'bad' ? 'var(--concern-bg)' : '#fdfbf7',
        fontWeight: grade ? 700 : 400,
      } : undefined;
      input = (
        <select id={`input-${f.id}`} value={val || ''} style={style} onChange={e => change(e.target.value)}>
          <option value="">— Select —</option>
          {(f.options || []).map((o: string) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
      break;
    }
    case 'text': case 'date': case 'time': case 'datetime': {
      const itype = f.type === 'datetime' ? 'datetime-local' : f.type;
      const maxAttr = f.maxToday ? new Date().toISOString().slice(0, itype === 'date' ? 10 : 16) : undefined;
      input = <input type={itype} max={maxAttr} id={`input-${f.id}`} value={val || ''} onChange={e => change(e.target.value)} />;
      break;
    }
    case 'number': {
      input = <input type="number" min="0" max={isPercentField ? 100 : undefined} id={`input-${f.id}`} value={val ?? ''} onChange={e => change(e.target.value)} />;
      break;
    }
    case 'number-currency': {
      input = <div className="amount-prefix"><input type="number" min="0" id={`input-${f.id}`} value={val ?? ''} onChange={e => change(e.target.value)} /></div>;
      break;
    }
    case 'text-gps': {
      input = (
        <div className="input-row">
          <input type="text" id={`input-${f.id}`} value={val || ''} placeholder="Tap 📍 to auto-capture" onChange={e => change(e.target.value)} />
          <GpsButton fid={f.id} onCapture={(v: string) => change(v)} />
        </div>
      );
      break;
    }
    case 'textarea': {
      input = <textarea id={`input-${f.id}`} value={val || ''} onChange={e => change(e.target.value)} />;
      break;
    }
    case 'textarea-voice': {
      input = (
        <div className="textarea-wrap">
          <textarea id={`input-${f.id}`} value={val || ''} onChange={e => change(e.target.value)} />
          <MicButton fid={f.id} value={val || ''} onChange={(v: string) => change(v)} />
        </div>
      );
      break;
    }
    case 'auto-calc': {
      const display = f.id === 'FA55' ? `${val ?? '—'} day(s)` : fmtMoney(val || 0);
      input = <div className="auto-calc-display" role="status">{val !== undefined ? display : '—'}</div>;
      break;
    }
    case 'dynamic-table': {
      input = <DynamicTable fieldId={f.id} />;
      break;
    }
    case 'multi-select': case 'multi-select-auto': {
      input = (
        <>
          <textarea id={`input-${f.id}`} value={val || ''} placeholder={f.placeholder || ''} onChange={e => change(e.target.value)} />
          <div className="field-note">Multiple values allowed — comma-separate.</div>
        </>
      );
      break;
    }
    case 'checkbox-detail': {
      const checked = !!answers[f.id + '_chk'];
      input = (
        <>
          <div className="check-toggle-row">
            <button
              type="button" className="check-toggle" role="switch" aria-checked={checked} aria-label={f.label}
              onClick={() => dispatch({ type: 'TOGGLE_CHECK_DETAIL', fid: f.id })}
              style={{ width: 30, height: 30, borderRadius: '50%', border: 'none', cursor: 'pointer', fontWeight: 800, color: '#fff', background: checked ? 'var(--good)' : 'var(--concern)' }}
            >{checked ? '✓' : '—'}</button>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{f.placeholder || 'Applicable — tap to confirm'}</span>
          </div>
          <div className={`checkbox-detail${checked ? ' show' : ''}`}>
            <input type="text" placeholder="Specify..." value={val || ''} onChange={e => change(e.target.value)} />
          </div>
        </>
      );
      break;
    }
    default:
      input = <input type="text" id={`input-${f.id}`} value={val || ''} onChange={e => change(e.target.value)} />;
  }

  const labelableTypes = ['select', 'text', 'date', 'time', 'datetime', 'number', 'number-currency', 'text-gps', 'textarea', 'textarea-voice', 'multi-select', 'multi-select-auto'];

  return (
    <div className={`field${wide ? ' full-width' : ''}${hidden ? ' hidden-cond' : ''}`} id={`fieldwrap-${f.id}`} data-fid={f.id}>
      <label htmlFor={labelableTypes.includes(f.type) ? `input-${f.id}` : undefined}>
        {f.id} — {label}
        {f.required === 'mandatory' && <span className="required-mark">*</span>}
        {f.fireOnly && <span className="fire-only-tag">FIRE-ONLY</span>}
        {f.formTag && <span className="fire-only-tag" style={{ color: 'var(--brass)', background: 'var(--brass-glow)' }}>{f.formTag}</span>}
        <EvidenceButton fid={f.id} />
      </label>
      {input}
      {f.note && <div className="field-note">{f.note}</div>}
    </div>
  );
}


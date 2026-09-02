import React, { createContext, useContext, useReducer, useEffect, useRef, useCallback, ReactNode, Dispatch } from 'react';
import { DEFAULT_CLAIM, POLICY_FORM, getAvailablePerilTiles } from '../data/surveyData';
import { computeAutoCalcs } from '../utils/logic';
import { useToast } from './ToastContext';
import type { SurveyState, SurveyAction, Claim, DynRow } from '../types';

const initialState: SurveyState = {
  claim: DEFAULT_CLAIM,
  claimResolved: true,
  answers: {},
  dynRows: {},
  aoAnswers: {},
  ecAnswers: {},
  gcAnswers: {},
  ps01: '',
  ps02: '',
  ps09: '',
  manualOverride: false,
  submitted: false,
  stage: 'basic',
  interviewMode: false,
  lastRestoredAt: null,
};

function reducer(state: SurveyState, action: SurveyAction): SurveyState {
  switch (action.type) {
    case 'SET_ANSWER': {
      const answers = { ...state.answers, [action.id]: action.value };
      return { ...state, answers: { ...answers, ...computeAutoCalcs({ ...state, answers }) } };
    }
    case 'SET_ANSWERS_BULK': {
      const answers = { ...state.answers, ...action.values };
      return { ...state, answers };
    }
    case 'SET_DYN_ROWS': {
      const dynRows = { ...state.dynRows, [action.fid]: action.rows };
      // keep the summary answer field ("N machine(s) added: ...") in sync
      const rows = (action.rows || []).filter((r: DynRow) => Object.values(r || {}).some(v => v));
      const summary = rows.length ? rows.length + ' machine(s) added: ' + rows.map((r: DynRow) => r.desc || '(unnamed)').join(', ') : '';
      return { ...state, dynRows, answers: { ...state.answers, [action.fid]: summary } };
    }
    case 'TOGGLE_CHECK_DETAIL': {
      const key = action.fid + '_chk';
      return { ...state, answers: { ...state.answers, [key]: !state.answers[key] } };
    }
    case 'SET_CHECKLIST': {
      const key = (action.kind + 'Answers') as 'aoAnswers' | 'ecAnswers' | 'gcAnswers';
      return { ...state, [key]: { ...state[key], [action.id]: action.value } };
    }
    case 'SELECT_PERIL':
      return { ...state, ps01: action.key, answers: { ...state.answers, PS01: action.key } };
    case 'REOPEN_PERIL':
      return { ...state, ps01: '', ps02: '' };
    case 'SET_POLICY_FORM':
      return { ...state, ps09: action.value, answers: { ...state.answers, PS09: action.value } };
    case 'SET_PS02':
      return { ...state, ps02: action.value, answers: { ...state.answers, PS02: action.value } };
    case 'SET_MANUAL_OVERRIDE':
      return { ...state, manualOverride: action.checked };
    case 'SET_STAGE':
      return { ...state, stage: action.stage };
    case 'TOGGLE_INTERVIEW':
      return { ...state, interviewMode: !state.interviewMode, stage: !state.interviewMode ? 'basic' : state.stage };
    case 'SET_SUBMITTED':
      return { ...state, submitted: action.value };
    case 'LOAD_DRAFT':
      return {
        ...state,
        answers: action.draft.answers || {},
        dynRows: action.draft.dynRows || {},
        ps01: action.draft.ps01 || '',
        ps02: action.draft.ps02 || '',
        ps09: action.draft.ps09 || '',
        aoAnswers: action.draft.aoAnswers || {},
        ecAnswers: action.draft.ecAnswers || {},
        gcAnswers: action.draft.gcAnswers || {},
        manualOverride: !!action.draft.manualOverride,
        submitted: !!action.draft.submitted,
        lastRestoredAt: action.draft.savedAt || null,
      };
    case 'START_FRESH_DEFAULT':
      return { ...initialState, ps09: POLICY_FORM.SFSP, ps01: 'Fire' };
    case 'CLEAR_DRAFT':
      return { ...initialState };
    default:
      return state;
  }
}

function getDraftKey(claim: Claim) {
  return 'sm_fire_survey_' + (claim.claimRefNo || 'draft');
}

interface SurveyStateContextValue extends SurveyState {
  saveStatus: string;
}
interface SurveyDispatchContextValue {
  dispatch: Dispatch<SurveyAction>;
  setAnswer: (id: string, value: any) => void;
  saveNow: () => void;
  clearDraft: () => void;
}

const SurveyStateContext = createContext<SurveyStateContextValue | null>(null);
const SurveyDispatchContext = createContext<SurveyDispatchContextValue | null>(null);

export function SurveyProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { toast } = useToast();
  const [saveStatus, setSaveStatus] = React.useState('Saved');
  const bootedRef = useRef(false);

  // ---- boot: restore draft or seed the default claim/peril ----
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    let raw: string | null = null;
    try { raw = localStorage.getItem(getDraftKey(DEFAULT_CLAIM)); } catch (e) { /* storage unavailable */ }
    if (raw) {
      try {
        const draft = JSON.parse(raw);
        dispatch({ type: 'LOAD_DRAFT', draft });
        const when = draft.savedAt ? new Date(draft.savedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'earlier';
        toast('Draft restored — last saved ' + when, 'success');
        return;
      } catch (e) { /* fall through to default seed */ }
    }
    dispatch({ type: 'START_FRESH_DEFAULT' });
    toast('Claim ' + DEFAULT_CLAIM.claimRefNo + ' loaded · Fire peril active', 'success');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- autosave (debounced) ----
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveNow = useCallback(() => {
    setSaveStatus('Saving…');
    try {
      localStorage.setItem(getDraftKey(state.claim), JSON.stringify({
        savedAt: new Date().toISOString(),
        answers: state.answers, dynRows: state.dynRows,
        ps01: state.ps01, ps02: state.ps02, ps09: state.ps09,
        aoAnswers: state.aoAnswers, ecAnswers: state.ecAnswers, gcAnswers: state.gcAnswers,
        manualOverride: state.manualOverride,
        submitted: state.submitted,
      }));
      setTimeout(() => setSaveStatus('Saved'), 400);
    } catch (e) {
      setSaveStatus('Save failed');
      toast('Could not save locally — your browser storage may be full or disabled. Export/print this survey before closing the tab.', 'error');
    }
  }, [state, toast]);

  useEffect(() => {
    if (!bootedRef.current) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(saveNow, 600);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.answers, state.dynRows, state.ps01, state.ps02, state.ps09, state.aoAnswers, state.ecAnswers, state.gcAnswers, state.manualOverride, state.submitted]);

  useEffect(() => {
    const flush = () => { if (document.hidden) saveNow(); };
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', saveNow);
    return () => { document.removeEventListener('visibilitychange', flush); window.removeEventListener('pagehide', saveNow); };
  }, [saveNow]);

  const clearDraft = useCallback(() => {
    try { localStorage.removeItem(getDraftKey(state.claim)); } catch (e) { /* noop */ }
    dispatch({ type: 'START_FRESH_DEFAULT' });
  }, [state.claim]);

  const setAnswer = useCallback((id: string, value: any) => {
    dispatch({ type: 'SET_ANSWER', id, value });
  }, []);

  return (
    <SurveyStateContext.Provider value={{ ...state, saveStatus }}>
      <SurveyDispatchContext.Provider value={{ dispatch, setAnswer, saveNow, clearDraft }}>
        {children}
      </SurveyDispatchContext.Provider>
    </SurveyStateContext.Provider>
  );
}

export function useSurveyState(): SurveyStateContextValue {
  const ctx = useContext(SurveyStateContext);
  if (!ctx) throw new Error('useSurveyState must be used within SurveyProvider');
  return ctx;
}
export function useSurveyDispatch(): SurveyDispatchContextValue {
  const ctx = useContext(SurveyDispatchContext);
  if (!ctx) throw new Error('useSurveyDispatch must be used within SurveyProvider');
  return ctx;
}

export { getAvailablePerilTiles };

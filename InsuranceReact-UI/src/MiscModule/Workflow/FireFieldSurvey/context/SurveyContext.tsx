import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useRef,
  useCallback,
  ReactNode,
  Dispatch,
} from 'react';
import { DEFAULT_CLAIM, POLICY_FORM, getAvailablePerilTiles } from '../data/surveyData';
import { computeAutoCalcs, allVisibleFieldsForStage } from '../utils/logic';
import { useToast } from './ToastContext';
import type { SurveyState, SurveyAction, Claim, DynRow, DynRows } from '../types';
import { fireSurveyService } from '../../../services/fire-survey-service';
import type { FireAnswerEntry, FireCaseModel } from '../../../types/fireTypes';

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
      const rows = (action.rows || []).filter((r: DynRow) => Object.values(r || {}).some(v => v));
      const summary = rows.length
        ? rows.length + ' machine(s) added: ' + rows.map((r: DynRow) => r.desc || '(unnamed)').join(', ')
        : '';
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
        stage: (action.draft.stage as any) || state.stage,
        interviewMode: !!action.draft.interviewMode,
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
  readOnly: boolean;
}

interface SurveyDispatchContextValue {
  dispatch: Dispatch<SurveyAction>;
  setAnswer: (id: string, value: any) => void;
  saveNow: () => void;
  retrySave: () => void;
  clearDraft: () => void;
  submitSurvey: () => Promise<boolean>;
}

interface SurveyProviderProps {
  children: ReactNode;
  intimationGenId?: number;
  referenceNo?: string;
  claim?: Claim;
  readOnly?: boolean;
  onSaved?: () => void;
}

const SurveyStateContext = createContext<SurveyStateContextValue | null>(null);
const SurveyDispatchContext = createContext<SurveyDispatchContextValue | null>(null);

export function SurveyProvider({
  children,
  intimationGenId,
  referenceNo,
  claim,
  readOnly = false,
  onSaved,
}: SurveyProviderProps) {
  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    claim: claim || DEFAULT_CLAIM,
  });
  const { toast } = useToast();
  const [saveStatus, setSaveStatus] = React.useState('Saved');
  const bootedRef = useRef(false);
  const caseIdRef = useRef<number | undefined>(undefined);
  const lastSavedRef = useRef<string>('{}');
  const savingRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;
  const companyGenId = localStorage.getItem('companyGenId') || '';
  const userName = localStorage.getItem('userName') || '';

  const applyCase = useCallback((fireCase: FireCaseModel) => {
    caseIdRef.current = fireCase.id;
    const answers: Record<string, any> = { ...(fireCase.answers || {}) };
    const dynRows: DynRows = {};
    Object.entries(fireCase.dynRows || {}).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        dynRows[key] = value as DynRow[];
        const rows = (value as DynRow[]).filter((row) =>
          Object.values(row || {}).some(Boolean),
        );
        answers[key] = rows.length
          ? `${rows.length} machine(s) added: ${rows.map((row) => row.desc || '(unnamed)').join(', ')}`
          : '';
      }
    });
    const checklists = fireCase.checklists || {};
    const aoAnswers: Record<string, string> = {};
    const ecAnswers: Record<string, string> = {};
    const gcAnswers: Record<string, string> = {};
    Object.entries(checklists).forEach(([key, value]) => {
      if (key.startsWith('AO')) aoAnswers[key] = String(value ?? '');
      if (key.startsWith('EC')) ecAnswers[key] = String(value ?? '');
      if (key.startsWith('GC')) gcAnswers[key] = String(value ?? '');
    });
    dispatch({ type: 'SET_ANSWERS_BULK', values: answers });
    dispatch({
      type: 'LOAD_DRAFT',
      draft: {
        answers,
        dynRows,
        aoAnswers,
        ecAnswers,
        gcAnswers,
        ps01: fireCase.primaryPeril || String(answers.PS01 || ''),
        ps02: fireCase.secondaryPeril || String(answers.PS02 || ''),
        ps09: fireCase.policyForm || String(answers.PS09 || ''),
        manualOverride: fireCase.manualOverride,
        submitted: fireCase.submitted,
        stage: (fireCase.stage as any) || 'basic',
        interviewMode: fireCase.interviewMode,
      },
    });
    lastSavedRef.current = JSON.stringify(answers);
    onSaved?.();
  }, [onSaved]);

  // ---- boot: server case wins; localStorage is the offline fallback ----
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    let cancelled = false;

    const boot = async () => {
      if (intimationGenId) {
        try {
          const response = await fireSurveyService.getCaseByIntimation(intimationGenId);
          if (!cancelled && response.httpStatus === 'OK' && response.data) {
            applyCase(response.data);
            toast('Fire survey restored from the server', 'success');
            return;
          }
        } catch (error) {
          console.warn('[FireSurvey] Server hydrate failed, falling back to local draft', error);
        }
        if (!cancelled) {
          try {
            const created = await fireSurveyService.createOrGetCase({
              intimationGenId,
              referenceNo,
              companyGenId,
              insuredName: (claim || DEFAULT_CLAIM).insuredName,
              policyNo: (claim || DEFAULT_CLAIM).policyNo,
              claimRefNo: (claim || DEFAULT_CLAIM).claimRefNo,
              sumInsured: (claim || DEFAULT_CLAIM).sumInsured,
              occupancy: (claim || DEFAULT_CLAIM).occupancy,
              perilDeclared: (claim || DEFAULT_CLAIM).perilDeclared,
              createdBy: userName,
            });
            if (created.httpStatus === 'OK' && created.data) {
              applyCase(created.data);
              return;
            }
          } catch (error) {
            console.warn('[FireSurvey] Server case create failed', error);
          }
        }
      }
      let raw: string | null = null;
      try {
        raw = localStorage.getItem(getDraftKey(claim || DEFAULT_CLAIM));
      } catch (error) {
        /* storage unavailable */
      }
      if (!raw) {
        toast('Server unavailable — Fire survey will be kept locally until the connection returns.', 'error');
      }
      if (raw) {
        try {
          const draft = JSON.parse(raw);
          if (!cancelled) {
            dispatch({ type: 'LOAD_DRAFT', draft });
            const when = draft.savedAt
              ? new Date(draft.savedAt).toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'earlier';
            toast('Draft restored — last saved ' + when, 'success');
            return;
          }
        } catch (error) {
          /* fall through */
        }
      }
      if (!cancelled) {
        dispatch({ type: 'START_FRESH_DEFAULT' });
        toast('Fire survey started · SFSP standard fire peril active', 'success');
      }
    };
    boot();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildEntries = useCallback((): FireAnswerEntry[] => {
    const entries: FireAnswerEntry[] = [];
    const current = stateRef.current;
    const labelMap = new Map<string, string>();
    allVisibleFieldsForStage({ ...current, stage: 'basic' }).forEach((field) => {
      labelMap.set(field.id, field.label);
    });
    allVisibleFieldsForStage({ ...current, stage: 'advanced' }).forEach((field) => {
      labelMap.set(field.id, field.label);
    });
    const seen = new Set<string>();
    Object.entries(current.dynRows).forEach(([fieldId, rows]) => {
      seen.add(fieldId);
      const meaningful = (rows || []).filter((row: DynRow) => Object.values(row || {}).some(Boolean));
      entries.push({
        fieldId,
        label: labelMap.get(fieldId),
        valueJson: JSON.stringify(meaningful),
        sectionKey: 'dynamic',
        dynamicRow: true,
      });
    });
    Object.entries(current.answers).forEach(([fieldId, value]) => {
      if (seen.has(fieldId) || value === undefined) return;
      const label = labelMap.get(fieldId);
      if (fieldId.endsWith('_chk')) {
        entries.push({ fieldId, label, valueText: value ? 'true' : 'false', sectionKey: 'checkbox-detail' });
        return;
      }
      if (Array.isArray(value) || (value && typeof value === 'object')) {
        entries.push({ fieldId, label, valueJson: JSON.stringify(value) });
      } else if (value !== null && value !== '') {
        entries.push({ fieldId, label, valueText: String(value) });
      } else {
        entries.push({ fieldId, label, valueText: '' });
      }
    });
    ['aoAnswers', 'ecAnswers', 'gcAnswers'].forEach((kind) => {
      const answers = (current as any)[kind] as Record<string, string>;
      Object.entries(answers || {}).forEach(([fieldId, value]) => {
        entries.push({ fieldId, valueText: String(value ?? ''), sectionKey: kind.replace('Answers', '') });
      });
    });
    return entries;
  }, []);

  const persist = useCallback(async (options?: { submitted?: boolean }): Promise<boolean> => {
    if (!intimationGenId || savingRef.current) return false;
    savingRef.current = true;
    setSaveStatus('Saving…');
    const current = stateRef.current;
    try {
      const entries = buildEntries();
      const response = await fireSurveyService.upsertAnswers({
        caseId: caseIdRef.current,
        intimationGenId,
        answeredVia: 'file',
        answeredBy: userName,
        stage: current.stage,
        submitted: options?.submitted ?? current.submitted,
        interviewMode: current.interviewMode,
        manualOverride: current.manualOverride,
        primaryPeril: current.ps01,
        secondaryPeril: current.ps02,
        policyForm: current.ps09,
        completionPercent: Math.min(100, entries.length),
        answers: entries,
      });
      if (response.httpStatus === 'OK') {
        const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        setSaveStatus('Saved ' + time);
        lastSavedRef.current = JSON.stringify(current.answers);
        return true;
      }
      setSaveStatus('Save failed');
      toast(response.message || 'Unable to save the Fire survey. Your data is kept locally.', 'error');
      return false;
    } catch (error) {
      setSaveStatus('Save failed');
      try {
        localStorage.setItem(
          getDraftKey(current.claim),
          JSON.stringify({
            savedAt: new Date().toISOString(),
            answers: current.answers,
            dynRows: current.dynRows,
            ps01: current.ps01,
            ps02: current.ps02,
            ps09: current.ps09,
            aoAnswers: current.aoAnswers,
            ecAnswers: current.ecAnswers,
            gcAnswers: current.gcAnswers,
            manualOverride: current.manualOverride,
            submitted: current.submitted,
            stage: current.stage,
            interviewMode: current.interviewMode,
          }),
        );
      } catch (storageError) {
        /* ignore quota errors */
      }
      toast('Save failed — local draft retained. Retry when the connection is available.', 'error');
      return false;
    } finally {
      savingRef.current = false;
    }
  }, [buildEntries, intimationGenId, toast, userName]);

  // ---- autosave (debounced server save + local draft) ----
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveNow = useCallback(() => {
    if (readOnly) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    persist();
  }, [persist, readOnly]);

  useEffect(() => {
    if (!bootedRef.current || readOnly) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      const snapshot = JSON.stringify(state.answers);
      if (snapshot !== lastSavedRef.current) {
        persist();
      }
    }, 800);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    state.answers,
    state.dynRows,
    state.ps01,
    state.ps02,
    state.ps09,
    state.aoAnswers,
    state.ecAnswers,
    state.gcAnswers,
    state.manualOverride,
    state.submitted,
    state.stage,
    state.interviewMode,
  ]);

  useEffect(() => {
    const flush = () => {
      if (document.hidden && !readOnly) persist();
    };
    const pagehide = () => {
      if (!readOnly) persist();
    };
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', pagehide);
    return () => {
      document.removeEventListener('visibilitychange', flush);
      window.removeEventListener('pagehide', pagehide);
    };
  }, [persist, readOnly]);

  const retrySave = useCallback(() => {
    persist();
  }, [persist]);

  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(getDraftKey(stateRef.current.claim));
    } catch (error) {
      /* noop */
    }
    dispatch({ type: 'START_FRESH_DEFAULT' });
  }, []);

  const setAnswer = useCallback((id: string, value: any) => {
    dispatch({ type: 'SET_ANSWER', id, value });
  }, []);

  const submitSurvey = useCallback(async () => {
    const current = stateRef.current;
    if (!current.ps09 || !current.ps01) {
      toast('Select the policy form (PS09) and the primary peril (PS01) before submitting.', 'error');
      return false;
    }
    if (!String(current.answers.F90 || '').trim()) {
      toast('Record the policy compliance observation (F90) before submitting.', 'error');
      return false;
    }
    dispatch({ type: 'SET_SUBMITTED', value: true });
    const saved = await persist({ submitted: true });
    if (!saved) {
      dispatch({ type: 'SET_SUBMITTED', value: false });
      return false;
    }
    onSaved?.();
    return true;
  }, [onSaved, persist, toast]);

  return (
    <SurveyStateContext.Provider value={{ ...state, saveStatus, readOnly }}>
      <SurveyDispatchContext.Provider value={{ dispatch, setAnswer, saveNow, retrySave, clearDraft, submitSurvey }}>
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



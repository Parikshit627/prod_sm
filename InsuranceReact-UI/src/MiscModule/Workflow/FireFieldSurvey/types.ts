/* Shared domain types. The underlying field/peril/checklist data was extracted verbatim from
   the original hand-authored HTML/JS survey, so its shape is deliberately kept loose here
   (e.g. `options?: string[]`, `[key: string]: any` on a few spots) rather than modeled as a
   large discriminated union per field type — that data is content, not code, and is safest
   left permissive rather than force-fitted into overly rigid types. Components and utils that
   consume it are still fully typed. */

export type FieldType =
  | 'toggle' | 'select' | 'text' | 'date' | 'time' | 'datetime'
  | 'number' | 'number-currency' | 'text-gps' | 'textarea' | 'textarea-voice'
  | 'auto-calc' | 'dynamic-table' | 'multi-select' | 'multi-select-auto' | 'checkbox-detail';

export type Sentiment = 'positive' | 'inverse' | 'neutral' | 'match_mismatch';

export interface FieldDef {
  id: string;
  label: string;
  type: FieldType;
  required?: 'mandatory' | 'optional' | string;
  options?: string[];
  note?: string;
  placeholder?: string;
  sentiment?: Sentiment;
  bespokeSentiment?: boolean;
  fireOnly?: boolean;
  formTag?: string;
  maxToday?: boolean;
  [key: string]: any;
}

export interface SectionDef {
  title: string;
  fields: FieldDef[];
}

export interface PerilTile {
  key: string;
  icon: string;
  enabled: boolean;
  [key: string]: any;
}

export interface ChecklistItem {
  id: string;
  name?: string;
  exclusion?: string;
  condition?: string;
  note?: string;
  [key: string]: any;
}

export interface ConditionalRule {
  parent: string;
  children: string[];
  equals?: string[];
  notEquals?: string[];
}

export interface CoverageGapAlertRule {
  triggers: string[];
  when: (answers: Answers, ps09: string) => boolean;
  message: (answers: Answers) => string;
}

export interface Claim {
  claimRefNo: string;
  insuredName: string;
  policyNo: string;
  sumInsured: number;
  occupancy: string;
  perilDeclared: string;
  addOnsOpted: string;
  dateOfLoss: string;
  dateOfIntimation: string;
  [key: string]: any;
}

export type Answers = Record<string, any>;
export type DynRow = Record<string, string>;
export type DynRows = Record<string, DynRow[]>;
export type ChecklistAnswers = Record<string, 'Yes' | 'No' | string>;

export type Stage = 'basic' | 'advanced';

export interface SurveyState {
  claim: Claim;
  claimResolved: boolean;
  answers: Answers;
  dynRows: DynRows;
  aoAnswers: ChecklistAnswers;
  ecAnswers: ChecklistAnswers;
  gcAnswers: ChecklistAnswers;
  ps01: string;
  ps02: string;
  ps09: string;
  manualOverride: boolean;
  submitted: boolean;
  stage: Stage;
  interviewMode: boolean;
  lastRestoredAt: string | null;
}

export type SurveyAction =
  | { type: 'SET_ANSWER'; id: string; value: any }
  | { type: 'SET_ANSWERS_BULK'; values: Answers }
  | { type: 'SET_DYN_ROWS'; fid: string; rows: DynRow[] }
  | { type: 'TOGGLE_CHECK_DETAIL'; fid: string }
  | { type: 'SET_CHECKLIST'; kind: 'ao' | 'ec' | 'gc'; id: string; value: string }
  | { type: 'SELECT_PERIL'; key: string }
  | { type: 'REOPEN_PERIL' }
  | { type: 'SET_POLICY_FORM'; value: string }
  | { type: 'SET_PS02'; value: string }
  | { type: 'SET_MANUAL_OVERRIDE'; checked: boolean }
  | { type: 'SET_STAGE'; stage: Stage }
  | { type: 'TOGGLE_INTERVIEW' }
  | { type: 'SET_SUBMITTED'; value: boolean }
  | { type: 'LOAD_DRAFT'; draft: Partial<SurveyState> & { savedAt?: string } }
  | { type: 'START_FRESH_DEFAULT' }
  | { type: 'CLEAR_DRAFT' };

export interface ReportRowGroup { type: 'group'; icon: string; label: string; }
export interface ReportRowValue { type: 'row'; sn: number; label: string; value: any; mono?: boolean; }
export type ReportRow = ReportRowGroup | ReportRowValue;

export interface TimelineEvent {
  dt: Date;
  label: string;
  phase: 'pre' | 'loss' | 'response' | 'post';
  color: string;
}

export type ToastType = 'success' | 'error' | '';


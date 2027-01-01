import {
  CONDITIONAL_RULES, BESPOKE_GRADIENTS, COVERAGE_GAP_ALERTS,
  aoChecklist, ecChecklist, gcChecklist, ps0Fields, getSectionData,
  basicOrder, advancedFields, POLICY_FORM,
} from '../data/surveyData';
import type { FieldDef, Answers, SurveyState } from '../types';

/* ---------- generic ---------- */
export function debounce<T extends (...args: any[]) => void>(fn: T, ms: number) {
  let h: ReturnType<typeof setTimeout>;
  return (...a: Parameters<T>) => { clearTimeout(h); h = setTimeout(() => fn(...a), ms); };
}

export function fmtMoney(v: any): string {
  return '₹ ' + (parseFloat(v) || 0).toLocaleString('en-IN');
}

export function fmtDateTime(v: any): string {
  if (!v) return '—';
  try {
    return new Date(v).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch (e) { return v; }
}

/* ---------- conditional field visibility ---------- */
export function fieldIsHidden(fid: string, answers: Answers): boolean {
  for (const rule of CONDITIONAL_RULES) {
    if (!rule.children.includes(fid)) continue;
    const val = answers[rule.parent];
    if (rule.equals && !rule.equals.includes(val)) return true;
    if (rule.notEquals && (val === undefined || val === '' || rule.notEquals.includes(val))) return true;
  }
  return false;
}

/* ---------- sentiment coloring ---------- */
export function toggleSentimentClass(fid: string, optionValue: string, sentiment: string | undefined, answers: Answers): string {
  const current = answers[fid];
  if (current !== optionValue) return '';
  if (!sentiment || sentiment === 'neutral') return '';
  if (sentiment === 'positive') return optionValue === 'Yes' ? 'sentiment-good' : (optionValue === 'No' ? 'sentiment-bad' : '');
  if (sentiment === 'inverse') return optionValue === 'Yes' ? 'sentiment-bad' : (optionValue === 'No' ? 'sentiment-good' : '');
  if (sentiment === 'match_mismatch') return optionValue === 'Match' ? 'sentiment-good' : (optionValue === 'Mismatch' ? 'sentiment-bad' : '');
  return '';
}

export function bespokeGrade(fid: string, val: any): string | null {
  return ((BESPOKE_GRADIENTS as Record<string, Record<string, string>>)[fid] || {})[val] || null;
}

/* Tells apart "not answered yet" from "answered, and the answer is a concerning value" —
   used by the manifest so both aren't painted with the same alarming red. */
export function answerConcernLevel(f: FieldDef, val: any): 'good' | 'bad' | 'warn' | null {
  if (val === undefined || val === '') return null;
  if (f.sentiment === 'positive') return val === 'No' ? 'bad' : (val === 'Yes' ? 'good' : null);
  if (f.sentiment === 'inverse') return val === 'Yes' ? 'bad' : (val === 'No' ? 'good' : null);
  if (f.sentiment === 'match_mismatch') return val === 'Mismatch' ? 'bad' : (val === 'Match' ? 'good' : null);
  if (f.bespokeSentiment) {
    const grade = bespokeGrade(f.id, val);
    return grade === 'bad' ? 'bad' : (grade === 'warn' ? 'warn' : (grade === 'good' ? 'good' : null));
  }
  return null;
}

/* ---------- completion ---------- */
export function sectionCompletion(fields: FieldDef[], answers: Answers) {
  const visible = fields.filter(f => !fieldIsHidden(f.id, answers));
  const mandatory = visible.filter(f => f.required === 'mandatory');
  const filled = mandatory.filter(f => answers[f.id] !== undefined && answers[f.id] !== '');
  return { total: mandatory.length, filled: filled.length };
}

export function ps0Completion(answers: Answers) {
  return sectionCompletion(ps0Fields, answers);
}

export function allVisibleBasicFields(state: SurveyState): FieldDef[] {
  const out: FieldDef[] = [];
  if (state.ps01) out.push(...ps0Fields);
  basicOrder.forEach((k: string) => {
    const sec = getSectionData(k, state.ps01, state.ps02, state.answers);
    if (sec) sec.fields.forEach((f: FieldDef) => { if (!fieldIsHidden(f.id, state.answers)) out.push(f); });
  });
  return out;
}

export function allVisibleFieldsForStage(state: SurveyState): FieldDef[] {
  return state.stage === 'basic' ? allVisibleBasicFields(state) : allVisibleAdvancedFields(state);
}

export function allVisibleAdvancedFields(state: SurveyState): FieldDef[] {
  const out: FieldDef[] = [];
  Object.keys(advancedFields).forEach(k => {
    advancedFields[k].fields.forEach((f: FieldDef) => { if (!fieldIsHidden(f.id, state.answers)) out.push(f); });
  });
  return out;
}

/* ---------- Basic Survey progress (PS0 + all basic sections) ---------- */
export function computeBasicProgress(state: SurveyState) {
  let total = 0, filled = 0;
  const c0 = ps0Completion(state.answers);
  total += c0.total; filled += c0.filled;
  basicOrder.forEach((k: string) => {
    const sec = getSectionData(k, state.ps01, state.ps02, state.answers);
    if (!sec) return;
    const c = sectionCompletion(sec.fields, state.answers);
    total += c.total; filled += c.filled;
  });
  return { total, filled, pct: total ? Math.round((filled / total) * 100) : 0 };
}

export function computeAdvancedProgress(state: SurveyState) {
  let total = 0, filled = 0;
  Object.keys(advancedFields).forEach(k => {
    const c = sectionCompletion(advancedFields[k].fields, state.answers);
    total += c.total; filled += c.filled;
  });
  return { total, filled };
}

export function checklistProgress(state: SurveyState) {
  const totalItems = aoChecklist.length + ecChecklist.length + gcChecklist.length;
  const answered = Object.keys(state.aoAnswers).length + Object.keys(state.ecAnswers).length + Object.keys(state.gcAnswers).length;
  return { total: totalItems, filled: answered };
}

/* ---------- Advanced-tier 9-rule auto-trigger ---------- */
export function isPerilActive(state: SurveyState, key: string): boolean {
  return state.ps01 === key || state.ps02 === key;
}

export function computeAdvancedTrigger(state: SurveyState): string[] {
  const { answers, ecAnswers } = state;
  const reasons: string[] = [];
  const totalLoss = parseFloat(answers['F78']) || 0;
  if (totalLoss >= 2500000) reasons.push('Total Estimated Loss ≥ ₹25 lakh');
  if (['Factory', 'Warehouse'].includes(answers['F07'])) reasons.push('Occupancy = ' + answers['F07']);
  if (answers['F88'] === 'Arson Suspected') reasons.push('Cause = Arson Suspected');
  if (answers['F21'] === 'Yes') reasons.push('Police informed (F21)');
  if (answers['PS08'] === 'Yes') reasons.push('Terrorism angle flagged (PS08)');
  ['EC02', 'EC03', 'EC09', 'EC11'].forEach(id => { if (ecAnswers[id] === 'Yes') reasons.push('Exclusion ' + id + ' applicable'); });
  if (answers['FA57'] === 'Yes') reasons.push('Suspicious/doctored documents (FA57)');
  if (answers['FA58'] === 'Yes') reasons.push('Multiple policies on same assets (FA58)');
  if (answers['FA42'] === 'Yes') reasons.push('BI/FLOP cover confirmed (FA42)');
  if (['Unsafe – Shoring Required', 'Partial Collapse', 'Demolition Needed'].includes(answers['F46'])) reasons.push('Structural stability = ' + answers['F46'] + ' (F46) — needs FA22-FA27');
  if (isPerilActive(state, 'Subsidence & Landslide') && ['SL03', 'SL04', 'SL05', 'SL06', 'SL07'].some(id => answers[id] === 'Yes')) reasons.push('Subsidence exclusion flag raised (SL03-SL07) — needs FA22-FA27');
  if (isPerilActive(state, 'Lightning') && answers['LT08'] === 'Ambiguous — activate FA16-FA21') reasons.push('Lightning damage pattern ambiguous (LT08) — needs FA16-FA21 Electrical Assessment');
  if (isPerilActive(state, 'Explosion-Implosion') && answers['EX02'] === 'Electrical') reasons.push('Explosion source = Electrical (EX02) — needs FA16-FA21 Electrical Assessment');
  if (state.manualOverride) reasons.push('Surveyor manual override');
  return reasons;
}

/* ---------- coverage-gap alerts ---------- */
export function checkCoverageGapAlerts(fid: string, state: SurveyState): string[] {
  const messages: string[] = [];
  COVERAGE_GAP_ALERTS.forEach(rule => {
    if (rule.triggers.includes(fid) && rule.when(state.answers, state.ps09)) messages.push(rule.message(state.answers));
  });
  return messages;
}

/* ---------- PS07 declared-vs-confirmed peril check ---------- */
export function computePS07(state: SurveyState): { match: boolean; text: string } | null {
  const declared = (state.claim.perilDeclared || '').trim();
  if (!state.ps01) return null;
  if (!declared || declared === 'Not yet declared') {
    return { match: true, text: 'PS07: no peril was declared at intimation — this is the first confirmation' };
  }
  const declaredWord = declared.split(/[\s,]/)[0].toLowerCase();
  const confirmedWord = state.ps01.split(/[\s,]/)[0].toLowerCase();
  const isMatch = declared === state.ps01 || declared.toLowerCase().includes(confirmedWord) || state.ps01.toLowerCase().includes(declaredWord);
  return isMatch
    ? { match: true, text: `✓ PS07: matches intimation ("${declared}")` }
    : { match: false, text: `⚠ PS07: differs from intimation — intimation declared "${declared}"` };
}

/* ---------- auto-calc fields ---------- */
export function computeAutoCalcs(state: SurveyState): Record<string, number> {
  const a = state.answers;
  const f74 = parseFloat(a['F74']) || 0, f75 = parseFloat(a['F75']) || 0, f76 = parseFloat(a['F76']) || 0, f77 = parseFloat(a['F77']) || 0;
  const f78 = f74 + f75 + f76 + f77;
  const fa28 = parseFloat(a['FA28']) || 0, fa29 = parseFloat(a['FA29']) || 0, fa30 = parseFloat(a['FA30']) || 0, fa31 = parseFloat(a['FA31']) || 0;
  const fa32 = fa28 + fa29 - fa30 - fa31;
  const updates: Record<string, number> = { F78: f78, FA32: fa32 };
  if (state.claim.dateOfLoss && state.claim.dateOfIntimation) {
    const days = Math.round((new Date(state.claim.dateOfIntimation).getTime() - new Date(state.claim.dateOfLoss).getTime()) / 86400000);
    updates.FA55 = days;
  }
  return updates;
}

/* Locates which accordion section (by its DOM id, matching AccordionItem's `domId` prop)
   currently contains a given field — used by "jump to field" search. */
export function findSectionForField(fid: string, state: SurveyState): string | null {
  if (ps0Fields.some((f: FieldDef) => f.id === fid) || fid === 'PS09') return 'ps0';
  for (const k of basicOrder) {
    const sec = getSectionData(k, state.ps01, state.ps02, state.answers);
    if (sec && sec.fields.some((f: FieldDef) => f.id === fid)) return k;
  }
  if (aoChecklist.some(a => a.id === fid) || ecChecklist.some(a => a.id === fid) || gcChecklist.some(a => a.id === fid)) return 'checklists';
  for (const k of Object.keys(advancedFields)) {
    if (advancedFields[k].fields.some((f: FieldDef) => f.id === fid)) return 'adv-' + k;
  }
  return null;
}

export { POLICY_FORM };


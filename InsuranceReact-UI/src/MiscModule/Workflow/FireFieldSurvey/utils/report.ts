import {
  basicOrder, advancedOrder, advancedFields, getSectionData, ps0Fields,
  aoChecklist, ecChecklist, gcChecklist,
} from '../data/surveyData';
import { fieldIsHidden, fmtMoney, computeAdvancedTrigger } from './logic';
import type { FieldDef, SurveyState, Answers, ReportRow, TimelineEvent } from '../types';

interface SectionMeta { icon: string; title: string; }

export const BASIC_SECTION_META: Record<string, SectionMeta> = {
  s1: { icon: '🏢', title: 'Risk Profile — Premises & Occupancy' },
  s2: { icon: '🔥', title: 'Incident Details' },
  s3: { icon: '🚨', title: 'Authority Intimation' },
  s5: { icon: '🏚️', title: 'Damage Assessment — Building' },
  s6: { icon: '⚙️', title: 'Damage Assessment — Plant & Machinery' },
  s7: { icon: '📦', title: 'Damage Assessment — Stock' },
  s8: { icon: '🖥️', title: 'Damage Assessment — Contents & Others' },
  s9: { icon: '💰', title: 'Loss Quantum & Salvage' },
  s10: { icon: '☣️', title: 'Hazards & Utilities' },
  s11: { icon: '📝', title: "Surveyor's Observations" },
};
export const ADV_SECTION_META: Record<string, SectionMeta> = {
  s1: { icon: '✅', title: 'Coverage Verification — Underinsurance & Policy' },
  s2: { icon: '🔬', title: 'Cause & Origin Investigation' },
  s3: { icon: '⚡', title: 'Electrical System Assessment' },
  s4: { icon: '🏗️', title: 'Structural / Engineering Assessment' },
  s5: { icon: '📊', title: 'Stock Valuation — Detailed Reconciliation' },
  s6: { icon: '🔧', title: 'Plant & Machinery — Repair vs. Replace' },
  s7: { icon: '📈', title: 'Business Interruption Inputs' },
  s8: { icon: '🏦', title: 'Financial Verification Pointers' },
  s9: { icon: '🕵️', title: 'Fraud & Recovery Indicators' },
};

export function giClean(label: any): string {
  return String(label || '').replace(/★ UNIVERSAL|🔴 FIRE-ONLY|🔗 CROSS-REF|★ NEW v2/g, '').replace(/\s{2,}/g, ' ').trim();
}

export function giValue(f: FieldDef, raw: any, answers: Answers): string {
  if (f.type === 'checkbox-detail') {
    if (!answers[f.id + '_chk']) return '';
    return raw ? ('Applicable — ' + raw) : 'Applicable';
  }
  if (raw === undefined || raw === null || raw === '') return '';
  if (f.type === 'number-currency') return fmtMoney(raw);
  if (f.type === 'auto-calc') return /FA55/.test(f.id) ? (raw + ' day(s)') : fmtMoney(raw);
  if (f.type === 'datetime') {
    try { return new Date(raw).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return String(raw); }
  }
  return String(raw);
}

/* Basic tier: audit-ready — mandatory fields always show (value or a gap flag), empty
   optional/conditional rows are dropped. Returns a flat list of {type:'group'|'row', ...}. */
export function buildBasicReportRows(state: SurveyState): ReportRow[] {
  let sn = 0;
  const rows: ReportRow[] = [];
  rows.push({ type: 'group', icon: '🎯', label: 'Peril & Coverage Selection' });
  rows.push({ type: 'row', sn: ++sn, label: 'Operative Peril', value: state.ps01 + (state.ps02 ? (' + ' + state.ps02) : '') });
  rows.push({ type: 'row', sn: ++sn, label: 'Policy Form', value: state.ps09 });
  ps0Fields.filter(f => f.id !== 'PS09').forEach(f => {
    const val = giValue(f, state.answers[f.id], state.answers);
    if (f.required === 'mandatory' || val) rows.push({ type: 'row', sn: ++sn, label: giClean(f.label), value: val });
  });
  basicOrder.forEach(k => {
    const sec = getSectionData(k, state.ps01, state.ps02, state.answers);
    if (!sec || !sec.fields.length) return;
    const meta = k === 'PERIL_SLOT'
      ? { icon: '🧭', title: 'Peril Questionnaire — ' + (state.ps01 || '—') + (state.ps02 ? (' + ' + state.ps02) : '') }
      : BASIC_SECTION_META[k];
    if (!meta) return;
    const visibleFields = sec.fields.filter(f => !fieldIsHidden(f.id, state.answers));
    const rowsToShow = visibleFields.filter(f => f.required === 'mandatory' || giValue(f, state.answers[f.id], state.answers));
    if (!rowsToShow.length) return;
    rows.push({ type: 'group', icon: meta.icon, label: meta.title });
    rowsToShow.forEach(f => {
      rows.push({ type: 'row', sn: ++sn, label: giClean(f.label), value: giValue(f, state.answers[f.id], state.answers), mono: f.type === 'text-gps' });
    });
  });
  const aoAnswered = aoChecklist.filter(x => state.aoAnswers[x.id]);
  const ecAnswered = ecChecklist.filter(x => state.ecAnswers[x.id]);
  const gcAnswered = gcChecklist.filter(x => state.gcAnswers[x.id]);
  if (aoAnswered.length) {
    rows.push({ type: 'group', icon: '🧾', label: 'Add-on Covers — Relevant to This Loss' });
    aoAnswered.forEach(x => rows.push({ type: 'row', sn: ++sn, label: giClean(x.name), value: state.aoAnswers[x.id] }));
  }
  if (ecAnswered.length) {
    rows.push({ type: 'group', icon: '🚫', label: 'Exclusions — Applicable to This Loss' });
    ecAnswered.forEach(x => rows.push({ type: 'row', sn: ++sn, label: giClean(x.exclusion), value: state.ecAnswers[x.id] }));
  }
  if (gcAnswered.length) {
    rows.push({ type: 'group', icon: '📜', label: 'General Conditions' });
    gcAnswered.forEach(x => rows.push({ type: 'row', sn: ++sn, label: giClean(x.condition), value: state.gcAnswers[x.id] }));
  }
  return rows;
}

/* Advanced tier: appendix-style — only sections with at least one hand-entered field appear. */
export function buildAdvancedReportRows(state: SurveyState): { rows: ReportRow[]; emptyNote: string | null } {
  let sn = 0;
  const rows: ReportRow[] = [];
  advancedOrder.forEach(k => {
    const sec = advancedFields[k];
    const meta = ADV_SECTION_META[k];
    if (!sec || !sec.fields.length || !meta) return;
    const visible = sec.fields.filter(f => !fieldIsHidden(f.id, state.answers));
    const enteredByHand = visible.filter(f => f.type !== 'auto-calc' && giValue(f, state.answers[f.id], state.answers));
    if (!enteredByHand.length) return;
    const displayFields = visible.filter(f => giValue(f, state.answers[f.id], state.answers));
    rows.push({ type: 'group', icon: meta.icon, label: meta.title });
    displayFields.forEach(f => rows.push({ type: 'row', sn: ++sn, label: giClean(f.label), value: giValue(f, state.answers[f.id], state.answers) }));
  });
  if (!rows.length) {
    const reasons = computeAdvancedTrigger(state);
    return { rows: [], emptyNote: reasons.length
      ? 'This claim met ' + reasons.length + ' Advanced-tier trigger condition(s), but no Advanced fields have been completed yet.'
      : 'Advanced-tier assessment was not required for this claim — none of the escalation triggers were met, and no Advanced fields have been completed.' };
  }
  return { rows, emptyNote: null };
}

/* ---------- claim timeline ---------- */
export const TIMELINE_PHASE_COLORS: Record<TimelineEvent['phase'], string> = { pre: '#0b7285', loss: '#b91c1c', response: '#5b21b6', post: '#1a6b3a' };

function giParseDate(s: any): Date | null {
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}
function giCombineDateTime(dateLikeStr: any, timeStr: any): Date | null {
  if (!dateLikeStr || !timeStr) return null;
  const datePart = String(dateLikeStr).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return null;
  return giParseDate(datePart + 'T' + timeStr);
}

export function buildTimelineEvents(state: SurveyState): TimelineEvent[] {
  const a = state.answers, c = state.claim;
  const events: TimelineEvent[] = [];
  const push = (dt: Date | null, label: string, phase: TimelineEvent['phase']) => { if (dt) events.push({ dt, label, phase, color: TIMELINE_PHASE_COLORS[phase] }); };
  push(giParseDate(a['F38']), 'Extinguisher Last Serviced', 'pre');
  push(giParseDate(a['FA17']), 'Last Electrical Inspection', 'pre');
  push(giParseDate(a['F11']) || giParseDate(c.dateOfLoss), 'Date of Loss', 'loss');
  push(giCombineDateTime(a['F11'], a['F26']), 'Brigade Emergency Call', 'response');
  push(giCombineDateTime(a['F11'], a['F27']), 'Brigade Arrival', 'response');
  push(giParseDate(a['F23']), 'FIR Lodged', 'response');
  push(giParseDate(c.dateOfIntimation), 'Claim Intimated', 'post');
  push(giParseDate(a['FA47']), 'Estimated Restart', 'post');
  events.sort((x, y) => x.dt.getTime() - y.dt.getTime());
  const seen = new Set<string>();
  return events.filter(e => {
    const k = e.dt.toDateString() + '|' + e.label;
    if (seen.has(k)) return false;
    seen.add(k); return true;
  });
}

/* Builds the same hand-rolled SVG markup as the original build — kept as a string since it's
   entirely derived from internal computed data (dates + static labels), not user input. */
export function buildTimelineSVG(evts: TimelineEvent[]): string | null {
  if (!evts.length) return null;
  const N = evts.length, PL = 36, PR = 36, AY = 80, H = 170;
  const W = Math.max(720, N * 92 + PL + PR);
  const xOf = (_e: TimelineEvent, i: number) => (N === 1 ? (PL + W - PR) / 2 : PL + i * (W - PL - PR) / (N - 1));
  const TIER = [AY - 40, AY - 66, AY + 40];
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="width:100%;display:block;overflow:visible">
  <defs><marker id="giax" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#9ca3af"/></marker></defs>
  <line x1="${PL - 6}" y1="${AY}" x2="${W - PR + 10}" y2="${AY}" stroke="#9ca3af" stroke-width="1.6" stroke-linecap="round" marker-end="url(#giax)"/>
  <circle cx="${PL}" cy="${AY}" r="3" fill="#374151"/>`;
  evts.forEach((e, i) => {
    const x = xOf(e, i), ti = i % 3, ly = TIER[ti], above = ti < 2;
    const y1 = above ? AY - 5 : AY + 5, y2 = above ? ly + 13 : ly - 3;
    const isLoss = e.phase === 'loss', dr = isLoss ? 6 : 4;
    const fd = e.dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' });
    const lw = e.label.length * 4.8 + 8;
    const lx = Math.max(PL + 2, Math.min(W - PR - lw - 2, x - lw / 2));
    s += `
  <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${e.color}" stroke-width="1" stroke-dasharray="3,2" opacity=".6"/>
  <circle cx="${x}" cy="${AY}" r="${dr}" fill="${e.color}" stroke="#fff" stroke-width="1.3"/>
  ${isLoss ? `<text x="${x}" y="${AY + 3.8}" text-anchor="middle" font-size="6.5" fill="#fff" font-weight="800">✕</text>` : ''}
  <rect x="${lx}" y="${ly - 1}" width="${lw}" height="10" rx="2" fill="${e.color}" opacity=".1"/>
  <text x="${x}" y="${ly + 8}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="6.8" font-weight="700" fill="${e.color}">${e.label}</text>
  <text x="${x}" y="${above ? ly + 18 : ly + 20}" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="6" fill="#6b7280">${fd}</text>`;
  });
  const LL: [string, string][] = [['#0b7285', 'Pre-Loss Context'], ['#b91c1c', 'Loss Event (✕)'], ['#5b21b6', 'Immediate Response'], ['#1a6b3a', 'Post-Event / Recovery']];
  let lx2 = PL; const legY = H - 7, step = Math.max(140, (W - PL - PR - 20) / LL.length);
  LL.forEach(([col, lbl]) => { s += `<circle cx="${lx2 + 5}" cy="${legY}" r="4" fill="${col}"/><text x="${lx2 + 13}" y="${legY + 3.5}" font-family="Inter,system-ui,sans-serif" font-size="6" fill="#6b7280">${lbl}</text>`; lx2 += step; });
  return s + '\n</svg>';
}


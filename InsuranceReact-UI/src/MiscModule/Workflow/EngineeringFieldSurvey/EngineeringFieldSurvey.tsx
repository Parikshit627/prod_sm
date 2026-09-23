/* ============================================================================
   EngineeringFieldSurvey.tsx
   ----------------------------------------------------------------------------
   Single-file, standalone React + TypeScript conversion of the Figma-generated
   "Engineering Survey — Field Data" page (engineering-survey.html).

   This is a CONVERSION, not a redesign. It preserves the exact UI, layout,
   styling, spacing, colors, fonts, tables, buttons, responsive behaviour and
   100% of the existing functionality and interactions:
   - Basic/Advanced stage accordions with all ~98 fields (text, money, number,
     date, datetime-local, textarea+voice, toggle w/ sentiment, select,
     checkbox_detail, dynamic tables, geo capture)
   - Conditional field visibility, live totals, INR money formatting
   - Completion rings / section fractions / review flags / overall progress
   - Field Manifest sidebar (live ledger, collapse, Excel export & import)
   - Claim-scoped localStorage autosave + restore, Ctrl+S, beforeunload flush
   - Optional remote sync (REMOTE_API_BASE blank = fully client-side, same as
     the source)
   - Search/jump-to-field, share modal (link + QR + WhatsApp/SMS/Email),
     General Information report button, submit + Excel download
   - Toasts, responsive + print behaviour (CSS inlined verbatim below)

   Notes:
   - The Excel library (xlsx.full.min.js) is lazy-loaded from the same CDN the
     source uses; if unavailable, the JSON fallback runs (as in the source).
   - Voice input uses the browser's webkitSpeechRecognition (same as source).
   - No new npm dependencies are introduced.

   Usage:
     import EngineeringFieldSurvey from "./EngineeringFieldSurvey";
     <EngineeringFieldSurvey />
   ============================================================================ */

import type { FocusEvent as ReactFocusEvent } from "react";
import generalInfoHtml from "./general-information__1_.html?raw";
// API Services
import {
  miscEngineeringService,
  EngineeringEsrData,
  EngineeringFieldSurveyData,
} from "../../services/misc-engineering-service";
import { miscSurveyWizardService } from "../../services/misc-survey-wizard-service";
import { miscIntimationService } from "../../services/misc-intimation-service";
import { toast } from "sonner";
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { incrementStatusRefreshTrigger } from "../../../store/slices/miscIntimationSlice"; //abhi
import { useDispatch } from "react-redux"; //abhi
/* ============================================================================
   STYLES — exact CSS from the Figma source, injected as one <style> block.
   ============================================================================ */
const STYLE_CSS = String.raw`/* ---------- RESET & BASE ---------- */
.engg-survey-scope {
  font-family: var(--font-body);
  background: var(--cream);
  color: var(--text);
  line-height: 1.5;
  padding-bottom: 24px;
  position: relative;
  border-radius: var(--radius);
  overflow: hidden;
}
.engg-survey-scope *, .engg-survey-scope *::before, .engg-survey-scope *::after {
  box-sizing: border-box;
}
:root {
    /* SurveyMaster design system: navy / maroon / cream / brass */
    --navy: #0f1c30;
    --navy-light: #1c3355;
    --maroon: #7a2331;
    --maroon-light: #9c3a49;
    --maroon-glow: rgba(122, 35, 49, 0.12);
    --brass: #b8935a;
    --brass-light: #d4b483;
    --brass-glow: rgba(184, 147, 90, 0.22);
    --cream: #f6f2e9;
    --cream-dark: #ece3d0;
    --card: #ffffff;
    --text: #221d17;
    --text-secondary: #5b5346;
    --text-muted: #8c8272;
    --success: #0d9488;
    --success-bg: #d9f2ee;
    --warning: #b8611a;
    --warning-bg: #fbe9d8;
    --danger: #a3313d;
    --danger-bg: #f6dde0;
    /* Self-explanatory field sentiment (independent of toast success/danger above) */
    --good: #1e6b45;
    --good-bg: #dcefe3;
    --good-glow: rgba(30, 107, 69, 0.16);
    --concern: var(--maroon);
    --concern-bg: var(--maroon-glow);
    --concern-glow: rgba(122, 35, 49, 0.22);
    --saveblue: #1d4ed8;
    --border: #e1d8c4;
    --shadow: 0 4px 24px rgba(20, 15, 5, 0.08);
    --radius: 16px;
    --radius-sm: 10px;
    --transition: 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    --font-head: 'Fraunces', Georgia, serif;
    --font-body: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    --font-mono: 'JetBrains Mono', 'Consolas', 'SF Mono', monospace;
}
html { font-size: 16px; -webkit-text-size-adjust: 100%; }
body {
    font-family: var(--font-body);
    background: var(--cream);
    color: var(--text);
    line-height: 1.5;
    padding-bottom: 96px;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: var(--cream); }
::-webkit-scrollbar-thumb { background: var(--cream-dark); border-radius: 8px; }
::-webkit-scrollbar-thumb:hover { background: var(--text-muted); }
:focus-visible { outline: 2.5px solid var(--brass); outline-offset: 2px; }

/* ---------- NAVBAR ---------- */
.navbar {
  position: relative; /* was sticky */
  top: 0;
  z-index: 20;
  background: var(--navy);
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.18);
  padding: 0 20px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: var(--radius) var(--radius) 0 0;
}
.nav-left { display: flex; align-items: center; gap: 14px; min-width: 0; }
.brand-mark {
    font-family: var(--font-head); font-weight: 600; font-size: 15px;
    color: var(--brass-light); letter-spacing: 0.3px; white-space: nowrap;
}
.claim-badge-wrap {
    display: flex; align-items: center; gap: 8px;
    background: rgba(255, 255, 255, 0.08);
    padding: 6px 16px 6px 18px; border-radius: 40px;
    border: 1px solid rgba(255, 255, 255, 0.10);
}
.claim-label { color: #cdb98a; font-size: 13px; font-weight: 600; white-space: nowrap; }
.claim-input {
    background: transparent; border: none; border-bottom: 1.5px solid rgba(255, 255, 255, 0.25);
    color: #fff; font-size: 13px; font-weight: 600; padding: 3px 2px; width: 128px;
    font-family: var(--font-body);
}
.claim-input:focus { outline: none; border-bottom-color: var(--brass-light); }
.claim-input::placeholder { color: rgba(255, 255, 255, 0.45); font-weight: 500; }

.nav-right {
    display: flex; gap: 6px; background: rgba(255, 255, 255, 0.04);
    padding: 4px; border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.06); flex-shrink: 0;
}
.stage-btn {
    padding: 10px 20px; border-radius: 32px; border: none; background: transparent;
    color: rgba(255, 255, 255, 0.55); font-weight: 600; font-size: 14px; cursor: pointer;
    transition: var(--transition); white-space: nowrap; display: flex; align-items: center;
    gap: 8px; font-family: var(--font-body); letter-spacing: 0.2px;
}
.stage-btn .icon { font-size: 18px; line-height: 1; }
.stage-btn .label-text { font-size: 14px; }
.stage-btn .stage-count { font-size: 11px; opacity: 0.7; font-weight: 700; margin-left: 2px; }
.stage-btn:hover { color: rgba(255, 255, 255, 0.85); background: rgba(255, 255, 255, 0.06); }
.stage-btn.active { background: #ffffff; color: var(--navy); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18); }
.stage-btn.active .stage-count { color: var(--maroon); opacity: 1; }
.stage-btn.active:hover { background: #ffffff; color: var(--navy); }

/* ---------- PROGRESS BAR ---------- */
.progress-bar-wrap { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; flex-wrap: wrap; }
.progress-bar-track { flex: 1; min-width: 120px; height: 8px; background: var(--cream-dark); border-radius: 20px; overflow: hidden; }
.progress-bar-fill { height: 100%; background: linear-gradient(90deg, var(--brass), var(--maroon-light)); border-radius: 20px; transition: width 0.4s ease; width: 0%; }
.progress-bar-text { font-size: 12px; font-weight: 700; color: var(--text-secondary); white-space: nowrap; }
.required-legend { font-size: 11px; color: var(--text-muted); white-space: nowrap; display: inline-flex; align-items: center; gap: 10px; }
.required-legend .required-mark { margin-left: 0; margin-right: 2px; }
.sentiment-dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 3px; vertical-align: middle; }
.sentiment-dot.good { background: var(--good); }
.sentiment-dot.concern { background: var(--concern); }

/* ---------- FLAG BADGE (self-explanatory review alerts) ---------- */
.flag-badge {
    display: none; align-items: center; gap: 4px; background: var(--concern); color: #fff;
    font-size: 10.5px; font-weight: 700; padding: 3px 10px 3px 8px; border-radius: 20px;
    white-space: nowrap; letter-spacing: 0.2px; flex-shrink: 0;
}
.flag-badge.show { display: inline-flex; }
.flag-badge.global-flag { font-size: 12px; padding: 5px 14px 5px 12px; animation: pulse-dot 2s infinite; }

.section-fraction {
    font-size: 12px; font-weight: 700; color: var(--text-muted); background: var(--cream);
    padding: 4px 11px; border-radius: 20px; white-space: nowrap; flex-shrink: 0; letter-spacing: 0.2px;
    font-variant-numeric: tabular-nums;
}
.accordion-item.complete .section-fraction { color: var(--good); background: var(--good-bg); }

/* ---------- WORKSPACE (main content + Field Manifest sidebar) ---------- */
.workspace { max-width: 1700px; margin: 0 auto; padding: 18px 24px 20px; display: flex; align-items: flex-start; gap: 18px; }
.app { flex: 2; min-width: 0; }

.tier-banner {
    background: var(--brass-glow); border-left: 4px solid var(--brass); border-radius: var(--radius-sm);
    padding: 12px 18px; font-size: 13px; color: var(--text-secondary); margin-bottom: 16px; line-height: 1.55;
}
.tier-banner strong { color: var(--text); }

/* ---------- FOOTER ACTION CONTROLS (search, expand/collapse — live in footer-bar) ---------- */
.ctrl-btn {
    background: rgba(255, 255, 255, 0.7); border: 1px solid var(--border); padding: 9px 16px; border-radius: 40px;
    font-weight: 600; font-size: 13px; cursor: pointer; transition: var(--transition);
    color: var(--text-secondary); font-family: var(--font-body); display: flex; align-items: center; gap: 5px;
    flex-shrink: 0;
}
.ctrl-btn:hover { background: var(--card); border-color: var(--brass); color: var(--text); }
.ctrl-btn:active { transform: scale(0.97); }

.search-wrap { position: relative; flex: 1; min-width: 160px; max-width: 340px; }
.search-wrap input {
    width: 100%; padding: 10px 16px; border-radius: 40px; border: 1.5px solid var(--border);
    font-size: 13px; font-family: var(--font-body); background: var(--card); color: var(--text);
}
.search-wrap input:focus { border-color: var(--brass); outline: none; box-shadow: 0 0 0 4px var(--brass-glow); }
.search-results {
    position: absolute; bottom: calc(100% + 8px); top: auto; left: 0; right: 0; background: var(--card);
    border-radius: var(--radius-sm); box-shadow: 0 -8px 28px rgba(20, 15, 5, 0.16); max-height: 320px; overflow-y: auto;
    display: none; z-index: 250; border: 1px solid var(--border);
}
.search-results.show { display: block; }
.search-result-item { padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; font-size: 13px; gap: 10px; }
.search-result-item:hover { background: var(--cream); }
.search-result-tag { font-size: 11px; color: var(--text-muted); white-space: nowrap; }
.search-empty { padding: 10px 14px; font-size: 13px; color: var(--text-muted); }

/* ---------- ACCORDION ---------- */
.accordion-grid { display: block; }
.accordion-item {
    background: var(--card); border-radius: var(--radius); box-shadow: var(--shadow); margin-bottom: 12px;
    overflow: hidden; transition: box-shadow var(--transition); border: 1px solid rgba(255, 255, 255, 0.4);
}
.accordion-item:hover { box-shadow: 0 8px 32px rgba(20, 15, 5, 0.10); }
.accordion-header {
    display: flex; align-items: center; padding: 14px 20px; cursor: pointer; user-select: none;
    background: var(--card); border-bottom: 1px solid transparent;
    transition: background var(--transition), border-color var(--transition); gap: 10px;
}
.accordion-item.open .accordion-header { background: #fbf9f4; border-bottom: 1px solid var(--border); }
.accordion-item.complete .accordion-header { background: var(--good-bg); border-bottom-color: var(--good); }
.accordion-item.complete.open .accordion-header { background: var(--good-bg); }
.accordion-item.complete .section-title { color: var(--good); }
.accordion-item.complete .section-num { color: var(--good); opacity: 0.75; }
.section-title { flex: 1; font-family: var(--font-head); font-weight: 600; font-size: 16px; color: var(--text); letter-spacing: -0.1px; min-width: 0; }
.section-title .section-num { color: var(--text-muted); font-weight: 500; margin-right: 6px; font-family: var(--font-body); }
.completion-ring {
    width: 26px; height: 26px; border-radius: 50%; border: 2.5px solid var(--border); display: flex;
    align-items: center; justify-content: center; font-size: 11px; color: var(--text-muted);
    transition: var(--transition); flex-shrink: 0; background: var(--card); font-weight: 700;
}
.completion-ring.done { background: var(--success); border-color: var(--success); color: #fff; box-shadow: 0 2px 12px rgba(13, 148, 136, 0.25); }
.completion-ring.partial { border-color: var(--warning); color: var(--warning); }
.chevron { font-size: 18px; color: var(--text-muted); transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1); flex-shrink: 0; margin-left: 2px; }
.accordion-item.open .chevron { transform: rotate(180deg); }
.accordion-body { max-height: 0; overflow: hidden; transition: max-height 0.5s cubic-bezier(0.4, 0, 0.2, 1), padding 0.3s ease; padding: 0 20px; background: var(--card); }
.accordion-item.open .accordion-body { max-height: 10000px; padding: 18px 20px 20px; }

/* ---------- FIELDS ---------- */
.fields-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px 18px; align-items: start; }
.field { position: relative; }
.field.full-width { grid-column: 1 / -1; }
.field-flash { animation: fieldFlash 1.6s ease; border-radius: var(--radius-sm); }
@keyframes fieldFlash { 0%, 100% { box-shadow: none; } 25% { box-shadow: 0 0 0 4px var(--brass-glow); } }

.subsection-label {
    grid-column: 1 / -1; font-weight: 700; font-size: 10.5px; color: var(--maroon);
    background: var(--maroon-glow); padding: 6px 14px; border-radius: 8px; margin-top: 4px;
    margin-bottom: 0; letter-spacing: 0.4px; text-transform: uppercase; border-left: 3px solid var(--maroon);
}

label { display: block; font-weight: 600; font-size: 12.5px; margin-bottom: 5px; color: var(--text-secondary); letter-spacing: 0.2px; }
label .unit { font-weight: 400; color: var(--text-muted); font-size: 11.5px; }
.required-mark { color: var(--maroon); font-weight: 800; margin-left: 2px; }
input, textarea, select {
    width: 100%; padding: 10px 14px; border: 1.5px solid var(--border); border-radius: var(--radius-sm);
    font-size: 14.5px; background: #fdfbf7; transition: border var(--transition), box-shadow var(--transition), background var(--transition);
    font-family: var(--font-body); color: var(--text);
}
input::placeholder, textarea::placeholder { color: var(--text-muted); opacity: 0.7; }
input:focus, textarea:focus, select:focus { border-color: var(--brass); outline: none; box-shadow: 0 0 0 4px var(--brass-glow); background: #ffffff; }
/* Field state colour — maroon while typing (not yet saved), blue once confirmed saved to the draft */
input.f-edited, select.f-edited, textarea.f-edited { color: var(--concern) !important; font-weight: 600; }
input.f-saved, select.f-saved, textarea.f-saved { color: var(--saveblue) !important; font-weight: 600; }
textarea { min-height: 52px; resize: none; overflow: hidden; line-height: 1.55; }
select { appearance: auto; background: #fdfbf7; }

/* Mic sits inside the field as a small overlay so it never adds a vertical line of its own */
.textarea-wrap { position: relative; }
.textarea-wrap textarea { padding-right: 40px; width: 100%; }
.textarea-wrap .mic-btn {
    position: absolute; top: 6px; right: 6px; margin: 0; width: 28px; height: 28px; font-size: 12.5px;
    background: rgba(253, 251, 247, 0.9); box-shadow: 0 1px 4px rgba(20, 15, 5, 0.10); z-index: 2;
}

/* Fields that realistically need more room to type (addresses, breakdowns, descriptions) */
.field.wide { grid-column: span 2; }

.input-row { display: flex; gap: 6px; align-items: center; }
.input-row input { flex: 1; }

/* ---------- TOGGLE (self-explanatory sentiment colour) ---------- */
.toggle-group { display: flex; gap: 5px; background: var(--cream); padding: 4px; border-radius: var(--radius-sm); }
.toggle-btn {
    flex: 1; padding: 8px 10px; text-align: center; border: none; border-radius: 8px; background: transparent;
    font-weight: 600; cursor: pointer; user-select: none; transition: var(--transition); font-size: 13.5px;
    color: var(--text-secondary); font-family: var(--font-body); display: flex; align-items: center; justify-content: center; gap: 4px;
}
.toggle-btn:not(.selected):hover { background: rgba(255, 255, 255, 0.6); }
/* Neutral toggle (no sentiment meaning attached, e.g. Fire/Police, in-house/external) */
.toggle-btn.selected { background: var(--card); color: var(--navy); box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06); border: 1px solid var(--brass); }
/* Sentiment-aware toggle: colour + icon together carry the meaning, never colour alone */
.toggle-btn.selected.sentiment-good { background: var(--good); border: 1px solid var(--good); color: #fff; box-shadow: 0 2px 10px var(--good-glow); }
.toggle-btn.selected.sentiment-bad { background: var(--concern); border: 1px solid var(--concern); color: #fff; box-shadow: 0 2px 10px var(--concern-glow); }
.toggle-btn .sentiment-icon { font-size: 12px; line-height: 1; }
.toggle-group[data-sentiment] .toggle-btn:not(.selected) { color: var(--text-muted); }

.check-toggle-row { display: flex; align-items: center; gap: 10px; padding: 2px 0; }
.check-toggle {
    width: 30px; height: 30px; border-radius: 50%; border: none; cursor: pointer; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 800;
    color: #fff; background: var(--concern); box-shadow: 0 2px 8px var(--concern-glow);
    transition: var(--transition); font-family: var(--font-body);
}
.check-toggle[aria-checked="true"] { background: var(--good); box-shadow: 0 2px 8px var(--good-glow); }
.check-toggle:hover { transform: scale(1.08); }
.check-toggle:active { transform: scale(0.92); }
.check-toggle-label { margin-bottom: 0; cursor: pointer; font-weight: 600; font-size: 13px; color: var(--text-secondary); user-select: none; }
.checkbox-detail { margin-top: 8px; display: none; animation: fadeSlide 0.25s ease; }
.checkbox-detail.show { display: block; }

.nested-card { display: none; }

.inline-row { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; }
.inline-row .inline-cell { flex: 1; min-width: 80px; }
.inline-row .inline-cell label { font-size: 12px; margin-bottom: 4px; font-weight: 500; }
.inline-row .inline-cell input { padding: 10px 12px; font-size: 14px; }

.dynamic-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 14px; border-radius: var(--radius-sm); overflow: hidden; }
.dynamic-table th { background: var(--cream); font-weight: 600; color: var(--text-secondary); padding: 10px 12px; text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: 0.3px; }
.dynamic-table td { border-bottom: 1px solid var(--border); padding: 6px 8px; vertical-align: middle; }
.dynamic-table tr:last-child td { border-bottom: none; }
.dynamic-table input { padding: 8px 10px; border: 1px solid var(--border); border-radius: 6px; width: 100%; font-size: 14px; background: #fdfbf7; }
.dynamic-table input:focus { border-color: var(--brass); box-shadow: 0 0 0 3px var(--brass-glow); background: #fff; }
.add-row-btn {
    margin-top: 10px; background: var(--cream); border: none; padding: 8px 20px; border-radius: 40px;
    font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; font-size: 13px;
    transition: var(--transition); color: var(--text-secondary); font-family: var(--font-body);
}
.add-row-btn:hover { background: var(--cream-dark); color: var(--text); }
.remove-row-btn { background: var(--danger-bg); border: none; padding: 4px 12px; border-radius: 20px; cursor: pointer; font-size: 13px; color: var(--danger); font-weight: 700; transition: var(--transition); font-family: var(--font-body); }
.remove-row-btn:hover { background: #edc3c9; transform: scale(1.05); }

.mic-btn, .geo-btn {
    background: var(--cream); border: none; border-radius: 50%; width: 38px; height: 38px; font-size: 16px;
    display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: var(--transition);
    color: var(--text-secondary); flex-shrink: 0;
}
.mic-btn { margin-left: 8px; vertical-align: bottom; }
.mic-btn:hover, .geo-btn:hover { background: var(--brass-glow); color: var(--text); transform: scale(1.05); }
.mic-btn:active, .geo-btn:active { transform: scale(0.92); }
.mic-btn.recording { background: var(--danger-bg); color: var(--danger); animation: pulse 1s infinite; }

.remarks-field { grid-column: 1 / -1; margin-top: 6px; border-top: 2px dashed var(--border); padding-top: 14px; }
.remarks-field label { color: var(--text-muted); font-weight: 600; font-size: 13px; }

@keyframes fadeSlide { 0% { opacity: 0; transform: translateY(-6px); } 100% { opacity: 1; transform: translateY(0); } }
@keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }

/* ---------- FOOTER ---------- */
.footer-bar {
  position: sticky; /* was fixed */
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(246, 242, 233, 0.98);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.08);
  padding: 12px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 30;
  border-top: 1px solid var(--border);
  gap: 14px;
  flex-wrap: wrap;
}
.footer-left { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0; }
.footer-right { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.ctrl-btn-label { display: inline; }
.save-badge { font-size: 13px; color: var(--success); background: var(--success-bg); padding: 6px 18px; border-radius: 40px; font-weight: 600; display: flex; align-items: center; gap: 8px; transition: var(--transition); white-space: nowrap; }
.save-badge .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--success); display: inline-block; animation: pulse-dot 2s infinite; }
.save-badge.state-saving { color: var(--brass); background: var(--brass-glow); }
.save-badge.state-saving .dot { background: var(--brass); animation: pulse-dot .9s infinite; }
.sync-badge { font-size: 12px; padding: 6px 14px; border-radius: 40px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.sync-badge.synced { color: var(--saveblue); background: rgba(29,78,216,0.10); }
.sync-badge.pending { color: var(--brass); background: var(--brass-glow); }
.sync-badge.offline { color: var(--text-muted); background: var(--cream-dark); }
@keyframes pulse-dot { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
.btn-primary {
    background: var(--navy); color: white; border: none; padding: 14px 32px; border-radius: var(--radius-sm);
    font-weight: 700; font-size: 16px; cursor: pointer; transition: var(--transition);
    box-shadow: 0 4px 16px rgba(15, 28, 48, 0.30); font-family: var(--font-body); letter-spacing: 0.3px;
    display: flex; align-items: center; gap: 10px;
}
.btn-primary:hover { background: var(--navy-light); box-shadow: 0 6px 24px rgba(15, 28, 48, 0.35); transform: translateY(-1px); }
.btn-primary:active { transform: scale(0.97); }

/* ---------- FIELD MANIFEST (live ledger sidebar) ---------- */
.manifest {
  flex: 1.2;
  min-width: 370px;
  background: var(--navy);
  border-radius: var(--radius);
  box-shadow: 0 8px 28px rgba(15, 28, 48, .35);
  position: sticky;
  top: 16px; /* was 84px */
  max-height: calc(100vh - 160px); /* was 100vh - 100px */
  overflow: hidden;
  border: 1px solid #16304f;
  display: flex;
  flex-direction: column;
  transition: flex .32s cubic-bezier(.4,0,.2,1), min-width .32s cubic-bezier(.4,0,.2,1), max-height .32s cubic-bezier(.4,0,.2,1);
}
.manifest.collapsed { flex: 0 0 46px; min-width: 46px; cursor: pointer; border-radius: 40px; max-height: 300px; }
.manifest.collapsed:hover { background: var(--navy-light); }
.manifest.collapsed .manifest-inner { display: none; }
.manifest.collapsed .manifest-strip { display: flex; }
.manifest-strip {
    display: none; align-items: center; justify-content: center; height: 100%; min-height: 180px;
    writing-mode: vertical-rl; font-weight: 700; font-size: 12.5px; color: var(--brass-light);
    letter-spacing: .14em; text-transform: uppercase; padding: 16px 10px; user-select: none;
}
.manifest-strip:hover { color: #fff; }
.manifest-inner { padding: 14px 14px 12px; display: flex; flex-direction: column; flex: 1; overflow: hidden; min-height: 0; }
.manifest-hdr { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 10px; flex-shrink: 0; padding-bottom: 10px; border-bottom: 1px solid #1c3a5e; }
.manifest-hdr-text span#manifestTitle { font-family: var(--font-head); font-weight: 600; color: #f8f2e4; font-size: 16px; display: block; }
.manifest-hdr-actions { display: flex; gap: 6px; flex-shrink: 0; }
.manifest-upload-btn, .manifest-export-btn, .manifest-toggle-btn {
    border: none; border-radius: 16px; padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer;
    white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; transition: var(--transition);
    font-family: var(--font-body);
}
.manifest-upload-btn { background: linear-gradient(135deg, var(--brass-light) 0%, var(--brass) 100%); color: #2a1c0a; box-shadow: 0 2px 8px rgba(184, 147, 90, 0.4); }
.manifest-upload-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 14px rgba(184, 147, 90, 0.5); }
.manifest-export-btn { background: linear-gradient(135deg, var(--good) 0%, #154d31 100%); color: #fff; box-shadow: 0 2px 8px var(--good-glow); }
.manifest-export-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 14px var(--good-glow); }
.manifest-toggle-btn { background: rgba(255, 255, 255, .08); border: 1px solid rgba(255, 255, 255, .16); color: #cfe0f5; font-weight: 600; }
.manifest-toggle-btn:hover { background: rgba(255, 255, 255, .16); color: #fff; }
.manifest-table-wrap { flex: 1; overflow-y: auto; overflow-x: hidden; border: 1px solid #1c3a5e; border-radius: var(--radius-sm); min-height: 0; background: #0d1f38; }
.manifest-table { width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 13px; font-family: var(--font-mono); background: #0d1f38; line-height: 1.42; color: #cddbe9; }
.manifest-table th, .manifest-table td { border: 1px solid #1c3a5e; padding: 6px 8px; vertical-align: middle; overflow-wrap: break-word; word-break: break-word; }
.manifest-table th { background: linear-gradient(180deg, #1c3a5e 0%, #14304a 100%); font-weight: 700; color: #f0d9ae; text-align: center; font-size: 11.5px; padding: 7px 4px; position: sticky; top: 0; z-index: 2; letter-spacing: .06em; text-transform: uppercase; }
.manifest-table col.col-sr, .manifest-table td:first-child { width: 11%; }
.manifest-table col.col-event, .manifest-table td:nth-child(2) { width: 38%; }
.manifest-table col.col-desc, .manifest-table td:nth-child(3) { width: 51%; }
.manifest-table td:first-child { text-align: center; font-weight: 700; background: #102a43; font-size: 12.5px; color: #8fddff; }
.manifest-table td:nth-child(2) { font-weight: 600; background: #0f2538; color: #f2ead6; font-size: 12px; font-family: var(--font-body); }
.manifest-table td:nth-child(3) { font-size: 12px; font-family: var(--font-body); }
.manifest-table tr.manifest-stage-row td { background: #1c3f66 !important; color: #fff; font-weight: 800; font-size: 12.5px; letter-spacing: .16em; text-transform: uppercase; padding: 9px 6px; text-align: center; font-family: var(--font-body); }
.manifest-table tr.manifest-group-row td { background: #12314f !important; color: #f0d9ae; font-weight: 700; font-size: 11.5px; letter-spacing: .04em; text-transform: uppercase; padding: 6px 8px; font-family: var(--font-body); }
.manifest-table tr.manifest-emp td { background: #0d2237 !important; color: #96abc2; font-style: italic; }
.manifest-table tr.manifest-emp td:first-child { color: #5c7891; font-style: normal; }
.manifest-table tr.manifest-captured td { background: #35181b !important; color: #ffdede; }
.manifest-table tr.manifest-captured td:first-child { background: #2a1013 !important; color: #ffb0b0; font-weight: 700; }
.manifest-table tr.manifest-captured td:nth-child(3) { color: #ffb0b0; font-weight: 600; }
.manifest-table tr.manifest-saved td { background: #17386b !important; color: #eaf3ff; }
.manifest-table tr.manifest-saved td:first-child { background: #10305e !important; color: #8fddff; font-weight: 700; }
.manifest-table tr.manifest-saved td:nth-child(3) { color: #8fddff; font-weight: 600; }
.manifest-legend { display: flex; gap: 14px; justify-content: center; font-size: 11.5px; color: #9db2c8; padding: 9px 0 3px; flex-shrink: 0; }
.m-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 4px; vertical-align: middle; }
.m-dot.captured { background: #f4a3a3; }
.m-dot.saved { background: #7dd3fc; }
.manifest-count { font-size: 12.5px; color: #9db2c8; text-align: center; padding: 3px 0 6px; flex-shrink: 0; font-family: var(--font-mono); font-weight: 600; }
.manifest-progress-track { flex-shrink: 0; height: 4px; background: rgba(255, 255, 255, .08); border-radius: 4px; overflow: hidden; margin: 0 2px 2px; }
.manifest-progress-fill { height: 100%; background: linear-gradient(90deg, #0891b2, #38bdf8); border-radius: 4px; transition: width .4s ease; width: 0%; }

/* ---------- SHARE (field surveyor hand-off) ---------- */
.share-icon-btn {
    width: 34px; height: 34px; border-radius: 50%; border: none;
    background: rgba(255,255,255,0.08); color: var(--brass-light);
    font-size: 16px; display: flex; align-items: center; justify-content: center;
    cursor: pointer; transition: var(--transition); flex-shrink: 0;
}
.share-icon-btn:hover { background: rgba(255,255,255,0.16); color: #fff; transform: scale(1.06); }
.share-icon-btn:active { transform: scale(0.94); }
.nav-divider { width: 1px; height: 22px; background: rgba(255,255,255,0.14); margin: 0 8px 0 2px; flex-shrink: 0; }

.share-modal-overlay {
    position: fixed; inset: 0; background: rgba(15,28,48,0.55); backdrop-filter: blur(3px);
    display: none; align-items: center; justify-content: center; z-index: 500; padding: 20px;
}
.share-modal-overlay.show { display: flex; }
.share-modal {
    background: var(--cream); border-radius: var(--radius); max-width: 380px; width: 100%;
    box-shadow: 0 20px 60px rgba(0,0,0,0.3); padding: 24px 24px 20px; position: relative;
    animation: shareModalIn .3s cubic-bezier(.34,1.56,.64,1); max-height: 90vh; overflow-y: auto;
}
@keyframes shareModalIn { 0% { opacity:0; transform: translateY(12px) scale(.96);} 100% {opacity:1; transform: translateY(0) scale(1);} }
.share-modal h3 { font-family: var(--font-head); font-size: 19px; color: var(--navy); margin-bottom: 4px; }
.share-modal .share-sub { font-size: 12.5px; color: var(--text-secondary); margin-bottom: 16px; line-height: 1.5; }
.share-link-row { display: flex; gap: 8px; margin-bottom: 14px; }
.share-link-row input { flex: 1; font-family: var(--font-mono); font-size: 12px; background: #fff; min-width: 0; }
.share-copy-btn { background: var(--navy); color: #fff; border: none; border-radius: var(--radius-sm); padding: 0 16px; font-weight: 700; font-size: 13px; cursor: pointer; white-space: nowrap; }
.share-copy-btn:hover { background: var(--navy-light); }
.share-qr-wrap { text-align: center; margin: 4px 0 16px; }
.share-qr-wrap img { width: 150px; height: 150px; border-radius: 10px; border: 1px solid var(--border); background: #fff; padding: 8px; }
.share-channels { display: flex; gap: 8px; margin-bottom: 4px; }
.share-channel-btn { flex: 1; border: none; border-radius: var(--radius-sm); padding: 10px 6px; font-size: 12px; font-weight: 700; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 4px; transition: var(--transition); color: #fff; font-family: var(--font-body); }
.share-channel-btn.wa { background: #25D366; }
.share-channel-btn.sms { background: var(--brass); color: #2a1c0a; }
.share-channel-btn.email { background: var(--navy); }
.share-channel-btn:hover { filter: brightness(1.08); transform: translateY(-1px); }
.share-modal-close { position: absolute; top: 14px; right: 14px; background: none; border: none; font-size: 18px; color: var(--text-muted); cursor: pointer; width: 30px; height: 30px; }
.share-status-line { font-size: 11.5px; color: var(--text-muted); text-align: center; margin-top: 10px; }
.share-draft-notice { background: var(--brass-glow); border-left: 3px solid var(--brass); border-radius: var(--radius-sm); padding: 9px 12px; font-size: 12px; color: var(--text-secondary); margin-bottom: 14px; display: none; line-height: 1.5; }
.share-draft-notice.show { display: block; }

/* ---------- TOAST ---------- */
.toast-container { position: fixed; top: 80px; right: 24px; z-index: 999; display: flex; flex-direction: column; gap: 8px; max-width: 380px; width: 100%; pointer-events: none; }
.toast { background: var(--card); border-radius: var(--radius-sm); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.10); padding: 14px 20px; display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 500; pointer-events: auto; animation: toastIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1); border-left: 4px solid var(--brass); }
.toast.success { border-left-color: var(--success); }
.toast.error { border-left-color: var(--danger); }
.toast .toast-icon { font-size: 20px; }
@keyframes toastIn { 0% { opacity: 0; transform: translateX(30px) scale(0.95); } 100% { opacity: 1; transform: translateX(0) scale(1); } }
.toast-out { animation: toastOut 0.3s ease forwards; }
@keyframes toastOut { 0% { opacity: 1; transform: translateX(0) scale(1); } 100% { opacity: 0; transform: translateX(30px) scale(0.95); } }

/* ---------- RESPONSIVE ---------- */
@media (max-width: 1000px) {
    .workspace { flex-direction: column; padding: 14px 12px 16px; gap: 14px; }
    .manifest { position: static; width: 100%; min-width: 0; flex: none; max-height: 420px; top: auto; }
    .manifest.collapsed { max-height: none; }
    .manifest.collapsed .manifest-strip { writing-mode: horizontal-tb; min-height: auto; height: auto; padding: 12px 16px; letter-spacing: .08em; }
}

@media (max-width: 900px) {
    .fields-grid { grid-template-columns: 1fr; }
    .navbar { padding: 0 12px; height: 60px; }
    .brand-mark { display: none; }
    .claim-badge-wrap { padding: 5px 12px; }
    .claim-input { width: 92px; }
    .footer-bar { padding: 10px 14px; flex-wrap: wrap; }
    body { padding-bottom: 150px; }
    .footer-left { flex-basis: 100%; order: 1; }
    .footer-right { flex: 1; justify-content: space-between; order: 2; }
    .btn-primary { padding: 12px 20px; font-size: 14px; }
    .save-badge { font-size: 12px; padding: 4px 14px; }
    .accordion-header { padding: 14px 16px; }
    .accordion-body { padding: 0 16px; }
    .accordion-item.open .accordion-body { padding: 16px; }
    .section-title { font-size: 15px; }
    .completion-ring { width: 24px; height: 24px; font-size: 11px; }
    .search-wrap { max-width: none; flex: 1; }
    .ctrl-btn-label { display: none; }
    .ctrl-btn { padding: 9px 12px; }
    .nav-right { gap: 2px; padding: 3px; border-radius: 32px; }
    .stage-btn { padding: 8px 14px; font-size: 12px; gap: 0; }
    .stage-btn .label-text { display: none; }
    .stage-btn .stage-count { display: none; }
    .stage-btn .icon { font-size: 22px; }
    .stage-btn.active::after { content: attr(data-short); font-size: 10px; font-weight: 600; margin-left: 4px; color: var(--navy); }
    .required-legend { flex-basis: 100%; order: 4; }
    .flag-badge.global-flag { order: 3; }
    .flag-badge { font-size: 10px; padding: 2px 8px 2px 7px; }
    .section-fraction { font-size: 10.5px; padding: 3px 8px; }
    .field.wide { grid-column: 1 / -1; }
    .manifest-upload-btn, .manifest-export-btn, .manifest-toggle-btn { padding: 9px 13px; font-size: 12.5px; }
    .ctrl-btn { padding: 11px 14px; }
    @media (max-width: 420px) {
        .stage-btn.active::after { display: none; }
        .stage-btn { padding: 8px 10px; }
        .claim-label { display: none; }
    }
}

/* ---------- PRINT ---------- */
@media print {
    .navbar, .footer-bar, .controls-bar, .mic-btn, .geo-btn, .add-row-btn, .remove-row-btn, .progress-bar-wrap, .tier-banner, .manifest { display: none !important; }
    .workspace { display: block; }
    body { padding-bottom: 0; background: #fff; }
    input::placeholder, textarea::placeholder { color: transparent !important; opacity: 0 !important; }
    .accordion-item { box-shadow: none; border: 1px solid #ddd; page-break-inside: avoid; }
    .accordion-body { max-height: none !important; padding: 16px !important; }
    .accordion-header { background: #f5f5f5 !important; border-bottom: 1px solid #ddd !important; }
    .chevron { display: none; }
}
`;

/* ============================================================================
   TYPES
   ============================================================================ */
interface FieldDef {
  id: string;
  label?: string;
  type: string;
  placeholder?: string;
  money?: boolean;
  required?: boolean;
  wide?: boolean;
  fullWidth?: boolean;
  unit?: string;
  sentiment?: string;
  options?: string[];
  conditional?: { yes?: string[]; no?: string[]; ifFilled?: string };
  parentCondition?: string;
  inlineRow?: string;
  readonly?: boolean;
  voice?: boolean;
  geo?: boolean;
  detailLabel?: string;
  columns?: string[];
  rowsId?: string;
}

interface Subsection {
  label: string;
  fields: FieldDef[];
}

interface SectionCfg {
  title: string;
  subsections: Subsection[];
}

type FieldsMap = Record<string, SectionCfg>;

interface Point {
  f?: string;
  g?: string[];
  r?: string;
  label?: string;
  t?: [string, number];
}

type PointMap = Record<string, Point[]>;

type FieldValues = Record<string, string | boolean>;
type TableValues = Record<string, string[][]>;

/* ============================================================================
   FIELD DEFINITIONS (mirrors "Final list of the points.xlsx" — Basic 1-50,
   Advanced 1-48) — exact copy of the source data.
   ============================================================================ */
const basicFields: FieldsMap = {
  1: {
    title: "Policy, Sum Insured & Compliance",
    subsections: [
      {
        label: "Sum Insured Details",
        fields: [
          {
            id: "B1",
            label: "Sum Insured (SI) as per policy",
            type: "text",
            placeholder: "e.g. ₹ 50,00,000",
            money: true,
            required: true,
          },
          {
            id: "B2",
            label: "Affected Item Sum Insured",
            type: "text",
            placeholder: "e.g. ₹ 12,00,000",
            money: true,
          },
          {
            id: "B3",
            label: "List/Endorsement/FAR",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "positive",
          },
          {
            id: "B4",
            label: "Asset Number as per Schedule",
            type: "text",
            placeholder: "e.g. AST/2023/00157",
          },
          {
            id: "B5",
            label: "Name Plate Detail of affected asset",
            type: "text",
            wide: true,
            placeholder:
              "e.g. Make: Kirloskar; Model: KG1-25; S.No: 88213; 25 HP",
          },
          {
            id: "B6",
            label: "Reinstatement Value",
            type: "text",
            placeholder: "e.g. ₹ 18,50,000",
            money: true,
          },
          {
            id: "B7",
            label: "Current Value of affected item",
            type: "text",
            placeholder: "e.g. ₹ 9,75,000",
            money: true,
          },
          {
            id: "B8",
            label: "Detail of other insurance, if any",
            type: "text",
            wide: true,
            placeholder:
              "e.g. None declared, or Fire Policy No. 1122 with XYZ Insurance",
          },
        ],
      },
      {
        label: "Documentary Confirmation",
        fields: [
          {
            id: "B9",
            label: "Availability of Purchase Invoice/Bill",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "positive",
            conditional: {
              yes: [
                "B10",
                "B11",
                "B12_num",
                "B12_date",
                "B12_val",
                "B12_tax",
                "B12_total",
                "B13",
              ],
            },
          },
          {
            id: "B10",
            label: "Billed/Invoice by",
            type: "text",
            parentCondition: "B9",
            placeholder: "e.g. ABC Engineering Suppliers Pvt. Ltd.",
          },
          {
            id: "B11",
            label: "Billed/invoice to",
            type: "text",
            parentCondition: "B9",
            placeholder: "e.g. Insured's name as per policy schedule",
          },
          {
            id: "B12_num",
            label: "Bill number",
            type: "text",
            inlineRow: "bill",
            parentCondition: "B9",
            placeholder: "e.g. INV/2022/4521",
          },
          {
            id: "B12_date",
            label: "Date",
            type: "date",
            inlineRow: "bill",
            parentCondition: "B9",
          },
          {
            id: "B12_val",
            label: "Value",
            type: "number",
            placeholder: "e.g. 250000",
            inlineRow: "bill",
            parentCondition: "B9",
          },
          {
            id: "B12_tax",
            label: "Tax %",
            type: "number",
            placeholder: "e.g. 18",
            inlineRow: "bill",
            parentCondition: "B9",
          },
          {
            id: "B12_total",
            label: "Total",
            type: "text",
            readonly: true,
            inlineRow: "bill",
            parentCondition: "B9",
          },
          {
            id: "B13",
            label: "Installation detail",
            type: "text",
            wide: true,
            parentCondition: "B9",
            placeholder:
              "e.g. Installed 12-Mar-2022 by OEM technician at insured premises",
          },
        ],
      },
      {
        label: "Mandatory Details",
        fields: [
          {
            id: "B14",
            label: "Maintenance Agreement / AMC in place",
            type: "checkbox_detail",
            detailLabel: "e.g. AMC with OEM valid till Dec 2027",
          },
          {
            id: "B15",
            label: "Manufacturer Guarantee / Warranty in effect",
            type: "checkbox_detail",
            detailLabel: "e.g. Warranty valid till 30-Jun-2026",
          },
          {
            id: "B16",
            label: "Operator competence confirmed",
            type: "checkbox_detail",
            detailLabel: "e.g. Certified operator, 6 yrs experience",
          },
          {
            id: "B17",
            label: "Prior repair history on record",
            type: "checkbox_detail",
            detailLabel: "e.g. Bearing replaced in Aug 2024",
          },
        ],
      },
    ],
  },
  2: {
    title: "Incident & Loss Narrative",
    subsections: [
      {
        label: "Loss/Accident Basics",
        fields: [
          {
            id: "B18",
            label: "Date & Time of Loss",
            type: "datetime-local",
            required: true,
          },
          {
            id: "B19",
            label: "Exact Place of Loss",
            type: "text",
            geo: true,
            required: true,
            placeholder:
              "e.g. Shop Floor 2, Plot 45, Sector 8, Faridabad, Haryana",
          },
          {
            id: "B20",
            label: "Spot Survey/Photos taken?",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "positive",
          },
          {
            id: "B21",
            label: "Peril of the Incident narrated",
            type: "text",
            wide: true,
            placeholder:
              "e.g. Sudden mechanical breakdown due to bearing seizure",
          },
        ],
      },
      {
        label: "Person Involved",
        fields: [
          {
            id: "B22",
            label: "Name of person operating/using",
            type: "text",
            placeholder: "e.g. Ramesh Kumar, Machine Operator",
          },
          {
            id: "B23",
            label: "Contact details of operator/user",
            type: "text",
            placeholder: "e.g. +91 98765 43210",
          },
          {
            id: "B24",
            label: "Relationship with Insured",
            type: "text",
            placeholder: "e.g. Employee / Contractor / Owner",
          },
        ],
      },
      {
        label: "Loss Narrative",
        fields: [
          {
            id: "B25",
            label: "Brief particulars of accident/loss",
            type: "textarea",
            voice: true,
            fullWidth: true,
            required: true,
            placeholder:
              "e.g. On the morning of 05-Jan-2026, the hydraulic press stopped abruptly during operation. On inspection, the main bearing was found seized, causing damage to the drive shaft...",
          },
        ],
      },
      {
        label: "Witness (Primary)",
        fields: [
          {
            id: "B26",
            label: "Name of witness",
            type: "text",
            conditional: { ifFilled: "B27" },
            placeholder: "e.g. Suresh Yadav, Shift Supervisor",
          },
          {
            id: "B27",
            label: "Contact details witness",
            type: "text",
            wide: true,
            parentCondition: "B26",
            placeholder: "e.g. +91 91234 56789",
          },
        ],
      },
      {
        label: "Authority Intimation",
        fields: [
          {
            id: "B28",
            label: "Informed to any Authority?",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "positive",
            conditional: { yes: ["B30", "B31", "B32", "B33"], no: ["B29"] },
          },
          {
            id: "B29",
            label: "Reason for not reporting",
            type: "text",
            parentCondition: "B28",
            fullWidth: true,
            placeholder:
              "e.g. No third-party involvement; incident confined to factory premises",
          },
          {
            id: "B30",
            label: "Type of Authority",
            type: "select",
            options: ["Fire", "Police", "Municipality", "Other"],
            parentCondition: "B28",
          },
          {
            id: "B31",
            label: "Name of Authority",
            type: "text",
            parentCondition: "B28",
            placeholder: "e.g. Sector 8 Police Station",
          },
          {
            id: "B32",
            label: "Report Number issued",
            type: "text",
            parentCondition: "B28",
            placeholder: "e.g. FIR No. 245/2026 or DDR No. 112",
          },
          {
            id: "B33",
            label: "Date of report",
            type: "date",
            parentCondition: "B28",
          },
        ],
      },
    ],
  },
  3: {
    title: "Repair Execution & Cost",
    subsections: [
      {
        label: "Invoice/Bill Repair",
        fields: [
          {
            id: "B34_num",
            label: "Invoice no",
            type: "text",
            inlineRow: "repair_inv",
            placeholder: "e.g. RPR/2026/0098",
          },
          {
            id: "B34_date",
            label: "Date",
            type: "date",
            inlineRow: "repair_inv",
          },
          {
            id: "B34_amt",
            label: "Amount",
            type: "number",
            placeholder: "e.g. 250000",
            inlineRow: "repair_inv",
          },
          {
            id: "B34_tax",
            label: "Tax %",
            type: "number",
            placeholder: "e.g. 18",
            inlineRow: "repair_inv",
          },
          {
            id: "B34_total",
            label: "Total",
            type: "text",
            readonly: true,
            inlineRow: "repair_inv",
          },
        ],
      },
      {
        label: "Loss Quantum",
        fields: [
          {
            id: "B35",
            label: "Estimated Loss amount (Rs.)",
            type: "number",
            placeholder: "e.g. 350000",
            required: true,
          },
          {
            id: "B36",
            label: "Service Engineer Report available?",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "positive",
          },
          {
            id: "B37",
            label: "Cost of replacement same spec",
            type: "text",
            placeholder: "e.g. ₹ 14,00,000",
            money: true,
          },
        ],
      },
      {
        label: "Repairer Details",
        fields: [
          {
            id: "B38",
            label: "Identity name/Repairer/workshop",
            type: "text",
            wide: true,
            placeholder: "e.g. Shree Balaji Engineering Works",
          },
          {
            id: "B39",
            label: "Repair carried out in-house?",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "positive",
            conditional: { yes: ["B40"], no: ["B41", "B42"] },
          },
          {
            id: "B40",
            label: "Stock/invoice, if in-house",
            type: "text",
            parentCondition: "B39",
            placeholder: "e.g. Stores issue slip No. 771, dated 05-Jan-2026",
          },
          {
            id: "B41",
            label: "Name of external Repairer",
            type: "text",
            parentCondition: "B39",
            placeholder: "e.g. Bansal Hydraulics & Repairs",
          },
          {
            id: "B42",
            label: "Address/Contact of Repairer",
            type: "text",
            wide: true,
            parentCondition: "B39",
            placeholder:
              "e.g. Plot 12, Industrial Area, Manesar — +91 98111 22334",
          },
        ],
      },
      {
        label: "Temporary Repairs & Salvage",
        fields: [
          {
            id: "B43",
            label: "Temporary repair/stabilization carried out?",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "positive",
            conditional: { yes: ["B43D"] },
          },
          {
            id: "B43D",
            label: "By whom, and cost incurred",
            type: "text",
            wide: true,
            parentCondition: "B43",
            placeholder: "e.g. In-house electrician, approx. ₹2,000",
          },
          {
            id: "B44",
            label: "Salvage items identified — quantity & value",
            type: "text",
            wide: true,
            placeholder:
              "e.g. Damaged motor (1 no.) — scrap value approx. ₹5,000",
          },
          {
            id: "B45",
            label: "Debris clearance details, if applicable",
            type: "text",
            wide: true,
            placeholder:
              "e.g. Not applicable, or cleared by insured's staff on 06-Jan-2026",
          },
        ],
      },
    ],
  },
  4: {
    title: "Affected Equipment Profile",
    subsections: [
      {
        label: "Affected Item Details",
        fields: [
          {
            id: "B46",
            label: "Description of Machine/Equipment",
            type: "text",
            wide: true,
            required: true,
            placeholder: "e.g. Hydraulic Press, 200-Ton Capacity",
          },
          {
            id: "B47",
            label: "Manufacturer details",
            type: "text",
            placeholder: "e.g. Kirloskar Pneumatic Co. Ltd.",
          },
          {
            id: "B48",
            label: "Year of Manufacturing",
            type: "number",
            placeholder: "e.g. 2018",
          },
          {
            id: "B49",
            label: "Identification/Machine Serial No.",
            type: "text",
            placeholder: "e.g. KPC-2018-88213",
          },
          { id: "B50", label: "Date of Last Maintenance", type: "date" },
        ],
      },
    ],
  },
};

const advancedFields: FieldsMap = {
  5: {
    title: "Historical Repairs & Losses",
    subsections: [
      {
        label: "Prior Repair History",
        fields: [
          {
            id: "prior_repairs",
            type: "dynamic_table",
            columns: ["Date", "Nature", "Part affected", "Cost (₹)"],
            rowsId: "A1_A4",
            fullWidth: true,
          },
        ],
      },
      {
        label: "Previous Loss History",
        fields: [
          {
            id: "prior_losses",
            type: "dynamic_table",
            columns: ["Date", "Description", "Value (₹)", "Insurer Name"],
            rowsId: "A5_A8",
            fullWidth: true,
          },
        ],
      },
    ],
  },
  6: {
    title: "Ownership, Interests & Disclosures",
    subsections: [
      {
        label: "Other Insurable Interest",
        fields: [
          {
            id: "A9",
            label: "Willing to disclose other interest?",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "positive",
            conditional: { yes: ["A10", "A11", "A12", "A13"] },
          },
          {
            id: "A10",
            label: "Insured sole owner?",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "positive",
            parentCondition: "A9",
          },
          {
            id: "A11",
            label: "Name of entity with other interest",
            type: "text",
            parentCondition: "A9",
            placeholder: "e.g. XYZ Bank Ltd. (hypothecation)",
          },
          {
            id: "A12",
            label: "Nature of interest held",
            type: "text",
            wide: true,
            parentCondition: "A9",
            placeholder: "e.g. Hypothecation / Lease / Joint ownership",
          },
          {
            id: "A13",
            label: "Address and mobile of interested party",
            type: "text",
            wide: true,
            parentCondition: "A9",
            placeholder: "e.g. Branch office address — +91 98765 43210",
          },
        ],
      },
      {
        label: "Other Information",
        fields: [
          {
            id: "A14",
            label: "Willing to provide other info?",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "positive",
            conditional: { yes: ["A15"] },
          },
          {
            id: "A15",
            label: "Specifics of other information",
            type: "text",
            parentCondition: "A14",
            fullWidth: true,
            placeholder:
              "e.g. Any additional disclosure relevant to assessing the claim",
          },
        ],
      },
    ],
  },
  7: {
    title: "Technical Data & Measurements",
    subsections: [
      {
        label: "Equipment Technical Data",
        fields: [
          {
            id: "A16",
            label: "Installation/commissioning date & drawings",
            type: "text",
            wide: true,
            placeholder:
              "e.g. Commissioned 14-Aug-2019; GA drawing available on file",
          },
          {
            id: "A17",
            label: "OEM technical report on cause",
            type: "text",
            wide: true,
            placeholder:
              "e.g. OEM report dated 10-Jan-2026 attributes failure to bearing wear",
          },
          {
            id: "A18",
            label: "Spare parts availability",
            type: "text",
            placeholder: "e.g. Available ex-stock with OEM, lead time 2 weeks",
          },
          {
            id: "A19",
            label: "Calibration/test certificates",
            type: "text",
            placeholder:
              "e.g. Pressure gauge calibration certificate dated 01-Dec-2025",
          },
        ],
      },
      {
        label: "Technical Measurements",
        fields: [
          {
            id: "A20",
            label: "Vibration/alignment readings",
            type: "text",
            unit: "mm/s or mils",
            placeholder: "e.g. 4.2 mm/s RMS (within ISO 10816 limits)",
          },
          {
            id: "A21",
            label: "Pressure/temperature readings",
            type: "text",
            unit: "bar/°C",
            placeholder: "e.g. 6.5 bar / 78°C at time of inspection",
          },
          {
            id: "A22",
            label: "Electrical measurements (V, I, IR)",
            type: "text",
            placeholder: "e.g. 415V, 32A, IR 2.1 MΩ",
          },
          {
            id: "A23",
            label: "Fluid/oil analysis results",
            type: "text",
            wide: true,
            placeholder:
              "e.g. Oil sample shows elevated metal content, indicates bearing wear",
          },
          {
            id: "A24",
            label: "Non-destructive test results",
            type: "textarea",
            voice: true,
            fullWidth: true,
            placeholder:
              "e.g. Ultrasonic testing on drive shaft revealed no sub-surface cracks; visual dye-penetrant test clear",
          },
        ],
      },
    ],
  },
  8: {
    title: "Liability & Evidence Chain",
    subsections: [
      {
        label: "Third-Party Liability",
        fields: [
          {
            id: "A25",
            label: "Third party details & contact",
            type: "text",
            wide: true,
            placeholder: "e.g. M/s XYZ Transport Pvt. Ltd. — +91 98xxx xxxxx",
          },
          {
            id: "A26",
            label: "Third-party witness statement",
            type: "textarea",
            voice: true,
            fullWidth: true,
            placeholder:
              "e.g. Statement recorded from site security guard on 06-Jan-2026 confirming time of incident...",
          },
          {
            id: "A27",
            label: "Police/regulatory ref (FIR, station, date)",
            type: "text",
            wide: true,
            placeholder: "e.g. FIR No. 45/2026, Sector 8 PS, dated 06-Jan-2026",
          },
          {
            id: "A28",
            label: "Subrogation intent & recovery amount",
            type: "text",
            wide: true,
            placeholder:
              "e.g. Recovery to be pursued from transporter, approx. ₹1,50,000",
          },
        ],
      },
      {
        label: "Evidence Chain",
        fields: [
          {
            id: "A29",
            label: "Indexed checklist of documents",
            type: "textarea",
            voice: true,
            fullWidth: true,
            placeholder:
              "e.g. 1. Purchase invoice 2. AMC copy 3. Repair estimate 4. Site photographs (12 nos.) 5. OEM report",
          },
          {
            id: "A30",
            label: "Chain-of-custody log for samples",
            type: "textarea",
            voice: true,
            fullWidth: true,
            placeholder:
              "e.g. Oil sample collected by surveyor on 07-Jan-2026, sealed and sent to XYZ Labs, received 09-Jan-2026",
          },
        ],
      },
    ],
  },
  9: {
    title: "Cost Analysis, Fraud & Lab Tests",
    subsections: [
      {
        label: "Cost Estimation",
        fields: [
          {
            id: "A31",
            label: "Repair cost breakdown (parts + labor)",
            type: "text",
            wide: true,
            placeholder: "e.g. Parts ₹2,10,000 + Labour ₹40,000 = ₹2,50,000",
          },
          {
            id: "A32",
            label: "Replacement cost (new, same spec)",
            type: "text",
            placeholder: "e.g. ₹14,00,000",
          },
          {
            id: "A33",
            label: "Depreciation applied",
            type: "text",
            placeholder: "e.g. 20% as per policy schedule",
          },
          {
            id: "A34",
            label: "Salvage value deduction",
            type: "text",
            placeholder: "e.g. ₹15,000",
          },
          {
            id: "A35",
            label: "Additional costs (freight, customs, etc.)",
            type: "text",
            placeholder: "e.g. Freight ₹8,000; no customs applicable",
          },
          {
            id: "A36",
            label: "Downtime/consequential loss computation",
            type: "text",
            wide: true,
            placeholder:
              "e.g. 5 days downtime estimated; not covered under this policy",
          },
          {
            id: "A37",
            label: "Repair vs. Replace recommendation",
            type: "textarea",
            voice: true,
            fullWidth: true,
            placeholder:
              "e.g. Repair is recommended as cost-effective; replacement cost exceeds repair cost by over 3x...",
          },
        ],
      },
      {
        label: "Fraud Indicators",
        fields: [
          {
            id: "A38",
            label: "Inconsistencies statements vs. evidence",
            type: "textarea",
            voice: true,
            placeholder:
              "e.g. None observed — statements consistent with site evidence and documentation",
          },
          {
            id: "A39",
            label: "Late notification/reporting delay",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "inverse",
          },
          {
            id: "A40",
            label: "Over-valuation of quotes",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "inverse",
          },
          {
            id: "A41",
            label: "Concealed prior damage/repair",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "inverse",
          },
          {
            id: "A42",
            label: "Related-party involvement",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "inverse",
          },
          {
            id: "A43",
            label: "Missing maintenance records",
            type: "toggle",
            options: ["Yes", "No"],
            sentiment: "inverse",
          },
        ],
      },
      {
        label: "Recommended Lab Tests",
        fields: [
          {
            id: "A44",
            label: "Metallurgical/fractography",
            type: "textarea",
            placeholder:
              "e.g. Recommend fractography on failed shaft to confirm fatigue vs. overload failure",
          },
          {
            id: "A45",
            label: "Chemical/oil (DGA)",
            type: "textarea",
            placeholder:
              "e.g. Dissolved gas analysis recommended on lubricant sample",
          },
          {
            id: "A46",
            label: "Electrical diagnostics (hi-pot, IR)",
            type: "textarea",
            placeholder:
              "e.g. Hi-pot and insulation resistance test recommended on motor windings",
          },
          {
            id: "A47",
            label: "Vibration spectrum",
            type: "textarea",
            placeholder:
              "e.g. FFT vibration spectrum analysis recommended to isolate bearing defect frequency",
          },
          {
            id: "A48",
            label: "Accelerant/residue test",
            type: "textarea",
            placeholder: "e.g. Not applicable — no fire involvement suspected",
          },
        ],
      },
    ],
  },
};

/* ============================================================================
   SOURCE-SHEET POINT MAP ("Final list of the points.xlsx")
   ============================================================================ */
const SECTION_POINTS: PointMap = {
  "basic-1": [
    { f: "B1" },
    { f: "B2" },
    { f: "B3" },
    { f: "B4" },
    { f: "B5" },
    { f: "B6" },
    { f: "B7" },
    { f: "B8" },
    { f: "B9" },
    { f: "B10" },
    { f: "B11" },
    {
      g: ["B12_num", "B12_date", "B12_val", "B12_tax", "B12_total"],
      label: "Bill Number, Date, Value, Tax & Total",
    },
    { f: "B13" },
    { f: "B14" },
    { f: "B15" },
    { f: "B16" },
    { f: "B17" },
    { r: "remarks-basic-1", label: "Remarks / Findings" },
  ],
  "basic-2": [
    { f: "B18" },
    { f: "B19" },
    { f: "B20" },
    { f: "B21" },
    { f: "B22" },
    { f: "B23" },
    { f: "B24" },
    { f: "B25" },
    { f: "B26" },
    { f: "B27" },
    { f: "B28" },
    { f: "B29" },
    { f: "B30" },
    { f: "B31" },
    { f: "B32" },
    { f: "B33" },
    { r: "remarks-basic-2", label: "Remarks / Findings" },
  ],
  "basic-3": [
    {
      g: ["B34_num", "B34_date", "B34_amt", "B34_tax", "B34_total"],
      label: "Repair Invoice No., Date, Amount, Tax & Total",
    },
    { f: "B35" },
    { f: "B36" },
    { f: "B37" },
    { f: "B38" },
    { f: "B39" },
    { f: "B40" },
    { f: "B41" },
    { f: "B42" },
    {
      g: ["B43", "B43D"],
      label: "Temporary repair/stabilization — carried out? By whom & cost",
    },
    { f: "B44" },
    { f: "B45" },
    { r: "remarks-basic-3", label: "Remarks / Findings" },
  ],
  "basic-4": [
    { f: "B46" },
    { f: "B47" },
    { f: "B48" },
    { f: "B49" },
    { f: "B50" },
    { r: "remarks-basic-4", label: "Remarks / Findings" },
  ],
  "advanced-5": [
    { t: ["A1_A4", 0], label: "Prior Repair — Date" },
    { t: ["A1_A4", 1], label: "Prior Repair — Nature" },
    { t: ["A1_A4", 2], label: "Prior Repair — Part affected" },
    { t: ["A1_A4", 3], label: "Prior Repair — Cost (₹)" },
    { t: ["A5_A8", 0], label: "Previous Loss — Date" },
    { t: ["A5_A8", 1], label: "Previous Loss — Description" },
    { t: ["A5_A8", 2], label: "Previous Loss — Value (₹)" },
    { t: ["A5_A8", 3], label: "Previous Loss — Insurer Name" },
    { r: "remarks-advanced-5", label: "Remarks / Findings" },
  ],
  "advanced-6": [
    { f: "A9" },
    { f: "A10" },
    { f: "A11" },
    { f: "A12" },
    { f: "A13" },
    { f: "A14" },
    { f: "A15" },
  ],
  "advanced-7": [
    { f: "A16" },
    { f: "A17" },
    { f: "A18" },
    { f: "A19" },
    { f: "A20" },
    { f: "A21" },
    { f: "A22" },
    { f: "A23" },
    { f: "A24" },
    { r: "remarks-advanced-7", label: "Remarks / Findings" },
  ],
  "advanced-8": [
    { f: "A25" },
    { f: "A26" },
    { f: "A27" },
    { f: "A28" },
    { f: "A29" },
    { f: "A30" },
    { r: "remarks-advanced-8", label: "Remarks / Findings" },
  ],
  "advanced-9": [
    { f: "A31" },
    { f: "A32" },
    { f: "A33" },
    { f: "A34" },
    { f: "A35" },
    { f: "A36" },
    { f: "A37" },
    { f: "A38" },
    { f: "A39" },
    { f: "A40" },
    { f: "A41" },
    { f: "A42" },
    { f: "A43" },
    { f: "A44" },
    { f: "A45" },
    { f: "A46" },
    { f: "A47" },
    { f: "A48" },
    { r: "remarks-advanced-9", label: "Remarks / Findings" },
  ],
};

/* ============================================================================
   HELPERS
   ============================================================================ */

/* Currency formatting (Indian digit grouping) on text money fields */
function formatINR(raw: string | null | undefined): string {
  if (raw === null || raw === undefined) return "";
  let clean = String(raw)
    .replace(/[₹,\s]/g, "")
    .trim();
  if (clean === "") return "";
  const neg = clean.startsWith("-");
  if (neg) clean = clean.slice(1);
  if (!/^\d+(\.\d+)?$/.test(clean)) return raw;
  const [intPart, dec] = clean.split(".");
  const intClean = intPart.replace(/^0+(?=\d)/, "");
  let result = intClean.length > 3 ? intClean.slice(-3) : intClean;
  let remaining = intClean.length > 3 ? intClean.slice(0, -3) : "";
  while (remaining.length > 2) {
    result = remaining.slice(-2) + "," + result;
    remaining = remaining.slice(0, -2);
  }
  if (remaining.length > 0) result = remaining + "," + result;
  return (
    (neg ? "-" : "") +
    "₹ " +
    result +
    (dec !== undefined ? "." + dec.slice(0, 2) : "")
  );
}

/* ---------- SENTIMENT (colour + icon for Yes/No toggles) ---------- */
function sentimentStateFor(
  def: FieldDef | undefined,
  value: string | null,
): "good" | "bad" | null {
  if (!def || !def.sentiment || !value) return null;
  if (def.sentiment === "positive")
    return value === "Yes" ? "good" : value === "No" ? "bad" : null;
  if (def.sentiment === "inverse")
    return value === "Yes" ? "bad" : value === "No" ? "good" : null;
  return null;
}
function sentimentIcon(state: "good" | "bad" | null): string {
  return state === "good" ? "✓" : state === "bad" ? "⚠" : "";
}

function normalizeDateForInput(raw: string, type: string): string {
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(s)) return s;
  const d = new Date(s);
  if (isNaN(d.getTime())) return s;
  const pad = (n: number) => String(n).padStart(2, "0");
  const iso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  return type === "datetime-local"
    ? `${iso}T${pad(d.getHours())}:${pad(d.getMinutes())}`
    : iso;
}

/* ---------- STORAGE KEYS ---------- */
const REMOTE_API_BASE =
  ""; /* set to your deployed API base URL to enable server sync */
function storageKeyFor(claimNo: string): string {
  return "surveyDraft::" + (claimNo.trim() || "UNASSIGNED");
}
function syncTokenKeyFor(claimNo: string): string {
  return "sm_syncToken::" + (claimNo.trim() || "UNASSIGNED");
}
function pendingSyncKeyFor(claimNo: string): string {
  return "sm_pendingSync::" + storageKeyFor(claimNo);
}
function syncEnabled(): boolean {
  return !!REMOTE_API_BASE;
}
function apiUrl(path: string): string {
  return REMOTE_API_BASE.replace(/\/$/, "") + path;
}

/* ---------- XLSX (lazy-loaded from the same CDN the source uses) ---------- */
let xlsxScriptAttached = false;
function loadXLSX(): Promise<void> {
  const w = window as unknown as { XLSX?: unknown };
  if (w.XLSX) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (xlsxScriptAttached) {
      /* already injected but not yet loaded — poll briefly */
      let tries = 0;
      const iv = window.setInterval(() => {
        if (w.XLSX) {
          window.clearInterval(iv);
          resolve();
        } else if (++tries > 100) {
          window.clearInterval(iv);
          reject(new Error("xlsx timeout"));
        }
      }, 100);
      return;
    }
    xlsxScriptAttached = true;
    const s = document.createElement("script");
    s.src =
      "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("xlsx load failed"));
    document.head.appendChild(s);
  });
}

/* __PART_B__ */

/* ============================================================================
   FIELD RENDERER — renders one field control by type (exact source markup)
   ============================================================================ */
interface FieldRendererProps {
  def: FieldDef;
  value: string | boolean;
  checked: boolean;
  status: "edited" | "saved" | null;
  readOnly: boolean;
  visible: boolean;
  total: string;
  recording: boolean;
  onValue: (id: string, v: string) => void;
  onToggle: (id: string, v: string) => void;
  onCheck: (id: string, checked: boolean) => void;
  onVoice: (id: string) => void;
  onGeo: (id: string) => void;
  onMoneyFocus: (e: ReactFocusEvent<HTMLInputElement>) => void;
  onMoneyBlur: (e: ReactFocusEvent<HTMLInputElement>) => void;
  onTextareaGrow: (el: HTMLTextAreaElement) => void;
  setRef: (id: string, el: HTMLElement | null) => void;
}

function FieldLabel({ def }: { def: FieldDef }) {
  return (
    <label>
      {def.label}
      {def.unit && <span className="unit">({def.unit})</span>}
      {def.required && (
        <span className="required-mark" title="Required for submission">
          *
        </span>
      )}
    </label>
  );
}

function FieldRenderer(props: FieldRendererProps) {
  const { def, value, checked, status, total, recording, readOnly } = props;
  const cls = status ? `f-${status}` : "";
  const valueStr = typeof value === "boolean" ? "" : String(value ?? "");

  if (def.type === "toggle") {
    return (
      <div>
        <FieldLabel def={def} />
        <div
          className="toggle-group"
          data-sentiment={def.sentiment || undefined}
          data-field={def.id}
          role="radiogroup"
          aria-label={def.label}
        >
          {(def.options || []).map((opt) => {
            const selected = valueStr === opt;
            const state = sentimentStateFor(def, selected ? opt : null);
            return (
              <div
                key={opt}
                className={
                  "toggle-btn" +
                  (selected ? " selected" : "") +
                  (state ? " sentiment-" + state : "")
                }
                data-value={opt}
                role="button"
                tabIndex={0}
                aria-pressed={selected}
                onClick={() => {
                  if (readOnly) return;
                  props.onToggle(def.id, opt);
                }}
                onKeyDown={(e) => {
                  if (!readOnly && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    props.onToggle(def.id, opt);
                  }
                }}
              >
                {state && (
                  <span className="sentiment-icon">{sentimentIcon(state)}</span>
                )}
                {opt}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (def.type === "checkbox_detail") {
    const isChecked = checked;
    return (
      <>
        <div className="check-toggle-row">
          <button
            type="button"
            className="check-toggle"
            id={`${def.id}_check`}
            data-field={`${def.id}_check`}
            role="checkbox"
            aria-checked={isChecked}
            aria-label={def.label}
            disabled={readOnly}
            onClick={() => {
              if (!readOnly) {
                props.onCheck(def.id, !isChecked);
              }
            }}
            onKeyDown={(e) => {
              if (!readOnly && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                props.onCheck(def.id, !isChecked);
              }
            }}
          >
            {isChecked ? "✓" : "✕"}
          </button>
          <label
            className="check-toggle-label"
            onClick={() => {
              if (!readOnly) {
                props.onCheck(def.id, !isChecked);
              }
            }}
          >
            {def.label}
          </label>
        </div>
        <div
          className={"checkbox-detail" + (isChecked ? " show" : "")}
          id={`${def.id}_detail`}
        >
          <input
            type="text"
            placeholder={def.detailLabel || ""}
            data-field={def.id}
            className={cls}
            readOnly={readOnly}
            value={valueStr}
            ref={(el) => props.setRef(def.id, el)}
            onChange={(e) => {
              if (!readOnly) {
                props.onValue(def.id, e.target.value);
              }
            }}
          />
        </div>
      </>
    );
  }

  if (def.type === "textarea") {
    return (
      <>
        <FieldLabel def={def} />
        <div className="textarea-wrap">
          <textarea
            data-field={def.id}
            rows={2}
            placeholder={def.placeholder || ""}
            className={cls}
            value={valueStr}
            ref={(el) => props.setRef(def.id, el)}
            onChange={(e) => {
              if (!readOnly) {
                props.onValue(def.id, e.target.value);
                props.onTextareaGrow(e.target);
              }
            }}
          />
          {def.voice && !readOnly && (
            <button
              type="button"
              className={"mic-btn" + (recording ? " recording" : "")}
              title="Dictate"
              onClick={() => props.onVoice(def.id)}
            >
              🎤
            </button>
          )}
        </div>
      </>
    );
  }

  if (def.type === "select") {
    return (
      <>
        <FieldLabel def={def} />
        <select
          data-field={def.id}
          className={cls}
          disabled={readOnly}
          value={valueStr}
          ref={(el) => props.setRef(def.id, el)}
          onChange={(e) => {
            if (!readOnly) {
              props.onValue(def.id, e.target.value);
            }
          }}
        >
          <option value="" disabled>
            Select…
          </option>
          {(def.options || []).map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </>
    );
  }

  /* text / number / date / datetime-local */
  const displayValue = def.readonly ? total : valueStr;
  return (
    <>
      <FieldLabel def={def} />
      <div className="input-row">
        <input
          type={def.type}
          data-field={def.id}
          placeholder={def.placeholder || ""}
          readOnly={readOnly || !!def.readonly}
          data-money={def.money || undefined}
          className={cls}
          value={displayValue}
          ref={(el) => props.setRef(def.id, el)}
          onChange={(e) => {
            if (!readOnly) {
              props.onValue(def.id, e.target.value);
            }
          }}
          onFocus={def.money ? (e) => props.onMoneyFocus(e) : undefined}
          onBlur={def.money ? (e) => props.onMoneyBlur(e) : undefined}
        />
        {def.geo && (
          <button
            type="button"
            className="geo-btn"
            title="Capture current location"
            onClick={() => props.onGeo(def.id)}
          >
            📍
          </button>
        )}
      </div>
    </>
  );
}

/* ============================================================================
   DYNAMIC TABLE — multi-row grid (Add Row / Remove)
   ============================================================================ */
function DynamicTable({
  rowsId,
  columns,
  rows,
  onRows,
  readOnly = false,
}: {
  rowsId: string;
  columns: string[];
  rows: string[][];
  onRows: (rowsId: string, rows: string[][]) => void;
  readOnly?: boolean;
}) {
  const addRow = () => {
    onRows(rowsId, [...rows, columns.map(() => "")]);
  };
  const removeRow = (idx: number) => {
    onRows(
      rowsId,
      rows.filter((_, i) => i !== idx),
    );
  };
  const setCell = (r: number, c: number, v: string) => {
    const next = rows.map((row, ri) =>
      ri === r ? row.map((cell, ci) => (ci === c ? v : cell)) : row,
    );
    onRows(rowsId, next);
  };
  return (
    <>
      <label>{columns.join(" | ")}</label>
      <table className="dynamic-table" id={`table-${rowsId}`}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c}>{c}</th>
            ))}
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {columns.map((_, c) => (
                <td key={c}>
                  <input
                    type="text"
                    data-table={rowsId}
                    value={row[c] || ""}
                    disabled={readOnly}
                    onChange={(e) => setCell(r, c, e.target.value)}
                  />
                </td>
              ))}
              <td>
                <button
                  type="button"
                  className="remove-row-btn"
                  disabled={readOnly}
                  onClick={() => removeRow(r)}
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        type="button"
        disabled={readOnly}
        className="add-row-btn"
        onClick={addRow}
      >
        + Add Row
      </button>
    </>
  );
}

/* ============================================================================
   MANIFEST TABLE — live ledger (group rows + point rows)
   ============================================================================ */
interface ManifestRow {
  type: "group" | "point";
  sr: string;
  label: string;
  value: string;
  filled: boolean;
  cls: string;
}

function ManifestTable({ rows }: { rows: ManifestRow[] }) {
  return (
    <table className="manifest-table">
      <colgroup>
        <col className="col-sr" />
        <col className="col-event" />
        <col className="col-desc" />
      </colgroup>
      <thead>
        <tr>
          <th>Sr</th>
          <th>Event</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) =>
          row.type === "group" ? (
            <tr key={i} className="manifest-group-row">
              <td colSpan={3}>{row.label}</td>
            </tr>
          ) : (
            <tr key={i} className={row.cls}>
              <td>{row.sr}</td>
              <td>{row.label}</td>
              <td>{row.filled ? row.value : "—"}</td>
            </tr>
          ),
        )}
      </tbody>
    </table>
  );
}

/* ============================================================================
   TOAST STACK
   ============================================================================ */
interface ToastItem {
  id: number;
  type: "success" | "error" | "info";
  message: string;
  leaving?: boolean;
}

function ToastStack({ toasts }: { toasts: ToastItem[] }) {
  return (
    <div className="toast-container" id="toastContainer">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={"toast " + t.type + (t.leaving ? " toast-out" : "")}
        >
          <span className="toast-icon">
            {t.type === "success" ? "✅" : t.type === "error" ? "❌" : "ℹ️"}
          </span>
          {t.message}
        </div>
      ))}
    </div>
  );
}

/* ============================================================================
   SHARE MODAL
   ============================================================================ */
interface ShareModalProps {
  open: boolean;
  link: string;
  qrSrc: string;
  claimLabel: string;
  statusLine: string;
  draftNotice: boolean;
  onClose: () => void;
  onCopy: () => void;
  onWa: () => void;
  onSms: () => void;
  onEmail: () => void;
}

function ShareModal(props: ShareModalProps) {
  return (
    <div
      className={"share-modal-overlay" + (props.open ? " show" : "")}
      id="shareModalOverlay"
      onClick={(e) => {
        if ((e.target as HTMLElement).id === "shareModalOverlay")
          props.onClose();
      }}
    >
      <div className="share-modal">
        <button
          className="share-modal-close"
          aria-label="Close"
          onClick={props.onClose}
        >
          ✕
        </button>
        <h3>📋 Share with field surveyor</h3>
        <p className="share-sub">
          Send this link to the surveyor's phone. It opens straight into{" "}
          <strong>{props.claimLabel}</strong> — no login needed.
        </p>
        <div
          className={"share-draft-notice" + (props.draftNotice ? " show" : "")}
          id="shareDraftNotice"
        >
          ⚠️ This claim already has entries saved on this device. Sharing sends
          surveyors to the same draft — their edits and yours will merge, last
          edit wins.
        </div>
        <div className="share-link-row">
          <input type="text" id="shareLinkInput" readOnly value={props.link} />
          <button
            className="share-copy-btn"
            id="shareCopyBtn"
            onClick={props.onCopy}
          >
            Copy
          </button>
        </div>
        <div className="share-qr-wrap">
          {props.qrSrc ? (
            <img src={props.qrSrc} alt="QR code for survey link" />
          ) : null}
        </div>
        <div className="share-channels">
          <button
            className="share-channel-btn wa"
            id="shareWaBtn"
            onClick={props.onWa}
          >
            💬
            <br />
            WhatsApp
          </button>
          <button
            className="share-channel-btn sms"
            id="shareSmsBtn"
            onClick={props.onSms}
          >
            ✉️
            <br />
            SMS
          </button>
          <button
            className="share-channel-btn email"
            id="shareEmailBtn"
            onClick={props.onEmail}
          >
            📧
            <br />
            Email
          </button>
        </div>
        <div className="share-status-line" id="shareStatusLine">
          {props.statusLine}
        </div>
      </div>
    </div>
  );
}

/* __PART_C__ */

/* ============================================================================
   MAIN COMPONENT
   ============================================================================ */
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult:
    | ((e: { results: { 0: { 0: { transcript: string } } } }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}
export interface EngineeringFieldSurveyProps {
  cattleIntimationGenId?: number;
  referenceNo?: string;
  readOnly?: boolean;
}
export interface EngineeringFieldSurveyRef {
  generatePdfBase64: () => Promise<string>;
}

const EngineeringFieldSurvey = forwardRef<
  EngineeringFieldSurveyRef,
  EngineeringFieldSurveyProps
>(({ cattleIntimationGenId = 0, referenceNo = "", readOnly = false }, ref) => {
  const dispatch = useDispatch(); //abhi
  /* ---------------- state ---------------- */
  const [stage, setStage] = useState<"basic" | "advanced">("basic"); //abhi
  const [claimNo, setClaimNo] = useState<string>(() => {
    try {
      return localStorage.getItem("sm_lastClaim") || "";
    } catch (e) {
      return "";
    }
  });
  const [values, setValues] = useState<FieldValues>({});
  const [tables, setTables] = useState<TableValues>({});
  const [openSections, setOpenSections] = useState<string[]>([]);
  const [manifestDirty, setManifestDirty] = useState(false);
  const [saveStatus, setSaveStatusState] = useState<"saved" | "saving">(
    "saved",
  );
  const [fieldStatus, setFieldStatus] = useState<
    Record<string, "edited" | "saved">
  >({});
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [manifestCollapsed, setManifestCollapsed] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [shareQr, setShareQr] = useState("");
  const [shareDraftNotice, setShareDraftNotice] = useState(false);
  const [reportOpen, setReportOpen] = useState(false); //abhi
  const reportFrameRef = useRef<HTMLIFrameElement>(null); //abhi
  const [syncStatus, setSyncStatus] = useState<
    "synced" | "pending" | "offline" | null
  >(null);
  const [searchQ, setSearchQ] = useState("");
  const [searchShow, setSearchShow] = useState(false);
  const [recordingField, setRecordingField] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const reportMountRef = useRef<HTMLDivElement>(null);

  /* ---------------- refs ---------------- */
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const claimNoRef = useRef(claimNo);
  const valuesRef = useRef(values);
  const tablesRef = useRef(tables);
  const openSectionsRef = useRef(openSections);
  const readyRef = useRef(false);
  const openedViaShareLink = useRef(false);
  const stageRef = useRef(stage);
  const syncStatusRef = useRef<"synced" | "pending" | "offline" | null>(null);

  claimNoRef.current = claimNo;
  valuesRef.current = values;
  tablesRef.current = tables;
  openSectionsRef.current = openSections;
  stageRef.current = stage;

  /* ---------------- derived: field indexes ---------------- */
  const ALL_DEFS = useMemo(() => {
    const defs: (FieldDef & { stage: string; sectionNum: string })[] = [];
    Object.entries(basicFields).forEach(([sectionNum, section]) => {
      section.subsections.forEach((sub) => {
        sub.fields.forEach((f) => {
          if (f.type !== "dynamic_table")
            defs.push({ ...f, stage: "basic", sectionNum });
        });
      });
    });
    Object.entries(advancedFields).forEach(([sectionNum, section]) => {
      section.subsections.forEach((sub) => {
        sub.fields.forEach((f) => {
          if (f.type !== "dynamic_table")
            defs.push({ ...f, stage: "advanced", sectionNum });
        });
      });
    });
    return defs;
  }, []);
  const REQUIRED_DEFS = useMemo(
    () => ALL_DEFS.filter((d) => d.required),
    [ALL_DEFS],
  );
  const SEARCH_INDEX = useMemo(
    () =>
      ALL_DEFS.map((d) => ({
        id: d.id,
        label: d.label || d.id,
        stage: d.stage,
        sectionNum: d.sectionNum,
      })),
    [ALL_DEFS],
  );

  useImperativeHandle(ref, () => ({
    generatePdfBase64: async () => {
      const formData = collectFormData();
      const targetRef = (referenceNo || claimNoRef.current || "").trim();

      return new Promise<string>((resolve) => {
        // 1. Create a visible off-screen iframe (opacity: 0 avoids render-tree skip)
        const iframe = document.createElement("iframe");
        iframe.style.position = "fixed";
        iframe.style.left = "0";
        iframe.style.top = "0";
        iframe.style.width = "210mm";
        iframe.style.height = "10000px";
        iframe.style.border = "none";
        iframe.style.opacity = "0";
        iframe.style.pointerEvents = "none";
        iframe.style.zIndex = "-9999";
        document.body.appendChild(iframe);

        const iframeWin = iframe.contentWindow;
        const doc = iframeWin?.document;
        if (!doc || !iframeWin) {
          if (iframe.parentNode) document.body.removeChild(iframe);
          resolve("");
          return;
        }

        // 2. Write the template HTML
        doc.open();
        doc.write(generalInfoHtml);
        doc.close();

        setTimeout(async () => {
          try {
            // 3. Render the dataset into the template
            if (typeof (iframeWin as any).render === "function") {
              await (iframeWin as any).render(targetRef, formData);
            }

            // 4. Force font-ready synchronization inside the iframe context
            if (doc.fonts) {
              await doc.fonts.ready;
            }
            await new Promise((r) => setTimeout(r, 600));

            // 5. Select active A4 pages
            const pageElements = doc.querySelectorAll<HTMLElement>(
              ".a4-page:not(.measuring)",
            );
            const pdf = new jsPDF("p", "mm", "a4");

            if (pageElements.length > 0) {
              for (let i = 0; i < pageElements.length; i++) {
                const canvas = await html2canvas(pageElements[i], {
                  scale: 2,
                  useCORS: true,
                  backgroundColor: "#ffffff",
                  windowWidth: pageElements[i].scrollWidth,
                  windowHeight: pageElements[i].scrollHeight,
                });
                const imgData = canvas.toDataURL("image/jpeg", 0.98);
                if (i > 0) pdf.addPage("a4", "portrait");
                pdf.addImage(imgData, "JPEG", 0, 0, 210, 297);
              }
            }

            const base64 = pdf.output("datauristring");
            document.body.removeChild(iframe);
            resolve(base64);
          } catch (err) {
            console.error(
              "[EngineeringFieldSurvey] PDF generation error:",
              err,
            );
            if (iframe.parentNode) document.body.removeChild(iframe);
            resolve("");
          }
        }, 700);
      });
    },
  }));

  const handleSaveForm = async () => {
    try {
      setSaving(true);

      const params = new URLSearchParams(window.location.search);
      const intimationId = Number(
        cattleIntimationGenId ||
          params.get("cattleIntimationGenId") ||
          params.get("intimationId"),
      );

      const pathSegments = window.location.pathname.split("/");
      const rawPathRef = pathSegments[pathSegments.length - 1] || "";
      const decodedPathRef = decodeURIComponent(rawPathRef);

      const currentRefNo =
        referenceNo ||
        (decodedPathRef && decodedPathRef !== "misc" ? decodedPathRef : "") ||
        params.get("referenceNo") ||
        claimNo ||
        "";

      const companyGenId = localStorage.getItem("companyGenId") ?? "";
      const actor =
        localStorage.getItem("userId") ||
        localStorage.getItem("userName") ||
        "";

      if (!intimationId) {
        toast.error("Missing required intimation identifier.");
        return;
      }

      const payload: EngineeringFieldSurveyData = {
        metaData: {
          cattleIntimationGenId: intimationId,
          referenceNo: currentRefNo,
          companyGenId: companyGenId,
          //source: 'WEB',
          //formVersion: '1.0',
          createdBy: actor,
          updatedBy: actor,
        },
        sumInsuredPolicy: values["B1"]?.toString() || "",
        affectedItemSumInsured: values["B2"]?.toString() || "",
        listEndorsementFar: values["B3"]?.toString() || "",
        assetNumberSchedule: values["B4"]?.toString() || "",
        namePlateDetail: values["B5"]?.toString() || "",
        reinstatementValue: values["B6"]?.toString() || "",
        currentValueItem: values["B7"]?.toString() || "",
        otherInsuranceDetail: values["B8"]?.toString() || "",
        purchaseInvoiceAvailable: values["B9"]?.toString() || "",
        billedBy: values["B10"]?.toString() || "",
        billedTo: values["B11"]?.toString() || "",
        billNumberDateValueTaxTotal: `No: ${values["B12_num"] || "-"} | Dt: ${values["B12_date"] || "-"} | Val: ${values["B12_val"] || "-"} | Tax: ${values["B12_tax"] || "-"}% | Tot: ${values["B12_total"] || "-"}`,
        installationDetail: values["B13"]?.toString() || "",
        maintenanceAgreementAmc: values["B14_check"]
          ? `Yes | ${values["B14"] || ""}`
          : "No",
        mfgGuaranteeWarranty: values["B15_check"]
          ? `Yes | ${values["B15"] || ""}`
          : "No",
        operatorCompetenceConfirmed: values["B16_check"]
          ? `Yes | ${values["B16"] || ""}`
          : "No",
        priorRepairHistory: values["B17_check"]
          ? `Yes | ${values["B17"] || ""}`
          : "No",
          ramarkAndFindingOne: values["remarks-basic-1"]?.toString() || "",
ramarkAndFindingTwo: values["remarks-basic-2"]?.toString() || "",
ramarkAndFindingThree: values["remarks-basic-3"]?.toString() || "",
ramarkAndFindingFour: values["remarks-basic-4"]?.toString() || "",

        dateOfLoss: values["B18"]?.toString() || "",
        exactPlaceOfLoss: values["B19"]?.toString() || "",
        spotSurveyPhotosTaken: values["B20"]?.toString() || "",
        perilOfIncidentNarrated: values["B21"]?.toString() || "",
        nameOfPersonOperating: values["B22"]?.toString() || "",
        contactDetailsOperator: values["B23"]?.toString() || "",
        relationshipWithInsured: values["B24"]?.toString() || "",
        briefParticularsAccidentLoss: values["B25"]?.toString() || "",
        nameOfWitness: values["B26"]?.toString() || "",
        contactDetailsWitness: values["B27"]?.toString() || "",
        informedToAnyAuthority: values["B28"]?.toString() || "",
        reasonForNotReporting: values["B29"]?.toString() || "",
        typeOfAuthority: values["B30"]?.toString() || "",
        nameOfAuthority: values["B31"]?.toString() || "",
        reportNumberIssued: values["B32"]?.toString() || "",
        dateOfReport: values["B33"]?.toString() || "",
        repairInvoiceNoDateAmountTaxTotal: `No: ${values["B34_num"] || "-"} | Dt: ${values["B34_date"] || "-"} | Amt: ${values["B34_amt"] || "-"} | Tax: ${values["B34_tax"] || "-"}% | Tot: ${values["B34_total"] || "-"}`,
        estimatedLossAmountRs: values["B35"]?.toString() || "",
        serviceEngineerReportAvailable: values["B36"]?.toString() || "",
        costOfReplacementSameSpec: values["B37"]?.toString() || "",
        identityNameRepairerWorkshop: values["B38"]?.toString() || "",
        repairCarriedOutInHouse: values["B39"]?.toString() || "",
        stockInvoiceIfInHouse: values["B40"]?.toString() || "",
        nameOfExternalRepairer: values["B41"]?.toString() || "",
        addressContactRepairer: values["B42"]?.toString() || "",
        temporaryRepairStabilization:
          values["B43D"]?.toString() || values["B43"]?.toString() || "",
        salvageItemsIdentified: values["B44"]?.toString() || "",
        debrisClearanceDetails: values["B45"]?.toString() || "",
        descriptionOfMachineEquipment: values["B46"]?.toString() || "",
        manufacturerDetails: values["B47"]?.toString() || "",
        yearOfManufacturing: values["B48"]?.toString() || "",
        machineSerialNo: values["B49"]?.toString() || "",
        dateOfLastMaintenance: values["B50"]?.toString() || "",
        priorRepairDate: (tables["A1_A4"] || [])
          .map((r) => r[0])
          .filter(Boolean)
          .join("; "),
        priorRepairNature: (tables["A1_A4"] || [])
          .map((r) => r[1])
          .filter(Boolean)
          .join("; "),
        priorRepairPartAffected: (tables["A1_A4"] || [])
          .map((r) => r[2])
          .filter(Boolean)
          .join("; "),
        priorRepairCost: (tables["A1_A4"] || [])
          .map((r) => r[3])
          .filter(Boolean)
          .join("; "),
        previousLossDate: (tables["A5_A8"] || [])
          .map((r) => r[0])
          .filter(Boolean)
          .join("; "),
        previousLossDescription: (tables["A5_A8"] || [])
          .map((r) => r[1])
          .filter(Boolean)
          .join("; "),
        previousLossValue: (tables["A5_A8"] || [])
          .map((r) => r[2])
          .filter(Boolean)
          .join("; "),
        previousLossInsurerName: (tables["A5_A8"] || [])
          .map((r) => r[3])
          .filter(Boolean)
          .join("; "),
        willingToDiscloseOtherInterest: values["A9"]?.toString() || "",
        insuredSoleOwner: values["A10"]?.toString() || "",
        nameOfEntityOtherInterest: values["A11"]?.toString() || "",
        natureOfInterestHeld: values["A12"]?.toString() || "",
        addressMobileInterestedParty: values["A13"]?.toString() || "",
        willingToProvideOtherInfo: values["A14"]?.toString() || "",
        specificsOfOtherInformation: values["A15"]?.toString() || "",
        commissioningDateDrawings: values["A16"]?.toString() || "",
        oemTechnicalReportOnCause: values["A17"]?.toString() || "",
        sparePartsAvailability: values["A18"]?.toString() || "",
        calibrationTestCertificates: values["A19"]?.toString() || "",
        vibrationAlignmentReadings: values["A20"]?.toString() || "",
        pressureTemperatureReadings: values["A21"]?.toString() || "",
        electricalMeasurements: values["A22"]?.toString() || "",
        fluidOilAnalysisResults: values["A23"]?.toString() || "",
        nonDestructiveTestResults: values["A24"]?.toString() || "",
        thirdPartyDetailsContact: values["A25"]?.toString() || "",
        thirdPartyWitnessStatement: values["A26"]?.toString() || "",
        policeRegulatoryRef: values["A27"]?.toString() || "",
        subrogationIntentRecoveryAmount: values["A28"]?.toString() || "",
        indexedChecklistOfDocuments: values["A29"]?.toString() || "",
        chainOfCustodyLogForSamples: values["A30"]?.toString() || "",
        repairCostBreakdown: values["A31"]?.toString() || "",
        replacementCostNewSameSpec: values["A32"]?.toString() || "",
        depreciationApplied: values["A33"]?.toString() || "",
        salvageValueDeduction: values["A34"]?.toString() || "",
        additionalCosts: values["A35"]?.toString() || "",
        downtimeConsequentialLoss: values["A36"]?.toString() || "",
        repairVsReplaceRecommendation: values["A37"]?.toString() || "",
        inconsistenciesStatementsVsEvidence: values["A38"]?.toString() || "",
        lateNotificationDelay: values["A39"]?.toString() || "",
        overValuationOfQuotes: values["A40"]?.toString() || "",
        concealedPriorDamageRepair: values["A41"]?.toString() || "",
        relatedPartyInvolvement: values["A42"]?.toString() || "",
        missingMaintenanceRecords: values["A43"]?.toString() || "",
        metallurgicalFractography: values["A44"]?.toString() || "",
        chemicalOilDga: values["A45"]?.toString() || "",
        electricalDiagnosticsHipot: values["A46"]?.toString() || "",
        vibrationSpectrum: values["A47"]?.toString() || "",
        accelerantResidueTest: values["A48"]?.toString() || "",
        ramarkAndFindingFive: values["remarks-advanced-5"]?.toString() || "",
ramarkAndFindingSix: values["remarks-advanced-6"]?.toString() || "",
ramarkAndFindingSeven: values["remarks-advanced-7"]?.toString() || "",
ramarkAndFindingEight: values["remarks-advanced-8"]?.toString() || "",
ramarkAndFindingNine: values["remarks-advanced-9"]?.toString() || "",
      };

      const response =
        await miscEngineeringService.saveEngineeringFieldSurveyDetails(payload);
      toast.success(
        response.message ||
          "Engineering Field Survey details saved successfully!",
      );
      // Refresh workflow status immediately after successful save
      dispatch(incrementStatusRefreshTrigger()); //abhi
    } catch (err: any) {
      toast.error("Save execution fault: " + err.message);
    } finally {
      setSaving(false);
    }
  };
  const DEF_BY_ID = useMemo(() => {
    const m: Record<string, FieldDef> = {};
    ALL_DEFS.forEach((d) => {
      m[d.id] = d;
    });
    return m;
  }, [ALL_DEFS]);

  /* ---------------- derived: conditional visibility ---------------- */
  const hiddenFields = useMemo(() => {
    const hidden = new Set<string>();
    ALL_DEFS.forEach((def) => {
      if (def.conditional && def.conditional.yes) {
        const parentVal = values[def.id];
        if (parentVal !== "Yes")
          def.conditional.yes.forEach((id) => hidden.add(id));
      }
      if (def.conditional && def.conditional.no) {
        const parentVal = values[def.id];
        if (parentVal !== "No")
          def.conditional.no.forEach((id) => hidden.add(id));
      }
    });
    const b26 = values["B26"];
    if (!b26 || String(b26).trim() === "") hidden.add("B27");
    return hidden;
  }, [values, ALL_DEFS]);

  /* ---------------- derived: filled/completion ---------------- */
  const isFieldFilled = useCallback(
    (def: FieldDef): boolean => {
      if (def.type === "checkbox_detail")
        return values[def.id + "_check"] === true;
      const el = values[def.id];
      if (def.type === "toggle") return !!el;
      if (typeof el === "boolean") return el;
      return !!(el && String(el).trim() !== "");
    },
    [values],
  );

  const isPointFilled = useCallback(
  (point: Point): boolean => {

    if (point.r) {
      return !!String(values[point.r] || "").trim();
    }

    if (point.f) {
        const def = DEF_BY_ID[point.f];
        return def ? isFieldFilled(def) : false;
      }
      if (point.g) {
        return point.g.some((id) => {
          const def = DEF_BY_ID[id];
          return def ? isFieldFilled(def) : false;
        });
      }
      if (point.t) {
        const [rowsId, colIdx] = point.t;
        const rows = tables[rowsId] || [];
        return rows.some(
          (row) => row[colIdx] && String(row[colIdx]).trim() !== "",
        );
      }
      return false;
    },
    [DEF_BY_ID, isFieldFilled, tables],
  );

  const countSectionPoints = useCallback(
    (secStage: string, sectionNum: string) => {
      const points = SECTION_POINTS[`${secStage}-${sectionNum}`] || [];
      let filled = 0;
      points.forEach((p) => {
        if (isPointFilled(p)) filled++;
      });
      return { filled, total: points.length };
    },
    [isPointFilled],
  );

  /* ---------------- derived: point value (manifest/excel) ---------------- */
  const pointValue = useCallback(
    (point: Point): string => {
      if (point.r) {
  return String(values[point.r] || "");
}
      if (point.f) {
        const def = DEF_BY_ID[point.f];
        if (!def) return "";
        if (def.type === "toggle") {
          const v = values[def.id];
          return v ? String(v) : "";
        }
        if (def.type === "checkbox_detail") {
          const checked = values[def.id + "_check"] === true;
          if (!checked) return "";
          const detail = String(values[def.id] || "").trim();
          return detail ? `Yes | Detail: ${detail}` : "Yes";
        }
        const el = values[def.id];
        return el ? String(el) : "";
      }
      if (point.g) {
        if (point.g.includes("B43")) {
          const toggleVal = values["B43"] ? String(values["B43"]) : "";
          const detail = String(values["B43D"] || "").trim();
          if (!toggleVal) return "";
          return detail ? `${toggleVal} | Detail: ${detail}` : toggleVal;
        }
        const filledVals = point.g
          .map((id) => {
            const el = values[id];
            const def = DEF_BY_ID[id];
            const v = el ? String(el).trim() : "";
            return v ? `${def ? def.label : id}: ${v}` : "";
          })
          .filter(Boolean);
        return filledVals.join(" | ");
      }
      if (point.t) {
        const [rowsId, colIdx] = point.t;
        const rows = tables[rowsId] || [];
        const vals: string[] = [];
        rows.forEach((row) => {
          if (row[colIdx] && String(row[colIdx]).trim())
            vals.push(String(row[colIdx]).trim());
        });
        return vals.join("; ");
      }
      return "";
    },
    [DEF_BY_ID, values, tables],
  );

  const pointKey = (point: Point): string => {
    if (point.r) return point.r;
    if (point.f) return point.f;
    if (point.g) return "GRP:" + point.g.join(",");
    if (point.t) return "TBL:" + point.t[0] + ":" + point.t[1];
    return "";
  };

  /* ---------------- derived: sentiment flags ---------------- */
  const getSentimentState = useCallback(
    (def: FieldDef): "good" | "bad" | null => {
      if (!def || !def.sentiment) return null;
      const selected = values[def.id];
      if (!selected) return null;
      return sentimentStateFor(def, String(selected));
    },
    [values],
  );

  /* ---------------- derived: progress ---------------- */
  const progress = useMemo(() => {
    let filledBasic = 0,
      totalBasic = 0,
      filledAdv = 0,
      totalAdv = 0;
    Object.keys(SECTION_POINTS).forEach((key) => {
      const dashIdx = key.indexOf("-");
      const secStage = key.slice(0, dashIdx);
      const sectionNum = key.slice(dashIdx + 1);
      const { filled, total } = countSectionPoints(secStage, sectionNum);
      if (secStage === "basic") {
        filledBasic += filled;
        totalBasic += total;
      } else {
        filledAdv += filled;
        totalAdv += total;
      }
    });
    const filledAll = filledBasic + filledAdv;
    const totalAll = totalBasic + totalAdv;
    const pct = totalAll ? Math.round((filledAll / totalAll) * 100) : 0;
    const flaggedTotal = ALL_DEFS.filter(
      (d) => getSentimentState(d) === "bad",
    ).length;
    return {
      pct,
      filledAll,
      totalAll,
      filledBasic,
      totalBasic,
      filledAdv,
      totalAdv,
      flaggedTotal,
    };
  }, [countSectionPoints, ALL_DEFS, getSentimentState]);

  /* ---------------- derived: manifest rows ---------------- */
  const manifestRows = useMemo(() => {
    const stageCfg =
      stage === "advanced"
        ? {
            key: "advanced",
            label: "Advanced Survey",
            fieldsObj: advancedFields,
          }
        : { key: "basic", label: "Basic Survey", fieldsObj: basicFields };
    const rows: ManifestRow[] = [];
    let sr = 0,
      totalAll = 0,
      filledAll = 0;
    Object.entries(stageCfg.fieldsObj).forEach(([sectionNum, section]) => {
      rows.push({
        type: "group",
        sr: "",
        label: `${sectionNum}. ${section.title}`,
        value: "",
        filled: false,
        cls: "",
      });
      const points = SECTION_POINTS[`${stageCfg.key}-${sectionNum}`] || [];
      points.forEach((point) => {
        sr++;
        const label =
          point.label || (point.f ? DEF_BY_ID[point.f]?.label || point.f : "");
        const value = pointValue(point);
        const filled = !!(value && value.trim() !== "");
        totalAll++;
        if (filled) filledAll++;
        const rowClass = !filled
          ? "manifest-emp"
          : manifestDirty
            ? "manifest-captured"
            : "manifest-saved";
        rows.push({
          type: "point",
          sr: String(sr),
          label,
          value,
          filled,
          cls: rowClass,
        });
      });
    });
    return { rows, label: stageCfg.label, totalAll, filledAll };
  }, [stage, DEF_BY_ID, pointValue, manifestDirty]);

  /* ---------------- derived: search results ---------------- */
  const searchResults = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (q.length < 2) return [];
    return SEARCH_INDEX.filter((f) => f.label.toLowerCase().includes(q)).slice(
      0,
      8,
    );
  }, [searchQ, SEARCH_INDEX]);

  /* ---------------- derived: totals ---------------- */
  const computeTotalValue = useCallback(
    (valF: string, taxF: string): string => {
      const v = values[valF];
      if (!v || String(v).trim() === "") return "";
      const val = parseFloat(String(v)) || 0;
      const tax = parseFloat(String(values[taxF])) || 0;
      return (val + (val * tax) / 100).toFixed(2);
    },
    [values],
  );

  useEffect(() => {
    const set = (valF: string, taxF: string, totF: string) => {
      const total = computeTotalValue(valF, taxF);
      setValues((prev) => {
        if (String(prev[totF] ?? "") === total) return prev;
        return { ...prev, [totF]: total };
      });
    };
    set("B12_val", "B12_tax", "B12_total");
    set("B34_amt", "B34_tax", "B34_total");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.B12_val, values.B12_tax, values.B34_amt, values.B34_tax]);

  // ── SINGLE UNIFIED HYDRATION EFFECT (Survey + Intimation Auto-Populate) ──
  useEffect(() => {
    const fetchAllSurveyData = async () => {
      const searchParams = new URLSearchParams(window.location.search);
      const targetId = Number(
        cattleIntimationGenId ||
          searchParams.get("cattleIntimationGenId") ||
          searchParams.get("intimationId"),
      );

      console.log(
        "[EngineeringFieldSurvey] Hydration triggered for ID:",
        targetId,
      );

      if (!targetId || isNaN(targetId) || targetId === 0) {
        console.warn(
          "[EngineeringFieldSurvey] Invalid intimation ID; skipping fetch.",
        );
        return;
      }

      try {
        setLoading(true);

        // 1. Fetch both Survey and Intimation in parallel
        const [surveyRes, intimationRes] = await Promise.all([
          miscEngineeringService.getEngineeringFieldSurveyDetails(targetId),
          miscIntimationService.getCattleIntimationDetails({
            cattleIntimationGenId: targetId,
          }),
        ]);

        console.log("[EngineeringFieldSurvey] API Responses:", {
          surveyRes,
          intimationRes,
        });
        console.log("🔥 API RESPONSE =", surveyRes);
        const d: any =
          surveyRes &&
          (surveyRes.httpStatus === "OK" || surveyRes.httpStatus === "200") &&
          surveyRes.data
            ? surveyRes.data
            : {};
        const intimation: any =
          intimationRes &&
          (intimationRes.httpStatus === "OK" || intimationRes.status === 200) &&
          intimationRes.data
            ? intimationRes.data
            : {};

        // 2. Auto-populate Claim / Reference Number
        const resolvedRef =
          d.referenceNo ||
          intimation.metaData?.referenceNo ||
          intimation.claimNo ||
          referenceNo ||
          "";
        if (resolvedRef) {
          claimNoRef.current = resolvedRef;
          setClaimNo(resolvedRef);
          try {
            localStorage.setItem("sm_lastClaim", resolvedRef);
          } catch (e) {
            /* ignore */
          }
        }

        // Format Date & Time of Loss if auto-populating from intimation
        let defaultLossDateTime = "";
        if (intimation.dateLoss) {
          const rawDate = intimation.dateLoss.split("T")[0];
          const rawTime = intimation.lossTime || "12:00";
          defaultLossDateTime = `${rawDate}T${rawTime.length === 5 ? rawTime : rawTime.padStart(5, "0")}`;
        }

        // Helper to extract decomposed inline fields from combined string (B12 & B34)
        const parseCombined = (str: string, key: string) => {
          if (!str) return "";
          const match = str.match(new RegExp(`${key}:\\s*([^|]+)`));
          const val = match ? match[1].trim() : "";
          return val === "-" ? "" : val.replace(/%$/, "");
        };

        const billCombined = d.billNumberDateValueTaxTotal || "";
        const repairCombined = d.repairInvoiceNoDateAmountTaxTotal || "";

        // 3. Populate Form State
        setValues({
          // Section 1: Policy & Compliance
          B1: d.sumInsuredPolicy ? formatINR(d.sumInsuredPolicy) : "",
          B2: d.affectedItemSumInsured
            ? formatINR(d.affectedItemSumInsured)
            : "",
          B3: d.listEndorsementFar || "",
          B4: d.assetNumberSchedule || intimation.assetDetail || "",
          B5: d.namePlateDetail || "",
          B6: d.reinstatementValue ? formatINR(d.reinstatementValue) : "",
          B7: d.currentValueItem ? formatINR(d.currentValueItem) : "",
          B8: d.otherInsuranceDetail || "",
          B9: d.purchaseInvoiceAvailable || "",
          B10: d.billedBy || "",
          B11: d.billedTo || intimation.insuredName || "",
          B12_num: parseCombined(billCombined, "No"),
          B12_date: parseCombined(billCombined, "Dt"),
          B12_val: parseCombined(billCombined, "Val"),
          B12_tax: parseCombined(billCombined, "Tax"),
          B12_total: parseCombined(billCombined, "Tot"),
          B13: d.installationDetail || "",
          B14_check: (d.maintenanceAgreementAmc || "").startsWith("Yes"),
          B14: (d.maintenanceAgreementAmc || "").replace(/^Yes\s*\|\s*/, ""),
          B15_check: (d.mfgGuaranteeWarranty || "").startsWith("Yes"),
          B15: (d.mfgGuaranteeWarranty || "").replace(/^Yes\s*\|\s*/, ""),
          B16_check: (d.operatorCompetenceConfirmed || "").startsWith("Yes"),
          B16: (d.operatorCompetenceConfirmed || "").replace(
            /^Yes\s*\|\s*/,
            "",
          ),
          B17_check: (d.priorRepairHistory || "").startsWith("Yes"),
          B17: (d.priorRepairHistory || "").replace(/^Yes\s*\|\s*/, ""),
          "remarks-basic-1": d.ramarkAndFindingOne || "",
"remarks-basic-2": d.ramarkAndFindingTwo || "",
"remarks-basic-3": d.ramarkAndFindingThree || "",
"remarks-basic-4": d.ramarkAndFindingFour || "",

          // Section 2: Incident & Loss Narrative
          B18: d.dateOfLoss || defaultLossDateTime || "",
          B19: d.exactPlaceOfLoss || intimation.placeLoss || "",
          B20: d.spotSurveyPhotosTaken || "",
          B21: d.perilOfIncidentNarrated || "",
          B22: d.nameOfPersonOperating || intimation.insuredName || "",
          B23: d.contactDetailsOperator || intimation.insuredMobile || "",
          B24:
            d.relationshipWithInsured ||
            (intimation.insuredName ? "Insured / Owner" : ""),
          B25: d.briefParticularsAccidentLoss || "",
          B26: d.nameOfWitness || "",
          B27: d.contactDetailsWitness || "",
          B28: d.informedToAnyAuthority || "",
          B29: d.reasonForNotReporting || "",
          B30: d.typeOfAuthority || "",
          B31: d.nameOfAuthority || "",
          B32: d.reportNumberIssued || "",
          B33: d.dateOfReport || "",

          // Section 3: Repair Execution & Cost
          B34_num: parseCombined(repairCombined, "No"),
          B34_date: parseCombined(repairCombined, "Dt"),
          B34_amt: parseCombined(repairCombined, "Amt"),
          B34_tax: parseCombined(repairCombined, "Tax"),
          B34_total: parseCombined(repairCombined, "Tot"),
          B35:
            d.estimatedLossAmountRs ||
            (intimation.estimatedAmount
              ? String(intimation.estimatedAmount)
              : ""),
          B36: d.serviceEngineerReportAvailable || "",
          B37: d.costOfReplacementSameSpec
            ? formatINR(d.costOfReplacementSameSpec)
            : "",
          B38: d.identityNameRepairerWorkshop || intimation.workshopName || "",
          B39:
            d.repairCarriedOutInHouse ||
            (intimation.workshopType === "inhouse" ? "Yes" : "No"),
          B40: d.stockInvoiceIfInHouse || "",
          B41: d.nameOfExternalRepairer || intimation.workshopName || "",
          B42:
            d.addressContactRepairer ||
            `${intimation.workshopAddress || ""} ${intimation.workshopMobile ? "— " + intimation.workshopMobile : ""}`.trim(),
          B43: (d.temporaryRepairStabilization || "").split(" | ")[0] || "",
          B43D:
            (d.temporaryRepairStabilization || "").split(" | Detail: ")[1] ||
            "",
          B44: d.salvageItemsIdentified || "",
          B45: d.debrisClearanceDetails || "",

          // Section 4: Affected Equipment Profile
          B46: d.descriptionOfMachineEquipment || intimation.assetDetail || "",
          B47: d.manufacturerDetails || "",
          B48: d.yearOfManufacturing || "",
          B49: d.machineSerialNo || intimation.assetDetail || "",
          B50: d.dateOfLastMaintenance || "",

          // Advanced Sections
          A9: d.willingToDiscloseOtherInterest || "",
          A10: d.insuredSoleOwner || "",
          A11: d.nameOfEntityOtherInterest || "",
          A12: d.natureOfInterestHeld || "",
          A13: d.addressMobileInterestedParty || "",
          A14: d.willingToProvideOtherInfo || "",
          A15: d.specificsOfOtherInformation || "",
          A16: d.commissioningDateDrawings || "",
          A17: d.oemTechnicalReportOnCause || "",
          A18: d.sparePartsAvailability || "",
          A19: d.calibrationTestCertificates || "",
          A20: d.vibrationAlignmentReadings || "",
          A21: d.pressureTemperatureReadings || "",
          A22: d.electricalMeasurements || "",
          A23: d.fluidOilAnalysisResults || "",
          A24: d.nonDestructiveTestResults || "",
          A25: d.thirdPartyDetailsContact || "",
          A26: d.thirdPartyWitnessStatement || "",
          A27: d.policeRegulatoryRef || "",
          A28: d.subrogationIntentRecoveryAmount || "",
          A29: d.indexedChecklistOfDocuments || "",
          A30: d.chainOfCustodyLogForSamples || "",
          A31: d.repairCostBreakdown || "",
          A32: d.replacementCostNewSameSpec || "",
          A33: d.depreciationApplied || "",
          A34: d.salvageValueDeduction || "",
          A35: d.additionalCosts || "",
          A36: d.downtimeConsequentialLoss || "",
          A37: d.repairVsReplaceRecommendation || "",
          A38: d.inconsistenciesStatementsVsEvidence || "",
          A39: d.lateNotificationDelay || "",
          A40: d.overValuationOfQuotes || "",
          A41: d.concealedPriorDamageRepair || "",
          A42: d.relatedPartyInvolvement || "",
          A43: d.missingMaintenanceRecords || "",
          A44: d.metallurgicalFractography || "",
          A45: d.chemicalOilDga || "",
          A46: d.electricalDiagnosticsHipot || "",
          A47: d.vibrationSpectrum || "",
          A48: d.accelerantResidueTest || "",

"remarks-advanced-5": d.ramarkAndFindingFive || "",
"remarks-advanced-6": d.ramarkAndFindingSix || "",
"remarks-advanced-7": d.ramarkAndFindingSeven || "",
"remarks-advanced-8": d.ramarkAndFindingEight || "",
"remarks-advanced-9": d.ramarkAndFindingNine || "",
        });

        // 4. Rebuild dynamic table rows
        if (d.priorRepairDate || d.priorRepairNature) {
          const dates = (d.priorRepairDate || "").split("; ");
          const natures = (d.priorRepairNature || "").split("; ");
          const parts = (d.priorRepairPartAffected || "").split("; ");
          const costs = (d.priorRepairCost || "").split("; ");
          const len = Math.max(
            dates.length,
            natures.length,
            parts.length,
            costs.length,
          );
          const rows: string[][] = [];
          for (let i = 0; i < len; i++) {
            rows.push([
              dates[i] || "",
              natures[i] || "",
              parts[i] || "",
              costs[i] || "",
            ]);
          }
          setTables((prev) => ({ ...prev, A1_A4: rows }));
        } else {
          setTables((prev) => ({ ...prev, A1_A4: [] }));
        }

        if (d.previousLossDate || d.previousLossDescription) {
          const dates = (d.previousLossDate || "").split("; ");
          const descs = (d.previousLossDescription || "").split("; ");
          const vals = (d.previousLossValue || "").split("; ");
          const insurers = (d.previousLossInsurerName || "").split("; ");
          const len = Math.max(
            dates.length,
            descs.length,
            vals.length,
            insurers.length,
          );
          const rows: string[][] = [];
          for (let i = 0; i < len; i++) {
            rows.push([
              dates[i] || "",
              descs[i] || "",
              vals[i] || "",
              insurers[i] || "",
            ]);
          }
          setTables((prev) => ({ ...prev, A5_A8: rows }));
        } else {
          setTables((prev) => ({ ...prev, A5_A8: [] }));
        }
      } catch (err) {
        console.error("[EngineeringFieldSurvey] Master hydration error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllSurveyData();
  }, [cattleIntimationGenId]);

  /* ---------------- toasts ---------------- */
  const showToast = useCallback(
    (message: string, type: "success" | "error" | "info" = "success") => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        setToasts((prev) =>
          prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)),
        );
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 300);
      }, 3000);
    },
    [],
  );

  /* ---------------- save / load ---------------- */
  const collectFormData = useCallback((): Record<string, unknown> => {
    const data: Record<string, unknown> = {};
    Object.entries(valuesRef.current).forEach(([k, v]) => {
      data[k] = v;
    });
    Object.entries(tablesRef.current).forEach(([k, v]) => {
      data[k] = v;
    });
    data._openSections = openSectionsRef.current;
    return data;
  }, []);

  const setSaveStatus = useCallback((state: "saved" | "saving") => {
    setSaveStatusState(state);
  }, []);

  const persistDraft = useCallback(
    (claim?: string) => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
        saveTimer.current = null;
      }
      const claimKey = claim ?? claimNoRef.current;
      const data = collectFormData();
      try {
        localStorage.setItem(storageKeyFor(claimKey), JSON.stringify(data));
      } catch (e) {
        /* ignore storage errors */
      }
      setFieldStatus((prev) => {
        const next: Record<string, "edited" | "saved"> = {};
        Object.keys(prev).forEach((k) => {
          if (prev[k] === "edited") next[k] = "saved";
        });
        return next;
      });
      setManifestDirty(false);
      setSaveStatus("saved");
      setSavedAt(new Date().toLocaleTimeString());
      attemptRemoteSync(data);
    },
    [collectFormData, setSaveStatus],
  );

  const autoSave = useCallback(() => {
    if (!readyRef.current) return;
    setManifestDirty(true);
    setSaveStatus("saving");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => persistDraft(), 500);
  }, [persistDraft, setSaveStatus]);

  /* every data mutation triggers a debounced autosave (same rhythm as source) */
  useEffect(() => {
    autoSave();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, tables, openSections]);

  const restoreDataIntoForm = useCallback((data: Record<string, unknown>) => {
    const nextValues: FieldValues = {};
    const nextTables: TableValues = {};
    const nextStatus: Record<string, "edited" | "saved"> = {};
    Object.entries(data).forEach(([field, value]) => {
      if (field.startsWith("_") || Array.isArray(value)) return;
      nextValues[field] = value as string | boolean;
      if (value && String(value).trim() !== "" && typeof value === "string")
        nextStatus[field] = "saved";
    });
    Object.entries(data).forEach(([key, val]) => {
      if (!Array.isArray(val)) return;
      nextTables[key] = (val as unknown[][]).map((row) =>
        (row as unknown[]).map((cell) => String(cell ?? "")),
      );
    });
    setValues((prev) => ({ ...prev, ...nextValues }));
    setTables((prev) => ({ ...prev, ...nextTables }));
    setFieldStatus((prev) => ({ ...prev, ...nextStatus }));
    if (Array.isArray(data._openSections)) {
      setOpenSections((data._openSections as string[]).slice());
    }
  }, []);

  const loadDraft = useCallback(
    (claim: string) => {
      const saved = localStorage.getItem(storageKeyFor(claim));
      if (!saved) {
        setValues({});
        setTables({});
        setOpenSections([]);
        setFieldStatus({});
        return;
      }
      try {
        const data = JSON.parse(saved) as Record<string, unknown>;
        restoreDataIntoForm(data);
      } catch (e) {
        /* corrupt draft — start clean */
        setValues({});
        setTables({});
        setOpenSections([]);
        setFieldStatus({});
      }
    },
    [restoreDataIntoForm],
  );

  /* ---------------- remote sync (no-ops when REMOTE_API_BASE is blank) ---------------- */
  const getSyncToken = useCallback((): string | null => {
    try {
      return localStorage.getItem(syncTokenKeyFor(claimNoRef.current)) || null;
    } catch (e) {
      return null;
    }
  }, []);
  const setSyncToken = useCallback((token: string) => {
    try {
      localStorage.setItem(syncTokenKeyFor(claimNoRef.current), token);
    } catch (e) {
      /* ignore */
    }
  }, []);

  const updateSyncStatusUI = useCallback(
    (state: "synced" | "pending" | "offline") => {
      if (!syncEnabled() || !getSyncToken()) {
        syncStatusRef.current = null;
        setSyncStatus(null);
        return;
      }
      syncStatusRef.current = state;
      setSyncStatus(state);
    },
    [getSyncToken],
  );

  const attemptRemoteSync = useCallback(
    async (data: Record<string, unknown>) => {
      if (!syncEnabled()) return;
      const token = getSyncToken();
      if (!token) return;
      if (!navigator.onLine) {
        localStorage.setItem(pendingSyncKeyFor(claimNoRef.current), "1");
        updateSyncStatusUI("offline");
        return;
      }
      try {
        const res = await fetch(apiUrl(`/api/field-surveys/${token}/draft`), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data }),
        });
        if (res.ok) {
          localStorage.removeItem(pendingSyncKeyFor(claimNoRef.current));
          updateSyncStatusUI("synced");
        } else {
          localStorage.setItem(pendingSyncKeyFor(claimNoRef.current), "1");
          updateSyncStatusUI("pending");
        }
      } catch (err) {
        localStorage.setItem(pendingSyncKeyFor(claimNoRef.current), "1");
        updateSyncStatusUI("pending");
      }
    },
    [getSyncToken, updateSyncStatusUI],
  );

  const fetchServerDraft = useCallback(async () => {
    if (!syncEnabled()) return;
    const token = getSyncToken();
    if (!token) return;
    try {
      const res = await fetch(apiUrl(`/api/field-surveys/${token}`));
      if (!res.ok) return;
      const payload = (await res.json()) as Record<string, unknown>;
      if (payload.status === "submitted") {
        showToast(
          "🔒 This survey was already submitted — showing the final record",
          "error",
        );
      }
      const pdata = payload.data as Record<string, unknown>;
      if (pdata && Object.keys(pdata).length) {
        const current = collectFormData();
        const currentEntries = Object.entries(current).filter(
          ([, v]) =>
            v !== "" &&
            v !== undefined &&
            v !== null &&
            !(Array.isArray(v) && v.length === 0),
        );
        const merged = { ...pdata, ...Object.fromEntries(currentEntries) };
        restoreDataIntoForm(merged);
        updateSyncStatusUI("synced");
      }
    } catch (err) {
      updateSyncStatusUI("offline");
    }
  }, [
    getSyncToken,
    updateSyncStatusUI,
    collectFormData,
    restoreDataIntoForm,
    showToast,
  ]);

  /* ---------------- field mutation handlers ---------------- */
  const handleValue = useCallback((id: string, v: string) => {
    setValues((prev) => ({ ...prev, [id]: v }));
    setFieldStatus((prev) => {
      if (v.trim() !== "") return { ...prev, [id]: "edited" };
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const handleToggle = useCallback((id: string, v: string) => {
    setValues((prev) => ({ ...prev, [id]: v }));
  }, []);

  const handleCheck = useCallback((id: string, checked: boolean) => {
    /* the detail text is kept (hidden) when unchecked, exactly like the
       source — re-checking restores it */
    setValues((prev) => ({ ...prev, [id + "_check"]: checked }));
  }, []);

  const handleTextareaGrow = useCallback((el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    el.style.height = el.scrollHeight + 2 + "px";
  }, []);

  const handleMoneyFocus = useCallback(
    (id: string, e: ReactFocusEvent<HTMLInputElement>) => {
      const raw = String(e.target.value).replace(/[₹,\s]/g, "");
      setValues((prev) => ({ ...prev, [id]: raw }));
    },
    [],
  );
  const handleMoneyBlur = useCallback(
    (id: string, e: ReactFocusEvent<HTMLInputElement>) => {
      const formatted = formatINR(e.target.value);
      setValues((prev) => ({ ...prev, [id]: formatted }));
    },
    [],
  );

  const handleVoice = useCallback(
    (fieldId: string) => {
      const w = window as unknown as {
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      if (!w.webkitSpeechRecognition) {
        showToast("Voice input not supported on this browser", "error");
        return;
      }
      const r = new w.webkitSpeechRecognition();
      r.lang = "en-IN";
      r.continuous = false;
      r.interimResults = false;
      setRecordingField(fieldId);
      r.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setValues((prev) => {
          const el = prev[fieldId];
          const next = el ? String(el).trim() + " " + transcript : transcript;
          return { ...prev, [fieldId]: next };
        });
        setFieldStatus((prev) => ({ ...prev, [fieldId]: "edited" }));
        showToast("🎤 Voice input captured", "success");
      };
      r.onerror = () => setRecordingField(null);
      r.onend = () => setRecordingField(null);
      try {
        r.start();
      } catch (err) {
        setRecordingField(null);
      }
    },
    [showToast],
  );

  const handleGeo = useCallback(
    (fieldId: string) => {
      if (!navigator.geolocation) {
        showToast("Location capture not supported on this device", "error");
        return;
      }
      showToast("📍 Getting current location…", "success");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(6);
          const lng = pos.coords.longitude.toFixed(6);
          const tag = `[GPS: ${lat}, ${lng}]`;
          setValues((prev) => {
            const el = prev[fieldId] ? String(prev[fieldId]) : "";
            let next: string;
            if (el.includes("[GPS:")) next = el.replace(/\[GPS:[^\]]*\]/, tag);
            else next = el ? el.trim() + " " + tag : tag;
            return { ...prev, [fieldId]: next };
          });
          setFieldStatus((prev) => ({ ...prev, [fieldId]: "edited" }));
          showToast("📍 Location captured", "success");
        },
        (err) => {
          showToast("Could not get location: " + err.message, "error");
        },
        { enableHighAccuracy: true, timeout: 8000 },
      );
    },
    [showToast],
  );

  /* ---------------- accordion / stage ---------------- */
  const toggleSection = useCallback((secId: string) => {
    setOpenSections((prev) =>
      prev.includes(secId) ? prev.filter((s) => s !== secId) : [...prev, secId],
    );
  }, []);

  const toggleAllAccordion = useCallback((expand: boolean) => {
    const all: string[] = [];
    if (expand) {
      Object.keys(basicFields).forEach((n) => all.push("basic-" + n));
      Object.keys(advancedFields).forEach((n) => all.push("advanced-" + n));
    }
    setOpenSections(all);
  }, []);

  const switchStage = useCallback((next: "basic" | "advanced") => {
    setStage(next);
  }, []); //abhi

  /* ---------------- search / jump ---------------- */
  const jumpToField = useCallback(
    (id: string) => {
      const def = ALL_DEFS.find((d) => d.id === id);
      if (!def) return;
      if (stageRef.current !== def.stage)
        switchStage(def.stage as "basic" | "advanced");
      const secId = `${def.stage}-${def.sectionNum}`;
      setOpenSections((prev) =>
        prev.includes(secId) ? prev : [...prev, secId],
      );
      setTimeout(() => {
        const target = fieldRefs.current[id];
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
          const flashEl = target.closest(".field") || target;
          flashEl.classList.add("field-flash");
          setTimeout(() => flashEl.classList.remove("field-flash"), 1600);
        }
      }, 150);
    },
    [ALL_DEFS, switchStage],
  );

  /* ---------------- claim switching ---------------- */
  const switchClaim = useCallback(
    (newClaim: string) => {
      newClaim = (newClaim || "").trim();
      if (saveTimer.current) {
        persistDraft(claimNoRef.current);
      }
      claimNoRef.current = newClaim;
      setClaimNo(newClaim);
      try {
        localStorage.setItem("sm_lastClaim", newClaim);
      } catch (e) {
        /* ignore */
      }
      loadDraft(newClaim);
      showToast(`📋 Switched to claim ${newClaim || "UNASSIGNED"}`, "success");
    },
    [loadDraft, persistDraft, showToast],
  );

  /* ---------------- Excel export / import ---------------- */
  const buildSheetRows = useCallback(
    (stageKey: string, fieldsObj: FieldsMap) => {
      const rows: (string | number | null)[][] = [];
      let sr = 0;
      Object.entries(fieldsObj).forEach(([sectionNum, section]) => {
        rows.push([null, `${sectionNum}. ${section.title}`, "", ""]);
        const points = SECTION_POINTS[`${stageKey}-${sectionNum}`] || [];
        points.forEach((point) => {
          sr++;
          rows.push([
            sr,
            pointLabel(point),
            pointValue(point),
            pointKey(point),
          ]);
        });
      });
      return rows;
    },
    [pointValue],
  );

  const pointLabel = useCallback(
    (point: Point): string => {
      if (point.label) return point.label;
      if (point.f) {
        const def = DEF_BY_ID[point.f];
        return def ? def.label || def.id : point.f;
      }
      return "";
    },
    [DEF_BY_ID],
  );

  const downloadJSONFallback = useCallback((data: Record<string, unknown>) => {
    const exportObj = {
      claimNo: claimNoRef.current || "UNASSIGNED",
      exportedAt: new Date().toISOString(),
      data,
    };
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `survey_${(claimNoRef.current || "UNASSIGNED").replace(/[^a-zA-Z0-9-]/g, "_")}_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, []);

  const downloadExcel = useCallback(async () => {
    persistDraft();
    const data = collectFormData();
    try {
      await loadXLSX();
      const X = (window as unknown as { XLSX: unknown }).XLSX as any;
      const wb = X.utils.book_new();
      const flaggedText =
        progress.flaggedTotal > 0
          ? `⚠ ${progress.flaggedTotal} item${progress.flaggedTotal > 1 ? "s" : ""} need attention`
          : "None";
      const summaryRows = [
        ["SurveyMaster — Engineering Survey Field Data"],
        [],
        ["Claim No.", claimNoRef.current || "UNASSIGNED"],
        ["Exported on", new Date().toLocaleString("en-IN")],
        [
          "Overall completion",
          `${progress.pct}% complete · ${progress.filledAll}/${progress.totalAll} points`,
        ],
        ["Items needing attention", flaggedText],
        [],
        [
          "To re-import: fill in the Description column of the Basic/Advanced sheets and",
        ],
        [
          'use "Upload" next to "Export Excel" in this tool. Do not edit the Ref ID column.',
        ],
      ];
      const summaryWs = X.utils.aoa_to_sheet(summaryRows);
      summaryWs["!cols"] = [{ wch: 34 }, { wch: 44 }];
      X.utils.book_append_sheet(wb, summaryWs, "Summary");

      const header = ["Sr.", "Event", "Description", "Ref ID (do not edit)"];
      const basicRows = [header, ...buildSheetRows("basic", basicFields)];
      const basicWs = X.utils.aoa_to_sheet(basicRows);
      basicWs["!cols"] = [{ wch: 5 }, { wch: 40 }, { wch: 55 }, { wch: 20 }];
      X.utils.book_append_sheet(wb, basicWs, "Basic (50)");

      const advRows = [header, ...buildSheetRows("advanced", advancedFields)];
      const advWs = X.utils.aoa_to_sheet(advRows);
      advWs["!cols"] = [{ wch: 5 }, { wch: 40 }, { wch: 55 }, { wch: 20 }];
      X.utils.book_append_sheet(wb, advWs, "Advanced (48)");

      const filename = `SurveyMaster_${(claimNoRef.current || "UNASSIGNED").replace(/[^a-zA-Z0-9-]/g, "_")}_${Date.now()}.xlsx`;
      X.writeFile(wb, filename);
      showToast("⬇ Survey exported as Excel", "success");
    } catch (err) {
      showToast(
        "⚠️ Excel library unavailable (no internet) — exported JSON instead",
        "error",
      );
      downloadJSONFallback(data);
    }
  }, [
    persistDraft,
    collectFormData,
    buildSheetRows,
    downloadJSONFallback,
    progress,
    showToast,
  ]);

  const setToggleValueByField = useCallback(
    (
      fieldId: string,
      rawValue: unknown,
      next: FieldValues,
      _status: Record<string, "edited" | "saved">,
    ) => {
      const groupVal = next[fieldId];
      if (!groupVal || !rawValue) return;
      const norm = String(rawValue).trim().toLowerCase();
      const def = DEF_BY_ID[fieldId];
      const opt = (def?.options || []).find((o) => o.toLowerCase() === norm);
      if (opt) next[fieldId] = opt;
    },
    [DEF_BY_ID],
  );

  const setCheckboxValueByField = useCallback(
    (
      fieldId: string,
      checked: boolean,
      detail: string,
      next: FieldValues,
      status: Record<string, "edited" | "saved">,
    ) => {
      next[fieldId + "_check"] = checked;
      if (checked && detail) {
        next[fieldId] = detail;
        status[fieldId] = "saved";
      }
    },
    [],
  );

  const setPlainValueByField = useCallback(
    (
      fieldId: string,
      rawValue: unknown,
      next: FieldValues,
      status: Record<string, "edited" | "saved">,
    ) => {
      if (rawValue === undefined || rawValue === null || rawValue === "")
        return;
      let val = String(rawValue);
      const def = DEF_BY_ID[fieldId];
      if (def && (def.type === "date" || def.type === "datetime-local"))
        val = normalizeDateForInput(val, def.type);
      if (def && def.type === "select") {
        const opt = (def.options || []).find(
          (o) => o.toLowerCase() === val.trim().toLowerCase(),
        );
        if (opt) val = opt;
      }
      next[fieldId] = val;
      status[fieldId] = "saved";
    },
    [DEF_BY_ID],
  );

  const applyGroupValue = useCallback(
    (
      point: Point,
      rawVal: string,
      next: FieldValues,
      status: Record<string, "edited" | "saved">,
    ) => {
      if (!rawVal) return;
      if (point.g && point.g.includes("B43")) {
        const parts = rawVal.split(" | Detail: ");
        if (parts[0])
          setToggleValueByField("B43", parts[0].trim(), next, status);
        if (parts[1])
          setPlainValueByField("B43D", parts[1].trim(), next, status);
        return;
      }
      if (!point.g) return;
      rawVal.split(" | ").forEach((seg) => {
        const idx = seg.indexOf(": ");
        if (idx === -1) return;
        const label = seg.slice(0, idx).trim();
        const val = seg.slice(idx + 2).trim();
        const subId = point.g!.find((id) => {
          const d = DEF_BY_ID[id];
          return d && d.label === label;
        });
        if (subId && val) setPlainValueByField(subId, val, next, status);
      });
    },
    [DEF_BY_ID, setPlainValueByField, setToggleValueByField],
  );

  const applyPointValue = useCallback(
    (
      point: Point,
      rawVal: string,
      next: FieldValues,
      status: Record<string, "edited" | "saved">,
    ) => {
      if (point.f) {
        const def = DEF_BY_ID[point.f];
        if (!def) return;
        if (def.type === "toggle") {
          setToggleValueByField(def.id, rawVal, next, status);
          return;
        }
        if (def.type === "checkbox_detail") {
          const parts = rawVal.split(" | Detail: ");
          const checked = /^yes$/i.test(parts[0].trim());
          setCheckboxValueByField(
            def.id,
            checked,
            checked ? (parts[1] || "").trim() : "",
            next,
            status,
          );
          return;
        }
        setPlainValueByField(def.id, rawVal, next, status);
        return;
      }
      if (point.g) applyGroupValue(point, rawVal, next, status);
    },
    [
      DEF_BY_ID,
      setCheckboxValueByField,
      setPlainValueByField,
      setToggleValueByField,
      applyGroupValue,
    ],
  );

  const POINT_BY_KEY = useMemo(() => {
    const m: Record<
      string,
      { stage: string; sectionNum: string; point: Point }
    > = {};
    Object.entries(SECTION_POINTS).forEach(([stageSec, points]) => {
      const dashIdx = stageSec.indexOf("-");
      const secStage = stageSec.slice(0, dashIdx);
      const sectionNum = stageSec.slice(dashIdx + 1);
      points.forEach((point) => {
        m[pointKey(point)] = { stage: secStage, sectionNum, point };
      });
    });
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleExcelUpload = useCallback(
    (file: File | null) => {
      if (!file) return;
      loadXLSX()
        .then(() => {
          if (
            !window.confirm(
              "Importing this file will overwrite current entries with the values found in it. Continue?",
            )
          )
            return;
          const reader = new FileReader();
          reader.onload = (e) => {
            try {
              const X = (window as unknown as { XLSX: unknown }).XLSX as any;
              const wbData = new Uint8Array(e.target!.result as ArrayBuffer);
              const wb = X.read(wbData, { type: "array" });
              const findSheet = (needle: string) =>
                wb.SheetNames.find((n: string) =>
                  n.toLowerCase().startsWith(needle),
                );
              const sheetNames = [
                findSheet("basic"),
                findSheet("advanced"),
              ].filter(Boolean) as string[];
              if (sheetNames.length === 0) {
                showToast(
                  "⚠️ Could not find Basic/Advanced sheets in that file",
                  "error",
                );
                return;
              }
              let matched = 0,
                total = 0;
              const tableBuffers: Record<string, Record<number, string[]>> = {};
              const nextValues: FieldValues = { ...valuesRef.current };
              const nextTables: TableValues = { ...tablesRef.current };
              const nextStatus: Record<string, "edited" | "saved"> = {};
              sheetNames.forEach((sheetName) => {
                const sheet = wb.Sheets[sheetName];
                const rows = X.utils.sheet_to_json(sheet, {
                  header: 1,
                  raw: false,
                  defval: "",
                }) as unknown[][];
                rows.forEach((row) => {
                  const key = row[3] as string;
                  if (!key || !POINT_BY_KEY[key]) return;
                  total++;
                  const { point } = POINT_BY_KEY[key];
                  const rawVal = row[2];
                  if (
                    rawVal === undefined ||
                    rawVal === null ||
                    String(rawVal).trim() === "" ||
                    rawVal === "—"
                  )
                    return;
                  if (point.t) {
                    const [rowsId, colIdx] = point.t;
                    if (!tableBuffers[rowsId]) tableBuffers[rowsId] = {};
                    tableBuffers[rowsId][colIdx] = String(rawVal)
                      .split(";")
                      .map((s) => s.trim())
                      .filter(Boolean);
                    matched++;
                    return;
                  }
                  applyPointValue(
                    point,
                    String(rawVal),
                    nextValues,
                    nextStatus,
                  );
                  matched++;
                });
              });
              Object.entries(tableBuffers).forEach(([rowsId, cols]) => {
                const maxLen = Math.max(
                  0,
                  ...Object.values(cols).map((a) => a.length),
                );
                if (maxLen === 0) return;
                const tableRows: string[][] = [];
                for (let i = 0; i < maxLen; i++) {
                  const row: string[] = [];
                  Object.entries(cols).forEach(([, arr]) => {
                    row.push(arr[i] || "");
                  });
                  tableRows.push(row);
                }
                nextTables[rowsId] = tableRows;
              });
              setValues(nextValues);
              setTables(nextTables);
              setFieldStatus((prev) => ({ ...prev, ...nextStatus }));
              persistDraft();
              showToast(
                `📤 Imported ${matched} of ${total} points from Excel`,
                "success",
              );
            } catch (err) {
              showToast(
                "⚠️ Could not read that file — please upload the exact file exported from this tool",
                "error",
              );
            }
          };
          reader.readAsArrayBuffer(file);
        })
        .catch(() => {
          showToast(
            "⚠️ Excel library unavailable — check your internet connection and try again",
            "error",
          );
        });
    },
    [POINT_BY_KEY, applyPointValue, persistDraft, showToast],
  );

  /* ---------------- submit ---------------- */
  const getMissingRequired = useCallback(() => {
    return REQUIRED_DEFS.filter((def) => !isFieldFilled(def));
  }, [REQUIRED_DEFS, isFieldFilled]);

  const submitForm = useCallback(async () => {
    persistDraft();
    const missing = getMissingRequired();
    if (missing.length > 0) {
      showToast(
        `⚠️ ${missing.length} required field${missing.length > 1 ? "s" : ""} still empty — starting with "${missing[0].label}"`,
        "error",
      );
      jumpToField(missing[0].id);
      return;
    }
    downloadExcel();

    const token = getSyncToken();
    if (syncEnabled() && token) {
      try {
        const res = await fetch(apiUrl(`/api/field-surveys/${token}/submit`), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: collectFormData() }),
        });
        if (res.ok) {
          localStorage.removeItem(pendingSyncKeyFor(claimNoRef.current));
          updateSyncStatusUI("synced");
          showToast("✅ Submitted and sent to your server", "success");
          return;
        }
        throw new Error("submit rejected");
      } catch (err) {
        localStorage.setItem(pendingSyncKeyFor(claimNoRef.current), "1");
        updateSyncStatusUI("pending");
        showToast(
          "📶 Saved on this device — will send automatically once you have signal",
          "error",
        );
        return;
      }
    }
    showToast(
      "✅ Survey submitted successfully! Excel downloaded to this device.",
      "success",
    );
  }, [
    persistDraft,
    getMissingRequired,
    jumpToField,
    downloadExcel,
    getSyncToken,
    updateSyncStatusUI,
    collectFormData,
    showToast,
  ]);

  /* ---------------- share ---------------- */
  const buildShareLink = useCallback(async (): Promise<string> => {
    const claim = claimNoRef.current.trim() || "UNASSIGNED";

    // IMPORTANT:
    // Keep ALL existing query parameters so the shared link
    // continues to identify the exact survey.
    const createShareUrl = (token: string) => {
      const u = new URL(window.location.href);

      u.searchParams.set("claim", claim);
      u.searchParams.set("token", token);

      // Identify exactly which Engineering page should open.
      u.searchParams.set("sharedTab", "field-survey");
      u.searchParams.set("nonMotorType", "liability");
      u.searchParams.set("type", "engineering");

      return u.toString();
    };

    if (syncEnabled()) {
      const existingToken = getSyncToken();

      if (existingToken) {
        return createShareUrl(existingToken);
      }

      try {
        const res = await fetch(apiUrl("/api/field-surveys"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            claimNo: claim,
            stage: stageRef.current,
          }),
        });

        if (res.ok) {
          const body = (await res.json()) as {
            token?: string;
            url?: string;
          };

          if (body.token) {
            setSyncToken(body.token);
          }

          // IMPORTANT:
          // Do NOT blindly return body.url because the backend URL
          // may not contain our tab information.
          return createShareUrl(body.token || "");
        }
      } catch (err) {
        console.warn(
          "[EngineeringFieldSurvey] Backend share-link generation failed, using local link.",
          err,
        );
      }
    }

    const token = btoa(`${claim}|${Date.now()}`).replace(/=/g, "");

    return createShareUrl(token);
  }, [getSyncToken, setSyncToken]);
  const openShareModal = useCallback(async () => {
    setShareOpen(true);
    setShareLink("Generating link…");
    setShareQr("");
    const claim = claimNoRef.current.trim();
    setShareClaimLabel(claim ? `claim ${claim}` : "this survey");
    setShareStatusLine(
      syncEnabled()
        ? "Link is tied to this claim and syncs through your server."
        : "Link is tied to this claim and stage on this device.",
    );
    try {
      const existingDraft = localStorage.getItem(
        storageKeyFor(claimNoRef.current),
      );
      const hasData =
        existingDraft &&
        Object.keys(JSON.parse(existingDraft)).some((k) => !k.startsWith("_"));
      setShareDraftNotice(!!hasData);
    } catch (e) {
      setShareDraftNotice(false);
    }
    const link = await buildShareLink();
    setShareLink(link);
    setShareQr(
      `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(link)}`,
    );
  }, [buildShareLink]);

  const [shareClaimLabel, setShareClaimLabel] = useState("this survey");
  const [shareStatusLine, setShareStatusLine] = useState("");

  const closeShareModal = useCallback(() => {
    setShareOpen(false);
  }, []);

  const copyShareLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      showToast("🔗 Link copied", "success");
    } catch (err) {
      const input = document.getElementById(
        "shareLinkInput",
      ) as HTMLInputElement | null;
      if (input) {
        input.select();
        document.execCommand("copy");
      }
      showToast("🔗 Link copied", "success");
    }
  }, [shareLink, showToast]);

  /* ---------------- report button ---------------- */ //abhi
  const openReport = useCallback(() => {
    const claim = (claimNoRef.current || claimNo).trim();

    if (!claim) {
      showToast("⚠️ Claim reference is not available", "error");
      return;
    }

    // Save latest survey data
    persistDraft(claim);

    // Open report on the SAME PAGE
    setReportOpen(true);
  }, [persistDraft, claimNo, showToast]);

  useEffect(() => {
    if (!reportOpen) return;

    const frame = reportFrameRef.current;
    const claim = (claimNoRef.current || claimNo).trim();

    if (!frame) return;

    const handleLoad = () => {
      try {
        const reportDocument = frame.contentDocument;

        if (!reportDocument) return;

        const input = reportDocument.getElementById(
          "claimInput",
        ) as HTMLInputElement | null;

        if (input) {
          input.value = claim;
        }

        const reportWindow = frame.contentWindow;

        if (
          reportWindow &&
          typeof (reportWindow as any).loadClaim === "function"
        ) {
          (reportWindow as any).loadClaim();
        }
      } catch (error) {
        console.error(
          "[EngineeringFieldSurvey] Failed to load General Information report:",
          error,
        );
      }
    };

    frame.addEventListener("load", handleLoad);

    return () => {
      frame.removeEventListener("load", handleLoad);
    };
  }, [reportOpen, claimNo]); //abhi

  /* ---------------- mount: init ---------------- */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const claimParam = params.get("claim");
    let claim = claimNoRef.current;
    let token: string | null = null;
    if (claimParam) {
      claim = claimParam;
      try {
        localStorage.setItem("sm_lastClaim", claim);
      } catch (e) {
        /* ignore */
      }
      openedViaShareLink.current = true;
      token = params.get("token");
      if (token) {
        try {
          localStorage.setItem(syncTokenKeyFor(claim), token);
        } catch (e) {
          /* ignore */
        }
      }
    }
    claimNoRef.current = claim;
    setClaimNo(claim);
    loadDraft(claim);
    readyRef.current = true;
    if (openedViaShareLink.current) {
      showToast(
        `📋 Opened via shared link — ${claim ? "claim " + claim : "this survey"} loaded`,
        "success",
      );
    }
    if (syncEnabled() && getSyncToken()) {
      updateSyncStatusUI(
        localStorage.getItem(pendingSyncKeyFor(claim)) ? "pending" : "synced",
      );
      fetchServerDraft();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------- keyboard + lifecycle effects ---------------- */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        persistDraft();
        showToast("💾 Saved", "success");
      }
      if (e.key === "Escape") closeShareModal();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [persistDraft, showToast, closeShareModal]);

  useEffect(() => {
    const flush = () => {
      if (saveTimer.current) persistDraft();
    };
    window.addEventListener("beforeunload", flush);
    return () => window.removeEventListener("beforeunload", flush);
  }, [persistDraft]);

  useEffect(() => {
    const iv = window.setInterval(() => autoSave(), 30000);
    return () => window.clearInterval(iv);
  }, [autoSave]);

  useEffect(() => {
    const onOnline = () => {
      if (
        syncEnabled() &&
        getSyncToken() &&
        localStorage.getItem(pendingSyncKeyFor(claimNoRef.current))
      ) {
        attemptRemoteSync(collectFormData());
      }
    };
    const onOffline = () => updateSyncStatusUI("offline");
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [getSyncToken, attemptRemoteSync, collectFormData, updateSyncStatusUI]);

  /* ---------------- render helpers ---------------- */
  const setRef = useCallback((id: string, el: HTMLElement | null) => {
    if (el) fieldRefs.current[id] = el;
  }, []);

  const renderSection = (
    sectionNum: string,
    section: SectionCfg,
    secStage: "basic" | "advanced",
  ) => {
    const secId = `${secStage}-${sectionNum}`;
    const open = openSections.includes(secId);
    const { filled, total } = countSectionPoints(secStage, sectionNum);
    const pct = total > 0 ? filled / total : 0;
    const complete = pct === 1 && total > 0;
    const defs = ALL_DEFS.filter(
      (d) =>
        d.stage === secStage && String(d.sectionNum) === String(sectionNum),
    );
    const flagCount = defs.filter((d) => getSentimentState(d) === "bad").length;

    /* group inline-row fields (e.g. Bill number/Date/Value/Tax/Total) exactly like the source */
    const inlineGroups: Record<string, FieldDef[]> = {};
    section.subsections.forEach((sub) => {
      sub.fields.forEach((f) => {
        if (f.type === "dynamic_table") return;
        if (f.inlineRow) {
          if (!inlineGroups[f.inlineRow]) inlineGroups[f.inlineRow] = [];
          inlineGroups[f.inlineRow].push(f);
        }
      });
    });

    const renderField = (f: FieldDef, keyPrefix: string) => {
      const hidden = hiddenFields.has(f.id);
      const wrapperCls =
        "field" + (f.fullWidth ? " full-width" : "") + (f.wide ? " wide" : "");
      const value = values[f.id] ?? "";
      const checked = values[f.id + "_check"] === true;
      const status = fieldStatus[f.id] ?? null;
      const totalValue =
        f.id === "B12_total"
          ? computeTotalValue("B12_val", "B12_tax")
          : f.id === "B34_total"
            ? computeTotalValue("B34_amt", "B34_tax")
            : "";
      return (
        <div
          key={keyPrefix + f.id}
          className={wrapperCls}
          data-field-id={f.id}
          ref={(el) => setRef(f.id, el)}
          style={hidden ? { display: "none" } : undefined}
        >
          <FieldRenderer
            def={f}
            value={value}
            checked={checked}
            status={status}
            visible={!hidden}
            total={totalValue}
            recording={recordingField === f.id}
            readOnly={readOnly}
            onValue={handleValue}
            onToggle={handleToggle}
            onCheck={handleCheck}
            onVoice={handleVoice}
            onGeo={handleGeo}
            onMoneyFocus={(e) => handleMoneyFocus(f.id, e)}
            onMoneyBlur={(e) => handleMoneyBlur(f.id, e)}
            onTextareaGrow={handleTextareaGrow}
            setRef={setRef}
          />
        </div>
      );
    };

    return (
      <div
        key={secId}
        className={
          "accordion-item" +
          (open ? " open" : "") +
          (complete ? " complete" : "")
        }
        data-section={sectionNum}
        data-stage={secStage}
      >
        <div className="accordion-header" onClick={() => toggleSection(secId)}>
          <div
            className={
              "completion-ring" +
              (complete ? " done" : pct > 0 ? " partial" : "")
            }
          >
            {complete ? "✓" : pct > 0 ? Math.round(pct * 100) + "%" : "●"}
          </div>
          <span className="section-title">
            <span className="section-num">{sectionNum}.</span> {section.title}
          </span>
          <span className={"flag-badge" + (flagCount > 0 ? " show" : "")}>
            {flagCount > 0 ? `⚠ ${flagCount} to review` : ""}
          </span>
          <span className="section-fraction">
            {filled}/{total}
          </span>
          <span className="chevron">▼</span>
        </div>
        <div className="accordion-body">
          <div className="fields-grid">
            {section.subsections.map((sub) => (
              <Fragment key={sub.label}>
                <div className="subsection-label">{sub.label}</div>
                {sub.fields.map((f) => {
                  if (f.type === "dynamic_table") {
                    return (
                      <div key={f.rowsId} className="field full-width">
                        <DynamicTable
                          rowsId={f.rowsId || ""}
                          columns={f.columns || []}
                          rows={tables[f.rowsId || ""] || []}
                          readOnly={readOnly}
                          onRows={(rid, r) =>
                            setTables((prev) => ({ ...prev, [rid]: r }))
                          }
                        />
                      </div>
                    );
                  }
                  if (f.inlineRow) return null;
                  return renderField(f, "f");
                })}
              </Fragment>
            ))}
            {Object.values(inlineGroups)
              .filter((g) => g.length >= 2)
              .map((group, gi) => (
                <div key={"inline-" + gi} className="field full-width">
                  <div className="inline-row">
                    {group.map((f) => (
                      <div key={f.id} className="inline-cell">
                        <label style={{ fontSize: "12px" }}>{f.label}</label>
                        {renderField(f, "i")}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            <div className="field full-width remarks-field">
              <label>📝 Remarks / Findings</label>
              <div className="textarea-wrap">
                <textarea
                  data-field={`remarks-${secStage}-${sectionNum}`}
                  rows={2}
                  placeholder="Any additional observations..."
                  readOnly={readOnly}
                  value={String(
                    values[`remarks-${secStage}-${sectionNum}`] ?? "",
                  )}
                  onChange={(e) => {
                    handleValue(
                      `remarks-${secStage}-${sectionNum}`,
                      e.target.value,
                    );
                    handleTextareaGrow(e.target);
                  }}
                />
                <button
                  type="button"
                  className={
                    "mic-btn" +
                    (recordingField === `remarks-${secStage}-${sectionNum}`
                      ? " recording"
                      : "")
                  }
                  title="Dictate"
                  onClick={() =>
                    handleVoice(`remarks-${secStage}-${sectionNum}`)
                  }
                >
                  🎤
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const syncBadgeVisible =
    syncEnabled() && !!getSyncToken() && syncStatus !== null;

  /* __PART_D__ */

  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const [savedAt, setSavedAt] = useState("");

  /* close the search dropdown on any outside click */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".search-wrap"))
        setSearchShow(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const manifestPct = manifestRows.totalAll
    ? Math.round((manifestRows.filledAll / manifestRows.totalAll) * 100)
    : 0;
  if (reportOpen) {
    //abhi
    return (
      <>
        <button
          type="button"
          onClick={() => setReportOpen(false)}
          style={{
            position: "fixed",
            top: "70px",
            left: "15px",
            zIndex: 100000,
            padding: "10px 18px",
            border: "none",
            borderRadius: "6px",
            background: "#1f2937",
            color: "#fff",
            fontSize: "15px",
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
          }}
        >
          ← Back
        </button>

        <iframe
          ref={reportFrameRef}
          title="General Information Report"
          srcDoc={generalInfoHtml}
          style={{
            position: "fixed",
            inset: 0,
            width: "100%",
            height: "100%",
            border: "none",
            background: "#fff",
            zIndex: 99999,
          }}
        />
      </>
    );
  } //abhi
  return (
    <>
      <style id="engineering-field-survey-styles">{STYLE_CSS}</style>

      {/* ========== NAVBAR ========== */}
      <nav className="navbar">
        <div className="nav-left">
          <span className="brand-mark">SurveyMaster</span>
          <div className="claim-badge-wrap">
            <span className="claim-label">Ref:</span>
            <input
              id="claimNoInput"
              className="claim-input"
              placeholder="Enter claim no."
              spellCheck={false}
              autoComplete="off"
              value={claimNo}
              onChange={(e) => setClaimNo(e.target.value)}
              onBlur={(e) => switchClaim(e.target.value)}
            />
          </div>
        </div>
        <div className="nav-right" id="stageTabs">
          <button
            className="share-icon-btn"
            id="reportIconBtn"
            title="Open General Information report (print/PDF)"
            aria-label="Open General Information report"
            onClick={openReport}
          >
            📄
          </button>
          <button
            className="share-icon-btn"
            id="shareIconBtn"
            title="Share field link with surveyor"
            aria-label="Share survey link"
            onClick={openShareModal}
          >
            🔗
          </button>
          <div className="nav-divider" />
          <button
            className={"stage-btn" + (stage === "basic" ? " active" : "")}
            data-stage="basic"
            data-short="Basic"
            onClick={() => switchStage("basic")}
          >
            <span className="icon">📋</span>
            <span className="label-text">Basic</span>
            <span className="stage-count" id="basicStageCount">
              {progress.filledBasic}/{progress.totalBasic}
            </span>
          </button>
          <button
            className={"stage-btn" + (stage === "advanced" ? " active" : "")}
            data-stage="advanced"
            data-short="Adv"
            onClick={() => switchStage("advanced")}
          >
            <span className="icon">🔬</span>
            <span className="label-text">Advanced</span>
            <span className="stage-count" id="advStageCount">
              {progress.filledAdv}/{progress.totalAdv}
            </span>
          </button>
        </div>
      </nav>

      {/* ========== SHARE MODAL ========== */}
      <ShareModal
        open={shareOpen}
        link={shareLink}
        qrSrc={shareQr}
        claimLabel={shareClaimLabel}
        statusLine={shareStatusLine}
        draftNotice={shareDraftNotice}
        onClose={closeShareModal}
        onCopy={copyShareLink}
        onWa={() =>
          window.open(
            `https://wa.me/?text=${encodeURIComponent("SurveyMaster field survey — please fill from site: " + shareLink)}`,
            "_blank",
          )
        }
        onSms={() =>
          window.open(
            `sms:?body=${encodeURIComponent("SurveyMaster field survey: " + shareLink)}`,
            "_blank",
          )
        }
        onEmail={() =>
          window.open(
            `mailto:?subject=${encodeURIComponent("Field survey for claim " + (claimNo || ""))}&body=${encodeURIComponent("Please complete the field survey using this link: " + shareLink)}`,
            "_blank",
          )
        }
      />

      {/* ========== TOAST CONTAINER ========== */}
      <ToastStack toasts={toasts} />

      {/* ========== WORKSPACE (main content + Field Manifest) ========== */}
      <div className="workspace">
        <div className="app">
          <div className="progress-bar-wrap">
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                id="overallProgressFill"
                style={{ width: progress.pct + "%" }}
              />
            </div>
            <span className="progress-bar-text" id="overallProgressText">
              {progress.pct}% complete · {progress.filledAll}/
              {progress.totalAll} points
            </span>
            <span
              className={
                "flag-badge global-flag" +
                (progress.flaggedTotal > 0 ? " show" : "")
              }
              id="globalFlagBadge"
            >
              {progress.flaggedTotal > 0
                ? `⚠ ${progress.flaggedTotal} item${progress.flaggedTotal > 1 ? "s" : ""} need attention`
                : ""}
            </span>
            <span className="required-legend">
              <span>
                <span className="required-mark">*</span>required to submit
              </span>
              <span>
                <span className="sentiment-dot good" />
                favorable
              </span>
              <span>
                <span className="sentiment-dot concern" />
                needs attention
              </span>
            </span>
          </div>

          <div
            id="basicAccordion"
            className="accordion-grid"
            style={{ display: stage === "basic" ? "block" : "none" }}
          >
            {Object.entries(basicFields).map(([num, sec]) =>
              renderSection(num, sec, "basic"),
            )}
          </div>

          <div
            className="tier-banner"
            id="advancedBanner"
            style={{ display: stage === "advanced" ? "block" : "none" }}
          >
            <strong>When to use this tier —</strong> complete these questions
            for high-value or technically complex machinery claims that call for
            deeper equipment history, technical measurements, liability/fraud
            review, or lab testing. Most routine claims only need the Basic
            tier.
          </div>
          <div
            id="advancedAccordion"
            className="accordion-grid"
            style={{ display: stage === "advanced" ? "block" : "none" }}
          >
            {Object.entries(advancedFields).map(([num, sec]) =>
              renderSection(num, sec, "advanced"),
            )}
          </div>
        </div>

        {/* RIGHT PANEL: FIELD MANIFEST */}
        <aside
          className={"manifest" + (manifestCollapsed ? " collapsed" : "")}
          id="manifestPanel"
          onClick={() => {
            if (manifestCollapsed) setManifestCollapsed(false);
          }}
        >
          <div
            className="manifest-strip"
            id="manifestStrip"
            title="Click to expand Field Manifest"
            role="button"
            tabIndex={0}
            aria-expanded={!manifestCollapsed}
            aria-label="Expand Field Manifest panel"
            onClick={() => setManifestCollapsed(false)}
            onKeyDown={(e) => {
              if (!readOnly && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                setManifestCollapsed(false);
              }
            }}
          >
            📋 FIELD MANIFEST
          </div>
          <div className="manifest-inner">
            <div className="manifest-hdr">
              <div className="manifest-hdr-text">
                <span id="manifestTitle">
                  📋 Field Manifest — {manifestRows.label} (
                  {manifestRows.totalAll})
                </span>
              </div>
              <div className="manifest-hdr-actions">
                <input
                  ref={uploadInputRef}
                  type="file"
                  id="manifestUploadInput"
                  accept=".xlsx,.xls"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    handleExcelUpload(e.target.files?.[0] ?? null);
                    e.target.value = "";
                  }}
                />
                <button
                  className="manifest-upload-btn"
                  id="manifestUploadBtn"
                  title="Upload a filled-in Excel manifest to auto-fill this survey"
                  onClick={() => uploadInputRef.current?.click()}
                >
                  📤 Upload
                </button>
                <button
                  className="manifest-export-btn"
                  id="manifestExportBtn"
                  title="Export the full manifest as Excel"
                  onClick={downloadExcel}
                >
                  📥 Excel
                </button>
                <button
                  className="manifest-toggle-btn"
                  id="manifestToggleBtn"
                  aria-expanded={!manifestCollapsed}
                  title={manifestCollapsed ? "Expand panel" : "Collapse panel"}
                  onClick={(e) => {
                    e.stopPropagation();
                    setManifestCollapsed((c) => !c);
                  }}
                >
                  {manifestCollapsed ? "▶ Expand" : "◀ Collapse"}
                </button>
              </div>
            </div>
            <div className="manifest-table-wrap" id="manifestTableWrap">
              <ManifestTable rows={manifestRows.rows} />
            </div>
            <div className="manifest-legend">
              <span>
                <i className="m-dot captured" />
                Captured
              </span>
              <span>
                <i className="m-dot saved" />
                Saved to record
              </span>
            </div>
            <div className="manifest-count" id="manifestCountText">
              {manifestRows.filledAll}/{manifestRows.totalAll} captured
            </div>
            <div className="manifest-progress-track">
              <div
                className="manifest-progress-fill"
                id="manifestProgressFill"
                style={{ width: manifestPct + "%" }}
              />
            </div>
          </div>
        </aside>
      </div>

      {/* ========== FOOTER ========== */}
      <div className="footer-bar">
        <div className="footer-left">
          <div className="search-wrap footer-search">
            <input
              id="fieldSearch"
              placeholder="🔍 Jump to a field…"
              autoComplete="off"
              value={searchQ}
              onChange={(e) => {
                setSearchQ(e.target.value);
                setSearchShow(e.target.value.trim().length >= 2);
              }}
            />
            <div
              className={
                "search-results" +
                (searchShow && searchQ.trim().length >= 2 ? " show" : "")
              }
              id="searchResults"
            >
              {searchResults.length === 0 && searchQ.trim().length >= 2 ? (
                <div className="search-empty">No matching fields</div>
              ) : (
                searchResults.map((m) => (
                  <div
                    key={m.id}
                    className="search-result-item"
                    onClick={() => {
                      jumpToField(m.id);
                      setSearchShow(false);
                      setSearchQ("");
                    }}
                  >
                    <span>{m.label}</span>
                    <span className="search-result-tag">
                      {m.stage === "basic" ? "Basic" : "Advanced"} · Sec{" "}
                      {m.sectionNum}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
          <button
            className="ctrl-btn"
            title="Expand all sections"
            onClick={() => toggleAllAccordion(true)}
          >
            ▼ <span className="ctrl-btn-label">Expand</span>
          </button>
          <button
            className="ctrl-btn"
            title="Collapse all sections"
            onClick={() => toggleAllAccordion(false)}
          >
            ▲ <span className="ctrl-btn-label">Collapse</span>
          </button>
        </div>
        <div className="footer-right">
          <span
            className={
              "save-badge" + (saveStatus === "saving" ? " state-saving" : "")
            }
            id="saveIndicator"
          >
            <span className="dot" />{" "}
            {saveStatus === "saving" ? "Saving…" : `Saved at ${savedAt || "—"}`}
          </span>
          <span
            className={"sync-badge " + (syncStatus || "")}
            id="syncStatusBadge"
            style={{ display: syncBadgeVisible ? "inline-flex" : "none" }}
          >
            {syncStatus === "synced"
              ? "☁️ Synced to server"
              : syncStatus === "pending"
                ? "☁️ Pending sync"
                : "☁️ Offline — will sync later"}
          </span>
          {!readOnly && (
            <button className="btn-primary" onClick={handleSaveForm}>
              ✅ Submit Survey
            </button>
          )}
        </div>
      </div>
      {/* Hidden Mount Container for generating the General Info report */}
      <div
        ref={reportMountRef}
        style={{
          position: "fixed",
          left: "-9999px",
          top: 0,
          width: "210mm",
          background: "#ffffff",
        }}
      />
    </>
  );
});

EngineeringFieldSurvey.displayName = "EngineeringFieldSurvey";
export default EngineeringFieldSurvey;

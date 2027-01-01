/* ============================================================================
   EngineeringConclusion.tsx
   ----------------------------------------------------------------------------
   Single-file, standalone React + TypeScript conversion of the Figma-generated
   "Marine Survey — Conclusion Report" page.

   This is a CONVERSION, not a redesign. It preserves the exact UI, layout,
   styling, spacing, colors, fonts, tables, buttons, responsive behaviour and
   100% of the existing functionality and interactions.

   Notes on the conversion approach
   - The original page relies on contenteditable rich-text editing and a
     DOM-measurement pagination engine. Those behaviours are preserved
     faithfully. React manages the application chrome (masthead, tab bar,
     bubble toolbar, settings/reference panels, action bar, toasts) via state,
     hooks and event handlers; the printable A4 document pages are built
     imperatively from a single source-of-truth state held in a ref (exactly
     like the original reads/writes its own live DOM).
   - All CSS is inlined below so the component is fully self-contained — no
     external stylesheet or HTML file, no iframe.
   - No new dependencies are introduced.

   Usage:
     import EngineeringConclusion from "./EngineeringConclusion";
     <EngineeringConclusion />
   ============================================================================ */

import { Fragment, useEffect, useRef, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import { miscReportService } from '../../services/misc-report-service';
import { API_BASE_URL } from '../../../api-constants/baseUrls';
import {
  miscSurveyWizardService
} from '../../services/misc-survey-wizard-service';
import { fireSurveyService } from '../../services/fire-survey-service';

import type {
  SaveConclusionRequest
} from '../../services/misc-survey-wizard-service';
/* ============================================================================
   STYLES — exact CSS from the Figma source, injected as one <style> block.
   ============================================================================ */
const STYLE_CSS = String.raw`/* ================================================================
   SURVEYMASTER v3 — MARINE CONCLUSION
   Pagination: per-paragraph blocks → pages fill completely, no blank gaps
   Orphan guard: section header never stranded at page bottom
   Disclosure: 4-bullet editable UL
   ================================================================ */
:root {
  --navy:       #152238;
  --navy-mid:   #1e3252;
  --navy-pale:  #2d4a70;
  --maroon:     #7c1f2b;
  --maroon-d:   #591319;
  --brass:      #b6863a;
  --brass-pale: #e7d3a7;
  --brass-tint: rgba(182,134,58,.10);
  --brass-glow: rgba(182,134,58,.45);
  --parchment:  #fbf8f1;
  --parch-dim:  #f3eee1;
  --cream:      #ece6d2;
  --border:     #cdc3a9;
  --border-s:   #e3dcc8;
  --ink:        #241d12;
  --slate:      #5b6472;
  --slate-p:    #8b93a0;
  --green:      #2f7a4f;
  --green-bg:   #e7f3ea;
  --red:        #a3312c;
  --red-bg:     #fbe9e8;
  --shadow:     0 2px 3px rgba(21,34,56,.06), 0 22px 52px -18px rgba(21,34,56,.28);
  --r:  6px;
  --rl: 10px;
}
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { background: var(--cream); font-family: 'Inter', system-ui, sans-serif; color: var(--ink); -webkit-font-smoothing: antialiased; }
button { font-family: inherit; cursor: pointer; }
::selection { background: var(--brass-glow); }
[contenteditable='true'] { -webkit-user-modify: read-write; }

/* ── MASTHEAD ────────────────────────────────────────── */
.mast {
  position: absolute;
  top: 130px;          /* yellow bar ke just niche */
  left: 0;
  right: 0;

  background: transparent;
  border: none;
  box-shadow: none;

  padding: 0;
  height: 0;

  display: flex;
  justify-content: flex-end;
  align-items: flex-start;

  z-index: 60;
  pointer-events: none;
}
.brand { display:flex; align-items:center; gap:11px; }
.brand-ico { width:32px; height:32px; color:var(--brass-pale); flex:none; }
.mast-r {
  position: absolute;
  right: 30px;
  top: 28px;

  display: flex;
  align-items: center;
  gap: 6px;

  background: linear-gradient(
    175deg,
    var(--navy) 0%,
    var(--navy-mid) 100%
  );

  padding: 6px 7px;

  border: 1px solid rgba(255,255,255,.15);
  border-bottom: 3px solid var(--brass);
  border-radius: 0 0 8px 8px;

  box-shadow: 0 5px 14px rgba(0,0,0,.25);

  pointer-events: auto;
}
.icon-btn {
  display:inline-flex; align-items:center; justify-content:center;
  width:32px; height:32px; flex:none; border-radius:8px;
  background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.14);
  color:#dde4f5; transition:all .12s;
}
.icon-btn svg { width:16px; height:16px; }
.icon-btn:hover { background:rgba(255,255,255,.16); color:#fff; border-color:rgba(255,255,255,.22); }
.icon-btn.active { background:var(--brass); border-color:var(--brass); color:#241a08; }
.gear-wrap { position:relative; }
.gear-panel {
  position:absolute; top:calc(100% + 9px); right:0; width:296px; max-height:min(74vh,560px); overflow:auto;
  background:var(--navy-mid); border:1px solid var(--navy-pale); border-radius:var(--rl);
  box-shadow:0 16px 34px -8px rgba(0,0,0,.4); padding:12px 13px; display:none; z-index:120;
}
.gear-panel.open { display:block; }
.gear-panel-hd { font-size:10.5px; font-weight:700; letter-spacing:.5px; text-transform:uppercase; color:#dde4f5; margin-bottom:6px; }
.gear-panel-body { font-size:11.5px; line-height:1.55; color:#aabad6; }
.gear-sep { height:1px; background:rgba(255,255,255,.1); margin:12px 0; border:none; }
.mst-hint { font-size:10.5px; line-height:1.5; color:#8592ad; margin-bottom:9px; }
.mst-list { display:flex; flex-direction:column; gap:3px; }
.mst-row {
  display:flex; align-items:center; gap:7px; padding:6px 6px; border-radius:7px;
  background:rgba(255,255,255,.04); border:1px solid transparent;
}
.mst-row.active { border-color:var(--brass); background:rgba(182,134,58,.12); }
.mst-radio {
  width:15px; height:15px; border-radius:50%; border:1.5px solid #7c88a6; flex:none; cursor:pointer;
  display:flex; align-items:center; justify-content:center; background:transparent;
}
.mst-radio.on { border-color:var(--brass); }
.mst-radio.on::after { content:''; width:7px; height:7px; border-radius:50%; background:var(--brass); }
.mst-name { flex:1; min-width:0; font-size:12px; color:#eef1f9; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.mst-use {
  flex:none; font-size:10px; font-weight:700; letter-spacing:.2px; padding:4px 8px; border-radius:6px;
  background:rgba(255,255,255,.1); border:1px solid rgba(255,255,255,.16); color:#dde4f5;
}
.mst-use:hover { background:var(--brass); border-color:var(--brass); color:#241a08; }
.mst-del {
  flex:none; width:22px; height:22px; border-radius:6px; background:transparent; border:none;
  color:#8592ad; font-size:14px; display:flex; align-items:center; justify-content:center;
}
.mst-del:hover { background:rgba(220,90,80,.18); color:#f2a6a1; }
.mst-savebar { display:flex; gap:6px; margin-top:9px; }
.mst-input {
  flex:1; min-width:0; background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.16); border-radius:6px;
  padding:6px 8px; font-size:11.5px; color:#fff; outline:none;
}
.mst-input::placeholder { color:#7c88a6; }
.mst-input:focus { border-color:var(--brass); }
.mst-save { flex:none; font-size:11px; font-weight:700; padding:6px 10px; border-radius:6px; background:var(--brass); border:1px solid var(--brass); color:#241a08; }
.mst-save:hover { background:#9e7028; }
.mst-save:disabled { opacity:.5; cursor:default; }
.mbadge {
  display:inline-flex; align-items:center; gap:5px;
  background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.14);
  padding:4px 10px; border-radius:99px;
  font-size:10.5px; font-weight:600; letter-spacing:.4px; text-transform:uppercase; color:#dde4f5;
}
.mbadge .dot { width:6px; height:6px; border-radius:50%; background:var(--brass-pale); flex:none; transition:background .3s; }
.mbadge.dirty .dot { background:#f5a623; animation:blink 1.5s ease-in-out infinite; }
@keyframes blink { 0%,100%{opacity:1}50%{opacity:.3} }

.ref-wrap { position:relative; display:flex; align-items:center; gap:2px; background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.14); border-radius:99px; padding:2px 4px 2px 12px; transition:border-color .15s,background .15s; }
.ref-wrap:focus-within { border-color:var(--brass); background:rgba(255,255,255,.13); }
.ref-lbl { font-size:10.5px; font-weight:600; letter-spacing:.4px; text-transform:uppercase; color:#9fb0d0; flex:none; }
.ref-input { background:transparent; border:none; outline:none; color:#fff; font-family:'JetBrains Mono',monospace; font-size:11.5px; font-weight:600; width:130px; padding:5px 3px; letter-spacing:.2px; }
.ref-input::placeholder { color:#8592ad; font-family:'Inter'; font-weight:500; letter-spacing:0; }
.ref-caret { background:transparent; border:none; color:#9fb0d0; width:22px; height:22px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:9px; flex:none; }
.ref-caret:hover { background:rgba(255,255,255,.14); color:#fff; }
.ref-panel { position:absolute; top:calc(100% + 9px); right:0; width:260px; max-height:280px; overflow:auto;
  background:var(--navy-mid); border:1px solid var(--navy-pale); border-radius:var(--rl);
  box-shadow:0 16px 34px -8px rgba(0,0,0,.4); padding:6px; display:none; z-index:120; }
.ref-panel.open { display:block; }
.ref-panel-hd { font-size:9.5px; font-weight:700; letter-spacing:.6px; text-transform:uppercase; color:#8592ad; padding:6px 8px 4px; }
.ref-row { display:flex; justify-content:space-between; align-items:center; gap:10px; padding:8px 9px; border-radius:6px; color:#dde4f5; font-size:12px; cursor:pointer; width:100%; border:none; background:transparent; text-align:left; }
.ref-row:hover { background:rgba(255,255,255,.09); }
.ref-row.cur { background:rgba(182,134,58,.16); }
.rr-ref { font-family:'JetBrains Mono',monospace; font-weight:600; }
.rr-at  { font-size:9.5px; color:#8592ad; flex:none; }
.ref-empty { padding:14px 10px; font-size:11.5px; color:#8592ad; text-align:center; line-height:1.4; }

/* ── TAB BAR ─────────────────────────────────────────── */
.tbar {
  background:var(--parch-dim); border-bottom:1px solid var(--border);
  padding:7px 22px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;
}
.tabs { display:flex; gap:3px; }
.tab { font-weight:600; font-size:11.5px; letter-spacing:.25px; padding:6px 13px; border-radius:var(--r); border:1px solid transparent; color:var(--slate); background:transparent; transition:all .12s; }
.tab.active { background:var(--maroon); color:#fff; box-shadow:0 3px 9px -3px rgba(124,31,43,.55); }
.tab.off    { color:var(--slate-p); cursor:not-allowed; }
.tbar-r { display:flex; gap:6px; }

/* ── BUTTONS ─────────────────────────────────────────── */
.btn { display:inline-flex; align-items:center; gap:6px; font-size:11.5px; font-weight:600; letter-spacing:.15px; padding:6px 12px; border-radius:var(--r); border:1px solid var(--border); background:#fff; color:var(--navy); transition:all .12s; cursor:pointer; }
.btn svg { width:13px; height:13px; flex:none; }
.btn:hover { border-color:var(--brass); color:var(--maroon-d); }
.btn:disabled { opacity:.55; cursor:default; }
.btn-g  { background:transparent; border-color:transparent; color:var(--slate); }
.btn-g:hover { background:rgba(0,0,0,.04); color:var(--navy); border-color:transparent; }
.btn-pr { background:var(--brass); border-color:var(--brass); color:#241a08; }
.btn-pr:hover { background:#9e7028; border-color:#9e7028; color:#fff; }
.btn-pr.save-cta {
  background: linear-gradient(135deg, #1fa855 0%, #137a3b 100%) !important;
  border: 2px solid #b9f3ce !important;
  color: #ffffff !important;
  font-weight: 800 !important;
  font-size: 12.5px !important;
  padding: 8px 20px !important;
  opacity: 1 !important;
  filter: none !important;
  box-shadow: 0 0 0 2px rgba(31,168,85,.28), 0 4px 14px rgba(0,0,0,.32) !important;
  text-shadow: 0 1px 1px rgba(0,0,0,.25);
}
.btn-pr.save-cta:hover { background: linear-gradient(135deg, #24bd60 0%, #168f45 100%) !important; border-color: #d8ffe6 !important; color:#fff !important; }
.btn-pr.save-cta:disabled { opacity: .85 !important; filter: none !important; cursor: wait; }
.btn-pr.save-cta svg { width: 15px !important; height: 15px !important; }
.btn-dk { background:var(--navy); border-color:var(--navy); color:#fff; }
.btn-dk:hover { background:var(--navy-mid); }
.btn-sm { padding:5px 10px; font-size:11px; }

/* ── FLOATING BUBBLE TOOLBAR ─────────────────────────── */
.bubble {
  position:fixed; z-index:200;
  background:var(--navy); border:1px solid var(--navy-pale);
  border-radius:var(--rl); padding:4px 5px;
  display:flex; align-items:center; gap:1px;
  box-shadow:0 6px 22px rgba(0,0,0,.28);
  pointer-events:none; opacity:0; transform:translateY(5px);
  transition:opacity .13s,transform .13s;
  user-select:none; white-space:nowrap;
}
.bubble.vis { pointer-events:all; opacity:1; transform:none; }
.bubble::after {
  content:''; position:absolute; bottom:-7px; left:50%; transform:translateX(-50%);
  border:7px solid transparent; border-bottom-width:0; border-top-color:var(--navy);
}
.bubble.flip::after { bottom:auto; top:-7px; border-top-width:0; border-bottom:7px solid var(--navy); }
.bsep { width:1px; height:18px; background:rgba(255,255,255,.13); margin:0 3px; }
.bb { width:27px; height:27px; display:inline-flex; align-items:center; justify-content:center; border-radius:5px; border:1px solid transparent; background:transparent; color:#ced6ec; }
.bb svg { width:13px; height:13px; pointer-events:none; }
.bb:hover { background:rgba(255,255,255,.1); color:#fff; }
.bb.on { background:var(--brass); color:#241a08; }

/* ── CANVAS ──────────────────────────────────────────── */
.canvas {
  background:radial-gradient(ellipse at top center,#e8e1cd 0%,var(--cream) 65%);
  padding:26px 16px 90px; min-height:72vh;
}
.doc-stack { display:flex; flex-direction:column; align-items:center; gap:26px; }
#docPages { gap:28px; }
.notice {
  width:210mm; max-width:100%;
  background:#fff; border:1px dashed var(--border); border-radius:var(--rl);
  padding:8px 14px; font-size:11.5px; color:var(--slate);
  display:flex; align-items:flex-start; gap:8px;
}
.notice svg { width:14px; height:14px; flex:none; margin-top:1px; color:var(--brass); }

/* ── A4 PAGE ─────────────────────────────────────────── */
.a4 { width:210mm; min-height:297mm; background:var(--parchment); box-shadow:var(--shadow); border:1px solid var(--border-s); position:relative; }
.a4-body { padding:13mm 13mm 17mm; }
.a4-foot {
  position:absolute; left:13mm; right:13mm; bottom:5.5mm;
  display:flex; justify-content:space-between; align-items:center;
  font-family:'Inter'; font-size:7.5pt; color:var(--slate-p);
  border-top:1px solid var(--border-s); padding-top:3px; letter-spacing:.3px;
}
.a4-brand { font-family:'Fraunces',serif; font-weight:600; color:var(--maroon); font-size:7pt; letter-spacing:1px; }

/* ── SECTION HEADERS ─────────────────────────────────── */
.sec-head {
  display:flex; align-items:center; gap:9px;
  margin:16px 0 8px; padding-bottom:6px;
  border-bottom:1.5px solid var(--border-s);
  user-select:none; break-after:avoid;
  
}
.sec-head:first-child { margin-top:0; }
.sec-num {
  display:inline-flex; align-items:center; justify-content:center;
  min-width:22px; height:22px; padding:0 5px;
  background:var(--maroon); color:#fff; border-radius:5px;
  font-family:'Inter'; font-size:9.5px; font-weight:700; letter-spacing:.5px; flex:none;
}
.sec-title { font-family:'Fraunces',serif; font-weight:600; font-size:11.5pt; color:var(--navy); letter-spacing:.05px; line-height:1.15; }
.sec-note  { font-family:'Inter'; font-size:9pt; color:var(--slate); font-style:italic; }
.wc-badge  { margin-left:auto; font-family:'Inter'; font-size:9px; color:var(--slate-p); opacity:0; transition:opacity .2s; letter-spacing:.3px; flex:none; }
.wc-badge.on { opacity:1; }

/* ── FLOWING TEXT FIELDS ─────────────────────────────── */
.pf {
  font-family:'Roboto',sans-serif;
  font-size:11pt; line-height:1.58; color:var(--ink);
  text-align:justify; outline:none;
  min-height:1.6em; padding:1px 0;
  word-break:break-word; border-radius:3px;
  transition:background .1s;
}
.pf p         { margin:0 0 0.45em; }
.pf p:last-child { margin-bottom:0; }
.pf ul, .pf ol { margin:4px 0 4px 18px; padding:0; }
.pf li        { margin:3px 0; line-height:1.48; }

.pf:empty::before    { content:attr(data-ph); color:#b3aa8e; font-style:italic; pointer-events:none; }
.pf:hover:not(:focus){ background:var(--brass-tint); outline:1px dashed var(--border); outline-offset:3px; }
.pf:focus            { background:#fdf7e8; outline:2px solid var(--brass); outline-offset:3px; }

.pf[data-sec="cause"] {
  border-left:3px solid var(--brass); padding-left:11px; padding-top:4px; padding-bottom:4px;
  background:rgba(255,255,255,.85);
}
.pf[data-sec="cause"]:hover:not(:focus)        { outline:none; background:rgba(182,134,58,.05); }
.pf[data-sec="cause"]:focus                    { outline:none; background:#fdf7e8; border-left-color:var(--maroon-d); }

/* ── ASSESSMENT OVERVIEW ─────────────────────────────── */
.ao-wrap { display:flex; align-items:flex-start; width:100%; margin:2px 0 4px; }
.ao-gap  { flex:0 0 3.19%; align-self:stretch; }
.ao-frame {
  overflow:hidden; border-radius:4px; border:1px solid var(--border);
  background:#fff; align-self:flex-start; box-sizing:border-box;
}
.ao-frame.ao-left  { flex:0 0 46.06%; }
.ao-stack { flex:0 0 50.75%; display:flex; flex-direction:column; }
table.ao-sheet {
  width:100%; border-collapse:separate; border-spacing:0; table-layout:fixed;
  background:#fff; font-weight:700; letter-spacing:-.1px;
  font-family:'Arial Narrow',Arial,sans-serif;
}
.ao-left col:nth-child(1){ width:25.40%; } .ao-left col:nth-child(2){ width:3.46%; }
.ao-left col:nth-child(3){ width:30.48%; } .ao-left col:nth-child(4){ width:3.46%; }
.ao-left col:nth-child(5){ width:19.86%; } .ao-left col:nth-child(6){ width:17.34%; }
.ao-right col:nth-child(1){ width:6.50%; } .ao-right col:nth-child(2){ width:33.12%; }
.ao-right col:nth-child(3){ width:29.87%; } .ao-right col:nth-child(4){ width:3.14%; }
.ao-right col:nth-child(5){ width:27.37%; }
.ao-basis     { border:1.5px solid var(--navy) !important; font-size:11px; background:#f6f9fc !important; border-radius:2px; text-align:center; padding:2px 3px !important; }
.ao-basis-red { border:1.5px solid var(--red) !important; font-size:13px; background:#f6f9fc !important; border-radius:2px; text-align:center; padding:2px 0 !important; }
.ao-red   { color:var(--red); }
.ao-green { color:var(--green); }
.ao-gold  { color:#8a6d00; }
.centerText { text-align:center; }
.ao-toggle { cursor:pointer; }
.ao-toggle:hover { background:var(--brass-tint) !important; }
.ao-sheet td {
  border:1px solid var(--border-s); height:6.8mm; padding:0 2px;
  vertical-align:middle; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  font-size:11px; font-weight:700; line-height:1.2;
}
.ao-left td  { background:var(--parch-dim); }
.ao-right td { background:var(--parchment); }
.ao-topL { background:linear-gradient(180deg,var(--navy-mid) 0%,var(--navy) 100%); font-size:13px; color:#fff; text-align:left; padding-left:6px; letter-spacing:.2px; }
.ao-topR { background:linear-gradient(180deg,var(--brass-pale) 0%,#eedbb0 100%); font-size:13px; color:#3d2e0a; text-align:center; }
.ao-topR.ao-right-al { text-align:right !important; padding-right:7px; }
.ao-topPeach { background:linear-gradient(180deg,#fde8d5 0%,#f9d9be 100%); font-size:14.5px; color:#3d1f08; text-align:right; padding-right:7px; }
.ao-label  { font-size:11.5px; color:var(--navy-mid); background:var(--parch-dim) !important; padding-left:6px; white-space:normal; line-height:1.15; }
.ao-labelR { font-size:10px; color:var(--navy-mid); background:var(--parchment) !important; padding-left:6px; }
.ao-colon  { text-align:center; font-weight:800; font-size:13px; color:var(--ink); padding:0 !important; }
.ao-valbox { background:#fffef9 !important; font-size:14px; text-align:right; padding-right:2px !important; border:1.5px solid var(--border) !important; border-radius:2px; }
.ao-valbox.ao-cream { background:#fff5d6 !important; }
.ao-result { font-size:14px; text-align:right; padding-right:2px !important; background:var(--parchment) !important; color:var(--ink); outline:none; }
.ao-result.ao-red   { color:var(--red); }
.ao-result.ao-green { color:var(--green); }
.ao-result.ao-gold  { color:#8a6d00; }
.ao-boxed-si   { border:2px solid var(--navy) !important; background:#eef3f9 !important; border-radius:2px; font-size:15px; text-align:right; padding-right:2px !important; }
.ao-boxed-gross{ border:2px solid var(--brass) !important; background:#fefaf5 !important; border-radius:2px; font-size:15px; text-align:right; padding-right:2px !important; }
.ao-boxed-sub  { border:2px solid var(--green) !important; background:#f0fff0 !important; border-radius:2px; font-size:15px; text-align:right; padding-right:2px !important; color:var(--navy); }
.ao-bg-red    { background:var(--red-bg) !important; }
.ao-bg-green  { background:var(--green-bg) !important; }
.ao-bg-yellow { background:#fffde4 !important; }
.ao-icon { text-align:center; font-size:14px; background:var(--parchment) !important; color:var(--navy); padding:0 !important; }
.ao-icon.ao-i-red   { color:var(--red); }
.ao-icon.ao-i-green { color:var(--green); }
.ao-net { background:var(--brass-tint) !important; font-size:18px; color:var(--navy); text-align:right; padding-right:3px !important; border:1.5px solid var(--brass) !important; border-radius:2px; font-weight:800; }
.ao-cwrap { display:flex; align-items:center; justify-content:flex-end; width:100%; height:100%; }
.ao-csym  { font-size:12px; color:var(--slate); flex:none; margin-right:2px; }
.ao-pctwrap { display:flex; align-items:center; justify-content:center; gap:2px; width:100%; height:100%; }
.ao-minwrap { display:flex; align-items:center; justify-content:center; gap:3px; width:100%; height:100%; }
.ao-minwrap span:first-child { font-size:9px; font-weight:700; flex:none; }
.ao-smitalic { font-style:italic; color:var(--slate); font-size:10.5px; font-weight:700; text-align:center; outline:none; }
.ao-notes-cell { background:#fff !important; border:none !important; height:auto; min-height:15mm; padding:3px !important; vertical-align:middle; white-space:normal; overflow:visible; }
.ao-notes-box {
  width:100%; min-height:13mm; border:1px solid var(--border-s); border-radius:3px; background:#fff;
  font-family:'Arial Narrow',Arial,sans-serif; font-weight:700; font-size:10.5px; color:var(--navy-mid);
  line-height:1.4; text-align:center; padding:8px 8px; display:block;
  white-space:normal; word-break:break-word; overflow:visible; outline:none;
}
.ao-notes-box:focus { border-color:var(--brass); background:#fdf7e8; }
.ao-words {
  width:100%; margin-top:5px; padding:0 5px; font-family:'Arial Narrow',Arial,sans-serif;
  font-weight:700; font-style:italic; font-size:11px; color:var(--navy-mid); text-align:right;
  line-height:1.3; white-space:normal; word-break:break-word;
}
.ao-editable { outline:none; border-radius:2px; }
.ao-editable:focus { background:#fdf7e8 !important; outline:1.5px solid var(--brass); }
.ao-editable:hover:not(:focus) { background:var(--brass-tint) !important; }
.ao-pill {
  display:inline-flex; align-items:center; justify-content:center; gap:2px;
  font-size:9.5px; font-weight:700; padding:2px 5px; border-radius:99px;
  border:1px solid var(--brass); color:var(--maroon-d); background:#fff;
  cursor:pointer; user-select:none; white-space:nowrap;
}
.ao-pill:hover { background:var(--brass-tint); }
.ao-frame.ao-left table.ao-sheet tr:first-child td:first-child { border-top-left-radius:3px; }
.ao-frame.ao-left table.ao-sheet tr:first-child td:last-child  { border-top-right-radius:3px; }
.ao-frame.ao-left .ao-notes-cell { border-bottom-left-radius:3px; border-bottom-right-radius:3px; }
.ao-frame.ao-right table.ao-sheet tr:first-child td:first-child { border-top-left-radius:3px; }
.ao-frame.ao-right table.ao-sheet tr:first-child td:last-child  { border-top-right-radius:3px; }
.ao-frame.ao-right table.ao-sheet tr:last-child td:first-child  { border-bottom-left-radius:3px; }
.ao-frame.ao-right table.ao-sheet tr:last-child td:last-child   { border-bottom-right-radius:3px; }

/* ── CLOSING — DISCLOSURE ────────────────────────────── */
.disc-card  { border:1px solid var(--border-s); border-radius:var(--r); background:#fff; padding:9px 11px; margin:14px 0 6px; }
.disc-lbl   { font-family:'Inter'; font-size:8.5px; font-weight:700; letter-spacing:.9px; text-transform:uppercase; color:var(--slate-p); margin-bottom:5px; }
.disc-txt   { font-family:'Roboto Condensed',sans-serif; font-size:10pt; line-height:1.4; outline:none; border-radius:3px; padding:1px 2px; transition:background .1s; }
.disc-txt ul { margin:4px 0 4px 16px; padding:0; list-style-type:disc; }
.disc-txt li { margin:5px 0; line-height:1.45; }
.disc-txt:hover:not(:focus) { background:var(--brass-tint); }
.disc-txt:focus { background:#fdf7e8; outline:1.5px solid var(--brass); outline-offset:2px; }
.disc-thanks { font-family:'Roboto Condensed',sans-serif; font-size:10pt; line-height:1.38; font-weight:700; color:#1c2f57; margin-top:8px; outline:none; border-radius:3px; padding:1px 2px; }
.disc-thanks:hover:not(:focus) { background:var(--brass-tint); }
.disc-thanks:focus { background:#fdf7e8; outline:1.5px solid var(--brass); outline-offset:2px; }

/* ── SIGNATURE ───────────────────────────────────────── */
.sig-wrap   { margin-top:18px; display:flex; gap:22px; align-items:flex-start; justify-content:space-between; }
.sig-left   { flex:1; font-family:'Roboto',sans-serif; font-size:11pt; }
.sig-left .wr { color:var(--slate); margin-bottom:22px; }
.sf { outline:none; border-radius:3px; line-height:1.52; display:block; padding:1px 2px; transition:background .1s; }
.sf:hover:not(:focus) { background:var(--brass-tint); }
.sf:focus { background:#fdf7e8; outline:1.5px solid var(--brass); outline-offset:1px; }
.sf-name { font-weight:700; }
.sf-sla  { color:var(--slate); }
.sf-co   { font-weight:700; }
.sf-enc  { font-size:10pt; color:var(--slate); margin-top:3px; }
.sig-right { width:136px; flex:none; text-align:center; }
.sig-box {
  height:88px; border:1.5px dashed var(--border); border-radius:var(--r);
  background:repeating-linear-gradient(135deg,#fbf8f1,#fbf8f1 7px,#f5f0e3 7px,#f5f0e3 14px);
  display:flex; align-items:center; justify-content:center;
  position:relative; overflow:hidden; cursor:pointer;
  transition:border-color .13s, border-style .13s;
}
.sig-box:hover  { border-color:var(--brass); border-style:solid; }
.sig-box:focus-visible { border-color:var(--brass); border-style:solid; outline:2px solid var(--brass); outline-offset:2px; }
.sig-box.filled { border-style:solid; border-color:var(--border-s); background:#fff; cursor:default; }
.sig-box img    { max-width:100%; max-height:100%; object-fit:contain; display:block; }
.sig-ph  { font-family:'Inter'; font-size:10px; color:var(--slate-p); font-style:italic; text-align:center; pointer-events:none; line-height:1.5; }
.sig-rm  { position:absolute; top:4px; right:4px; width:20px; height:20px; border-radius:4px; background:rgba(21,34,56,.78); color:#fff; border:none; display:none; align-items:center; justify-content:center; font-size:11px; cursor:pointer; }
.sig-box.filled:hover .sig-rm { display:flex; }
.sig-cap { font-family:'Inter'; font-size:9pt; color:var(--slate); margin-top:4px; }

/* ── INSURED DETAILS ─────────────────────────────────── */
.insured    { margin-top:18px; }
.insured-hd { font-family:'Fraunces',serif; font-weight:600; font-size:11pt; color:var(--navy); margin:0 0 7px; padding-bottom:5px; border-bottom:1.5px solid var(--border-s); display:flex; align-items:center; gap:8px; }
.insured-hd::before { content:''; width:8px; height:8px; border-radius:2px; background:var(--maroon); display:block; }
.ins-tbl { width:100%; border-collapse:collapse; font-size:10pt; font-family:'Roboto',sans-serif; }
.ins-tbl th { border:1px solid var(--border); padding:5px 8px; background:var(--parch-dim); font-weight:700; font-size:9.5pt; white-space:nowrap; color:var(--navy-mid); width:16%; text-align:left; }
.ins-tbl td { border:1px solid var(--border); padding:5px 8px; width:34%; outline:none; transition:background .1s; }
.ins-tbl td:hover:not(:focus) { background:var(--brass-tint); }
.ins-tbl td:focus { background:#fdf7e8; outline:2px solid var(--brass); outline-offset:-1px; }
.ins-tbl td:empty::before { content:'—'; color:#c7bfa8; }
.ins-tbl td.mn { font-family:'JetBrains Mono'; font-size:9.5pt; font-weight:600; letter-spacing:.4px; }

/* ── ACTION BAR ──────────────────────────────────────── */
.abar {
  position:fixed; bottom:0; left:0; right:0; z-index:60;
  background:var(--navy); border-top:3px solid var(--brass);
  padding:9px 22px; display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;
  box-shadow:0 -4px 16px rgba(0,0,0,.22);
}
.save-row { display:flex; align-items:center; gap:7px; font-size:11.5px; color:#bbc4d8; }
.save-row svg { width:14px; height:14px; }
.save-row.saving svg { animation:spin 1s linear infinite; }
.save-row.saved { color:#9dddb6; }
.save-row.err   { color:#f2a6a1; }
@keyframes spin { to { transform:rotate(360deg); } }
.bar-r { display:flex; gap:7px; }

/* ── TOASTS ──────────────────────────────────────────── */
.toasts { position:fixed; right:16px; bottom:68px; z-index:180; display:flex; flex-direction:column; gap:6px; align-items:flex-end; }
.toast  { background:var(--navy); color:#fff; border-left:4px solid var(--brass); padding:8px 13px; border-radius:var(--r); font-size:12px; min-width:185px; max-width:280px; box-shadow:0 8px 24px -8px rgba(0,0,0,.38); animation:tin .18s ease; }
.toast.ok  { border-color:var(--green); }
.toast.err { border-color:var(--red); }
@keyframes tin { from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none} }

/* ── UTILS ───────────────────────────────────────────── */
.vh { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); }

/* ── INK-FRIENDLY MODE ───────────────────────────────── */
.doc-stack.ink-friendly {
  --navy:       #1a1a1a;
  --navy-mid:   #262626;
  --navy-pale:  #3a3a3a;
  --maroon:     #1a1a1a;
  --maroon-d:   #000000;
  --brass:      #555555;
  --brass-pale: #eeeeee;
  --brass-tint: rgba(0,0,0,.05);
  --brass-glow: rgba(0,0,0,.18);
  --parchment:  #ffffff;
  --parch-dim:  #ffffff;
  --border:     #999999;
  --border-s:   #cccccc;
  --ink:        #111111;
  --slate:      #444444;
  --slate-p:    #777777;
  --green:      #1a1a1a;
  --green-bg:   #ffffff;
  --red:        #1a1a1a;
  --red-bg:     #ffffff;
}
.doc-stack.ink-friendly .ao-topL,
.doc-stack.ink-friendly .ao-topR,
.doc-stack.ink-friendly .ao-topPeach { background:#fff; color:#111; border-bottom:1.5px solid #111; }
.doc-stack.ink-friendly .ao-boxed-si,
.doc-stack.ink-friendly .ao-boxed-gross,
.doc-stack.ink-friendly .ao-boxed-sub { background:#fff !important; border-color:#111 !important; color:#111; }
.doc-stack.ink-friendly .ao-net { background:#fff !important; border-color:#111 !important; color:#111; }
.doc-stack.ink-friendly .ao-bg-red,
.doc-stack.ink-friendly .ao-bg-green,
.doc-stack.ink-friendly .ao-bg-yellow { background:#fff !important; }
.doc-stack.ink-friendly .sig-box:not(.filled) { background:#fff; }
.doc-stack.ink-friendly .disc-thanks { color:#111; }
.doc-stack.ink-friendly .ins-tbl td:empty::before { color:#999; }
.doc-stack.ink-friendly .pf:empty::before { color:#999; }

/* ── PRINT ───────────────────────────────────────────── */
@media print {
  .mast,.tbar,.bubble,.abar,.toasts,.notice { display:none !important; }
  body { background:#fff; }
  .canvas { padding:0; background:#fff; }
  .doc-stack { display:block !important; gap:0 !important; }
  .vh { display:none !important; }
  .a4 { box-shadow:none; border:none; margin:0 auto; page-break-after:always; }
  .a4:last-child { page-break-after:auto; }
  .pf,.pf:focus,.pf:hover,[contenteditable]:focus,[contenteditable]:hover { background:transparent !important; outline:none !important; }
  .pf[data-sec="cause"] { border-left-color:var(--brass); }
  .disc-txt:focus,.disc-txt:hover,.disc-thanks:focus,.disc-thanks:hover,.sf:focus,.sf:hover { background:transparent !important; outline:none !important; }
  @page { size:A4; margin:0; }
}

/* ── RESPONSIVE ──────────────────────────────────────── */
@media screen and (max-width:860px) {
  .a4,.notice { width:100%; }
  .canvas { overflow-x:auto; }
  .ao-wrap { flex-direction:column; }
  .ao-frame.ao-left, .ao-stack { flex:0 0 100%; width:100%; }
  .ao-gap { display:none; }
  .sig-wrap { flex-direction:column; }
  .sig-right { width:100%; }
}
@media screen and (max-width:480px) {
  .ref-input { width:88px; }
  .gear-panel { width:min(296px, calc(100vw - 32px)); right:-12px; }
}
`;

/* ============================================================================
   DATA / CONSTANTS
   ============================================================================ */
const NS = "sm.marine.conclusion.";
const PROFILE_KEY = "sm.marine.surveyor.profile";
const INDEX_KEY = NS + "index";
const LASTREF_KEY = NS + "lastRef";
const MASTERS_KEY = NS + "masters";
const ACTIVE_MASTER_KEY = NS + "activeMaster";
const INK_KEY = NS + "inkFriendly";
let useApiCalculatedAssessment = false;
function claimKey(ref: string): string {
  const v = (ref || "").trim();
  if (!v) return NS + "claim._unfiled";
  return NS + "claim." + v.toUpperCase().replace(/[^A-Z0-9\-\/_.]/g, "-");
}

const DISC_HTML =
  "<ul>" +
  "<li>This report is issued without prejudice and is based on assessment of the undersigned arrived at after visiting the site &amp; considering the documents / information made available by the insured / insurers.</li>" +
  "<li>The Surveyor reserves his right to alter/amend the report in light of new revealed facts that may become known after the submission of this survey report.</li>" +
  "<li>The surveyor also reserves his right to alter/amend/delete any unintentional error/omission, if any.</li>" +
  "<li>It is hereby declared that we have no interest in the subject-matter in question reported as above in our report. We are neither related to the insured nor the business either by blood, business or shareholding of whatsoever nature.</li>" +
  "</ul>";

const ENG_NORMAL_OBS = `<p><strong>1. Coverage of Loss:</strong></p><p><strong>As reported by the insured, the incident occurred on</strong> <em>{{DateOfLoss}}</em> <strong>at</strong> <em>{{Location}}</em><strong>, resulting in damage to the</strong> <em>{{MachineName}}</em><strong>. The loss was intimated on</strong> <em>{{IntimationDate}}</em> <strong>and surveyed on</strong> <em>{{SurveyDate}}</em><strong>. Based on the</strong> <em>physical inspection</em><strong>, available documents, and technical evaluation, the damage appears to have resulted from a</strong> <em>sudden, unforeseen and accidental event</em> <strong>occurring during the currency of</strong> <em>Policy No. {{PolicyNo}}</em><strong>, subject to the</strong> <em>terms, conditions, warranties, exclusions, and limitations</em> <strong>of the policy.</strong></p><p><strong>2. Technical Observations:</strong></p><p>The <em><strong>{{MachineName}}</strong></em> of <em><strong>{{Make}}</strong></em>, <em><strong>{{Model}}</strong></em>, capacity, was inspected during the survey. The <em><strong>nature and extent of damage</strong></em>, probable cause of failure, operational condition, &amp; repair feasibility examined with reference to the physical condition of the machinery and the available maintenance &amp; service records. Machinery-specific findings have been separately commented upon in this report.</p><p><strong>3. Reinstatement/Actual value Basis:</strong></p><p>The assessment has been carried out in accordance with the <em><strong>Basis of Indemnity</strong></em> under the policy. Wherever the machinery is found <em><strong>technically repairable</strong></em>, the reasonable cost of restoring it to its <em><strong>pre-loss operating condition</strong></em> has been considered. Wherever replacement is found necessary, the admissibility has been examined in accordance with the policy provisions.</p><p><strong>4. Assessment &amp; Indemnification:</strong></p><p>The assessment has been prepared after examining the repair/replacement estimate of <em><strong>â‚¹{{RepairEstimate}}</strong></em>, supporting documents, and technical reports. The <em><strong>gross assessed loss</strong></em> works out to <em><strong>â‚¹{{GrossLoss}}</strong></em>, from which applicable deductions towards <em><strong>policy excess</strong></em>, <em><strong>salvage</strong></em>, <em><strong>betterment</strong></em>, <em><strong>depreciation</strong></em>, and other <em><strong>non-admissible items</strong></em>, wherever applicable, have been considered, resulting in a <em><strong>net assessed loss of â‚¹{{NetLoss}}</strong></em>.</p><p><strong>5. Policy Compliance:</strong></p><p>The damaged machinery was found installed and operated at the <em><strong>insured premises</strong></em> as declared under the policy. During the course of survey, <em><strong>{{WarrantyStatus}}</strong></em> with respect to the policy conditions &amp; warranties observed. The insured extended full cooperation and produced the relevant records &amp; documents required for assessment.</p><p><strong>6. Specific Observations:</strong></p><p>Any <em><strong>machine-specific observations</strong></em>, abnormal operating conditions, maintenance deficiencies, evidence of electrical or mechanical failure, manufacturing defects, wear and tear, or any other technical findings observed during the survey have been separately dealt with under the respective machinery assessment.</p><p><strong>7. GST Implication:</strong></p><p>The assessment has been prepared <em><strong>{{Assessment}}</strong></em>. The admissibility of GST shall be governed by the insured's eligibility to avail <em><strong>Input Tax Credit (ITC)</strong></em> and the applicable policy provisions.</p><p><strong>8. Technical Opinion:</strong></p><p>The assessment also considers the observations &amp; recommendations of the <em><strong>{{EngineerName}}</strong></em>/<em><strong>{{RepairAgency}}</strong></em>, wherever available. The technical opinion has been used as <em><strong>corroborative evidence</strong></em> while arriving at the final assessment.</p><p><strong>9. Basis of Assessment:</strong></p><p>This assessment is based on the <em><strong>physical inspection conducted on {{SurveyDate}}</strong></em>, policy documents, repair estimates, photographs, maintenance records, technical reports, and other relevant documents produced during the course of the survey. The recommendations contained herein are <em><strong>subject to the terms, conditions, warranties, exclusions, excess, and limitations</strong></em> of <em><strong>Policy No. {{PolicyNo}}</strong></em>.</p>`;

const ENG_NORMAL_CAUSE = `<p>Based on the <em><strong>physical inspection</strong></em> conducted on <em><strong>{{SurveyDate}}</strong></em>, examination of the damaged <em><strong>{{MachineName}}</strong></em>, and the documents and information made available, the <em><strong>proximate cause of loss</strong></em> has been identified. The loss resulted from a <em><strong>sudden, unforeseen and accidental event</strong></em>, causing <em><strong>physical loss or damage</strong></em> to the insured machinery during the currency of <em><strong>Policy No. {{PolicyNo}}</strong></em>. Subject to the <em><strong>terms, conditions, warranties, exclusions, and limitations</strong></em> of the policy, the said event is considered the <em><strong>proximate cause</strong></em> of the reported loss.</p><p><strong>Remark</strong>: During the survey, no evidence was observed to indicate that the loss was solely due to normal wear and tear, gradual deterioration, poor maintenance, or any other excluded cause, unless specifically mentioned elsewhere in this report.</p>`;

const ENG_NORMAL_REMARKS = `<ol><li>Based on the <em><strong>physical inspection</strong></em>, documents produced, technical evaluation, and the facts observed during the survey, the reported damage to the <em><strong>{{MachineName}}</strong></em> is attributable to <em><strong>the cause of loss</strong></em> also considered the <em><strong>proximate cause of loss</strong></em>.</li><li>The assessment has been carried out strictly in accordance with the <em><strong>terms, conditions, warranties, exclusions, and limitations</strong></em> of <em><strong>Policy No. {{PolicyNo}}</strong></em>.</li><li>During the course of survey <em><strong>Warranty Status</strong></em> with respect to the applicable policy conditions was observed. After LOR, insured cooperation and furnished the records and documents required for assessment.</li><li>The <em><strong>cause of loss</strong></em>, <em><strong>extent of damage</strong></em>, <em><strong>repair/replacement cost</strong></em>, and other relevant factors have been carefully examined to arrive at the <em><strong>net assessed loss of â‚¹{{NetLoss}}</strong></em>, subject to the applicable policy provisions.</li><li>In our considered opinion, the assessment has been made <em><strong>fairly, impartially, and independently</strong></em> based on the survey findings and the documents made available. The final liability of the insurer, however, shall remain <em><strong>subject to the terms, conditions, warranties, exclusions, excess, and limitations</strong></em> of the policy.</li></ol>`;

const FIRE_NORMAL_OBS = `<p><strong>1. Coverage of Loss:</strong></p><p>As reported by the insured, the fire incident occurred on <em>{{DateOfLoss}}</em> at <em>{{Location}}</em>, resulting in damage to <em>{{MachineName}}</em>. The loss was intimated on <em>{{IntimationDate}}</em> and surveyed on <em>{{SurveyDate}}</em>. Based on the physical inspection, available documents and records, the damage appears to have resulted from a sudden, unforeseen and accidental fire during the currency of <em>Policy No. {{PolicyNo}}</em>, subject to the terms, conditions, warranties, exclusions and limitations of the policy.</p><p><strong>2. Fire &amp; Damage Observations:</strong></p><p>The insured property at <em>{{Location}}</em> was inspected in the presence of the insured/representative. The nature and extent of fire, smoke and water damage to <em>{{MachineName}}</em>, the cause of fire, occupancy, protection measures and salvage position were examined with reference to the physical condition of the property and the records made available. Item-wise findings are dealt with in the Assessment section of this report.</p><p><strong>3. Basis of Assessment:</strong></p><p>The loss has been assessed in accordance with the basis of indemnity under <em>Policy No. {{PolicyNo}}</em>. The reasonable cost of reinstatement/repair of the damaged property, depreciation/betterment, salvage and other admissible deductions have been considered as per the policy terms.</p><p><strong>4. Assessment &amp; Indemnification:</strong></p><p>The assessment has been prepared after examining the loss estimate of <em>â‚¹{{RepairEstimate}}</em>, supporting documents and survey findings. The gross assessed loss works out to <em>â‚¹{{GrossLoss}}</em>, from which applicable deductions towards policy excess, salvage, depreciation, underinsurance and other non-admissible items have been considered, resulting in a net assessed loss of <em>â‚¹{{NetLoss}}</em>.</p><p><strong>5. Policy Compliance:</strong></p><p>The damaged property was located at the insured premises as declared under the policy. During the course of survey, <em>{{WarrantyStatus}}</em> with respect to the policy conditions and warranties was observed. The insured extended cooperation and produced the relevant records and documents required for assessment.</p><p><strong>6. Specific Observations:</strong></p><p>Any property-specific observations, fire safety deficiencies, housekeeping issues, electrical/utility faults or other findings observed during the survey have been separately dealt with under the respective assessment heads.</p><p><strong>7. GST Implication:</strong></p><p>The assessment has been prepared <em>{{Assessment}}</em>. The admissibility of GST shall be governed by the insured's eligibility to avail Input Tax Credit (ITC) and the applicable policy provisions.</p><p><strong>8. Technical Opinion:</strong></p><p>The assessment also considers the observations and recommendations of the <em>{{EngineerName}}</em>/<em>{{RepairAgency}}</em>, wherever available, as corroborative evidence while arriving at the final assessment.</p><p><strong>9. Basis of Assessment:</strong></p><p>This assessment is based on the physical inspection conducted on <em>{{SurveyDate}}</em>, policy documents, loss estimates, photographs and other relevant documents produced during the course of the survey. The recommendations contained herein are subject to the terms, conditions, warranties, exclusions, excess and limitations of <em>Policy No. {{PolicyNo}}</em>.</p>`;

const FIRE_NORMAL_CAUSE = `<p>Based on the physical inspection conducted on <em>{{SurveyDate}}</em>, examination of the affected property at <em>{{Location}}</em>, and the documents and information made available, the proximate cause of loss has been identified. The loss resulted from a sudden, unforeseen and accidental fire event causing physical loss or damage to <em>{{MachineName}}</em> during the currency of <em>Policy No. {{PolicyNo}}</em>. Subject to the terms, conditions, warranties, exclusions and limitations of the policy, the said event is considered the proximate cause of the reported loss.</p><p><strong>Remark:</strong> During the survey, no evidence was observed to indicate that the loss was solely due to normal wear and tear, gradual deterioration, poor maintenance, or any other excluded cause, unless specifically mentioned elsewhere in this report.</p>`;

const FIRE_NORMAL_REMARKS = `<ol><li>Based on the physical inspection, documents produced, technical evaluation and the facts observed during the survey, the reported fire damage to <em>{{MachineName}}</em> is attributable to the cause of loss also considered the proximate cause of loss.</li><li>The assessment has been carried out strictly in accordance with the terms, conditions, warranties, exclusions and limitations of <em>Policy No. {{PolicyNo}}</em>.</li><li>During the course of survey <em>Warranty Status</em> with respect to the applicable policy conditions was observed. After LOR, the insured cooperated and furnished the records and documents required for assessment.</li><li>The cause of loss, extent of damage, reinstatement/repair cost and other relevant factors have been carefully examined to arrive at the net assessed loss of <em>â‚¹{{NetLoss}}</em>, subject to the applicable policy provisions.</li><li>In our considered opinion, the assessment has been made fairly, impartially and independently based on the survey findings and the documents made available. The final liability of the insurer, however, shall remain subject to the terms, conditions, warranties, exclusions, excess and limitations of the policy.</li></ol>`;

const MARINE_OBS =
  "<p>During the course of survey, the subject consignment was examined at the port/warehouse premises in the presence of the consignee's representative. The packing, marking and general condition of the cargo were noted and photographed prior to any handling or segregation.</p>" +
  "<p>Damaged and sound portions of the cargo were segregated and quantified separately. Representative samples were drawn and retained for reference where applicable. All observations recorded herein are based on physical examination carried out on the date of survey and the documents made available to the undersigned at that time.</p>";
const MARINE_CAUSE =
  "<p>Based on physical examination of the cargo, the documents reviewed, and the circumstances narrated, the proximate cause of the loss/damage is attributed to rough handling in transit, as more fully described in the body of this report.</p>";
const MARINE_REMARKS =
  "<p>Having regard to the survey findings, the extent and cause of loss, and the terms and conditions of the policy of insurance, the undersigned is of the opinion that the loss sustained is covered under the policy, subject to the applicable terms, conditions, exclusions and excess.</p>" +
  "<p>The assessment of loss has been arrived at after due consideration of the invoice value, freight and insurance, applicable duty (where admissible), salvage realised/realisable and other deductions as set out in the Assessment Overview above.</p>" +
  "<p>This report is submitted for the kind consideration of the Insurer/TPA, and the undersigned remains available for any clarification that may be required.</p>";

/* ============================================================================
   TYPES
   ============================================================================ */
interface Assessment {
  sumInsured: number;
  currentValue: number;
  incidental: number;
  freightOthers: number;

  excessBase: string;
  excessPercent: number;
  minimumExcess: number;

  basisOfSettlement: string;
  assessmentNote: string;

  grossLoss: number;
  depBetterment: number;
  depMethod: string;

  salvage: number;
  salvageMethod: string;

  charges: number;
  chargesType: string;

  averageClauseMode: string;

  otherDeductible: number;
  otherDeductionType: string;

  // API calculated values
  cif: number;
  averagePercent: number;
  excessAmount: number;
  subtotal: number;
  averageClauseDeduction: number;
  excessDeduction: number;
  netAssessment: number;
  amountInWords: string;
}

type Fields = Record<string, string>;

interface Master {
  id: string;
  name: string;
  builtin: boolean;
  obsHtml: string;
  causeHtml: string;
  remarksHtml: string;
  assessment: Assessment;
}

interface RefItem {
  ref: string;
  at: string;
}

interface SecMeta {
  field: string;
  kind: "plain" | "boxed";
  label?: string;
}

interface SState {
  fields: Fields;
  assessment: Assessment;
  sigImg: string | null;
  currentRef: string;
  dirty: boolean;
}

function blankAssessment(): Assessment {
  return {
    sumInsured: 0,
    currentValue: 0,
    incidental: 0,
    freightOthers: 0,
    excessBase: "claim",
    excessPercent: 0,
    minimumExcess: 0,
    basisOfSettlement: "",
    assessmentNote: "",
    grossLoss: 0,
    depBetterment: 0,
    depMethod: "",
    salvage: 0,
    salvageMethod: "",
    charges: 0,
    chargesType: "",
    averageClauseMode: "Applicable",
    otherDeductible: 0,
    otherDeductionType: "",
    // ADD
    cif: 0,
    averagePercent: 0,
    excessAmount: 0,
    subtotal: 0,
    averageClauseDeduction: 0,
    excessDeduction: 0,
    netAssessment: 0,
    amountInWords: "",
  };
}

const BUILTIN_MASTERS: Master[] = [
  {
    id: "engineering-normal",
    name: "Engineering Normal",
    builtin: true,
    obsHtml: ENG_NORMAL_OBS,
    causeHtml: ENG_NORMAL_CAUSE,
    remarksHtml: ENG_NORMAL_REMARKS,
    assessment: {
      sumInsured: 100000,
      currentValue: 100000,
      incidental: 10000,
      freightOthers: 0,
      excessBase: "claim",
      excessPercent: 1,
      minimumExcess: 5000,
      basisOfSettlement: "Reinstatement",
      assessmentNote:
        "Indemnity assessed is based on the material facts available till date, subject to the policy terms and conditions.",
      grossLoss: 50000,
      depBetterment: 0,
      depMethod: "Age Wise",
      salvage: 10000,
      salvageMethod: "By Quotation",
      charges: 0,
      chargesType: "Loss Minimisation",
      averageClauseMode: "Applicable",
      otherDeductible: 0,
      otherDeductionType: "Substandard",
      cif: 0,
  averagePercent: 0,
  excessAmount: 0,
  subtotal: 0,
  averageClauseDeduction: 0,
  excessDeduction: 0,
  netAssessment: 0,
  amountInWords: "",
    },
  },
  {
    id: "marine-cargo-default",
    name: "Marine Cargo \u2014 Default",
    builtin: true,
    obsHtml: MARINE_OBS,
    causeHtml: MARINE_CAUSE,
    remarksHtml: MARINE_REMARKS,
    assessment: blankAssessment(),
  },
];

const SEC: Record<string, SecMeta> = {
  obs: { field: "obs-html", kind: "plain" },
  cause: { field: "cause-html", kind: "plain" },
  remarks: { field: "remarks-html", kind: "plain" },
  disc: { field: "disc-html", kind: "boxed", label: "Disclosure" },
};

const DEFAULT_FIELDS: Fields = {
  "obs-html": ENG_NORMAL_OBS,
  "cause-html": ENG_NORMAL_CAUSE,
  "remarks-html": ENG_NORMAL_REMARKS,
  "disc-html": DISC_HTML,
  "disc-thanks": "Thanking you and assuring you of our best services at all times.",
  "sig-name": "Rajiv Chauhan",
  "sig-sla": "IRDAI Licensed Surveyor & Loss Assessor",
  "sig-co": "TASK Insurance Surveyors & Loss Assessors",
  "sig-enc": "Encl: Photographs, Weighment Slips, Supporting Documents & Correspondence",
  "ins-name": "",
  "ins-bank": "",
  "ins-aadh": "",
  "ins-acct": "",
  "ins-pan": "",
  "ins-ifsc": "",
};

const TEMPLATE_FIELDS: Fields = { ...DEFAULT_FIELDS };
const TEMPLATE_ASSESSMENT: Assessment = blankAssessment();

/* Initial document state, lazily derived from the active master so a fresh
   load shows the master's real defaults (not a blank template). */
function initialSState(): SState {
  const m = getActiveMaster();
  return {
    fields: { ...DEFAULT_FIELDS, "obs-html": m.obsHtml, "cause-html": m.causeHtml, "remarks-html": m.remarksHtml },
    assessment: JSON.parse(JSON.stringify(m.assessment)),
    sigImg: null,
    currentRef: "",
    dirty: false,
  };
}

/* ============================================================================
   HELPERS
   ============================================================================ */
function esc(s: unknown): string {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function normalizeSpaces(s: unknown): string {
  return String(s == null ? "" : s)
    .replace(/&nbsp;/gi, " ")
    .replace(/&#0*160;/gi, " ")
    .replace(/&#x0*a0;/gi, " ")
    .replace(/[\u00A0\u2000-\u200A\u202F\u205F]/g, " ");
}
function toTwoDecimals(value: unknown): number {
  const num = Number(value ?? 0);
  return Number.isFinite(num) ? Number(num.toFixed(2)) : 0;
}
function dbnc<A extends unknown[]>(fn: (...args: A) => void, ms: number): (...args: A) => void {
  let h: ReturnType<typeof setTimeout> | null = null;
  return (...args: A) => {
    if (h) clearTimeout(h);
    h = setTimeout(() => fn(...args), ms);
  };
}

const KEEP = new Set([
  "P", "BR", "B", "STRONG", "I", "EM", "U", "S", "STRIKE",
  "UL", "OL", "LI", "TABLE", "THEAD", "TBODY", "TR", "TD", "TH",
  "H1", "H2", "H3", "H4", "H5", "H6", "DIV", "SPAN", "SUP", "SUB",
]);

function sanitise(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");

  function kids(n: Node): DocumentFragment {
    const f = document.createDocumentFragment();
    Array.from(n.childNodes).forEach((c) => {
      const r = walk(c);
      if (r) f.appendChild(r);
    });
    return f;
  }

  function walk(n: Node): Node | null {
    if (n.nodeType === 3) return n.cloneNode();
    if (n.nodeType !== 1) return null;
    const el = n as HTMLElement;
    const tag = el.tagName;
    if (tag.indexOf(":") !== -1) return kids(n);
    const frag = kids(n);
    if (!KEEP.has(tag)) return frag;
    const ne = document.createElement(tag);
    if (tag === "TD" || tag === "TH") {
      const cs = el.getAttribute("colspan");
      const rs = el.getAttribute("rowspan");
      if (cs) ne.setAttribute("colspan", cs);
      if (rs) ne.setAttribute("rowspan", rs);
    }
    const st = el.getAttribute("style") || "";
    const fw = (el.style && el.style.fontWeight) || "";
    const fs = (el.style && el.style.fontStyle) || "";
    const bold = /\b(bold|[6-9]\d{2})\b/i.test(fw + " " + st) && tag !== "B" && tag !== "STRONG";
    const italic = /italic/i.test(fs + " " + st) && tag !== "I" && tag !== "EM";
    if (bold) {
      const b = document.createElement("b");
      b.appendChild(frag);
      ne.appendChild(b);
    } else if (italic) {
      const i = document.createElement("i");
      i.appendChild(frag);
      ne.appendChild(i);
    } else {
      ne.appendChild(frag);
    }
    return ne;
  }

  const out = document.createElement("div");
  Array.from(doc.body.childNodes).forEach((c) => {
    const r = walk(c);
    if (r) out.appendChild(r);
  });
  return normalizeSpaces(
    out.innerHTML
      .replace(/<p>\s*<\/p>/gi, "")
      .replace(/<span>\s*<\/span>/gi, "")
      .replace(/(<br\s*\/?>\s*){3,}/gi, "<br><br>"),
  );
}

/* Fields whose value is trusted HTML rendered into contenteditable boxes.
   Any such field arriving from an import or persisted claim must be
   re-sanitised so crafted payloads cannot inject script via innerHTML. */
const HTML_FIELD_KEYS = ["obs-html", "cause-html", "remarks-html", "disc-html"];

function sanitiseFields(fields: Fields): Fields {
  const out: Fields = { ...fields };
  HTML_FIELD_KEYS.forEach((k) => {
    if (typeof out[k] === "string") out[k] = sanitise(out[k]);
  });
  return out;
}

function sanitiseImage(src: string | null): string | null {
  if (src && /^data:image\//i.test(src)) return src;
  return null;
}

/* ==== Number formatting / words (Assessment calculator) ==== */
function fmtNumber(num: unknown): string {
  const n = Number(num) || 0;
  const rounded = Math.round((n + Number.EPSILON) * 100) / 100;
  const parts = rounded.toFixed(2).split(".");
  const intPart = parts[0];
  const decPart = parts[1];
  const neg = intPart.charAt(0) === "-";
  const absInt = neg ? intPart.slice(1) : intPart;
  let out: string;
  if (absInt.length <= 3) {
    out = absInt;
  } else {
    const last3 = absInt.slice(-3);
    const rest = absInt.slice(0, -3);
    const groups: string[] = [];
    let i = rest.length;
    while (i > 0) {
      const start = Math.max(0, i - 2);
      groups.unshift(rest.slice(start, i));
      i = start;
    }
    out = groups.join(",") + "," + last3;
  }
  return (neg ? "-" : "") + out + "." + decPart;
}

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function convHundreds(n: number): string {
  let s = "";
  if (n > 99) {
    s += ONES[Math.floor(n / 100)] + " Hundred ";
    n %= 100;
  }
  if (n > 19) {
    s += TENS[Math.floor(n / 10)] + " ";
    n %= 10;
  }
  if (n > 0) s += ONES[n] + " ";
  return s.trim();
}

function numberToWords(num: unknown): string {
  let n = Number(num) || 0;
  if (n === 0) return "Zero";
  const neg = n < 0;
  n = Math.abs(n);
  const totalPaise = Math.round(n * 100);
  const rupees = Math.floor(totalPaise / 100);
  const paise = totalPaise % 100;
  let words = "";
  if (rupees === 0) {
    words = "Zero";
  } else {
    const crore = Math.floor(rupees / 10000000);
    const lakh = Math.floor((rupees % 10000000) / 100000);
    const thousand = Math.floor((rupees % 100000) / 1000);
    const hundred = rupees % 1000;
    if (crore > 0) words += convHundreds(crore) + " Crore ";
    if (lakh > 0) words += convHundreds(lakh) + " Lakh ";
    if (thousand > 0) words += convHundreds(thousand) + " Thousand ";
    if (hundred > 0) words += convHundreds(hundred);
  }
  words = words.trim();
  if (neg) words = "Minus " + words;
  if (paise > 0) words += " and " + convHundreds(paise) + " Paise";
  return words;
}

const EXCESS_BASE_CYCLE = ["claim", "si"];
const AVG_CLAUSE_CYCLE = ["Applicable", "Waived", "Adequate"];
function cycle(list: string[], cur: string): string {
  const i = list.indexOf(cur);
  return list[(i + 1 + list.length) % list.length];
}

function mmToPx(mm: number): number {
  const d = document.createElement("div");
  d.style.cssText = "position:absolute;visibility:hidden;height:" + mm + "mm;width:0;pointer-events:none;";
  document.body.appendChild(d);
  const px = d.offsetHeight;
  document.body.removeChild(d);
  return px;
}

const PAGE_SAFETY_PX = 70;
let AVAIL_PX: number | null = null;
function getAvail(): number {
  if (AVAIL_PX == null) AVAIL_PX = mmToPx(297) - PAGE_SAFETY_PX;
  return AVAIL_PX || 1066;
}

/* ============================================================================
   localStorage helpers
   ============================================================================ */
function loadMasters(): Master[] {
  try {
    const raw = localStorage.getItem(MASTERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as Master[];
    }
  } catch (e) {
    /* ignore */
  }
  const seeded = BUILTIN_MASTERS.map((m) => ({ ...m, assessment: { ...m.assessment } }));
  saveMasters(seeded);
  return seeded;
}
function saveMasters(list: Master[]): void {
  try {
    localStorage.setItem(MASTERS_KEY, JSON.stringify(list));
  } catch (e) {
    /* ignore */
  }
}
function getActiveMasterId(): string {
  try {
    return localStorage.getItem(ACTIVE_MASTER_KEY) || "engineering-normal";
  } catch (e) {
    return "engineering-normal";
  }
}
function setActiveMasterId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_MASTER_KEY, id);
  } catch (e) {
    /* ignore */
  }
}
function getActiveMaster(): Master {
  const id = getActiveMasterId();
  const list = loadMasters();
  return list.filter((m) => m.id === id)[0] || list[0] || BUILTIN_MASTERS[0];
}

function getIndex(): RefItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(INDEX_KEY) || "[]");
    if (Array.isArray(parsed)) return parsed as RefItem[];
  } catch (e) {
    /* ignore */
  }
  return [];
}
function addToIndex(ref: string): void {
  if (!ref) return;
  try {
    const parsed = JSON.parse(localStorage.getItem(INDEX_KEY) || "[]");
    const idx: RefItem[] = Array.isArray(parsed) ? (parsed as RefItem[]) : [];
    const next = idx.filter((r) => r.ref !== ref);
    next.unshift({ ref, at: new Date().toISOString() });
    localStorage.setItem(INDEX_KEY, JSON.stringify(next.slice(0, 14)));
  } catch (e) {
    /* ignore */
  }
}

/* ============================================================================
   Bubble toolbar command definitions (SVG paths rendered in JSX)
   ============================================================================ */
interface BubbleCmd {
  cmd: string;
  title: string;
  icon: ReactNode;
}
const BUBBLE_CMDS: BubbleCmd[] = [
  {
    cmd: "bold",
    title: "Bold",
    icon: <path d="M6 4h7a4 4 0 010 8H6V4zm0 8h8a4 4 0 010 8H6v-8z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />,
  },
  {
    cmd: "italic",
    title: "Italic",
    icon: <path d="M10 4h8M6 20h8M14 4L10 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  },
  {
    cmd: "underline",
    title: "Underline",
    icon: <path d="M6 4v7a6 6 0 0012 0V4M5 20h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  },
  {
    cmd: "justifyLeft",
    title: "Align left",
    icon: <path d="M4 6h16M4 12h10M4 18h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  },
  {
    cmd: "justifyFull",
    title: "Justify",
    icon: <path d="M4 6h16M4 12h16M4 18h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  },
  {
    cmd: "insertUnorderedList",
    title: "Bullets",
    icon: (
      <>
        <circle cx="5" cy="6" r="1.4" fill="currentColor" />
        <circle cx="5" cy="12" r="1.4" fill="currentColor" />
        <circle cx="5" cy="18" r="1.4" fill="currentColor" />
        <path d="M10 6h10M10 12h10M10 18h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  {
    cmd: "insertOrderedList",
    title: "Numbered",
    icon: (
      <>
        <path d="M10 6h10M10 12h10M10 18h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <text x="2" y="8" fontSize="7" fill="currentColor">1</text>
        <text x="2" y="14" fontSize="7" fill="currentColor">2</text>
        <text x="2" y="20" fontSize="7" fill="currentColor">3</text>
      </>
    ),
  },
  {
    cmd: "removeFormat",
    title: "Clear format",
    icon: <path d="M3 3l18 18M9 5h10M11 19H6M14 5l-6 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
  },
];

/* separator positions (0-indexed) after which a .bsep divider renders */
const BUBBLE_SEPARATORS: number[] = [2, 4, 6];

/* ============================================================================
   COMPONENT
   ============================================================================ */
interface EngineeringConclusionProps {
  referenceNo?: string;
  cattleIntimationGenId?: number;
  readOnly?: boolean;
  companyName?: string;
  signatureSla?: string;
  module?: "engineering" | "fire";
}

export default function EngineeringConclusion({
  referenceNo,
  cattleIntimationGenId,
  readOnly,
  companyName,
  signatureSla,
  module = "engineering",
}: EngineeringConclusionProps) {
  const isFire = module === "fire";
  const pagesRef = useRef<HTMLDivElement | null>(null);
  const importFileRef = useRef<HTMLInputElement | null>(null);
  const sigFileRef = useRef<HTMLInputElement | null>(null);
  const refInputRef = useRef<HTMLInputElement | null>(null);
  const mstNameRef = useRef<HTMLInputElement | null>(null);
  const saveBtnRef = useRef<HTMLButtonElement | null>(null);

  const [masters, setMastersState] = useState<Master[]>(() => loadMasters());
  const [activeMasterId, setActiveMasterIdState] = useState<string>(() => getActiveMasterId());
  const [refIndex, setRefIndex] = useState<RefItem[]>(() => getIndex());
  const [toasts, setToasts] = useState<{ id: number; msg: string; kind?: string }[]>([]);
  const [inkFriendly, setInkFriendly] = useState<boolean>(() => {
    try {
      return localStorage.getItem(INK_KEY) === "1";
    } catch (e) {
      return false;
    }
  });
  const [dirty, setDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ kind: string; text: string }>({ kind: "idle", text: "Not saved yet" });
  const [saving, setSaving] = useState(false);
  const [refPanelOpen, setRefPanelOpen] = useState(false);
  const [gearOpen, setGearOpen] = useState(false);
  const [bubble, setBubble] = useState<{ vis: boolean; x: number; y: number; flip: boolean; on: string[] }>({ vis: false, x: 0, y: 0, flip: false, on: [] });
  const [refDraft, setRefDraft] = useState("");
  const [buildTick, setBuildTick] = useState(0);

  /* Single source of truth for document data — initialized lazily from the
     active master so a fresh load shows the master's real defaults, then
     mirrored into a ref so the imperative pagination engine can always read
     the latest values without stale closures. */
  const [initialState] = useState<SState>(() => initialSState());
  const S = useRef<SState>(initialState);

  const forceBuild = (): void => setBuildTick((t) => t + 1);

  const markDirty = (): void => {
    S.current.dirty = true;
    setDirty(true);
  };

  const toast = (msg: string, kind?: string): void => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, msg, kind }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  };

  const setStatus = (kind: string, text: string): void => setSaveStatus({ kind, text });

  /* ================================================================
     WORD COUNT
     ================================================================ */
  const wcTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const schedRepag = useRef<(() => void) | null>(null);

  const liveFieldHtml = (fieldKey: string): string => {
    const root = pagesRef.current;
    if (root) {
      const frags = Array.from(root.querySelectorAll('[data-fh="' + fieldKey + '"]')) as HTMLElement[];
      if (frags.length) return frags.map((f) => f.innerHTML).join("");
    }
    return S.current.fields[fieldKey] || "";
  };

  const updateWC = (secKey: string): void => {
    const root = pagesRef.current;
    if (!root) return;
    const el = root.querySelector("#wc-" + secKey) as HTMLElement | null;
    if (!el) return;
    const html = liveFieldHtml(SEC[secKey].field);
    const d = document.createElement("div");
    d.innerHTML = html;
    const total = (d.textContent || "").trim().split(/\s+/).filter(Boolean).length;
    el.textContent = total + " word" + (total !== 1 ? "s" : "");
  };

  const showWC = (secKey: string, show: boolean): void => {
    const root = pagesRef.current;
    if (!root) return;
    const el = root.querySelector("#wc-" + secKey) as HTMLElement | null;
    if (!el) return;
    const timers = wcTimers.current;
    if (timers[secKey]) clearTimeout(timers[secKey]);
    if (show) el.classList.add("on");
    else timers[secKey] = setTimeout(() => el.classList.remove("on"), 400);
  };

  /* ================================================================
     PASTE SANITISER wiring
     ================================================================ */
  const attachPaste = (el: HTMLElement, secKey?: string): void => {
    el.addEventListener("paste", (e) => {
      e.preventDefault();
      const ev = e as ClipboardEvent;
      const html = ev.clipboardData ? ev.clipboardData.getData("text/html") : "";
      const txt = ev.clipboardData ? ev.clipboardData.getData("text/plain") : "";
      if (html && html.trim()) {
        document.execCommand("insertHTML", false, sanitise(html));
      } else if (txt) {
        const cleaned = normalizeSpaces(txt);
        const ps = cleaned
          .split(/\r?\n/)
          .map((l) => (l.trim() ? "<p>" + esc(l) + "</p>" : ""))
          .filter(Boolean)
          .join("");
        document.execCommand("insertHTML", false, ps || "<p>" + esc(cleaned) + "</p>");
      }
      Array.from(el.querySelectorAll("[style]")).forEach((n) => n.removeAttribute("style"));
      if (secKey) updateWC(secKey);
    });
  };

  /* ================================================================
     PAGINATION ENGINE
     ================================================================ */
  const MIN_AFTER_HEAD = 64;

  const makePage = (): HTMLElement => {
    const p = document.createElement("div");
    p.className = "a4";
    const b = document.createElement("div");
    b.className = "a4-body";
    p.appendChild(b);
    const f = document.createElement("div");
    f.className = "a4-foot";
    f.innerHTML = '<span class="a4-brand">SURVEYMASTER</span><span class="pnum"></span>';
    p.appendChild(f);
    return p;
  };

  const buildFlowMarkup = (meta: SecMeta, secKey: string | undefined, html: string): { outer: HTMLElement; editable: HTMLElement } => {
    if (meta.kind === "boxed") {
      const card = document.createElement("div");
      card.className = "disc-card";
      const lbl = document.createElement("div");
      lbl.className = "disc-lbl";
      lbl.textContent = meta.label || "";
      const txt = document.createElement("div");
      txt.className = "disc-txt";
      if (secKey) txt.dataset.sec = secKey;
      txt.innerHTML = html;
      card.appendChild(lbl);
      card.appendChild(txt);
      return { outer: card, editable: txt };
    }
    const div = document.createElement("div");
    div.className = "pf";
    if (secKey) div.dataset.sec = secKey;
    div.innerHTML = html;
    return { outer: div, editable: div };
  };

  const makeFragmentProbe = (html: string, secKey: string | undefined, meta: SecMeta): HTMLElement => buildFlowMarkup(meta, secKey, html).outer;
const protectNumberedHeadings = (html: string): string => {
  if (!html) return html;

  return html.replace(
    /(<p[^>]*>\s*)(<strong[^>]*>)?(\d+\.\s*[^<:]+:)(<\/strong>)?(\s*<\/p>)/gi,
    (_match, start, openStrong, heading, closeStrong, end) => {
      const safeHeading = `${openStrong || ""}${heading}${closeStrong || ""}`;

      return `
        <div class="pagination-heading">
          ${safeHeading}
        </div>
      `;
    }
  );
};
  const recombineField = (fieldKey: string): void => {
    const root = pagesRef.current;
    if (!root) return;
    const frags = Array.from(root.querySelectorAll('[data-fh="' + fieldKey + '"]')) as HTMLElement[];
    if (!frags.length) return;
    S.current.fields[fieldKey] = frags.map((f) => f.innerHTML).join("");
  };

  const makeParaFragment = (
    secKey: string,
    fieldKey: string,
    meta: SecMeta,
    html: string,
    isFirst: boolean,
  ): HTMLElement => {
    const built = buildFlowMarkup(meta, secKey, html);
    const editable = built.editable;
    editable.contentEditable = readOnly ? "false" : "true";
    editable.spellcheck = false;
    editable.dataset.fh = fieldKey;
    if (isFirst && meta.kind === "plain") editable.setAttribute("data-ph", "Click to write\u2026");

    attachPaste(editable, secKey);

    editable.addEventListener("focus", () => {
      showWC(secKey, true);
      updateWC(secKey);
    });
    editable.addEventListener(
      "input",
      dbnc(() => {
        updateWC(secKey);
      }, 150),
    );
    editable.addEventListener("blur", () => {
      showWC(secKey, false);
      recombineField(fieldKey);
      markDirty();
      setTimeout(() => {
        const a = document.activeElement as HTMLElement | null;
        const stillInField = a && a.dataset && a.dataset.fh === fieldKey;
        if (!stillInField && schedRepag.current) schedRepag.current();
      }, 0);
    });
    return built.outer;
  };

  const splitHtmlToFit = (
    html: string,
    curBody: HTMLElement,
    avail: number,
    secKey: string | undefined,
    meta: SecMeta,
  ): { firstHtml: string; secondHtml: string } | null => {
    const probe = makeFragmentProbe(html, secKey, meta);
    curBody.appendChild(probe);

    const textNodes: Text[] = [];
    (function walk(n: Node) {
      if (n.nodeType === 3) {
        if (n.textContent) textNodes.push(n as Text);
      } else Array.from(n.childNodes).forEach(walk);
    })(probe);
    const originals = textNodes.map((n) => n.textContent || "");
    const totalLen = originals.reduce((s, t) => s + t.length, 0);

    if (totalLen < 12) {
      curBody.removeChild(probe);
      return null;
    }

    function applyLength(n: number): void {
      let remaining = n;
      for (let i = 0; i < textNodes.length; i++) {
        const orig = originals[i];
        if (remaining <= 0) textNodes[i].textContent = "";
        else if (orig.length <= remaining) {
          textNodes[i].textContent = orig;
          remaining -= orig.length;
        } else {
          textNodes[i].textContent = orig.slice(0, remaining);
          remaining = 0;
        }
      }
    }

    applyLength(1);
    if (curBody.scrollHeight > avail + 2) {
      curBody.removeChild(probe);
      return null;
    }

    let lo = 1;
    let hi = totalLen;
    let best = 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      applyLength(mid);
      if (curBody.scrollHeight <= avail + 2) {
        best = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    curBody.removeChild(probe);

    const fullText = originals.join("");
    let cut = best;
    if (cut > 0 && cut < fullText.length) {
      const wb = fullText.lastIndexOf(" ", cut - 1);
      if (wb > 0) cut = wb + 1;
    }
    if (cut < 8 || fullText.length - cut < 3) return null;

    const editableOf = (probe2: HTMLElement): HTMLElement => {
      return meta.kind === "boxed" ? (probe2.querySelector(".disc-txt") as HTMLElement) : probe2;
    };

    function buildHalf(mode: "first" | "second"): string {
      const half = makeFragmentProbe(html, secKey, meta);
      const editable = editableOf(half);
      const tns: Text[] = [];
      (function walk(n: Node) {
        if (n.nodeType === 3) {
          if (n.textContent) tns.push(n as Text);
        } else Array.from(n.childNodes).forEach(walk);
      })(editable);
      let acc = 0;
      tns.forEach((tn) => {
        const orig = tn.textContent || "";
        const start = acc;
        const end = acc + orig.length;
        if (mode === "first") {
          if (end <= cut) {
            /* keep */
          } else if (start >= cut) tn.textContent = "";
          else tn.textContent = orig.slice(0, cut - start);
        } else {
          if (end <= cut) tn.textContent = "";
          else if (start >= cut) {
            /* keep */
          } else tn.textContent = orig.slice(cut - start);
        }
        acc += orig.length;
      });
      Array.from(editable.querySelectorAll("b,i,u,strong,em,span")).forEach((el) => {
        const e = el as HTMLElement;
        if (!e.textContent.trim() && !e.querySelector("img")) e.remove();
      });
      Array.from(editable.querySelectorAll("p,li")).forEach((el) => {
        const e = el as HTMLElement;
        if (!e.textContent.trim() && !e.querySelector("img")) e.remove();
      });
      Array.from(editable.querySelectorAll("ul,ol")).forEach((el) => {
        if (!el.querySelector("li")) el.remove();
      });
      return editable.innerHTML;
    }

    const firstHtml = buildHalf("first");
    const secondHtml = buildHalf("second");
    const check = document.createElement("div");
    check.innerHTML = firstHtml;
    const firstEmpty = !check.textContent.trim();
    check.innerHTML = secondHtml;
    const secondEmpty = !check.textContent.trim();
    if (firstEmpty || secondEmpty) return null;

    return { firstHtml, secondHtml };
  };

  const repaginate = (retry?: boolean): void => {
    const stack = pagesRef.current;
    if (!stack) return;
    const root = stack;
    const avail = getAvail();
    root.innerHTML = "";
    const pages: HTMLElement[] = [];
    let curBody: HTMLElement;

    function openPage(): void {
      const p = makePage();
      root.appendChild(p);
      pages.push(p);
      curBody = p.querySelector(".a4-body") as HTMLElement;
    }
    openPage();

    const blockList = buildBlocksRef.current;
    blockList.forEach((block) => {
      const type = block.type;

      if (type === "para") {
        const meta = block.meta as SecMeta;
        const secKey = block.id;
        const fieldKey = meta.field;
        let remaining = protectNumberedHeadings(
  S.current.fields[fieldKey] || ""
);
        let partIndex = 0;
        let guard = 0;
        while (guard++ < 60) {
          const probe = makeFragmentProbe(remaining, secKey, meta);
          curBody.appendChild(probe);
          const fits = curBody.scrollHeight <= avail + 2;
          curBody.removeChild(probe);
          if (fits) {
            curBody.appendChild(makeParaFragment(secKey, fieldKey, meta, remaining, partIndex === 0));
            break;
          }
          const split = splitHtmlToFit(remaining, curBody, avail, secKey, meta);
          if (split) {
            curBody.appendChild(makeParaFragment(secKey, fieldKey, meta, split.firstHtml, partIndex === 0));
            partIndex++;
            openPage();
            remaining = split.secondHtml;
            continue;
          }
          if (curBody.children.length > 0) {
            openPage();
            continue;
          }
          curBody.appendChild(makeParaFragment(secKey, fieldKey, meta, remaining, partIndex === 0));
          break;
        }
        return;
      }

      const node = block.node as HTMLElement;
      if (!node) return;
      curBody.appendChild(node);
      const fits2 = curBody.scrollHeight <= avail + 2;
      if (!fits2 && curBody.children.length > 1) {
        curBody.removeChild(node);
        openPage();
        curBody.appendChild(node);
      }
      if (type === "header" && curBody.scrollHeight <= avail + 2) {
        const rem = avail - curBody.scrollHeight;
        if (rem < MIN_AFTER_HEAD && curBody.children.length > 1) {
          curBody.removeChild(node);
          openPage();
          curBody.appendChild(node);
        }
      }
    });

    pages.forEach((p) => {
      const pn = p.querySelector(".pnum");
      if (pn) pn.textContent = S.current.currentRef ? "Ref " + S.current.currentRef : "";
    });

    if (!retry) {
      if (document.fonts && document.fonts.status !== "loaded") {
        document.fonts.ready.then(() => repaginate());
        return;
      }
      const GAP_TOLERANCE = 95;
      const anomalous = pages.some((p, i) => {
        if (i === pages.length - 1) return false;
        const body = p.querySelector(".a4-body") as HTMLElement | null;
        return body && avail - body.scrollHeight > GAP_TOLERANCE;
      });
      if (anomalous) requestAnimationFrame(() => repaginate(true));
    }
  };

  /* ================================================================
     SECTION HEADER BUILDER
     ================================================================ */
  const makeSecHead = (num: string, title: string, secKey?: string | null, note?: string): HTMLElement => {
    const h = document.createElement("div");
    h.className = "sec-head";
    const sn = document.createElement("span");
    sn.className = "sec-num";
    sn.textContent = num;
    const st = document.createElement("span");
    st.className = "sec-title";
    st.textContent = title;
    h.appendChild(sn);
    h.appendChild(st);
    if (note) {
      const nn = document.createElement("span");
      nn.className = "sec-note";
      nn.textContent = note;
      h.appendChild(nn);
    }
    if (secKey) {
      const wc = document.createElement("span");
      wc.className = "wc-badge";
      wc.id = "wc-" + secKey;
      h.appendChild(wc);
    }
    return h;
  };

  /* ================================================================
     ASSESSMENT BLOCK (Section 10) — calculation engine
     ================================================================ */
  const AO = {
    fmt: fmtNumber,
    words: numberToWords,

    shrinkToFit(el: HTMLElement | null, container: HTMLElement | null, minPx: number): void {
      if (!el || !container) return;
      if (!el.dataset.baseFs) el.dataset.baseFs = String(parseFloat(getComputedStyle(el).fontSize));
      let fs = parseFloat(el.dataset.baseFs);
      el.style.fontSize = fs + "px";
      let guard = 0;
      const overflowing = () => container.scrollWidth > container.clientWidth + 0.5;
      while (overflowing() && fs > minPx && guard < 50) {
        fs -= 0.3;
        el.style.fontSize = fs + "px";
        guard++;
      }
    },

    autofit(root: HTMLElement | Document): void {
      [
        "ao-sumInsuredValue",
        "ao-currentValueDisplay",
        "ao-incidentalValue",
        "ao-freightOthersValue",
        "ao-grossLossValue",
        "ao-depBettermentValue",
        "ao-salvageValue",
        "ao-chargesValue",
        "ao-otherDeductibleValue",
      ].forEach((id) => {
        const span = root.querySelector("#" + id) as HTMLElement | null;
        if (span) AO.shrinkToFit(span, (span.closest(".ao-cwrap") as HTMLElement) || span.parentElement, 8);
      });
      [
        "ao-cifDisplay",
        "ao-subtotalValue",
        "ao-averageClauseDeductionValue",
        "ao-excessDeductionValue",
        "ao-netAssessmentValue",
        "ao-excessAmountDisplay",
        "ao-averagePercentDisplay",
      ].forEach((id) => {
        const cell = root.querySelector("#" + id) as HTMLElement | null;
        if (cell) AO.shrinkToFit(cell, cell, 9);
      });
      const pct = root.querySelector("#ao-excessPercentValue") as HTMLElement | null;
      if (pct) AO.shrinkToFit(pct, (pct.closest(".ao-pctwrap") as HTMLElement) || null, 7);
      const minV = root.querySelector("#ao-minimumExcessDisplay") as HTMLElement | null;
      if (minV) AO.shrinkToFit(minV, (minV.closest(".ao-minwrap") as HTMLElement) || null, 7);
    },

    recalc(root: HTMLElement | Document = document): void {
      const a = S.current.assessment;
      const sumInsured = Number(a.sumInsured) || 0;
      const currentValue = Number(a.currentValue) || 0;
      const incidental = Number(a.incidental) || 0;
      const freightOthers = Number(a.freightOthers) || 0;
      const grossLoss = Number(a.grossLoss) || 0;
      const depBetterment = Number(a.depBetterment) || 0;
      const salvage = Number(a.salvage) || 0;
      const charges = Number(a.charges) || 0;
      const excessPercent = Number(a.excessPercent) || 0;
      const minimumExcess = Number(a.minimumExcess) || 0;
      const otherDeductible = Number(a.otherDeductible) || 0;
      const excessBase = a.excessBase || "claim";
      const averageClauseMode = a.averageClauseMode || "Applicable";

      const riv = currentValue + incidental + freightOthers;
      const avgPercent = riv !== 0 ? (sumInsured / riv) * 100 : 0;
      const subtotal = grossLoss - depBetterment - salvage + charges;
      let avgClauseDeduction = 0;
      if (averageClauseMode === "Applicable" && riv > sumInsured) avgClauseDeduction = subtotal * (1 - sumInsured / riv);
      const afterAverage = subtotal - avgClauseDeduction;
      const excessBaseAmount = excessBase === "si" ? sumInsured : afterAverage;
      const excessAmount = excessBaseAmount * (excessPercent / 100);
      const excessDeduction = Math.max(excessAmount, minimumExcess);
      const netAssessment = afterAverage - excessDeduction - otherDeductible;

      S.current.assessment.cif = riv;
S.current.assessment.averagePercent = avgPercent;
S.current.assessment.excessAmount = excessAmount;
S.current.assessment.subtotal = subtotal;
S.current.assessment.averageClauseDeduction =
  avgClauseDeduction;
S.current.assessment.excessDeduction =
  excessDeduction;
S.current.assessment.netAssessment =
  netAssessment;
S.current.assessment.amountInWords =
  AO.words(netAssessment);
      const setTxt = (id: string, val: string) => {
        const el = root.querySelector("#" + id) as HTMLElement | null;
        if (el) el.textContent = val;
      };
      setTxt("ao-sumInsuredValue", AO.fmt(sumInsured));
      setTxt("ao-currentValueDisplay", AO.fmt(currentValue));
      setTxt("ao-incidentalValue", AO.fmt(incidental));
      setTxt("ao-freightOthersValue", AO.fmt(freightOthers));
      setTxt("ao-grossLossValue", AO.fmt(grossLoss));
      setTxt("ao-depBettermentValue", AO.fmt(depBetterment));
      setTxt("ao-salvageValue", AO.fmt(salvage));
      setTxt("ao-chargesValue", AO.fmt(charges));
      setTxt("ao-otherDeductibleValue", AO.fmt(otherDeductible));
      setTxt("ao-minimumExcessDisplay", AO.fmt(minimumExcess));
      setTxt("ao-excessPercentValue", excessPercent.toFixed(2));

      setTxt("ao-cifDisplay", "\u20B9" + AO.fmt(riv));
      setTxt("ao-averagePercentDisplay", avgPercent.toFixed(2) + "%");
      setTxt("ao-excessAmountDisplay", "\u20B9" + AO.fmt(excessAmount));
      setTxt("ao-subtotalValue", "\u20B9" + AO.fmt(subtotal));
      setTxt("ao-averageClauseDeductionValue", "\u20B9" + AO.fmt(avgClauseDeduction));
      setTxt("ao-excessDeductionValue", "\u20B9" + AO.fmt(excessDeduction));
      setTxt("ao-netAssessmentValue", "\u20B9" + AO.fmt(netAssessment));
      setTxt("ao-amountInWordsDisplay", AO.words(netAssessment) + " Only");
      setTxt("ao-excessBasePill", excessBase === "si" ? "S.I. @" : "Claim @");
      setTxt("ao-avgClausePill", averageClauseMode);

      const cifCell = root.querySelector("#ao-cifDisplay") as HTMLElement | null;
      if (cifCell) {
        cifCell.classList.remove("ao-bg-red", "ao-bg-green", "ao-bg-yellow");
        if (riv > sumInsured) cifCell.classList.add("ao-bg-red");
        else if (riv < sumInsured) cifCell.classList.add("ao-bg-green");
        else cifCell.classList.add("ao-bg-yellow");
      }
      requestAnimationFrame(() => AO.autofit(root));
    },
  };

  const buildAssessment = (): HTMLElement => {
    const a = S.current.assessment;
    const wrap = document.createElement("div");
    wrap.appendChild(makeSecHead("10", "ASSESSMENT OVERVIEW", null));

    const outer = document.createElement("div");
    outer.className = "ao-wrap";
    outer.innerHTML =
      '<div class="ao-frame ao-left">' +
      '<table class="ao-sheet ao-left" aria-label="Assessment Overview \u2014 Valuation">' +
      '<colgroup><col/><col/><col/><col/><col/><col/></colgroup>' +
      '<tr><td class="ao-topL">Insured Item</td><td></td><td class="ao-topR ao-right-al">Amount (\u20B9)</td><td></td><td colspan="2" class="ao-topR">Basis of Settlement</td></tr>' +
      '<tr><td class="ao-label">[SI]</td><td class="ao-colon">:</td>' +
      '<td class="ao-boxed-si"><div class="ao-cwrap"><span class="ao-csym">\u20B9</span><span id="ao-sumInsuredValue" class="ao-editable" contenteditable="true" data-an="sumInsured">0.00</span></div></td>' +
      '<td></td><td colspan="2" class="ao-basis ao-editable" contenteditable="true" data-as="basisOfSettlement">' + esc(a.basisOfSettlement) + "</td></tr>" +
      '<tr><td class="ao-label">Current Value</td><td class="ao-colon">:</td>' +
      '<td class="ao-valbox ao-cream"><div class="ao-cwrap"><span class="ao-csym">\u20B9</span><span id="ao-currentValueDisplay" class="ao-editable" contenteditable="true" data-an="currentValue">0.00</span></div></td>' +
      '<td></td><td colspan="2" class="ao-basis">Policy Excess Clause</td></tr>' +
      '<tr><td class="ao-label">Incidental [C]</td><td class="ao-colon">:</td>' +
      '<td class="ao-valbox ao-cream"><div class="ao-cwrap"><span class="ao-csym">\u20B9</span><span id="ao-incidentalValue" class="ao-editable" contenteditable="true" data-an="incidental">0.00</span></div></td>' +
      '<td></td><td class="ao-basis-red ao-toggle centerText" id="ao-excessBasePill" title="Click to toggle Claim @ / S.I. @">Claim @</td>' +
      '<td class="ao-basis-red"><div class="ao-pctwrap"><span id="ao-excessPercentValue" class="ao-editable ao-red" contenteditable="true" data-an="excessPercent">0.00</span><span class="ao-red">%</span></div></td></tr>' +
      '<tr><td class="ao-label">Freight/Oth.</td><td class="ao-colon">:</td>' +
      '<td class="ao-valbox ao-cream"><div class="ao-cwrap"><span class="ao-csym">\u20B9</span><span id="ao-freightOthersValue" class="ao-editable" contenteditable="true" data-an="freightOthers">0.00</span></div></td>' +
      "<td></td><td></td><td></td></tr>" +
      '<tr><td class="ao-label">RIV</td><td class="ao-colon">:</td>' +
      '<td id="ao-cifDisplay" class="ao-result">\u20B90.00</td>' +
      '<td></td><td colspan="2" class="ao-basis-red centerText ao-red" id="ao-excessAmountDisplay">\u20B90.00</td></tr>' +
      '<tr><td class="ao-label">Average %</td><td class="ao-colon">:</td>' +
      '<td id="ao-averagePercentDisplay" class="ao-result">0.00%</td>' +
      '<td></td><td colspan="2" class="ao-basis-red centerText ao-red">' +
      '<div class="ao-minwrap"><span>Min</span><span id="ao-minimumExcessDisplay" class="ao-editable" contenteditable="true" data-an="minimumExcess">0.00</span></div></td></tr>' +
      '<tr><td colspan="6" class="ao-notes-cell"><div class="ao-notes-box ao-editable" contenteditable="true" data-as="assessmentNote">' + esc(a.assessmentNote) + "</div></td></tr>" +
      "</table>" +
      "</div>" +
      '<div class="ao-gap"></div>' +
      '<div class="ao-stack">' +
      '<div class="ao-frame ao-right">' +
      '<table class="ao-sheet ao-right" aria-label="Assessment Overview \u2014 Loss &amp; Deductions">' +
      '<colgroup><col/><col/><col/><col/><col/></colgroup>' +
      '<tr><td></td><td colspan="2" class="ao-topPeach">Gross Loss Arrived</td><td class="ao-colon">:</td>' +
      '<td class="ao-boxed-gross"><div class="ao-cwrap"><span class="ao-csym">\u20B9</span><span id="ao-grossLossValue" class="ao-editable" contenteditable="true" data-an="grossLoss">0.00</span></div></td></tr>' +
      '<tr><td class="ao-icon ao-i-red">[\u2212]</td><td class="ao-labelR">Less : Dep/Betterment</td>' +
      '<td class="ao-smitalic ao-editable" contenteditable="true" data-as="depMethod">' + esc(a.depMethod) + '</td><td class="ao-colon">:</td>' +
      '<td class="ao-result"><div class="ao-cwrap"><span class="ao-csym">\u20B9</span><span id="ao-depBettermentValue" class="ao-editable" contenteditable="true" data-an="depBetterment">0.00</span></div></td></tr>' +
      '<tr><td class="ao-icon ao-i-red">[\u2212]</td><td class="ao-labelR">Less : Salvage Value</td>' +
      '<td class="ao-smitalic ao-editable" contenteditable="true" data-as="salvageMethod">' + esc(a.salvageMethod) + '</td><td class="ao-colon">:</td>' +
      '<td class="ao-result ao-gold"><div class="ao-cwrap"><span class="ao-csym">\u20B9</span><span id="ao-salvageValue" class="ao-editable" contenteditable="true" data-an="salvage">0.00</span></div></td></tr>' +
      '<tr><td class="ao-icon ao-i-green">[+]</td><td class="ao-labelR">Add : Charges</td>' +
      '<td class="ao-smitalic ao-editable" contenteditable="true" data-as="chargesType">' + esc(a.chargesType) + '</td><td class="ao-colon">:</td>' +
      '<td class="ao-result ao-green"><div class="ao-cwrap"><span class="ao-csym">\u20B9</span><span id="ao-chargesValue" class="ao-editable" contenteditable="true" data-an="charges">0.00</span></div></td></tr>' +
      '<tr><td class="ao-icon">[=]</td><td colspan="2" class="ao-labelR">Subtotal</td><td class="ao-colon">:</td>' +
      '<td id="ao-subtotalValue" class="ao-boxed-sub">\u20B90.00</td></tr>' +
      '<tr><td class="ao-icon ao-i-red">[\u2212]</td><td class="ao-labelR">Less : Average Clause</td>' +
      '<td class="ao-smitalic centerText ao-toggle" id="ao-avgClausePill" title="Click to toggle Applicable / Waived / Adequate">Applicable</td><td class="ao-colon">:</td>' +
      '<td id="ao-averageClauseDeductionValue" class="ao-result ao-red">\u20B90.00</td></tr>' +
      '<tr><td class="ao-icon ao-i-red">[\u2212]</td><td class="ao-labelR">Less : Policy Excess</td>' +
      '<td class="ao-smitalic centerText">Which is Higher</td><td class="ao-colon">:</td>' +
      '<td id="ao-excessDeductionValue" class="ao-result ao-red">\u20B90.00</td></tr>' +
      '<tr><td class="ao-icon">[\u2212]</td><td class="ao-labelR">Less : Other Deductions</td>' +
      '<td class="ao-smitalic ao-editable" contenteditable="true" data-as="otherDeductionType">' + esc(a.otherDeductionType) + '</td><td class="ao-colon">:</td>' +
      '<td class="ao-result"><div class="ao-cwrap"><span class="ao-csym">\u20B9</span><span id="ao-otherDeductibleValue" class="ao-editable" contenteditable="true" data-an="otherDeductible">0.00</span></div></td></tr>' +
      '<tr><td></td><td colspan="2" class="ao-labelR" style="text-align:right;padding-right:5px;">Net Adjusted Loss</td><td class="ao-colon">:</td>' +
      '<td id="ao-netAssessmentValue" class="ao-net">\u20B90.00</td></tr>' +
      "</table>" +
      "</div>" +
      '<div class="ao-words"><span id="ao-amountInWordsDisplay">\u2014</span></div>' +
      "</div>";

    wrap.appendChild(outer);

    //Array.from(outer.querySelectorAll("[contenteditable]")).forEach((el) => attachPaste(el as HTMLElement));

    Array.from(outer.querySelectorAll("[contenteditable]")).forEach((el) => {
      const editableElement = el as HTMLElement;
      editableElement.contentEditable = readOnly ? "false" : "true";
      if (!readOnly) {
        attachPaste(editableElement);
      }
    });

    const basePill = outer.querySelector("#ao-excessBasePill") as HTMLElement;
    basePill.addEventListener("click", () => {
      S.current.assessment.excessBase = cycle(EXCESS_BASE_CYCLE, S.current.assessment.excessBase || "claim");
      markDirty();
      AO.recalc();
    });
    const avgPill = outer.querySelector("#ao-avgClausePill") as HTMLElement;
    avgPill.addEventListener("click", () => {
      S.current.assessment.averageClauseMode = cycle(AVG_CLAUSE_CYCLE, S.current.assessment.averageClauseMode || "Applicable");
      markDirty();
      AO.recalc();
    });

    AO.recalc(outer);
    return wrap;
  };

  /* ================================================================
     CLOSING BLOCK (thanks / signature / insured)
     ================================================================ */
  const renderSig = (box: HTMLElement): void => {
    box.innerHTML = "";
    if (S.current.sigImg) {
      box.classList.add("filled");
      const img = document.createElement("img");
      img.src = S.current.sigImg;
      img.alt = "Signature";
      box.appendChild(img);
      const rm = document.createElement("button");
      rm.className = "sig-rm";
      rm.title = "Remove";
      rm.textContent = "\u00D7";
      box.appendChild(rm);
      rm.addEventListener("click", (e) => {
        e.stopPropagation();
        S.current.sigImg = null;
        box.classList.remove("filled");
        renderSig(box);
        markDirty();
        toast("Signature removed");
      });
    } else {
      box.classList.remove("filled");
      const ph = document.createElement("span");
      ph.className = "sig-ph";
      ph.innerHTML = "Click to upload<br>signature / seal";
      box.appendChild(ph);
    }
  };

  const buildClosing = (): { thanks: HTMLElement; signature: HTMLElement; insured: HTMLElement } => {
    const f = S.current.fields;

    const thanks = document.createElement("div");
    thanks.className = "pblock";
    const ty = document.createElement("div");
    ty.className = "disc-thanks";
    ty.contentEditable = readOnly ? "false" : "true";
    ty.spellcheck = false;
    ty.dataset.f = "disc-thanks";
    ty.textContent = f["disc-thanks"];
    thanks.appendChild(ty);

    const signature = document.createElement("div");
    signature.className = "pblock";
    signature.innerHTML =
      '<div class="sig-wrap">' +
      '<div class="sig-left">' +
      '<div class="wr">With regards,</div>' +
      '<div class="sf sf-name" contenteditable="true" data-f="sig-name">' + esc(f["sig-name"]) + "</div>" +
      '<div class="sf sf-sla"  contenteditable="true" data-f="sig-sla">' + esc(f["sig-sla"]) + "</div>" +
      '<div class="sf sf-co"   contenteditable="true" data-f="sig-co">' + esc(f["sig-co"]) + "</div>" +
      '<div class="sf sf-enc"  contenteditable="true" data-f="sig-enc">' + esc(f["sig-enc"]) + "</div>" +
      "</div>" +
      '<div class="sig-right">' +
      '<div class="sig-box" id="sigBox" tabindex="0" role="button" aria-label="Upload signature and seal image"></div>' +
      '<div class="sig-cap">Signature &amp; Seal</div>' +
      "</div>" +
      "</div>";

    const insured = document.createElement("div");
    insured.className = "pblock";
    insured.innerHTML =
      '<div class="insured"><div class="insured-hd">Insured Details</div>' +
      '<table class="ins-tbl"><tbody>' +
      '<tr><th>Legal Name</th><td contenteditable="true" data-f="ins-name">' + esc(f["ins-name"]) + "</td>" +
      '<th>Bank Name</th><td contenteditable="true" data-f="ins-bank">' + esc(f["ins-bank"]) + "</td></tr>" +
      '<tr><th>Aadhaar</th><td class="mn" contenteditable="true" data-f="ins-aadh">' + esc(f["ins-aadh"]) + "</td>" +
      '<th>Account No.</th><td class="mn" contenteditable="true" data-f="ins-acct">' + esc(f["ins-acct"]) + "</td></tr>" +
      '<tr><th>PAN</th><td class="mn" contenteditable="true" data-f="ins-pan">' + esc(f["ins-pan"]) + "</td>" +
      '<th>IFSC Code</th><td class="mn" contenteditable="true" data-f="ins-ifsc">' + esc(f["ins-ifsc"]) + "</td></tr>" +
      "</tbody></table></div>";

    const all = [thanks, signature, insured];
    if (readOnly) {
      const sigBox = signature.querySelector("#sigBox") as HTMLElement;
      if (sigBox) {
         sigBox.style.pointerEvents = "none";
        sigBox.setAttribute("tabindex", "-1");
      }
    }
    all.forEach((block) => {
      Array.from(block.querySelectorAll("[contenteditable]")).forEach((el) => {
      const e = el as HTMLElement;

      e.contentEditable = readOnly ? "false" : "true";

      if (!readOnly && !e.dataset.sec && !e.dataset.as) {
        attachPaste(e);
      }
    });
  });

    const box = signature.querySelector("#sigBox") as HTMLElement;
    renderSig(box);
    box.addEventListener("click", (e) => {
      if ((e.target as HTMLElement).classList.contains("sig-rm")) return;
      if (!S.current.sigImg && sigFileRef.current) sigFileRef.current.click();
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!S.current.sigImg && sigFileRef.current) sigFileRef.current.click();
      }
    });

    return { thanks, signature, insured };
  };

  /* ================================================================
     BUILD DOCUMENT — register blocks then paginate
     ================================================================ */
  interface Block {
    id: string;
    node: HTMLElement | null;
    type: string;
    meta?: SecMeta;
  }
  const buildBlocksRef = useRef<Block[]>([]);

  const buildDocument = (): void => {
    const blocks: Block[] = [];

    blocks.push({ id: "assessment", node: buildAssessment(), type: "fixed" });
    blocks.push({ id: "h11", node: makeSecHead("11", "OBSERVATIONS & NOTES", "obs"), type: "header" });
    blocks.push({ id: "obs", node: null, type: "para", meta: SEC.obs });
    blocks.push({
      id: "h12",
      node: makeSecHead("12", "PROXIMATE CAUSE OF LOSS", "cause", "(as determined by undersigned surveyor)"),
      type: "header",
    });
    blocks.push({ id: "cause", node: null, type: "para", meta: SEC.cause });
    blocks.push({ id: "h13", node: makeSecHead("13", "CONCLUDING REMARKS", "remarks"), type: "header" });
    blocks.push({ id: "remarks", node: null, type: "para", meta: SEC.remarks });
    blocks.push({ id: "disc", node: null, type: "para", meta: SEC.disc });

    const closing = buildClosing();
    blocks.push({ id: "closing-thanks", node: closing.thanks, type: "fixed" });
    blocks.push({ id: "closing-signature", node: closing.signature, type: "fixed" });
    blocks.push({ id: "closing-insured", node: closing.insured, type: "fixed" });

    buildBlocksRef.current = blocks;
    repaginate();
  };

  /* debounced repagination (imperative, for flowing-field blur edits) */
  useEffect(() => {
    schedRepag.current = dbnc(() => {
      requestAnimationFrame(() => repaginate());
    }, 80);
    return () => {
      schedRepag.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* rebuild document whenever the build tick changes */
  useEffect(() => {
    buildDocument();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildTick]);

  /* ================================================================
     GLOBAL BLUR — assessment + closing fields
     ================================================================ */
  useEffect(() => {
    const onFocusOut = (e: FocusEvent): void => {
      const t = e.target as HTMLElement | null;
      if (!t || !(t as HTMLElement & { isContentEditable?: boolean }).isContentEditable) return;
      if (t.dataset.sec) return;
      if (t.dataset.an) {
        const raw = (t.textContent || "").replace(/[^0-9.\-]/g, "");
        (S.current.assessment as unknown as Record<string, unknown>)[t.dataset.an] = raw === "" ? 0 : parseFloat(raw) || 0;
        markDirty();
        AO.recalc();
        return;
      }
      if (t.dataset.as) {
        (S.current.assessment as unknown as Record<string, unknown>)[t.dataset.as] = t.textContent.trim();
        markDirty();
        AO.recalc();
        return;
      }
      if (t.dataset.fh) {
        S.current.fields[t.dataset.fh] = t.innerHTML;
        markDirty();
        return;
      }
      if (t.dataset.f) {
        S.current.fields[t.dataset.f] = t.textContent.trim();
        markDirty();
        return;
      }
    };
    document.addEventListener("focusout", onFocusOut, true);
    return () => document.removeEventListener("focusout", onFocusOut, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ================================================================
     KEYBOARD SHORTCUTS
     ================================================================ */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        doSave();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        doPrint();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ================================================================
     SAVE / LOAD
     ================================================================ */
  const payload = (): Record<string, unknown> => ({
    v: 4,
    ref: S.current.currentRef,
    fields: S.current.fields,
    assessment: S.current.assessment,
    sigImg: S.current.sigImg,
    at: new Date().toISOString(),
  });

  const migrateParasToFields = (d: Record<string, unknown> | null | undefined): Fields => {
    const out: Fields = Object.assign({}, (d && (d.fields as Fields)) || {});
    if (!d) return out;
    const paras = d.paras as Record<string, string[]> | undefined;
    if (paras) {
      ["obs", "cause", "remarks"].forEach((k) => {
        const arr = paras[k];
        if (arr && arr.length) out[SEC[k].field] = arr.join("");
      });
    }
    const h = (d.html || d.richHtml) as Record<string, string> | undefined;
    if (h) {
      if (h.obs) out["obs-html"] = h.obs;
      if (h.cause) out["cause-html"] = h.cause;
      if (h.remarks) out["remarks-html"] = h.remarks;
    }
    const fv = (d.fields as Record<string, string>) || {};
    const pairs: [string, string][] = [
      ["observations-content", "obs-html"],
      ["proximate-cause-content", "cause-html"],
      ["concluding-remarks-content", "remarks-html"],
    ];
    pairs.forEach(([a, b]) => {
      if (fv[a])
        out[b] = fv[a]
          .split("\n")
          .filter(Boolean)
          .map((l) => "<p>" + esc(l) + "</p>")
          .join("");
    });
    return out;
  };

  const loadProfileInto = (target: SState): boolean => {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return false;
      const p = JSON.parse(raw) as Record<string, unknown>;
      if (p.sigName != null) target.fields["sig-name"] = String(p.sigName);
      if (p.sigSla != null) target.fields["sig-sla"] = String(p.sigSla);
      if (p.sigCo != null) target.fields["sig-co"] = String(p.sigCo);
      if ("sigImg" in p) target.sigImg = (p.sigImg as string) || null;
      return true;
    } catch (e) {
      return false;
    }
  };

  const saveProfileFromCurrent = (): void => {
    try {
      localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({
          sigName: S.current.fields["sig-name"],
          sigSla: S.current.fields["sig-sla"],
          sigCo: S.current.fields["sig-co"],
          sigImg: S.current.sigImg,
        }),
      );
    } catch (e) {
      /* ignore */
    }
  };

  const applyTemplate = (): void => {
    const master = getActiveMaster();
    S.current.fields = { ...DEFAULT_FIELDS, "obs-html": master.obsHtml, "cause-html": master.causeHtml, "remarks-html": master.remarksHtml };
    S.current.assessment = JSON.parse(JSON.stringify(master.assessment));
    S.current.sigImg = null;
    loadProfileInto(S.current);
    S.current.dirty = false;
    setDirty(false);
  };

  const applyPayload = (d: Record<string, unknown>): void => {
    const migratedFields = migrateParasToFields(d);
    S.current.fields = sanitiseFields(Object.assign({}, TEMPLATE_FIELDS, migratedFields));
    S.current.assessment = Object.assign({}, TEMPLATE_ASSESSMENT, (d.assessment as Assessment) || {});
    S.current.sigImg = "sigImg" in d ? sanitiseImage((d.sigImg as string) || null) : null;
    S.current.dirty = false;
    setDirty(false);
  };

  const switchClaim = (newRef: string): void => {
    newRef = (newRef || "").trim();
    if (newRef === S.current.currentRef) return;
    const leavingScratch = !S.current.currentRef;
    if (S.current.dirty) {
      try {
        localStorage.setItem(claimKey(S.current.currentRef), JSON.stringify(payload()));
        saveProfileFromCurrent();
        if (S.current.currentRef) addToIndex(S.current.currentRef);
      } catch (e) {
        /* ignore */
      }
    }
    S.current.currentRef = newRef;
    try {
      localStorage.setItem(LASTREF_KEY, newRef);
    } catch (e) {
      /* ignore */
    }
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(claimKey(S.current.currentRef));
    } catch (e) {
      /* ignore */
    }
    let loadedOK = false;
    if (raw) {
      try {
        applyPayload(JSON.parse(raw));
        loadedOK = true;
        toast("Loaded claim " + newRef, "ok");
      } catch (e) {
        applyTemplate();
        toast("Could not read saved data \u2014 starting fresh", "err");
      }
    } else if (leavingScratch && newRef) {
      /* they were actively composing before naming the claim — persist the
         current draft under the new ref so reopening it later finds it */
      try {
        localStorage.setItem(claimKey(newRef), JSON.stringify(payload()));
        addToIndex(newRef);
        localStorage.setItem(LASTREF_KEY, newRef);
      } catch (e) {
        /* ignore */
      }
      toast("Filed this draft under claim " + newRef, "ok");
    } else {
      applyTemplate();
      if (newRef) toast("Started new claim " + newRef, "ok");
    }
    setStatus("idle", loadedOK ? "Loaded \u2014 no changes yet" : "Not saved yet");
    if (refInputRef.current) refInputRef.current.value = S.current.currentRef;
    setRefDraft(S.current.currentRef);
    setRefIndex(getIndex());
    forceBuild();
  };

  // const doSave = (): void => {
  //   setStatus("saving", "Saving\u2026");
  //   setSaving(true);
  //   if (saveBtnRef.current) saveBtnRef.current.disabled = true;
  //   setTimeout(() => {
  //     try {
  //       localStorage.setItem(claimKey(S.current.currentRef), JSON.stringify(payload()));
  //       saveProfileFromCurrent();
  //       if (S.current.currentRef) {
  //         addToIndex(S.current.currentRef);
  //         localStorage.setItem(LASTREF_KEY, S.current.currentRef);
  //       }
  //     } catch (err) {
  //       setStatus("err", "Save failed");
  //       setSaving(false);
  //       if (saveBtnRef.current) saveBtnRef.current.disabled = false;
  //       toast("Storage full \u2014 could not save", "err");
  //       return;
  //     }
  //     S.current.dirty = false;
  //     setDirty(false);
  //     setStatus("saved", "Saved at " + new Date().toLocaleTimeString());
  //     setSaving(false);
  //     if (saveBtnRef.current) saveBtnRef.current.disabled = false;
  //     toast(S.current.currentRef ? "Draft saved to claim " + S.current.currentRef : "Saved as unfiled \u2014 set a Claim Ref above to file it", "ok");
  //   }, 480);
  // };

  const doSave = async (): Promise<void> => {
  if (!cattleIntimationGenId) {
    toast("Missing cattleIntimationGenId", "err");
    return;
  }

  try {
    setStatus("saving", "Saving...");
    setSaving(true);

    // Important:
    // If user is currently typing in a contenteditable field,
    // trigger blur first so focusout saves latest value into S.current.
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    const fields = S.current.fields;

    const apiPayload: SaveConclusionRequest = {
      data: {
        observationsAndNotes: fields["obs-html"] || "",

        proximateCauseOfLoss: fields["cause-html"] || "",

        concludingRemarks: fields["remarks-html"] || "",

        disclaimers: {
          boldDisclaimer: "",
          disclosureText: fields["disc-html"] || "",
          thankYouText: fields["disc-thanks"] || "",
        },

        signatureSection: {
          signatureName: fields["sig-name"] || "",
          signatureSla: fields["sig-sla"] || "",
          signatureCompany: fields["sig-co"] || "",
          enclosures: fields["sig-enc"] || "",
        },

        accountDetails: {
          legalName: fields["ins-name"] || "",
          bankName: fields["ins-bank"] || "",
          aadhaar: fields["ins-aadh"] || "",
          accountNumber: fields["ins-acct"] || "",
          pan: fields["ins-pan"] || "",
          ifsc: fields["ins-ifsc"] || "",
        },
      },

      metaData: {
        cattleIntimationGenId: cattleIntimationGenId,
        createdBy: localStorage.getItem("userName") || "",
      },
    };

    const nowDate = new Date();
    const uiPayload: any = {
      ...apiPayload.data,
      assessment: S.current.assessment,
      metaData: apiPayload.metaData,
      place:
        fields["place"] ||
        fields["sig-place"] ||
        localStorage.getItem("place") ||
        "",
      reportDate: nowDate.toLocaleDateString("en-GB"),
      netAssessment: Number(S.current.assessment.netAssessment || 0),
      amountInWords: S.current.assessment.amountInWords || "",
      signatureImage: S.current.sigImg || null,
    };

    console.log(
      "[EngineeringConclusion] Save payload:",
      isFire ? uiPayload : apiPayload
    );

    const response = isFire
      ? await fireSurveyService.saveConclusionUi(
          Number(cattleIntimationGenId),
          uiPayload,
          localStorage.getItem("userName") || "",
        )
      : await miscSurveyWizardService.saveConclusion(apiPayload);

    console.log(
      "[EngineeringConclusion] Save response:",
      response
    );

    if (
      response?.httpStatus !== "OK" &&
      response?.httpStatus !== "SUCCESS"
    ) {
      throw new Error(
        response?.message || "Failed to save conclusion"
      );
    }

    S.current.dirty = false;
    setDirty(false);

    setStatus(
      "saved",
      "Saved at " + new Date().toLocaleTimeString()
    );

    toast(
      isFire
        ? "Fire Conclusion saved successfully"
        : "Engineering Conclusion saved successfully",
      "ok"
    );

  } catch (error) {
    console.error(
      "[EngineeringConclusion] Save failed:",
      error
    );

    setStatus("err", "Save failed");

    toast(
      error instanceof Error
        ? error.message
        : isFire
          ? "Failed to save Fire Conclusion"
          : "Failed to save Engineering Conclusion",
      "err"
    );
  } finally {
    setSaving(false);
  }
};
  const doPrint = (): void => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  repaginate();
  requestAnimationFrame(() => requestAnimationFrame(() => printViaIsolatedIframe()));
};

/* Prints from a hidden iframe with its own window/document.
   This avoids firing the app-wide `beforeprint` listener that's
   registered on the top-level window (surveyLogic.ts's
   _beforePrintFix / syncPctLossOverlay), which crashes on this
   page because it expects DOM structure that only exists on the
   Motor/Marine report layout. */
const printViaIsolatedIframe = (): void => {
  const pagesEl = pagesRef.current;
  if (!pagesEl) {
    window.print();
    return;
  }

  const styleEl = document.getElementById("engineering-conclusion-styles") as HTMLStyleElement | null;
  const cssText = styleEl ? styleEl.textContent : STYLE_CSS;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    window.print();
    return;
  }

  doc.open();
  doc.write(
    "<!DOCTYPE html><html><head><meta charset=\"UTF-8\">" +
      '<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Roboto:wght@400;700&family=Roboto+Condensed:wght@400;700&family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">' +
      "<style>" +
      cssText +
      "[contenteditable]{outline:none!important;background:transparent!important}" +
      ".wc-badge,.notice{display:none}" +
      "@page{size:A4;margin:0}" +
      "body{margin:0;padding:0;background:#fff}" +
      "</style></head><body>" +
      '<div class="doc-stack' +
      (inkFriendly ? " ink-friendly" : "") +
      '">' +
      pagesEl.innerHTML +
      "</div></body></html>",
  );
  doc.close();

  let printed = false;
  const cleanup = (): void => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 500);
  };
const triggerPrint = (): void => {
    if (printed) return;
    printed = true;
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (err) {
      window.print();
    } finally {
      cleanup();
    }
  };

  const ifWin = iframe.contentWindow as (Window & { document: { fonts?: { ready: Promise<unknown> } } }) | null;
  if (ifWin?.document?.fonts) {
    ifWin.document.fonts.ready.then(triggerPrint).catch(triggerPrint);
    setTimeout(triggerPrint, 700); // backstop if fonts never resolve
  } else {
    setTimeout(triggerPrint, 300);
  }
};
  /* beforeprint — flush any in-progress edit and force a fresh layout pass
     without triggering print (avoids recursion). */
  const handleBeforePrint = (): void => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    repaginate();
  };

  /* ================================================================
     EXPORT / IMPORT
     ================================================================ */
  const dl = (name: string, content: string, mime: string): void => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const safeRefName = (): string => (S.current.currentRef ? "-" + S.current.currentRef.replace(/[^A-Za-z0-9\-\_.]/g, "-") : "");

  const exportJson = (): void => {
    const fname = "conclusion-draft" + safeRefName() + ".json";
    dl(fname, JSON.stringify(payload(), null, 2), "application/json");
    toast("Draft exported as JSON", "ok");
  };

  const onImportFile = (e: ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = (ev) => {
      const res = ev.target?.result;
      if (res == null) return;
      try {
        const parsed = JSON.parse(String(res)) as Record<string, unknown>;
        const src = (parsed.data as Record<string, unknown>) || parsed;
        const migratedFields = migrateParasToFields(src);
        S.current.fields = sanitiseFields(Object.assign({}, TEMPLATE_FIELDS, migratedFields));
        const incomingAssessment = (src.assessment as Assessment) || (src.assessmentOverview as Assessment);
        if (incomingAssessment) S.current.assessment = Object.assign({}, TEMPLATE_ASSESSMENT, incomingAssessment);
        if (src.sigImg || src.signatureImg) S.current.sigImg = sanitiseImage((src.sigImg as string) || (src.signatureImg as string) || null);
        forceBuild();
        toast("Draft imported", "ok");
      } catch (x) {
        toast("Could not read file \u2014 expected JSON draft", "err");
      }
    };
    r.readAsText(file);
    e.target.value = "";
  };

  const exportHtml = (): void => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    repaginate();
    requestAnimationFrame(() => {
      const pagesEl = pagesRef.current;
      const styleEl = document.getElementById("engineering-conclusion-styles") as HTMLStyleElement | null;
      const snap =
        "<!DOCTYPE html><html><head><meta charset=\"UTF-8\">" +
        "<title>Marine Survey \u2014 Conclusion Report</title>" +
        '<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Roboto:wght@400;700&family=Roboto+Condensed:wght@400;700&family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">' +
        "<style>" +
        (styleEl ? styleEl.textContent : STYLE_CSS) +
        "[contenteditable]{outline:none!important;background:transparent!important}" +
        ".wc-badge,.notice{display:none}" +
        "@media screen{ body{padding:20px} }" +
        "@media print{ body{padding:0!important;margin:0!important} }" +
        "</style>" +
        "</head><body style=\"background:#fff\">" +
        '<div class="doc-stack' + (inkFriendly ? " ink-friendly" : "") + '">' +
        (pagesEl ? pagesEl.innerHTML : "") +
        "</div></body></html>";
      dl("conclusion-report" + safeRefName() + ".html", snap, "text/html");
      toast("HTML exported", "ok");
    });
  };

  /* ================================================================
     BUBBLE TOOLBAR (selection-driven)
     ================================================================ */
  const refreshBubbleOn = (): void => {
    const on: string[] = [];
    BUBBLE_CMDS.forEach((b) => {
      try {
        if (document.queryCommandState(b.cmd)) on.push(b.cmd);
      } catch (x) {
        /* ignore */
      }
    });
    setBubble((prev) => ({ ...prev, on }));
  };

  const runCmd = (cmd: string): void => {
    document.execCommand(cmd, false, null as unknown as string);
    if (cmd === "removeFormat") {
      if (document.queryCommandState("insertUnorderedList")) document.execCommand("insertUnorderedList");
      if (document.queryCommandState("insertOrderedList")) document.execCommand("insertOrderedList");
    }
    refreshBubbleOn();
  };

  useEffect(() => {
    const onSel = dbnc(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !(sel.toString() || "").trim()) {
        setTimeout(() => setBubble((prev) => ({ ...prev, vis: false })), 180);
        return;
      }
      const node = sel.anchorNode;
      const host = node && (node.nodeType === 1 ? (node as HTMLElement) : node.parentElement);
      if (!host || !host.closest('[contenteditable="true"]')) {
        setBubble((prev) => ({ ...prev, vis: false }));
        return;
      }
      try {
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        if (!rect.width && !rect.height) return;
        const bW = 230;
        const bH = 36;
        let left = rect.left + rect.width / 2 - bW / 2;
        let top = rect.top - bH - 10;
        left = Math.max(8, Math.min(left, window.innerWidth - bW - 8));
        let flip = false;
        if (top < 8) {
          top = rect.bottom + 10;
          flip = true;
        }
        setBubble({ vis: true, x: left, y: top, flip, on: [] });
        refreshBubbleOn();
      } catch (x) {
        /* ignore */
      }
    }, 60);
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ================================================================
     MASTER DATA MANAGEMENT
     ================================================================ */
  const saveMaster = (): void => {
    const name = (mstNameRef.current?.value || "").trim();
    if (!name) {
      toast("Enter a name for this master first", "err");
      mstNameRef.current?.focus();
      return;
    }
    const list = [...masters];
    const id = "custom-" + Date.now().toString(36);
    list.push({
      id,
      name,
      builtin: false,
      obsHtml: S.current.fields["obs-html"],
      causeHtml: S.current.fields["cause-html"],
      remarksHtml: S.current.fields["remarks-html"],
      assessment: JSON.parse(JSON.stringify(S.current.assessment)),
    });
    saveMasters(list);
    setMastersState(list);
    if (mstNameRef.current) mstNameRef.current.value = "";
    toast('Saved current content as "' + name + '"', "ok");
  };

  const useMaster = (m: Master): void => {
    if (!window.confirm('Load "' + m.name + '" into this report now?\n\nThis replaces the current Observations, Proximate Cause, Concluding Remarks and Assessment Overview content on screen. This cannot be undone.')) return;
    S.current.fields["obs-html"] = m.obsHtml;
    S.current.fields["cause-html"] = m.causeHtml;
    S.current.fields["remarks-html"] = m.remarksHtml;
    S.current.assessment = JSON.parse(JSON.stringify(m.assessment));
    markDirty();
    forceBuild();
    setGearOpen(false);
    toast('Loaded "' + m.name + '" into this report', "ok");
  };

  const deleteMaster = (m: Master): void => {
    if (!window.confirm('Delete the "' + m.name + '" master? This cannot be undone.')) return;
    const next = masters.filter((x) => x.id !== m.id);
    saveMasters(next);
    setMastersState(next);
    if (getActiveMasterId() === m.id) setActiveMasterId(next[0] ? next[0].id : "engineering-normal");
    toast("Master deleted", "ok");
  };

  const setDefaultMaster = (m: Master): void => {
    setActiveMasterId(m.id);
    setActiveMasterIdState(m.id);
    toast("Default master updated for new claims", "ok");
  };

  /* ================================================================
     INK-FRIENDLY + REF READERS
     ================================================================ */
  const toggleInk = (): void => {
    const next = !inkFriendly;
    setInkFriendly(next);
    try {
      localStorage.setItem(INK_KEY, next ? "1" : "0");
    } catch (e) {
      /* ignore */
    }
    toast(next ? "Ink-friendly mode on \u2014 pages print in black & white" : "Ink-friendly mode off", "ok");
  };

  const readRefFromUrl = (): string => {
    try {
      const p = new URLSearchParams(window.location.search);
      return (p.get("genId") || p.get("cattleIntimationGenId") || "").trim();
    } catch (e) {
      return "";
    }
  };

  /* ================================================================
     INIT — load persisted state + first build + resize listener
     ================================================================ */
   const loadEngineeringAssessment = async (
  cattleIntimationGenId: string
): Promise<void> => {
  if (!cattleIntimationGenId) return;

  try {
    setStatus("saving", "Loading assessment...");

    // ============================================================
    // CALL BOTH APIs
    // ============================================================

   const [assessmentResponse, intimationResponse, conclusionResponse,templateResponse,fieldSurveyResponse,fireConclusionUi
] = await Promise.all([
        fetch(
          isFire
            ? `${API_BASE_URL}/fire/assessment-sheet/${encodeURIComponent(cattleIntimationGenId)}`
            : `${API_BASE_URL}/engineering/getEngineeringAssessmentSheet?cattleIntimationGenId=${encodeURIComponent(
            cattleIntimationGenId
          )}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
          }
          
        ),

        fetch(
          `${API_BASE_URL}/cattle/getCattelIntimationDetails?cattleIntimationGenId=${encodeURIComponent(
            cattleIntimationGenId
          )}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
          }
        ),
        isFire
          ? Promise.resolve(null)
          : miscSurveyWizardService.getConclusion({
              cattleIntimationGenId: Number(cattleIntimationGenId),
            }),

        // Engineering / Fire conclusion template
        fetch(
          `${API_BASE_URL}/cattle/getConclusionByType?nonMotorType=${isFire ? "fire" : "engineering"}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
          }
        ).catch(() => null),
        isFire
          ? Promise.resolve(null)
          : fetch(
              `${API_BASE_URL}/engineering/getFieldSurveyDetails?cattleIntimationGenId=${encodeURIComponent(
                cattleIntimationGenId
              )}`,
              {
                method: "GET",
                headers: {
                  Accept: "application/json",
                },
              }
            ),
        isFire
          ? fireSurveyService
              .getConclusionUi(Number(cattleIntimationGenId))
              .catch(() => null)
          : Promise.resolve(null),
      ]);

    if (!assessmentResponse.ok) {
      throw new Error(
        `Assessment API HTTP ${assessmentResponse.status}`
      );
    }

    if (!intimationResponse.ok) {
      throw new Error(
        `Intimation API HTTP ${intimationResponse.status}`
      );
    }

    const assessmentResult = await assessmentResponse.json();
    const intimationResult = await intimationResponse.json();
const savedConclusion = isFire
  ? fireConclusionUi?.httpStatus === "OK"
    ? fireConclusionUi.data
    : null
  : conclusionResponse?.data?.data;
const fieldSurveyResult = fieldSurveyResponse
  ? await fieldSurveyResponse.json()
  : { data: {} };

console.log(
  "[EngineeringConclusion] Field Survey Details:",
  fieldSurveyResult
);

const fieldSurveyData = fieldSurveyResult?.data || {};
// ============================================================
// LOAD ENGINEERING CONCLUSION TEMPLATE FROM DB
// ============================================================

let engineeringTemplate: any = null;
if (templateResponse?.ok) {
  try {
    const templateResult = await templateResponse.json();
    console.log(
      "[EngineeringConclusion] Engineering Template API:",
      templateResult
    );
    const htmlBody = templateResult?.data?.htmlBody;
    engineeringTemplate =
      typeof htmlBody === "string"
        ? JSON.parse(htmlBody)
        : htmlBody;
  } catch (templateError) {
    console.warn(
      "[EngineeringConclusion] Template unavailable, using defaults:",
      templateError
    );
  }
}

console.log(
  "[EngineeringConclusion] Parsed Engineering Template:",
  engineeringTemplate
);

console.log(
  "[EngineeringConclusion] Conclusion GET response:",
  conclusionResponse
);

console.log(
  "[EngineeringConclusion] Saved Conclusion:",
  savedConclusion
);
// ============================================================
// LOAD ENGINEERING TEMPLATE DATA
// ============================================================
if (isFire) {
  S.current.fields["obs-html"] = FIRE_NORMAL_OBS;
  S.current.fields["cause-html"] = FIRE_NORMAL_CAUSE;
  S.current.fields["remarks-html"] = FIRE_NORMAL_REMARKS;
}

if (engineeringTemplate) {
  S.current.fields["obs-html"] =
    engineeringTemplate["observations-content"] ||
    (isFire ? FIRE_NORMAL_OBS : ENG_NORMAL_OBS);

  S.current.fields["cause-html"] =
    engineeringTemplate["proximate-cause-content"] ||
    (isFire ? FIRE_NORMAL_CAUSE : ENG_NORMAL_CAUSE);

  S.current.fields["remarks-html"] =
    engineeringTemplate["concluding-remarks-content"] ||
    (isFire ? FIRE_NORMAL_REMARKS : ENG_NORMAL_REMARKS);

  S.current.fields["disc-html"] =
    engineeringTemplate["disclosure-text"] || DISC_HTML;

  S.current.fields["disc-thanks"] =
    engineeringTemplate["thank-you-text"] ||
    "Thanking you and assuring you of our best services at all times.";

  S.current.fields["sig-name"] =
    engineeringTemplate["signature-name"] || "";

  S.current.fields["sig-sla"] =
    engineeringTemplate["signature-sla"] || "";

  S.current.fields["sig-co"] =
    engineeringTemplate["signature-company"] || "";

  S.current.fields["sig-enc"] =
    engineeringTemplate["enclosures"] || "";
}

// ============================================================
// LOAD SAVED CONCLUSION DATA
// ============================================================

if (savedConclusion) {
  if (savedConclusion.assessment && typeof savedConclusion.assessment === "object") {
    S.current.assessment = {
      ...S.current.assessment,
      ...savedConclusion.assessment,
    };
  }
  if (savedConclusion.signatureImage) {
    S.current.sigImg = savedConclusion.signatureImage;
  }
  // Observations
  if (savedConclusion.observationsAndNotes) {
    S.current.fields["obs-html"] =
      savedConclusion.observationsAndNotes;
  }

  // Proximate Cause
  if (savedConclusion.proximateCauseOfLoss) {
    S.current.fields["cause-html"] =
      savedConclusion.proximateCauseOfLoss;
  }

  // Concluding Remarks
  if (savedConclusion.concludingRemarks) {
    S.current.fields["remarks-html"] =
      savedConclusion.concludingRemarks;
  }

  // Disclosure
  if (savedConclusion.disclaimers) {
    S.current.fields["disc-html"] =
      savedConclusion.disclaimers.disclosureText || "";

    S.current.fields["disc-thanks"] =
      savedConclusion.disclaimers.thankYouText || "";
  }

  // Signature
  if (savedConclusion.signatureSection) {
    S.current.fields["sig-name"] =
      savedConclusion.signatureSection.signatureName || "";

    S.current.fields["sig-sla"] =
      savedConclusion.signatureSection.signatureSla || "";

    S.current.fields["sig-co"] =
      savedConclusion.signatureSection.signatureCompany || "";

    S.current.fields["sig-enc"] =
      savedConclusion.signatureSection.enclosures || "";
  }

  // Account / Insured Details
  if (savedConclusion.accountDetails) {
    S.current.fields["ins-name"] =
      savedConclusion.accountDetails.legalName || "";

    S.current.fields["ins-bank"] =
      savedConclusion.accountDetails.bankName || "";

    S.current.fields["ins-aadh"] =
      savedConclusion.accountDetails.aadhaar || "";

    S.current.fields["ins-acct"] =
      savedConclusion.accountDetails.accountNumber || "";

    S.current.fields["ins-pan"] =
      savedConclusion.accountDetails.pan || "";

    S.current.fields["ins-ifsc"] =
      savedConclusion.accountDetails.ifsc || "";
  }
}
    console.log(
      "Engineering Assessment API:",
      assessmentResult
    );

    console.log(
      "Cattle Intimation API:",
      intimationResult
    );

    // ============================================================
    // DATA FROM APIs
    // ============================================================

    let assessmentPanel: any = assessmentResult?.data?.assessmentPanel || {};
    if (isFire) {
      const fireModel = assessmentResult?.data || {};
      const fireSheet = (fireModel.sheets || []).find(
        (s: any) =>
          String(s?.tabName || "").toLowerCase() === "assessment"
      );
      const savedPanel = fireSheet?.tabData?.assessmentPanel;
      if (savedPanel && Object.keys(savedPanel).length) {
        assessmentPanel = savedPanel;
      } else if (fireModel && Object.keys(fireModel).length) {
        const additions =
          Number(fireModel.professionalFees || 0) +
          Number(fireModel.debrisRemoval || 0) +
          Number(fireModel.temporaryRepairs || 0) +
          Number(fireModel.otherAdditions || 0);
        assessmentPanel = {
          cost: Number(fireModel.sumInsured ?? 0),
          insurance: Number(fireModel.assessedValue ?? 0),
          freight: 0,
          freightOthers: 0,
          excessPercent: 0,
          minimumExcess: Number(fireModel.policyExcess ?? 0),
          grossLoss: Number(fireModel.totalGrossLoss ?? 0),
          valuationLossInput: Number(fireModel.totalDepreciation ?? 0),
          salvage: Number(fireModel.totalSalvage ?? 0),
          charges: additions,
          otherDeductible: Number(fireModel.otherDeductions ?? 0),
          lossTypeSelect: fireModel.basisOfAssessment || "Reinstatement",
          excessBaseSelect: "claim",
          depMethod: "Age Wise",
          salvageMethod: "By Quotation",
          lossMinMethod: "Loss Minimisation",
          averageClauseSelect: "Applicable",
          otherDeductionType: "Substandard",
          assessmentNotes: fireModel.assessmentNotes || "",
          netAssessment: Number(fireModel.netAssessment ?? 0),
          averageClauseDeduction: Number(
            fireModel.averageClauseDeduction ?? 0
          ),
          excessDeduction: Number(fireModel.policyExcess ?? 0),
          amountInWords: fireModel.amountInWords || "",
        };
      }
    }

    const intimationData =
      intimationResult?.data || {};

    const metaData =
      intimationData?.metaData || {};

      // ============================================================
// SIGNATURE DETAILS FROM INTIMATION API
// ============================================================

const surveyorName =
  intimationData?.surveyor ||
  "";

const finalCompanyName =
  companyName ||
  "";

const finalSignatureSla =
  signatureSla ||
  "";

console.log("Engineering Signature Name:", surveyorName);
console.log("Engineering Signature SLA:", finalSignatureSla);
console.log("Engineering Signature Company:", finalCompanyName);

// Populate signature fields
if (surveyorName) {
  S.current.fields["sig-name"] = surveyorName;
}

if (finalSignatureSla) {
  S.current.fields["sig-sla"] = finalSignatureSla;
}

if (finalCompanyName) {
  S.current.fields["sig-co"] = finalCompanyName;
}

// ============================================================
// LOAD SURVEYOR SIGNATURE - SAME AS CONCLUSION
// ============================================================

const surveyorSignUUID =
  intimationData?.surveyorSignUUID;

console.log(
  "[EngineeringConclusion] Surveyor Sign UUID:",
  surveyorSignUUID
);

const regAbbreviation =
  localStorage.getItem("regAbbreviation");

console.log(
  "[EngineeringConclusion] Reg Abbreviation:",
  regAbbreviation
);

if (surveyorSignUUID && regAbbreviation) {
  try {
    const response =
      await miscReportService.getFileByRegAbbreviationAndUid({
        uuid: surveyorSignUUID,
        regAbbreviation: regAbbreviation,
        uploadType: "sign",
      });

    console.log(
      "[EngineeringConclusion] Signature API response:",
      response
    );

    if (response?.base64Data) {
      S.current.sigImg =
        `data:image/png;base64,${response.base64Data}`;

      console.log(
        "[EngineeringConclusion] Signature loaded successfully"
      );
    }
  } catch (error) {
    console.error(
      "[EngineeringConclusion] Failed to load signature:",
      error
    );
  }
}
    // ============================================================
    // 1. MAP ASSESSMENT PANEL
    // ============================================================
S.current.assessment = {
  ...S.current.assessment,

  // =========================
  // LEFT SIDE
  // =========================

  sumInsured: Number(
  assessmentPanel.cost ?? 0
),

currentValue: Number(
  assessmentPanel.insurance ?? 0
),

  incidental: Number(
    assessmentPanel.freight ?? 0
  ),

  freightOthers: Number(
    assessmentPanel.freightOthers ?? 0
  ),

  basisOfSettlement:
    assessmentPanel.lossTypeSelect ?? "",

  assessmentNote:
    assessmentPanel.assessmentNotes ?? "",

  // =========================
  // POLICY EXCESS
  // =========================

  excessBase:
    assessmentPanel.excessBaseSelect ?? "claim",

  excessPercent:
    Number(assessmentPanel.excessPercent ?? 0),

  minimumExcess:
    Number(assessmentPanel.minimumExcess ?? 0),

  // =========================
  // LOSS
  // =========================

grossLoss: toTwoDecimals(assessmentPanel.grossLoss),

  depBetterment:
    Number(
      assessmentPanel.valuationLossInput ?? 0
    ),

  depMethod:
    assessmentPanel.depMethod ?? "",

  salvage:
    Number(assessmentPanel.salvage ?? 0),

  salvageMethod:
    assessmentPanel.salvageMethod ?? "",

  charges:
    Number(assessmentPanel.charges ?? 0),

  chargesType:
    assessmentPanel.lossMinMethod ?? "",

  // =========================
  // DEDUCTIONS
  // =========================

  averageClauseMode:
    assessmentPanel.averageClauseSelect ??
    "Applicable",

  otherDeductible:
    Number(
      assessmentPanel.otherDeductible ?? 0
    ),

  otherDeductionType:
    assessmentPanel.otherDeductionType ?? "",

  // =========================
  // CALCULATED VALUES FROM API
  // =========================

  cif:
    Number(assessmentPanel.cif ?? 0),

  averagePercent:
    Number(
      assessmentPanel.averagePercent ?? 0
    ),

  excessAmount:
    Number(
      assessmentPanel.excessAmount ?? 0
    ),

  subtotal:
    Number(
      assessmentPanel.subtotal ?? 0
    ),

  averageClauseDeduction:
    Number(
      assessmentPanel.averageClauseDeduction ?? 0
    ),

  excessDeduction:
    Number(
      assessmentPanel.excessDeduction ?? 0
    ),

  netAssessment:
    Number(
      assessmentPanel.netAssessment ?? 0
    ),

  amountInWords:
    assessmentPanel.amountInWords ?? "",
}
useApiCalculatedAssessment = true;
    // ============================================================
    // 2. REFERENCE NUMBER
    // ============================================================

    const referenceNo =
      metaData?.referenceNo ||
      intimationData?.referenceNo ||
      assessmentResult?.data?.referenceNo ||
      "";

    if (referenceNo) {
      S.current.currentRef = referenceNo;

      if (refInputRef.current) {
        refInputRef.current.value = referenceNo;
      }

      setRefDraft(referenceNo);
    }

    // ============================================================
    // 3. FORMAT DATE
    // ============================================================

    const formatDate = (value: unknown): string => {
      if (!value) return "";

      const date = new Date(String(value));

      if (Number.isNaN(date.getTime())) {
        return String(value);
      }

      return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    };

    // ============================================================
    // 4. MAP INTIMATION API → PLACEHOLDERS
    // ============================================================

    const fieldsMap: Record<string, string> = {
      DateOfLoss: formatDate(
        intimationData?.dateLoss
      ),

      Location:
        intimationData?.placeLoss || "",

      MachineName:
        intimationData?.assetDetail || "",

      IntimationDate: formatDate(
        intimationData?.dateIntimation
      ),

      SurveyDate: formatDate(
        intimationData?.dateSurvey
      ),

      PolicyNo:
        intimationData?.policyNo || "",

      ClaimNo:
        intimationData?.claimNo || "",

      TempRefNo:
        intimationData?.tempRefNo || "",

      InsuredName:
        intimationData?.insuredName || "",

      Insurer:
        intimationData?.insurerName ||
        intimationData?.insurer ||
        "",

      Surveyor:
        intimationData?.surveyor || "",

      SurveyType:
        intimationData?.surveyType || "",

      LossDuration:
        intimationData?.lossDuration || "",

      LossTime:
        intimationData?.lossTime || "",

      WorkshopName:
        intimationData?.workshopName || "",

      Branch:
        intimationData?.branch || "",

      EngineerName:
        fieldSurveyData?.nameOfExternalRepairer || "",

      RepairAgency:
        fieldSurveyData?.identityNameRepairerWorkshop || "",

      WarrantyStatus:
        "from " + formatDate(intimationData?.dateSurvey) + " onward",

      Assessment:
        "prepared in accordance with the applicable policy terms and conditions",

            Make:
  fieldSurveyData?.manufacturerDetails || "",

Model:
  fieldSurveyData?.yearOfManufacturing || "", 
    };

    // ============================================================
    // 5. ASSESSMENT VALUES → PLACEHOLDERS
    // ============================================================

    const grossLoss =
      Number(
        assessmentPanel.grossLoss ??
        S.current.assessment.grossLoss ??
        0
      );

    const repairEstimate =
      Number(
        intimationData?.estimatedAmount ??
        assessmentPanel.cost ??
        0
      );

    /*
     * Net assessed loss should preferably come from backend
     * if backend provides it.
     *
     * Otherwise calculate it from current assessment.
     */
  const netLoss = Number(
  assessmentPanel.netAssessment ?? 0
);

fieldsMap.RepairEstimate =
  repairEstimate.toFixed(2);

fieldsMap.GrossLoss =
  grossLoss.toFixed(2);

fieldsMap.NetLoss =
  netLoss.toFixed(2);

    // ============================================================
    // 6. REPLACE PLACEHOLDERS IN HTML
    // ============================================================

    const replacePlaceholders = (
      html: string
    ): string => {
      let result = html || "";

      Object.entries(fieldsMap).forEach(
        ([key, value]) => {
          const safeValue = esc(value);

          result = result.replace(
            new RegExp(
              `\\{\\{${key}\\}\\}`,
              "g"
            ),
            safeValue
          );
        }
      );

      return result;
    };

    // ============================================================
    // 7. UPDATE OBSERVATIONS / CAUSE / REMARKS
    // ============================================================

   const templateObs =
  S.current.fields["obs-html"] || (isFire ? FIRE_NORMAL_OBS : ENG_NORMAL_OBS);

const templateCause =
  S.current.fields["cause-html"] || (isFire ? FIRE_NORMAL_CAUSE : ENG_NORMAL_CAUSE);

const templateRemarks =
  S.current.fields["remarks-html"] || (isFire ? FIRE_NORMAL_REMARKS : ENG_NORMAL_REMARKS);

S.current.fields["obs-html"] =
  replacePlaceholders(templateObs);

S.current.fields["cause-html"] =
  replacePlaceholders(templateCause);

S.current.fields["remarks-html"] =
  replacePlaceholders(templateRemarks);

    // ============================================================
// 8. INSURED DETAILS TABLE
// ============================================================

// Use Intimation API only when saved Conclusion
// does not already contain the value.

if (!S.current.fields["ins-name"]) {
  S.current.fields["ins-name"] =
    intimationData?.insuredName || "";
}

if (!S.current.fields["ins-bank"]) {
  S.current.fields["ins-bank"] =
    intimationData?.insuredBankName || "";
}

if (!S.current.fields["ins-aadh"]) {
  S.current.fields["ins-aadh"] =
    intimationData?.insuredAadhaar || "";
}

if (!S.current.fields["ins-acct"]) {
  S.current.fields["ins-acct"] =
    intimationData?.insuredAccountNo || "";
}

if (!S.current.fields["ins-pan"]) {
  S.current.fields["ins-pan"] =
    intimationData?.insuredPAN || "";
}

if (!S.current.fields["ins-ifsc"]) {
  S.current.fields["ins-ifsc"] =
    intimationData?.insuredIFSC || "";
}
//============================================================
    // 9. LOG FINAL DATA
    // ============================================================

    console.log(
      "Mapped Intimation Data:",
      intimationData
    );

    console.log(
      "Mapped Placeholder Values:",
      fieldsMap
    );

    console.log(
      "Final Assessment:",
      S.current.assessment
    );

    console.log(
      "Final Fields:",
      S.current.fields
    );

    // ============================================================
    // 10. REBUILD PAGE
    // ============================================================

    setStatus("saved", "Loaded — no changes yet");

    forceBuild();

  } catch (error) {
    console.error(
      "Error loading Engineering/Intimation data:",
      error
    );

    setStatus(
      "err",
      "Data loading failed"
    );

    toast(
      isFire
        ? "Unable to load Fire / Intimation data"
        : "Unable to load Engineering / Intimation data",
      "err"
    );
  }
};
  useEffect(() => {
    const urlRef = readRefFromUrl();
    let lastRef = "";
    try {
      lastRef = localStorage.getItem(LASTREF_KEY) || "";
    } catch (e) {
      /* ignore */
    }
    const initialRef = urlRef || lastRef || "";
    let loadedExisting = false;
    if (initialRef) {
      S.current.currentRef = initialRef;
      let raw: string | null = null;
      try {
        raw = localStorage.getItem(claimKey(S.current.currentRef));
      } catch (e) {
        /* ignore */
      }
      if (raw) {
        try {
          applyPayload(JSON.parse(raw));
          loadedExisting = true;
        } catch (e) {
          applyTemplate();
        }
      } else {
        applyTemplate();
      }
    } else {
      loadProfileInto(S.current);
    }

    if (refInputRef.current) refInputRef.current.value = S.current.currentRef;
    setRefDraft(S.current.currentRef);
    setStatus("idle", loadedExisting ? "Loaded \u2014 no changes yet" : "Not saved yet");

    // Load Engineering Assessment Sheet from backend
if (initialRef) {
  loadEngineeringAssessment(initialRef);
}
    const onResize = dbnc(() => {
      requestAnimationFrame(() => repaginate());
    }, 80);
    window.addEventListener("resize", onResize);
    window.addEventListener("beforeprint", handleBeforePrint);

    let started = false;
    let fontTimer: ReturnType<typeof setTimeout> | undefined;
    const start = (): void => {
      if (started) return;
      started = true;
      forceBuild();
      if (loadedExisting) toast("Loaded claim " + S.current.currentRef, "ok");
    };
    if (document.fonts && document.fonts.ready) {
      /* one authoritative first build once fonts finish; a bounded timeout is
         the backstop if fonts never resolve. repaginate() already re-runs on
         fonts.ready internally, so no extra pass is scheduled here. */
      document.fonts.ready.then(start);
      fontTimer = setTimeout(start, 600);
    } else {
      start();
    }

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("beforeprint", handleBeforePrint);
      if (fontTimer) clearTimeout(fontTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* signature image upload handler */
  const onSigFile = (e: ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = (ev) => {
      const res = ev.target?.result;
      if (res == null) return;
      S.current.sigImg = String(res);
      markDirty();
      forceBuild();
      toast("Signature uploaded", "ok");
    };
    r.readAsDataURL(file);
    e.target.value = "";
  };

  const saveRowClass =
    "save-row" +
    (saveStatus.kind === "saving" ? " saving" : saveStatus.kind === "saved" ? " saved" : saveStatus.kind === "err" ? " err" : "");

  return (
    <>
      <style id="engineering-conclusion-styles">{STYLE_CSS}</style>

      {/* ── MASTHEAD ── */}
     <header className="mast">
        {/* <div className="brand">
          <svg className="brand-ico" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <circle cx="24" cy="14" r="5" stroke="currentColor" strokeWidth="2" />
            <path d="M24 19V38" stroke="currentColor" strokeWidth="2" />
            <path d="M12 26C12 32 17.5 36.5 24 38C30.5 36.5 36 32 36 26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M8 26H16M32 26H40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M24 19C21 21 18 21 16 19M24 19C27 21 30 21 32 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div className="ref-wrap">
            <span className="ref-lbl">Ref</span>
            <input
              ref={refInputRef}
              className="ref-input"
              aria-label="Claim reference"
              placeholder="Set claim ref…"
              autoComplete="off"
              spellCheck={false}
              value={refDraft}
              onChange={(e) => setRefDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  (e.target as HTMLInputElement).blur();
                }
                if (e.key === "Escape") {
                  setRefDraft(S.current.currentRef);
                  (e.target as HTMLInputElement).blur();
                }
              }}
              onBlur={() => switchClaim(refDraft)}
            />
            <button
              className="ref-caret"
              type="button"
              title="Recent claims"
              onClick={(e) => {
                e.stopPropagation();
                setRefIndex(getIndex());
                setRefPanelOpen((o) => !o);
              }}
            >
              ▾
            </button>
            <div className={"ref-panel" + (refPanelOpen ? " open" : "")}>
              {refIndex.length === 0 ? (
                <div className="ref-empty">No saved claims yet — save this one to start the list.</div>
              ) : (
                <>
                  <div className="ref-panel-hd">Recent claims</div>
                  {refIndex.map((item) => (
                    <button
                      key={item.ref}
                      type="button"
                      className={"ref-row" + (item.ref === S.current.currentRef ? " cur" : "")}
                      onClick={() => {
                        switchClaim(item.ref);
                        setRefPanelOpen(false);
                      }}
                    >
                      <span className="rr-ref">{item.ref}</span>
                      <span className="rr-at">{new Date(item.at).toLocaleDateString()}</span>
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
 */}
        <div className="mast-r">
          <span className={"mbadge" + (dirty ? " dirty" : "")}>
            <span className="dot" />
            Draft
          </span>
          <button
            className={"icon-btn" + (inkFriendly ? " active" : "")}
            id="inkToggle"
            type="button"
            title="Ink-friendly mode — reduces colour so pages print cheaply on any printer"
            aria-pressed={inkFriendly}
            onClick={toggleInk}
          >
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 3C12 3 6 11.5 6 15.5C6 18.5 8.7 21 12 21C15.3 21 18 18.5 18 15.5C18 11.5 12 3 12 3Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="gear-wrap">
            <button
              className="icon-btn"
              id="gearBtn"
              type="button"
              title="Settings"
              aria-haspopup="true"
              aria-expanded={gearOpen}
              onClick={(e) => {
                e.stopPropagation();
                setGearOpen((o) => !o);
              }}
            >
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
            </button>
            <div className={"gear-panel" + (gearOpen ? " open" : "")}>
              <div className="gear-panel-hd">Master Data</div>
              <div className="mst-hint">
                Presets that fill Observations, Proximate Cause, Concluding Remarks &amp; the Assessment Overview table. The highlighted one is used for new claims — click a dot to change it, or Use Now to load a preset into this report.
              </div>
              <div className="mst-list">
                {masters.map((m) => (
                  <div key={m.id} className={"mst-row" + (m.id === activeMasterId ? " active" : "")}>
                    <button
                      className={"mst-radio" + (m.id === activeMasterId ? " on" : "")}
                      title="Set as default for new claims"
                      onClick={() => setDefaultMaster(m)}
                    />
                    <span className="mst-name" title={m.name}>
                      {m.name}
                    </span>
                    <button className="mst-use" onClick={() => useMaster(m)}>
                      Use now
                    </button>
                    {!m.builtin && (
                      <button className="mst-del" title="Delete" onClick={() => deleteMaster(m)}>
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div className="mst-savebar">
                <input
                  ref={mstNameRef}
                  className="mst-input"
                  type="text"
                  aria-label="New master name"
                  placeholder="Save current content as…"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={60}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      saveMaster();
                    }
                  }}
                />
                <button className="mst-save" type="button" onClick={saveMaster}>
                  Save
                </button>
              </div>
              <hr className="gear-sep" />
              <div className="gear-panel-hd">More settings</div>
              <div className="gear-panel-body">Additional report-wide defaults will be configurable here in a future update.</div>
            </div>
          </div>
        </div>
      </header> 
    

      {/* ── BUBBLE TOOLBAR ── */}
      <div
        className={"bubble" + (bubble.vis ? " vis" : "") + (bubble.flip ? " flip" : "")}
        style={{ left: bubble.x, top: bubble.y }}
        onMouseDown={(e) => e.preventDefault()}
      >
        {BUBBLE_CMDS.map((b, i) => (
          <Fragment key={b.cmd}>
            <button
              className={"bb" + (bubble.on.indexOf(b.cmd) !== -1 ? " on" : "")}
              data-cmd={b.cmd}
              title={b.title}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCmd(b.cmd)}
            >
              <svg viewBox="0 0 24 24" fill="none">
                {b.icon}
              </svg>
            </button>
            {BUBBLE_SEPARATORS.indexOf(i) !== -1 && <div className="bsep" />}
          </Fragment>
        ))}
      </div>

      {/* ── CANVAS ── */}
      <main className="canvas">
        <div className="doc-stack">
         
          <div
            id="docPages"
            className={"doc-stack" + (inkFriendly ? " ink-friendly" : "")}
            ref={pagesRef}
          />
        </div>
      </main>

      {/* ── ACTION BAR ── */}
      
{!readOnly && (
  <>
    {/* ── ACTION BAR ── */}
    <footer className="abar">
      <div className={saveRowClass}>
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>{saveStatus.text}</span>
      </div>
      <div className="bar-r">
        <button className="btn btn-dk btn-sm" onClick={exportHtml}>
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M12 15V3M9 12l3 3 3-3M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Export HTML
        </button>
        <button className="btn btn-sm" onClick={doPrint}>
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M6 9V4h12v5M6 18h12v-6H6v6zM6 14H4a1 1 0 01-1-1V9a1 1 0 011-1h16a1 1 0 011 1v4a1 1 0 01-1 1h-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Print / PDF
        </button>
        <button ref={saveBtnRef} className="btn btn-pr save-cta" disabled={saving} onClick={doSave}>
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M5 5a2 2 0 012-2h9l3 3v11a2 2 0 01-2 2H7a2 2 0 01-2-2V5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8 3v5h6V3M8 21v-6h8v6" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </footer>

    {/* ── TOASTS ── */}
    <div className="toasts" aria-live="polite" aria-atomic="true">
      {toasts.map((t) => (
        <div key={t.id} className={"toast" + (t.kind ? " " + t.kind : "")}>
          {t.msg}
        </div>
      ))}
    </div>
  </>
)}

      {/* hidden signature file input */}
      <input ref={sigFileRef} type="file" accept="image/*" className="vh" onChange={onSigFile} />
    </>
  );
}

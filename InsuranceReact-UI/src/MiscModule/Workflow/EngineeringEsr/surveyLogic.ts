// @ts-nocheck
/* ═══════════════════════════════════════════════════════════════════════
   SURVEYMASTER — Survey Logic (extracted from survey.html)
   All functions exposed globally for inline event handlers.
   Call init() once after DOM is ready.
   ═══════════════════════════════════════════════════════════════════════ */

let safeZoneVisible = true;

function setZoom(val) {
  val = Math.max(40, Math.min(150, Math.round(val)));
  document.getElementById('zoomSlider').value = val;
  if (typeof isMobileLayoutActive === 'function' && isMobileLayoutActive()) {
    // Mobile: scale is one part of a combined {scale,x,y} transform state (see the pan/zoom
    // module below) so a slider/button nudge here can't stomp on an existing pan offset --
    // it just updates scale and re-clamps the current pan against the new scale.
    _mobileTx.scale = val / 100;
    const clamped = clampPan(_mobileTx.x, _mobileTx.y, _mobileTx.scale);
    _mobileTx.x = clamped.x; _mobileTx.y = clamped.y;
    applyMobileTransform();
  } else {
    const wrapper = document.getElementById('zoomWrapper');
    wrapper.style.transform = 'scale(' + (val / 100) + ')';
    wrapper.style.width = '';
    wrapper.style.height = '';
  }
}

function nudgeZoom(delta) {
  const slider = document.getElementById('zoomSlider');
  let val = parseInt(slider.value, 10) + delta;
  val = Math.max(40, Math.min(150, val));
  setZoom(val);
}

function toggleSafeZoneBtn() {
  safeZoneVisible = !safeZoneVisible;
  document.getElementById('safeZone').classList.toggle('hidden', !safeZoneVisible);
  const btn = document.getElementById('safeZoneBtn');
  btn.classList.toggle('active', safeZoneVisible);
  btn.setAttribute('aria-pressed', safeZoneVisible ? 'true' : 'false');
}

/* ============================================================
   MOBILE ROTATE-TO-LANDSCAPE
   The CSS media query (max-width:900px + orientation:portrait) is the
   reliable, universal gate -- it hides the app and shows the rotate
   prompt on any browser, no JS required, and reverses itself the
   instant the device is actually turned to landscape. This function
   is a best-effort bonus: on browsers that support the Fullscreen +
   Screen Orientation Lock APIs (mainly Android Chrome), one tap can
   rotate the screen for the user without them turning the phone.
   Where unsupported (notably iOS Safari) it fails silently and the
   person just rotates their device as the prompt asks.
   ============================================================ */
function tryLockLandscape() {
  const el = document.documentElement;
  const request = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
  if (!request) { return; }
  Promise.resolve(request.call(el)).then(() => {
    if (screen.orientation && screen.orientation.lock) {
      return screen.orientation.lock('landscape').catch(() => { });
    }
  }).catch(() => { });
}

/* ============================================================
   DYNAMIC CHECKBOXES — plain CSS-driven divs (.chk), no SVG.
   ============================================================ */
let modeState = { road: true, sea: false, air: false, rail: false, multimodal: false };
let conditionState = {
  repaired: false, reprocessed: false, reconditioned: false, cannibalised: false, containerized: false, fcl: false,
  invoiceDoc: true, packingList: true, lrCnGr: true, vehicleDoc: true, dlDoc: false, firDoc: false, blDoc: false,
  landingRemark: false, testReport: false, multipleInvoice: false
};

function setChkVisual(key, checked) {
  document.querySelectorAll('.chk[data-key="' + key + '"]').forEach(el => {
    el.classList.toggle('checked', !!checked);
    el.setAttribute('aria-checked', checked ? 'true' : 'false');
  });
}

function renderDynamicCheckboxes() {
  for (const k in modeState) setChkVisual(k, modeState[k]);
  for (const k in conditionState) setChkVisual(k, conditionState[k]);
}

function toggleChk(el, group) {
  const key = el.getAttribute('data-key');
  const checked = !el.classList.contains('checked');
  if (group === 'mode') modeState[key] = checked;
  else conditionState[key] = checked;
  setChkVisual(key, checked);
  scheduleAutosave();
}

function chkKey(evt, el) {
  if (evt.key === ' ' || evt.key === 'Enter') { evt.preventDefault(); el.click(); }
}

function initDynamicCheckboxes() { renderDynamicCheckboxes(); }

/* ============================================================================================================
   §3 BACKEND API WRAPPER ("api.js", kept inline per the single-file architecture)
   ------------------------------------------------------------------------------------------------------------
   Every call site in this file talks to the backend ONLY through the apiXxx() functions below -- never
   directly to a provider SDK -- so the provider can be swapped later without touching UI code.

   ASSUMPTION (flagged per the brief): backend = Supabase (Postgres + Storage), per the brief's own
   recommendation. Until BACKEND_CONFIG.supabaseUrl/supabaseAnonKey are filled in with a real project's
   credentials, every apiXxx() function transparently runs a LOCAL FALLBACK backed by localStorage instead --
   same async contract, same shape, so the whole share-link -> fill -> submit workflow is fully exercised and
   testable today, on this device, with zero setup. See /backend/README.md for how to switch a real project
   on: it's a two-value config change, nothing else in this file needs to move.
   ============================================================================================================ */
const BACKEND_CONFIG = {
  supabaseUrl: '',        // e.g. 'https://xxxxxxxx.supabase.co' -- leave blank to stay in local-demo mode
  supabaseAnonKey: '',
  storageBucket: 'jir-attachments',
  linkExpiryDays: 30
};

function isBackendConfigured() {
  return !!(BACKEND_CONFIG.supabaseUrl && BACKEND_CONFIG.supabaseAnonKey);
}

let _supabaseClient = null;
function getSupabaseClient() {
  if (_supabaseClient) return _supabaseClient;
  if (!isBackendConfigured() || typeof window.supabase === 'undefined') return null;
  _supabaseClient = window.supabase.createClient(BACKEND_CONFIG.supabaseUrl, BACKEND_CONFIG.supabaseAnonKey);
  return _supabaseClient;
}

function _genId() {
  if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}
function _genToken() {
  if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID().replace(/-/g, '');
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

const LOCAL_REMOTE_STORE_KEY = 'surveymaster_remote_records_v1';

function _localStoreRead() {
  try { return JSON.parse(localStorage.getItem(LOCAL_REMOTE_STORE_KEY) || '{}'); } catch (e) { return {}; }
}
function _localStoreWrite(store) {
  try { localStorage.setItem(LOCAL_REMOTE_STORE_KEY, JSON.stringify(store)); } catch (e) { }
}
function _localDelay(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms || 120); }); }

/* ---- POST /api/jir : create a draft record, returns {id, token} ---- */
async function apiCreateRecord(recordData) {
  const client = getSupabaseClient();
  if (client) {
    const id = _genId(), token = _genToken();
    const { error } = await client.from('jir_records').insert({ id: id, token: token, data: recordData, status: 'draft' });
    if (error) throw error;
    return { id: id, token: token };
  }
  await _localDelay();
  const id = _genId(), token = _genToken();
  const store = _localStoreRead();
  store[id] = {
    id: id, token: token, data: recordData, status: 'draft',
    created_at: new Date().toISOString(), updated_at: new Date().toISOString(), submitted_at: null
  };
  _localStoreWrite(store);
  return { id: id, token: token };
}

/* ---- GET /api/jir/:id?token=... : fetch the record ---- */
async function apiFetchRecord(id, token) {
  const client = getSupabaseClient();
  if (client) {
    const { data, error } = await client.rpc('get_jir_record', { p_id: id, p_token: token });
    if (error) throw error;
    if (!data) throw new Error('Record not found or token mismatch');
    return data;
  }
  await _localDelay();
  const store = _localStoreRead();
  const rec = store[id];
  if (!rec || rec.token !== token) throw new Error('Record not found or token mismatch');
  return rec;
}

/* ---- PATCH /api/jir/:id?token=... : partial update (debounced autosave target) ---- */
async function apiPatchRecord(id, token, partialData) {
  const client = getSupabaseClient();
  if (client) {
    const { error } = await client.rpc('patch_jir_record', { p_id: id, p_token: token, p_patch: partialData });
    if (error) throw error;
    return true;
  }
  await _localDelay(80);
  const store = _localStoreRead();
  const rec = store[id];
  if (!rec || rec.token !== token) throw new Error('Record not found or token mismatch');
  rec.data = Object.assign({}, rec.data, partialData);
  rec.updated_at = new Date().toISOString();
  _localStoreWrite(store);
  return true;
}

/* ---- POST /api/jir/:id/submit?token=... : multipart photo/signature/pdf + final snapshot ---- */
async function apiSubmitRecord(id, token, payload) {
  const client = getSupabaseClient();
  if (client) {
    let pdfPath = null;
    if (payload.pdfBlob) {
      pdfPath = 'submissions/' + id + '/report.pdf';
      const { error: upErr } = await client.storage.from(BACKEND_CONFIG.storageBucket).upload(pdfPath, payload.pdfBlob, { upsert: true, contentType: 'application/pdf' });
      if (upErr) throw upErr;
    }
    const { error } = await client.rpc('submit_jir_record', {
      p_id: id, p_token: token, p_snapshot: payload.finalSnapshot || {}, p_pdf_path: pdfPath
    });
    if (error) throw error;
    return true;
  }
  await _localDelay(300);
  const store = _localStoreRead();
  const rec = store[id];
  if (!rec || rec.token !== token) throw new Error('Record not found or token mismatch');
  rec.status = 'submitted';
  rec.submitted_at = new Date().toISOString();
  rec.data = Object.assign({}, rec.data, payload.finalSnapshot || {});
  rec.hasPdf = !!payload.pdfBlob;
  _localStoreWrite(store);
  return true;
}

/* ============================================================================================================
   §3 record-linking, namespaced autosave, and the retry queue
   ============================================================================================================ */
let _currentJirId = null;
let _currentJirToken = null;
let _recordSubmitted = false;
let _submitInFlight = false;
let _shareCreateInFlight = false;

function getUrlRecordParams() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('jir'), token = params.get('token');
  return (id && token) ? { id: id, token: token } : null;
}

function getAutosaveKey() {
  return 'surveymaster_jir_draft_v1' + (_currentJirId ? (':' + _currentJirId) : '');
}
function getRetryQueueKey() {
  return 'surveymaster_retry_queue_v1' + (_currentJirId ? (':' + _currentJirId) : '');
}

let _retryQueue = [];
function loadRetryQueue() {
  try { _retryQueue = JSON.parse(localStorage.getItem(getRetryQueueKey()) || '[]'); } catch (e) { _retryQueue = []; }
}
function saveRetryQueue() {
  try { localStorage.setItem(getRetryQueueKey(), JSON.stringify(_retryQueue)); } catch (e) { }
}

async function flushRetryQueue() {
  if (!_currentJirId) return;
  while (_retryQueue.length > 0) {
    const item = _retryQueue[0];
    try {
      if (item && item.__submitRetry) await finalizeSubmit();
      else await apiPatchRecord(_currentJirId, _currentJirToken, item);
      _retryQueue.shift();
      saveRetryQueue();
    } catch (err) { break; } // stop at first failure -- keep the remainder queued for next time
  }
}

async function loadRemoteRecordIfLinked() {
  const params = getUrlRecordParams();
  if (!params) return; // standalone/demo mode -- nothing to load, today's behavior is untouched
  _currentJirId = params.id;
  _currentJirToken = params.token;
  loadRetryQueue();
  try {
    const remote = await apiFetchRecord(params.id, params.token);

    console.log(
      "[EngineeringEsr] SHARED RECORD FETCHED:",
      JSON.stringify(remote, null, 2)
    );

    if (remote.data) {
      Object.assign(SURVEY_RECORD, remote.data);
    }

    if (remote.data?.__modeState) {
      Object.assign(modeState, remote.data.__modeState);
    }

    if (remote.data?.__conditionState) {
      Object.assign(conditionState, remote.data.__conditionState);
    }

    _recordSubmitted = remote.status === "submitted";

    // IMPORTANT:
    // Re-apply the fetched record AFTER the remote data arrives.
    requestAnimationFrame(() => {
      initDynamicTextFields();
      renderDynamicCheckboxes();
      restoreTableFromRecord();
      updateJirApprovalStatus();
      updateSubmitReadiness();
      syncPctLossOverlay();
    });

    showToast(
      "info",
      "Record Loaded",
      "This Engineering Survey Report was opened from a shared link."
    );

    flushRetryQueue();
  } catch (err) {
    console.error(
      "[EngineeringEsr] Failed to load shared record:",
      err
    );

    showToast(
      "error",
      "Link Invalid",
      "This link could not be opened — it may have expired, or the address is incomplete."
    );
  }
}

/* ============================================================
   DYNAMIC DATA FIELDS
   ============================================================ */
let SURVEY_RECORD = {
  "jirNumber": "SM022/2026-27/001045",
  "consignor": "National Insurance Co. Ltd.",
  "consignee": "M/s Suresh Textiles Pvt. Ltd.",
  "logistics": "M/s Kirloskar Brothers Ltd.",
  "voyageFrom": "Diesel Generator Set",
  "voyageTo": "DG-500-KVA",
  "bolCnGr": "Rs. 35,00,000",
  "dated": "Rs. 28,00,000",
  "ewayBill": "OG-24-P-1234567",
  "validity": "01/05/2026  to  06/05/2026",
  "carrierNo": "DG-2024-0451",
  "transShip": "GEN-SET-A2",
  "jerkJolts": "Short Circuit",
  "mainLeg": "Electrical",
  "endorsedGR": "Rights Reserved",
  "pdiConducted": "No",
  "odcCargo": "No",
  "dispatchedOn": "01/05/2026",
  "dateOfLoss": "01/05/2026",
  "anySpot": "No",
  "wasDelivered": "No",
  "arrivedAtPlace": "Yes",
  "intimatedOn": "01/05/2026",
  "anyDelay": "No",
  "seggrigation": "Yes",
  "invoiceNo": "ABCD3112226",
  "invoiceDate": "31/05/2026",
  "invoiceValue": "400000/-",
  "packingComment": "The machine was found stopped at the time of inspection due to the reported electrical fault. Visible signs of overheating were noted on the affected winding/component. The unit was isolated and made safe prior to inspection by the insured's maintenance staff.",
  "surveyorComment": "This ESR is hereby constructed in the presence of the insured's representative. All visible damage noted & mentioned in the ESR. Any loss beyond this ESR shall be considered on the approval of the insurer subject to appropriate reason.",
  "fwdCharges": "Rs. 1,25,000",
  "minimizingICC15": "Yes - stop-gap repair done",
  "minimizingITC9": "Nil",
  "dateOfJIR": "01/05/2026",
  "placeOfJIR": "MIDC Industrial Area, Pune",
  "surveyInspectionBy": "Rajiv Chauhan",
  "representative": "Arun dev Shokhand",
  "phone1": "9837575722",
  "phone2": "8006003588",
  "invoiceItems": [],
  "pctOfLoss": "Estimated repair cost Rs. 45,000 - bearing and winding replacement required, MCB to be replaced."
};

const AUTOSAVE_EXCLUDED_FIELDS = ['surveyorSignature', 'representativeSignature', 'representativePhoto'];
let autosaveTimer = null;
let autosaveSuppressed = false;
let pendingDraft = null;

function setSaveStatus(state) {
  const el = document.getElementById('saveStatus');
  if (!el) return;
  if (state === 'saving') {
    el.classList.add('saving');
    el.setAttribute('data-tip', 'Saving…');
    el.setAttribute('aria-label', 'Saving');
  } else {
    el.classList.remove('saving');
    el.setAttribute('data-tip', 'All changes saved');
    el.setAttribute('aria-label', 'All changes saved');
  }
}

function buildAutosavePayload() {
  const fields = {};
  for (const k in SURVEY_RECORD) {
    if (AUTOSAVE_EXCLUDED_FIELDS.includes(k)) continue;
    fields[k] = SURVEY_RECORD[k];
  }
  return { savedAt: Date.now(), fields: fields, modeState: modeState, conditionState: conditionState };
}

async function writeServerAutosave(payloadFields) {
  if (!_currentJirId) return; // no remote record linked -- local-only draft, nothing to push
  try {
    await apiPatchRecord(_currentJirId, _currentJirToken, payloadFields);
  } catch (err) {
    _retryQueue.push(payloadFields);
    saveRetryQueue();
  }
}

function writeAutosave() {
  const payload = buildAutosavePayload();
  try { localStorage.setItem(getAutosaveKey(), JSON.stringify(payload)); setSaveStatus('saved'); }
  catch (e) { /* best-effort only */ }
  writeServerAutosave(payload.fields); // fire-and-forget; local save above already succeeded
}

function scheduleAutosave() {
  if (autosaveSuppressed) return;
  setSaveStatus('saving');
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(writeAutosave, 600);
}

function flushAutosave() { clearTimeout(autosaveTimer); writeAutosave(); }

function hideDraftBanner() { const b = document.getElementById('draftBanner'); if (b) b.classList.remove('visible'); }

function checkForDraft() {
  let raw;
  try { raw = localStorage.getItem(getAutosaveKey()); } catch (e) { return; }
  if (!raw) return;
  try {
    const draft = JSON.parse(raw);
    if (!draft || !draft.fields) return;
    pendingDraft = draft;
    const b = document.getElementById('draftBanner');
    if (b) b.classList.add('visible');
  } catch (e) { /* corrupt draft — ignore */ }
}

function discardDraft() {
  try { localStorage.removeItem(getAutosaveKey()); } catch (e) { }
  pendingDraft = null;
  hideDraftBanner();
}

function restoreDraft() {
  if (!pendingDraft) { hideDraftBanner(); return; }
  autosaveSuppressed = true;
  const f = pendingDraft.fields || {};
  for (const k in f) SURVEY_RECORD[k] = f[k];
  if (pendingDraft.modeState) Object.assign(modeState, pendingDraft.modeState);
  if (pendingDraft.conditionState) Object.assign(conditionState, pendingDraft.conditionState);

  initDynamicTextFields();
  renderDynamicCheckboxes();
  restoreTableFromRecord();

  hideDraftBanner();
  autosaveSuppressed = false;
  setSaveStatus('saved');
}

function loadRecordFromDBSync(jirId) { return SURVEY_RECORD; }
async function persistFieldToDB(key, value) { SURVEY_RECORD[key] = value; scheduleAutosave(); }

function setFieldDisplay(key, value) {
  document.querySelectorAll('#jirMount .dyn-field[data-key="' + key + '"]').forEach(el => { el.value = value; });
}

function onFieldChange(key, value) {
  persistFieldToDB(key, value);
  document.querySelectorAll('.dyn-field[data-key="' + key + '"]').forEach(el => el.classList.remove('is-sample-data'));
  if (key === 'jirNumber') updateDocumentTitle(value);
}

function updateDocumentTitle(jirNumber) {
  document.title = jirNumber ? 'ESR ' + jirNumber + ' — SURVEYMASTER' : 'SURVEYMASTER — Engineering Survey Canvas';
}

function forceFieldReflow(el) {
  const had = el.value;
  el.style.transform = 'translateZ(0)';
  void el.offsetHeight;
  el.value = had;
}

function initDynamicTextFields() {
  SURVEY_RECORD = loadRecordFromDBSync(SURVEY_RECORD.jirNumber);
  document.querySelectorAll('#jirMount .dyn-field').forEach(el => {
    const key = el.getAttribute('data-key');
    if (key in SURVEY_RECORD) el.value = SURVEY_RECORD[key];
    forceFieldReflow(el);
  });
  updateDocumentTitle(SURVEY_RECORD.jirNumber);
}

/* ============================================================
   SIGNATURE CAPTURE
   ============================================================ */
SURVEY_RECORD.surveyorSignature = SURVEY_RECORD.surveyorSignature || null;
SURVEY_RECORD.representativeSignature = SURVEY_RECORD.representativeSignature || null;
SURVEY_RECORD.representativePhoto = SURVEY_RECORD.representativePhoto || null;

let currentSignatureTarget = null;
let sigCtx = null, sigDrawing = false, sigLastX = 0, sigLastY = 0;
let sigModalTrigger = null;

function openSignaturePad(key, title) {
  currentSignatureTarget = key;
  sigModalTrigger = document.activeElement;
  document.getElementById('sigModalTitle').textContent = title;
  const canvas = document.getElementById('sigCanvas');
  sigCtx = canvas.getContext('2d');
  sigCtx.fillStyle = '#ffffff'; sigCtx.fillRect(0, 0, canvas.width, canvas.height);
  sigCtx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--sig-ink').trim() || '#8E0B52'; sigCtx.lineWidth = 2.4; sigCtx.lineCap = 'round'; sigCtx.lineJoin = 'round';
  document.getElementById('signatureModal').style.display = 'flex';
  canvas.setAttribute('tabindex', '0'); canvas.focus();
}

function closeSignatureModal() {
  document.getElementById('signatureModal').style.display = 'none';
  if (_submitFlowActive && currentSignatureTarget === 'representativeSignature') {
    _submitFlowActive = false; // user backed out mid-flow -- revert cleanly, no partial data
  }
  currentSignatureTarget = null;
  if (sigModalTrigger && typeof sigModalTrigger.focus === 'function') sigModalTrigger.focus();
  sigModalTrigger = null;
}

document.addEventListener('keydown', function (evt) {
  if (evt.key !== 'Escape') return;
  if (document.getElementById('signatureModal').style.display === 'flex') { closeSignatureModal(); return; }
  if (document.getElementById('shareModal').style.display === 'flex') { closeShareModal(); return; }
});

function clearSigCanvas() {
  if (!sigCtx) return;
  sigCtx.fillStyle = '#ffffff'; sigCtx.fillRect(0, 0, sigCtx.canvas.width, sigCtx.canvas.height);
  const wrap = document.getElementById('sigCanvasWrap');
  if (wrap) wrap.classList.remove('has-strokes');
}

function sigPointerPos(canvas, evt) {
  const rect = canvas.getBoundingClientRect();
  const cx = evt.touches ? evt.touches[0].clientX : evt.clientX;
  const cy = evt.touches ? evt.touches[0].clientY : evt.clientY;
  return { x: (cx - rect.left) * (canvas.width / rect.width), y: (cy - rect.top) * (canvas.height / rect.height) };
}

function sigStart(evt) {
  if (!sigCtx) return;
  sigDrawing = true;
  const wrap = document.getElementById('sigCanvasWrap'); if (wrap) wrap.classList.add('has-strokes');
  const p = sigPointerPos(evt.target, evt); sigLastX = p.x; sigLastY = p.y;
  evt.preventDefault();
}
function sigMove(evt) {
  if (!sigDrawing || !sigCtx) return;
  const p = sigPointerPos(evt.target, evt);
  sigCtx.beginPath(); sigCtx.moveTo(sigLastX, sigLastY); sigCtx.lineTo(p.x, p.y); sigCtx.stroke();
  sigLastX = p.x; sigLastY = p.y;
  evt.preventDefault();
}
function sigEnd() { sigDrawing = false; }

function renderSignatureImage(key, dataUrl) {
  const box = document.querySelector('#jirMount .sig-box[data-key="' + key + '"]');
  if (!box) return;
  box.dataset.signed = '1';
  box.replaceChildren();
  const img = document.createElement('img');
  img.alt = 'signature';
  img.src = dataUrl;
  box.appendChild(img);
  if (key === 'representativeSignature') { updateJirApprovalStatus(); updateSubmitReadiness(); }
}

function updateJirApprovalStatus() {
  const box = document.getElementById('jirApprovedStamp');
  if (!box) return;
  const approved = !!SURVEY_RECORD['representativeSignature'];
  box.classList.toggle('approved', approved);
  box.classList.toggle('not-approved', !approved);
  box.innerHTML = approved
    ? '<span class="stamp-line1">Damages</span><span class="stamp-line2">Approved</span>'
    : '<span class="stamp-line1">Damages</span><span class="stamp-line2">Not Approved</span>';
}

function saveSignature() {
  if (!currentSignatureTarget) return;

  const wrap = document.getElementById('sigCanvasWrap');

  if (!wrap || !wrap.classList.contains('has-strokes')) {
    showToast(
      'warning',
      'Signature Required',
      'Please sign before saving — a blank signature cannot be recorded as an approval.'
    );
    return;
  }

  const canvas = document.getElementById('sigCanvas');
  const dataUrl = canvas.toDataURL('image/png');

  const wasSubmitFlow =
    _submitFlowActive &&
    currentSignatureTarget === 'representativeSignature';

  // IMPORTANT:
  // Send the signature to the React Engineering ESR component.
  window.dispatchEvent(
    new CustomEvent('esr-signature-saved', {
      detail: {
        key: currentSignatureTarget,
        dataUrl: dataUrl
      }
    })
  );

  closeSignatureModal();

  if (wasSubmitFlow) {
    _submitFlowActive = false;
  }
}

function uploadSignatureFile(inputEl) {
  const file = inputEl.files && inputEl.files[0];
  if (!file || !sigCtx) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.onload = function () {
      sigCtx.fillStyle = '#ffffff'; sigCtx.fillRect(0, 0, sigCtx.canvas.width, sigCtx.canvas.height);
      const cw = sigCtx.canvas.width, ch = sigCtx.canvas.height;
      const scale = Math.min(cw / img.width, ch / img.height);
      const dw = img.width * scale, dh = img.height * scale;
      sigCtx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      const wrap = document.getElementById('sigCanvasWrap'); if (wrap) wrap.classList.add('has-strokes');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  inputEl.value = '';
}

function initSignaturePads() {
  const canvas = document.getElementById('sigCanvas');
  if (!canvas) return;
  canvas.addEventListener('mousedown', sigStart);
  canvas.addEventListener('mousemove', sigMove);
  window.addEventListener('mouseup', sigEnd);
  canvas.addEventListener('touchstart', sigStart, { passive: false });
  canvas.addEventListener('touchmove', sigMove, { passive: false });
  canvas.addEventListener('touchend', sigEnd);

}

function triggerPhotoCapture() { document.getElementById('photoFileInput').click(); }

function renderPhotoImage(dataUrl) {
  const box = document.querySelector('#jirMount .photo-box[data-key="representativePhoto"]');
  if (!box) return;
  box.dataset.signed = '1';
  box.replaceChildren();
  const img = document.createElement('img');
  img.alt = 'representative photo';
  img.src = dataUrl;
  box.appendChild(img);
  updateSubmitReadiness();
}

function onPhotoFileChosen(inputEl) {
  const file = inputEl.files && inputEl.files[0];
  if (!file) {
    if (_submitFlowActive) _submitFlowActive = false; // user backed out of the camera -- revert cleanly
    return;
  }
  const reader = new FileReader();
  reader.onload = function (e) {
    SURVEY_RECORD['representativePhoto'] = e.target.result;
    persistFieldToDB('representativePhoto', e.target.result);
    renderPhotoImage(e.target.result);
    if (_submitFlowActive) {
      // M7: the moment the photo resolves, walk straight into the signature pad -- no extra tap
      openSignaturePad('representativeSignature', 'Sign as Insured / Representative');
    }
  };
  reader.readAsDataURL(file);
  inputEl.value = '';
}

function initPhotoCapture() { if (SURVEY_RECORD['representativePhoto']) renderPhotoImage(SURVEY_RECORD['representativePhoto']); }

/* ============================================================
   LIVE ITEM TABLE
   ============================================================ */
const TABLE_COLS = ['batchSerial', 'productName', 'packingType', 'qtyDispatch', 'qtyReceived', 'short', 'natureOfLoss'];
const TABLE_NUMERIC_COLS = ['qtyDispatch', 'qtyReceived', 'short'];
const TABLE_COL_LABELS = {
  batchSerial: 'Code #', productName: 'Component / Part Name', packingType: 'Status?',
  qtyDispatch: 'Qty', qtyReceived: 'Estimated (Rupees)', short: 'Labour (Rupees)', natureOfLoss: 'Damage Observed'
};

function tableBody() { return document.getElementById('jirTableBody'); }

function syncPctLossOverlay() {
  const ta = document.getElementById('pctLossTextarea');
  const fills = tableBody().querySelectorAll('.pct-loss-fill');
  if (!ta || !fills.length) return;
  const first = fills[0]; const last = fills[fills.length - 1];
  ta.style.left = first.offsetLeft + 'px';
  ta.style.width = first.offsetWidth + 'px';
  ta.style.top = first.offsetTop + 'px';
  ta.style.height = (last.offsetTop + last.offsetHeight - first.offsetTop) + 'px';
}

function enhanceTableA11y() {
  tableBody().querySelectorAll('tr').forEach(tr => {
    TABLE_COLS.forEach(col => {
      const el = tr.querySelector('[data-col="' + col + '"]');
      if (!el) return;
      el.setAttribute('aria-label', TABLE_COL_LABELS[col] || col);
      if (TABLE_NUMERIC_COLS.includes(col)) el.setAttribute('inputmode', 'decimal');
    });
  });
}

function renumberTableRows() {
  tableBody().querySelectorAll('tr').forEach((tr, i) => {
    tr.setAttribute('data-row', i + 1);
    const badge = tr.querySelector('.sr-badge');
    if (badge) badge.textContent = (i + 1) + '.';
  });
}

const STATUS_OPTIONS = ['Damage', 'Effected', 'Safe', 'To Check'];

function buildStatusSelect(selected) {
  selected = STATUS_OPTIONS.includes(selected) ? selected : 'To Check';
  const opts = STATUS_OPTIONS.map(o => '<option value="' + o + '"' + (o === selected ? ' selected' : '') + '>' + o + '</option>').join('');
  return '<select class="cell-input center" data-col="packingType" onchange="onTableCellInput(this)">' + opts + '</select>';
}

function buildRowCells() {
  let cellsHtml = '<td class="sr-cell"><div class="sr-badge-wrap"><span class="sr-badge"></span>' +
    '<button type="button" class="row-del-btn" onclick="deleteTableRow(this)" aria-label="Delete row">&times;</button></div></td>';
  const colClasses = {
    batchSerial: '', productName: ' black', packingType: ' center',
    qtyDispatch: ' center green bold', qtyReceived: ' right bold',
    short: ' right darkgrey', natureOfLoss: ' padx'
  };
  const defaultValues = { qtyDispatch: '1' };
  const extraAttrs = { natureOfLoss: ' maxlength="21"' };
  TABLE_COLS.forEach(col => {
    if (col === 'packingType') {
      cellsHtml += '<td>' + buildStatusSelect('To Check') + '</td>';
    } else {
      cellsHtml += '<td><input type="text" class="cell-input' + (colClasses[col] || '') + '"' + (extraAttrs[col] || '') + ' ' +
        'data-col="' + col + '" value="' + (defaultValues[col] || '-') + '" oninput="onTableCellInput(this)"/></td>';
    }
  });
  cellsHtml += '<td class="pct-loss-fill"></td>';
  return cellsHtml;
}

function restoreTableFromRecord() {
  const items = Array.isArray(SURVEY_RECORD.invoiceItems) ? SURVEY_RECORD.invoiceItems : [];
  if (!items.length) return;
  const body = tableBody();
  body.innerHTML = '';
  items.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = buildRowCells();
    TABLE_COLS.forEach(col => {
      const el = tr.querySelector('[data-col="' + col + '"]');
      if (el && item[col] !== undefined) {
        let v = item[col];
        if (col === 'natureOfLoss' && typeof v === 'string' && v.length > 21) v = v.slice(0, 21);
        el.value = v;
      }
    });
    body.appendChild(tr);
  });
  const ta = document.getElementById('pctLossTextarea');
  if (ta && typeof SURVEY_RECORD.pctOfLoss === 'string') ta.value = SURVEY_RECORD.pctOfLoss;
  renumberTableRows(); recomputeTableTotals(); enhanceTableA11y(); syncPctLossOverlay();
}

function addTableRow() {
  const tr = document.createElement('tr');
  tr.innerHTML = buildRowCells();
  tableBody().appendChild(tr);
  renumberTableRows(); recomputeTableTotals(); enhanceTableA11y(); syncPctLossOverlay(); persistTableToDB();
}

function deleteTableRow(btn) {
  const rows = tableBody().querySelectorAll('tr');
  if (rows.length <= 1) return;
  const tr = btn.closest('tr');
  tr.parentNode.removeChild(tr);
  renumberTableRows(); recomputeTableTotals(); enhanceTableA11y(); syncPctLossOverlay(); persistTableToDB();
}

function deleteLastTableRow() {
  const rows = tableBody().querySelectorAll('tr');
  if (rows.length <= 1) {
    showToast('warning', 'Notice', 'At least one row must remain in the table.');
    return;
  }
  const lastRow = rows[rows.length - 1];
  lastRow.parentNode.removeChild(lastRow);
  renumberTableRows(); recomputeTableTotals(); enhanceTableA11y(); syncPctLossOverlay(); persistTableToDB();
}

function onTableCellInput(inputEl) {
  inputEl.classList.remove('is-sample-data');
  const col = inputEl.getAttribute('data-col');
  if (TABLE_NUMERIC_COLS.includes(col)) {
    const v = inputEl.value.trim();
    const isValid = v === '' || v === '-' || !isNaN(parseFloat(v));
    inputEl.classList.toggle('invalid-num', !isValid);
    recomputeTableTotals();
  }
  persistTableToDB();
}

function recomputeTableTotals() {
  const sums = { qtyDispatch: 0, qtyReceived: 0, short: 0 };
  tableBody().querySelectorAll('tr').forEach(tr => {
    TABLE_NUMERIC_COLS.forEach(col => {
      const el = tr.querySelector('[data-col="' + col + '"]');
      const v = el ? parseFloat(el.value) : NaN;
      if (!isNaN(v)) sums[col] += v;
    });
  });
  document.getElementById('totalQtyDispatchCell').textContent = sums.qtyDispatch;
  document.getElementById('totalQtyReceivedCell').textContent = '\u20B9' + sums.qtyReceived.toFixed(2);
  document.getElementById('totalShortCell').textContent = '\u20B9' + sums.short.toFixed(2);
}

function persistTableToDB() {
  const rows = [];
  tableBody().querySelectorAll('tr').forEach(tr => {
    const row = {};
    TABLE_COLS.forEach(col => {
      const el = tr.querySelector('[data-col="' + col + '"]');
      row[col] = el ? el.value : '';
    });
    rows.push(row);
  });
  SURVEY_RECORD.invoiceItems = rows;
  scheduleAutosave();
}

function exportTableCSV() {
  const header = ['Sr', 'Code #', 'Component / Part Name', 'Status?', 'Qty', 'Estimated (Rs)', 'Labour (Rs)', 'Damage Observed'];
  const lines = [header.join(',')];
  tableBody().querySelectorAll('tr').forEach((tr, i) => {
    const vals = [i + 1];
    TABLE_COLS.forEach(col => {
      const el = tr.querySelector('[data-col="' + col + '"]');
      let v = el ? el.value : '';
      if (v.includes(',')) v = '"' + v + '"';
      vals.push(v);
    });
    lines.push(vals.join(','));
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const safeJir = (SURVEY_RECORD.jirNumber || 'jir').replace(/[^\w-]+/g, '_');
  a.download = safeJir + '-items.csv';
  a.click();
  showToast('success', 'CSV Exported', 'Invoice items have been downloaded as a CSV file.');
}

const IMPORT_COL_ALIASES = {
  batchSerial: ['code', 'code #', 'code no', 'serial', 'serial #', 'part no'],
  productName: ['component', 'component / part name', 'part name', 'product'],
  packingType: ['status', 'status?'],
  qtyDispatch: ['qty', 'quantity'],
  qtyReceived: ['estimated', 'estimated?', 'estimated (rupees)', 'estimated (rs)'],
  short: ['labour', 'labour?', 'labor', 'labour (rupees)', 'labour (rs)'],
  natureOfLoss: ['damage observed', 'nature of loss', 'nature']
};

function normalizeHeader(s) { return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }

function matchColumnKey(header) {
  const norm = normalizeHeader(header);
  if (!norm || norm === 'sr' || norm === 'sr no' || norm === 'no') return null;
  for (const key in IMPORT_COL_ALIASES) {
    if (IMPORT_COL_ALIASES[key].some(alias => norm === alias || norm.indexOf(alias) !== -1)) return key;
  }
  return null;
}

function parseCSV(text) {
  const rows = []; let row = [], field = '', inQuotes = false;
  text = String(text).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
      else field += c;
    } else if (c === '"') { inQuotes = true; }
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  row.push(field); rows.push(row);
  return rows.filter(r => !(r.length === 1 && r[0] === ''));
}

function triggerImportRows() { document.getElementById('importFileInput').click(); }

function importRowsFromMatrix(matrix) {
  if (!matrix || matrix.length < 2) { showToast('error', 'Notice', 'No data rows were found in that file.'); return; }
  const header = matrix[0];
  const colForIndex = header.map(matchColumnKey);
  if (colForIndex.every(c => !c)) {
    showToast('error', 'Notice', 'Could not match any columns in that file. Expected headers like "Code #", "Component / Part Name", "Status?", "Qty", "Estimated (Rs)", "Labour (Rs)", "Damage Observed".');
    return;
  }
  let imported = 0;
  for (let r = 1; r < matrix.length; r++) {
    const rowVals = matrix[r];
    if (!rowVals || rowVals.every(v => String(v == null ? '' : v).trim() === '')) continue;
    const tr = document.createElement('tr');
    tr.innerHTML = buildRowCells();
    TABLE_COLS.forEach(col => {
      const idx = colForIndex.indexOf(col);
      const el = tr.querySelector('[data-col="' + col + '"]');
      if (!el) return;
      let raw = (idx >= 0 && rowVals[idx] != null) ? String(rowVals[idx]).trim() : '';
      if (col === 'natureOfLoss' && raw.length > 21) raw = raw.slice(0, 21);
      el.value = raw === '' ? '-' : raw;
    });
    tableBody().appendChild(tr);
    imported++;
  }
  if (imported === 0) { showToast('error', 'Notice', 'That file matched some columns, but every row was empty.'); return; }
  renumberTableRows(); recomputeTableTotals(); enhanceTableA11y(); syncPctLossOverlay(); persistTableToDB();
  showToast('success', 'Import Complete', imported + ' row' + (imported === 1 ? '' : 's') + ' imported and added to the table.');
}

function onImportFileChosen(input) {
  const file = input.files && input.files[0];
  input.value = '';
  if (!file) return;
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv')) {
    const reader = new FileReader();
    reader.onload = e => importRowsFromMatrix(parseCSV(String(e.target.result)));
    reader.onerror = () => showToast('error', 'Notice', 'Could not read that file.');
    reader.readAsText(file);
  } else if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
    if (typeof XLSX === 'undefined') {
      showToast('warning', 'Notice', 'Excel import needs the parser library to finish loading (needs an internet connection the first time). Try again in a moment, or export the sheet as CSV.');
      return;
    }
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' });
        importRowsFromMatrix(matrix);
      } catch (err) { showToast('error', 'Notice', 'Could not read that Excel file. Please check the format, or try exporting it as CSV.'); }
    };
    reader.onerror = () => showToast('error', 'Notice', 'Could not read that file.');
    reader.readAsArrayBuffer(file);
  } else {
    showToast('warning', 'Notice', 'Please choose a .csv, .xlsx, or .xls file.');
  }
}

function initJirTable() { renumberTableRows(); recomputeTableTotals(); enhanceTableA11y(); syncPctLossOverlay(); }

function applyResponsiveDefaultZoom() {
  const pageWidthMm = 297;
  const pageWidthPx = pageWidthMm * (96 / 25.4);

  if (isMobileLayoutActive()) {
    // Mobile landscape: fit-and-recenter to the top-left "home" position -- same math the
    // pan/zoom module uses everywhere else, so load/rotate/resize always agree with a
    // manual reset tap.
    goToMobileHome();
    return;
  }

  const available = window.innerWidth - 32;
  if (available < pageWidthPx) {
    const fitPct = Math.max(40, Math.min(100, Math.floor((available / pageWidthPx) * 100)));
    setZoom(fitPct);
  }
}

/* ============================================================
   TOASTS, DROPDOWN, SHORTCUTS
   ============================================================ */
const TOAST_ICONS = {
  success: '<svg class="toast-icon" viewBox="0 0 16 16" fill="none" stroke="#4caf7a" stroke-width="1.6"><circle cx="8" cy="8" r="6.5"/><path d="M5 8l2.2 2.5L11 5.5"/></svg>',
  error: '<svg class="toast-icon" viewBox="0 0 16 16" fill="none" stroke="#e05252" stroke-width="1.6"><circle cx="8" cy="8" r="6.5"/><path d="M6 6l4 4M10 6l-4 4"/></svg>',
  info: '<svg class="toast-icon" viewBox="0 0 16 16" fill="none" stroke="#5bafd6" stroke-width="1.6"><circle cx="8" cy="8" r="6.5"/><path d="M8 7v4"/><circle cx="8" cy="5.5" r=".75" fill="#5bafd6"/></svg>',
  warning: '<svg class="toast-icon" viewBox="0 0 16 16" fill="none" stroke="#c9a35c" stroke-width="1.6"><path d="M8 2L1.5 14h13L8 2z"/><path d="M8 7v3"/><circle cx="8" cy="12" r=".75" fill="#c9a35c"/></svg>',
};

function showToast(type, title, msg, duration) {
  duration = duration || (type === 'error' ? 6000 : 3500);
  const stack = document.getElementById('toast-stack');
  const el = document.createElement('div');
  el.className = 'toast ' + (type || 'info');
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.innerHTML = (TOAST_ICONS[type] || TOAST_ICONS.info) +
    '<div class="toast-body">' + (title ? '<div class="toast-title">' + _esc(title) + '</div>' : '') +
    (msg ? '<div class="toast-msg">' + _esc(msg) + '</div>' : '') + '</div>' +
    '<button class="toast-close" aria-label="Dismiss">&times;</button>';
  stack.appendChild(el);
  el.querySelector('.toast-close').addEventListener('click', () => _dismissToast(el));
  el._toastTimer = setTimeout(() => _dismissToast(el), duration);
  return el;
}

function _esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function _dismissToast(el) {
  if (!el || el._dismissed) return;
  el._dismissed = true;
  clearTimeout(el._toastTimer);
  el.classList.add('leaving');
  el.addEventListener('animationend', () => el.remove(), { once: true });
  setTimeout(() => el.remove(), 400);
}

function toggleDataDropdown(evt) {
  evt.stopPropagation();
  const dd = document.getElementById('dataDropdown');
  const btn = document.getElementById('dataDropBtn');
  const isOpen = dd.classList.toggle('open');
  btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  btn.classList.toggle('active', isOpen);
  if (isOpen) document.addEventListener('click', _closeDropdownOnOutside, { once: true });
}

function closeDataDropdown() {
  const dd = document.getElementById('dataDropdown');
  const btn = document.getElementById('dataDropBtn');
  dd.classList.remove('open'); btn.classList.remove('active'); btn.setAttribute('aria-expanded', 'false');
}

function _closeDropdownOnOutside(evt) {
  const dd = document.getElementById('dataDropdown');
  if (dd && !dd.contains(evt.target)) closeDataDropdown();
}

function flushAutosaveNow() {
  flushAutosave();
  showToast('success', 'Draft Saved', 'Your current ESR draft has been force-saved to this browser.');
}

document.addEventListener('keydown', function (evt) {
  const tag = (evt.target.tagName || '').toLowerCase();
  if ((evt.ctrlKey || evt.metaKey) && evt.key === 's') { evt.preventDefault(); flushAutosaveNow(); return; }
  if ((evt.ctrlKey || evt.metaKey) && (evt.key === '=' || evt.key === '+')) { evt.preventDefault(); nudgeZoom(10); return; }
  if ((evt.ctrlKey || evt.metaKey) && evt.key === '-') { evt.preventDefault(); nudgeZoom(-10); return; }
  if ((evt.ctrlKey || evt.metaKey) && evt.key === '0') { evt.preventDefault(); setZoom(100); showToast('info', 'Zoom Reset', 'View is now at 100%.'); return; }
  if (evt.key === 'Escape') {
    const ffc = document.getElementById('floatingFieldCard');
    if (ffc && ffc.classList.contains('visible')) { closeFloatingFieldCard(false); return; }
    closeDataDropdown(); return;
  }
});

function sigCanvasWrap_click() { }

window.addEventListener('resize', syncPctLossOverlay);
window.addEventListener('resize', debouncedRefitOnResize);
/* ============================================================
   PAGE NUMBERING
   Prints "Page X of Y" at the bottom-right of every page, computed from the exact same
   page-break math used for the PDF export (computePageBreaksPt, defined below), so the
   numbering always agrees with where pages actually break. No label at all when everything
   fits on a single page -- numbering a one-page document is just clutter.
   ============================================================ */
const PT_PER_PX = 72 / 96;
const HEADER_H_PT = 233;
const FOOTER_H_PT = 207.4;
const PAGE1_USABLE_PT = 595.28; // 210mm at 0 top margin (first page)

function clearPageNumberLabels() {
  document.querySelectorAll('.print-page-number').forEach(function (el) { el.remove(); });
}

function updatePageNumberLabels() {
  clearPageNumberLabels();
  const pages = computePageBreaksPt();
  if (pages.length <= 1) return; // single page -- no numbering needed
  const host = document.getElementById('pageContent');
  if (!host) return;
  let cursorBottomPt = 0;
  pages.forEach(function (pg, i) {
    cursorBottomPt += (i === 0) ? PAGE1_USABLE_PT : PAGE2_USABLE_PT;
    const label = document.createElement('div');
    label.className = 'print-page-number';
    label.style.cssText = 'position:absolute;left:14.173pt;top:' + (cursorBottomPt - 20) +
      'pt;width:813.543pt;text-align:right;font-family:var(--font-jir);font-size:9pt;' +
      'font-style:italic;font-weight:700;color:#555555;pointer-events:none;';
    label.textContent = 'Page ' + (i + 1) + ' of ' + pages.length + (i < pages.length - 1 ? ' — to be continued\u2026' : '');
    host.appendChild(label);
  });
}

/* ============================================================================================================
   MOBILE FIELD-CAPTURE LAYER (v10) -- M1-M4, M7-M8
   ============================================================================================================ */
const MOBILE_BREAKPOINT_QUERY = '(max-width: 900px) and (orientation: landscape)';
const PAGE2_USABLE_PT = PAGE1_USABLE_PT - (10 * 2.8346456693); // 10mm top margin on page 2+
const A4_LANDSCAPE_W_PT = 841.89, A4_LANDSCAPE_H_PT = 595.28;
let _submitFlowActive = false;
let _pdfAlreadyDownloadedLocally = false;

function isMobileLayoutActive() { return window.matchMedia(MOBILE_BREAKPOINT_QUERY).matches; }

/* ---------------- M1: keep the fit current across rotation/resize ---------------- */
let _resizeDebounceTimer = null;
function debouncedRefitOnResize() {
  clearTimeout(_resizeDebounceTimer);
  _resizeDebounceTimer = setTimeout(function () {
    applyResponsiveDefaultZoom();
    layoutMobileDock();
  }, 150);
}

/* ---------------- M2: unified mobile pan + zoom ----------------
   A single JS-owned transform state {scale,x,y} drives the wrapper's on-screen position,
   so pinch-zoom, drag-pan, and the "home" fit-and-recenter action can never fight each
   other or leave stale transform-origin state behind. Desktop is completely untouched --
   it still goes through the simple scale-only branch of setZoom() above. */
let _mobileTx = { scale: 1, x: 0, y: 0 };
let _touchMode = null;          // null | 'pending' | 'pan' | 'pinch'
let _touchStartX = 0, _touchStartY = 0;
let _panStartTxX = 0, _panStartTxY = 0;
let _pinchStartDist = null;
let _pinchStartScale = 1;
let _pinchFocal = { x: 0, y: 0 };
let _rafPending = false;
let _pendingTx = null;
let _suppressNextClick = false;
let _suppressClickSafetyTimer = null;
const TAP_THRESHOLD_PX = 7;
const MOBILE_DOCK_RESERVE_PX = 84;
const MOBILE_NOTCH_INSET_PX = 14;
const MOBILE_MIN_VISIBLE_PX = 64;

function _touchDistance(t0, t1) { return Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY); }
function _touchMidpoint(t0, t1) { return { x: (t0.clientX + t1.clientX) / 2, y: (t0.clientY + t1.clientY) / 2 }; }

function computeMobileFitScale() {
  const pageWidthPx = 297 * (96 / 25.4);
  const pageHeightPx = 210 * (96 / 25.4);
  const availableWidth = window.innerWidth - MOBILE_DOCK_RESERVE_PX - MOBILE_NOTCH_INSET_PX - 6;
  const availableHeight = window.innerHeight - 6;
  const fit = Math.max(0.4, Math.min(1.5, Math.min(availableWidth / pageWidthPx, availableHeight / pageHeightPx)));
  return Math.floor(fit * 100) / 100;
}

function clampPan(x, y, scale) {
  const pageWidthPx = 297 * (96 / 25.4);
  const pageHeightPx = 210 * (96 / 25.4);
  const scaledW = pageWidthPx * scale;
  const scaledH = pageHeightPx * scale;
  const dockEl = document.getElementById('mobileControlDock');
  const dockReserve = (_dockActive && dockEl && !dockEl.classList.contains('collapsed'))
    ? dockEl.getBoundingClientRect().width : MOBILE_DOCK_RESERVE_PX;
  const canvasW = window.innerWidth - dockReserve - MOBILE_NOTCH_INSET_PX;
  const canvasH = window.innerHeight;

  let newX, newY;
  if (scaledW <= canvasW) {
    newX = 0; // page narrower than the visible canvas -- pinned left, nothing to pan
  } else {
    const xMax = canvasW - MOBILE_MIN_VISIBLE_PX;
    const xMin = MOBILE_MIN_VISIBLE_PX - scaledW;
    newX = Math.max(xMin, Math.min(xMax, x));
  }
  if (scaledH <= canvasH) {
    newY = 0;
  } else {
    const yMax = canvasH - MOBILE_MIN_VISIBLE_PX;
    const yMin = MOBILE_MIN_VISIBLE_PX - scaledH;
    newY = Math.max(yMin, Math.min(yMax, y));
  }
  return { x: newX, y: newY };
}

function applyMobileTransform() {
  const wrapper = document.getElementById('zoomWrapper');
  if (!wrapper) return;
  const pageWidthPx = 297 * (96 / 25.4);
  const pageHeightPx = 210 * (96 / 25.4);
  // Layout reservation matches the visual scale (see setZoom's original comment above) --
  // translate3d + scale on top of that handles the actual pan/zoom painting.
  wrapper.style.width = (pageWidthPx * _mobileTx.scale) + 'px';
  wrapper.style.height = (pageHeightPx * _mobileTx.scale) + 'px';
  wrapper.style.transform = 'translate3d(' + _mobileTx.x + 'px,' + _mobileTx.y + 'px,0) scale(' + _mobileTx.scale + ')';
  const slider = document.getElementById('zoomSlider');
  if (slider) slider.value = Math.round(_mobileTx.scale * 100);
}

function goToMobileHome() {
  if (!isMobileLayoutActive()) return;
  _mobileTx = { scale: computeMobileFitScale(), x: 0, y: 0 };
  applyMobileTransform();
}

function _queueMobileTransform(x, y, scale) {
  _pendingTx = { x: x, y: y, scale: scale };
  if (_rafPending) return;
  _rafPending = true;
  requestAnimationFrame(function () {
    if (_pendingTx) {
      _mobileTx = _pendingTx;
      applyMobileTransform();
    }
    _pendingTx = null;
    _rafPending = false;
  });
}

function onWorkspaceTouchStart(evt) {
  if (!isMobileLayoutActive()) return;
  if (evt.touches.length === 1) {
    _touchMode = 'pending';
    _touchStartX = evt.touches[0].clientX;
    _touchStartY = evt.touches[0].clientY;
    _panStartTxX = _mobileTx.x;
    _panStartTxY = _mobileTx.y;
  } else if (evt.touches.length === 2) {
    _touchMode = 'pinch';
    _pinchStartDist = _touchDistance(evt.touches[0], evt.touches[1]);
    _pinchStartScale = _mobileTx.scale;
    const ws = document.querySelector('.workspace');
    const wsRect = ws.getBoundingClientRect();
    const mid = _touchMidpoint(evt.touches[0], evt.touches[1]);
    _pinchFocal = { x: mid.x - wsRect.left, y: mid.y - wsRect.top };
  }
}

function onWorkspaceTouchMove(evt) {
  if (!isMobileLayoutActive()) return;
  if (evt.touches.length === 1 && (_touchMode === 'pending' || _touchMode === 'pan')) {
    const dx = evt.touches[0].clientX - _touchStartX;
    const dy = evt.touches[0].clientY - _touchStartY;
    if (_touchMode === 'pending') {
      if (Math.hypot(dx, dy) < TAP_THRESHOLD_PX) return; // could still just be a tap -- let it be
      _touchMode = 'pan';
    }
    evt.preventDefault();
    const clamped = clampPan(_panStartTxX + dx, _panStartTxY + dy, _mobileTx.scale);
    _queueMobileTransform(clamped.x, clamped.y, _mobileTx.scale);
  } else if (evt.touches.length === 2 && _touchMode === 'pinch' && _pinchStartDist != null) {
    evt.preventDefault();
    const dist = _touchDistance(evt.touches[0], evt.touches[1]);
    const scaleFactor = dist / _pinchStartDist;
    const newScale = Math.max(0.4, Math.min(1.5, _pinchStartScale * scaleFactor));
    const relScale = newScale / _mobileTx.scale;
    const newX = _pinchFocal.x - (_pinchFocal.x - _mobileTx.x) * relScale;
    const newY = _pinchFocal.y - (_pinchFocal.y - _mobileTx.y) * relScale;
    const clamped = clampPan(newX, newY, newScale);
    _queueMobileTransform(clamped.x, clamped.y, newScale);
  }
}

function onWorkspaceTouchEnd(evt) {
  if (!isMobileLayoutActive()) return;
  if (evt.touches.length === 0) {
    if (_touchMode === 'pan') {
      _suppressNextClick = true; // a drag just ended -- eat the ghost click
      // Safety net: the browser's compatibility click can, in some browser/gesture
      // combinations, never fire at all (e.g. if preventDefault suppressed it entirely).
      // Without this, the flag would stay stuck true and silently eat the next
      // unrelated tap anywhere on the page. Unconditionally clear it shortly after.
      clearTimeout(_suppressClickSafetyTimer);
      _suppressClickSafetyTimer = setTimeout(function () { _suppressNextClick = false; }, 400);
    }
    _touchMode = null;
    _pinchStartDist = null;
  } else if (evt.touches.length === 1) {
    // 2-finger pinch just dropped to 1 finger -- restart pan tracking from right here so
    // releasing the second finger mid-pinch can't cause a jump.
    _touchMode = 'pending';
    _touchStartX = evt.touches[0].clientX;
    _touchStartY = evt.touches[0].clientY;
    _panStartTxX = _mobileTx.x;
    _panStartTxY = _mobileTx.y;
    _pinchStartDist = null;
  }
}

function initPinchZoom() {
  const ws = document.querySelector('.workspace');
  if (!ws) return;
  ws.addEventListener('touchstart', onWorkspaceTouchStart, { passive: true });
  ws.addEventListener('touchmove', onWorkspaceTouchMove, { passive: false });
  ws.addEventListener('touchend', onWorkspaceTouchEnd, { passive: true });
  ws.addEventListener('touchcancel', onWorkspaceTouchEnd, { passive: true });
  document.addEventListener('click', function (e) {
    if (_suppressNextClick) { _suppressNextClick = false; clearTimeout(_suppressClickSafetyTimer); e.preventDefault(); e.stopPropagation(); }
  }, true);
}

function handleResetZoomClick() {
  if (isMobileLayoutActive()) goToMobileHome(); else setZoom(100);
}

/* ---------------- M3: right-side control dock (moves, never duplicates) ---------------- */
let _dockActive = false;

function _dockMoveInto(el, container) {
  if (!el || !container) return;
  if (!el._dockOriginalParent) {
    el._dockOriginalParent = el.parentNode;
    el._dockOriginalNext = el.nextSibling;
  }
  container.appendChild(el);
}

function _dockRestore(el) {
  if (!el || !el._dockOriginalParent) return;
  const p = el._dockOriginalParent, n = el._dockOriginalNext;
  if (n && n.parentNode === p) p.insertBefore(el, n); else p.appendChild(el);
}

function dockMap() {
  return [
    { el: document.getElementById('saveStatus'), slot: 'dockSaveSlot' },
    { el: document.querySelector('.toolbar .group'), slot: 'dockZoomSlot' },
    { el: document.getElementById('safeZoneBtn'), slot: 'dockSafeZoneSlot' },
    { el: document.querySelector('.toolbar [data-tip="Add row"]'), slot: 'dockRowOpsSlot' },
    { el: document.querySelector('.toolbar [data-tip="Delete last row"]'), slot: 'dockRowOpsSlot' },
    { el: document.querySelector('.toolbar [data-tip="Export items as CSV"]'), slot: 'dockImportExportSlot' },
    { el: document.querySelector('.toolbar [data-tip="Import items (CSV / XLSX)"]'), slot: 'dockImportExportSlot' },
    { el: document.getElementById('dataDropdown'), slot: 'dockDraftSlot' },
    { el: document.querySelector('.toolbar .btn-primary'), slot: 'dockPrintSlot' }
  ];
}

function activateMobileDock() {
  if (_dockActive) return;
  _dockActive = true;
  dockMap().forEach(function (m) {
    const container = document.getElementById(m.slot);
    if (m.el && container) _dockMoveInto(m.el, container);
  });
  document.getElementById('mobileControlDock').classList.add('visible');
  layoutMobileDock();
  // defensive re-check once the browser has actually settled the layout from the
  // zoom/position changes above -- getBoundingClientRect right after a style change
  // can still reflect the previous frame.
  requestAnimationFrame(function () { requestAnimationFrame(layoutMobileDock); });
}

function deactivateMobileDock() {
  if (!_dockActive) return;
  _dockActive = false;
  dockMap().forEach(function (m) { _dockRestore(m.el); });
  document.getElementById('mobileControlDock').classList.remove('visible', 'collapsed', 'sheet-open');
  document.getElementById('dockFab').classList.remove('visible');
}

function layoutMobileDock() {
  if (!_dockActive) return;
  const dock = document.getElementById('mobileControlDock');
  const fab = document.getElementById('dockFab');
  const wrapper = document.getElementById('zoomWrapper');
  if (!dock || !fab || !wrapper) return;
  const availableWidth = window.innerWidth - wrapper.getBoundingClientRect().right - 14;
  const collapse = availableWidth < 56;
  dock.classList.toggle('collapsed', collapse);
  fab.classList.toggle('visible', collapse);
  if (!collapse) dock.classList.remove('sheet-open');
}

function toggleDockSheet() {
  const dock = document.getElementById('mobileControlDock');
  const open = dock.classList.toggle('sheet-open');
  document.getElementById('dockFab').setAttribute('aria-expanded', open ? 'true' : 'false');
}

function handleMobileBreakpointChange(matches) {
  if (matches) activateMobileDock(); else deactivateMobileDock();
  const submitBtn = document.getElementById('mobileSubmitBtn');
  if (submitBtn) submitBtn.classList.toggle('visible', matches);
}

function initMobileDock() {
  const mq = window.matchMedia(MOBILE_BREAKPOINT_QUERY);
  handleMobileBreakpointChange(mq.matches);
  if (mq.addEventListener) mq.addEventListener('change', function (e) { handleMobileBreakpointChange(e.matches); });
  else if (mq.addListener) mq.addListener(function (e) { handleMobileBreakpointChange(e.matches); });
}

/* ---------------- M4: smart field amplification ---------------- */
const AMPLIFY_DATE_KEYS = ['dispatchedOn', 'dateOfLoss', 'intimatedOn', 'invoiceDate', 'dateOfJIR', 'validity'];
let _amplifiedEl = null;
let _floatingFieldTarget = null;

function _needsFloatingCard(el) {
  if (el.classList.contains('cell-input')) return true;
  if (el.tagName === 'SELECT') return true;
  if (el.tagName === 'INPUT' && AMPLIFY_DATE_KEYS.includes(el.getAttribute('data-key'))) return true;
  return false;
}

function amplifyField(el) {
  if (!isMobileLayoutActive()) return;
  if (_needsFloatingCard(el)) { openFloatingFieldCard(el); return; }
  if (_amplifiedEl && _amplifiedEl !== el) deamplifyField(_amplifiedEl);
  _amplifiedEl = el;
  el.classList.add('field-amplified');
  scrollFieldAboveKeyboard(el);
}

function deamplifyField(el) {
  if (!el) return;
  el.classList.remove('field-amplified');
  if (_amplifiedEl === el) _amplifiedEl = null;
}

function scrollFieldAboveKeyboard(el) {
  if (!window.visualViewport) return;
  const vv = window.visualViewport;
  const rect = el.getBoundingClientRect();
  const visibleBottom = vv.height + vv.offsetTop;
  if (rect.bottom > visibleBottom - 12) {
    window.scrollBy({ top: (rect.bottom - visibleBottom) + 24, behavior: 'smooth' });
  }
}

let _ffcHistoryPushed = false;

function repositionFloatingCard() {
  const card = document.getElementById('floatingFieldCard');
  if (!card || !card.classList.contains('visible')) return;
  const vv = window.visualViewport;
  if (vv) {
    const keyboardHeight = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    if (keyboardHeight > 40) {
      card.style.bottom = (keyboardHeight + 14) + 'px';
      card.style.top = 'auto';
    } else {
      card.style.bottom = 'auto';
      card.style.top = '14px';
    }
  }
  // Center within the visible canvas (viewport minus the dock's reserved width), not the
  // full device width, so the card doesn't sit lopsided next to the dock.
  const dockEl = document.getElementById('mobileControlDock');
  const dockReserve = (typeof _dockActive !== 'undefined' && _dockActive && dockEl && !dockEl.classList.contains('collapsed'))
    ? dockEl.getBoundingClientRect().width : 0;
  const visibleCanvasWidth = window.innerWidth - dockReserve;
  card.style.left = (visibleCanvasWidth / 2) + 'px';
}

function openFloatingFieldCard(el) {
  _floatingFieldTarget = el;
  const card = document.getElementById('floatingFieldCard');
  const host = document.getElementById('ffcFieldHost');
  const labelEl = document.getElementById('ffcLabel');
  labelEl.textContent = el.getAttribute('aria-label') || el.getAttribute('data-key') || el.getAttribute('data-col') || 'Field';
  host.innerHTML = '';
  let proxy;
  if (el.tagName === 'SELECT') {
    proxy = document.createElement('select');
    Array.from(el.options).forEach(function (o) { proxy.appendChild(new Option(o.text, o.value, false, o.selected)); });
  } else {
    proxy = document.createElement('input');
    proxy.type = 'text';
    proxy.value = el.value;
    if (el.getAttribute('inputmode')) proxy.setAttribute('inputmode', el.getAttribute('inputmode'));
  }
  proxy.id = 'ffcProxyInput';
  host.appendChild(proxy);
  card.classList.add('visible');
  repositionFloatingCard();
  proxy.addEventListener('keydown', function (e) { if (e.key === 'Enter') closeFloatingFieldCard(true); });
  setTimeout(function () { proxy.focus(); }, 30);

  // Nice-to-have: let the Android back gesture cancel the card instead of leaving the page.
  if (!_ffcHistoryPushed) {
    try { history.pushState({ ffcOpen: true }, ''); _ffcHistoryPushed = true; } catch (e) { }
  }
}

function _closeFloatingFieldCardVisual(commit) {
  const card = document.getElementById('floatingFieldCard');
  const proxy = document.getElementById('ffcProxyInput');
  if (commit && _floatingFieldTarget && proxy) {
    _floatingFieldTarget.value = proxy.value;
    _floatingFieldTarget.dispatchEvent(new Event('input', { bubbles: true }));
    _floatingFieldTarget.dispatchEvent(new Event('change', { bubbles: true }));
  }
  if (card) card.classList.remove('visible');
  _floatingFieldTarget = null;
}

function closeFloatingFieldCard(commit) {
  const card = document.getElementById('floatingFieldCard');
  if (!card || !card.classList.contains('visible')) return;
  _closeFloatingFieldCardVisual(commit);
  if (_ffcHistoryPushed) {
    _ffcHistoryPushed = false;
    try { history.back(); } catch (e) { }
  }
}

/* ---------------- Tooltip portal ----------------
   [data-tip] tooltips used to render via a CSS ::after pseudo-element, but the toolbar's
   overflow-x:auto (needed for the narrow-screen horizontal-scroll fallback) forces
   overflow-y to also clip content per spec, cutting the tooltip off halfway. Rendering a
   single shared tooltip element at document.body level sidesteps that entirely -- it's
   never inside any clipped/scrolling ancestor, so it's always fully visible on top. */
let _tipPortalEl = null;

function initTooltipPortal() {
  _tipPortalEl = document.createElement('div');
  _tipPortalEl.id = 'tipPortal';
  document.body.appendChild(_tipPortalEl);

  function showTip(el) {
    const text = el.getAttribute('data-tip');
    if (!text || !_tipPortalEl) return;
    _tipPortalEl.textContent = text;
    const rect = el.getBoundingClientRect();
    _tipPortalEl.style.left = (rect.left + rect.width / 2) + 'px';
    _tipPortalEl.style.top = (rect.bottom + 9) + 'px';
    _tipPortalEl.classList.add('visible');
  }
  function hideTip() {
    if (_tipPortalEl) _tipPortalEl.classList.remove('visible');
  }

  const hoverCapable = window.matchMedia('(hover: hover)').matches;
  document.querySelectorAll('[data-tip]').forEach(function (el) {
    if (hoverCapable) {
      el.addEventListener('mouseenter', function () { showTip(el); });
      el.addEventListener('mouseleave', hideTip);
    }
    el.addEventListener('focus', function () { showTip(el); });
    el.addEventListener('blur', hideTip);
  });
  window.addEventListener('scroll', hideTip, true);
  window.addEventListener('resize', hideTip);
}

function initFieldAmplification() {
  document.addEventListener('focusin', function (e) {
    const el = e.target;
    if (el && el.matches && el.matches('.dyn-field, .cell-input, #pctLossTextarea')) amplifyField(el);
  });
  document.addEventListener('focusout', function (e) {
    const el = e.target;
    if (el && el.matches && el.matches('.dyn-field, .cell-input, #pctLossTextarea')) deamplifyField(el);
  });
  document.querySelectorAll('.chk').forEach(function (chk) {
    chk.addEventListener('touchstart', function () {
      if (!isMobileLayoutActive()) return;
      chk.classList.add('field-amplified');
      setTimeout(function () { chk.classList.remove('field-amplified'); }, 260);
    }, { passive: true });
  });
  // Reposition the floating card live as the on-screen keyboard opens/closes/resizes --
  // matters most in landscape where there isn't much vertical room to spare.
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', repositionFloatingCard);
    window.visualViewport.addEventListener('scroll', repositionFloatingCard);
  }
  // Android back gesture / browser back while the card is open cancels it instead of
  // navigating away from the page.
  window.addEventListener('popstate', function () {
    const card = document.getElementById('floatingFieldCard');
    if (_ffcHistoryPushed && card && card.classList.contains('visible')) {
      _ffcHistoryPushed = false;
      _closeFloatingFieldCardVisual(false);
    }
  });
}

/* ---------------- M7: green Submit button -> guided photo -> signature -> approve chain ---------------- */
function startMobileSubmitFlow() {
  if (_submitInFlight || _recordSubmitted || _submitFlowActive) return; // block re-tap while in-flight, already submitted, or already mid-flow
  if (SURVEY_RECORD['representativeSignature'] && SURVEY_RECORD['representativePhoto']) {
    finalizeSubmit(); // resubmission guard: both artifacts already present, skip straight to submit
    return;
  }
  _submitFlowActive = true;
  triggerPhotoCapture();
}

/* ---------------- §3/§5: final submit -- server status update + PDF upload, extending the
   existing local-only "approve and download" behavior rather than replacing it. ---------------- */
function updateSubmitReadiness() {
  const photoOk = !!SURVEY_RECORD['representativePhoto'];
  const sigOk = !!SURVEY_RECORD['representativeSignature'];
  const checklist = document.getElementById('submitChecklist');
  if (checklist) {
    checklist.innerHTML =
      '<span class="' + (photoOk ? 'ok' : '') + '">Photo ' + (photoOk ? '\u2713' : '\u25CB') + '</span>' +
      ' \u00B7 ' +
      '<span class="' + (sigOk ? 'ok' : '') + '">Signature ' + (sigOk ? '\u2713' : '\u25CB') + '</span>';
    checklist.classList.toggle('visible', isMobileLayoutActive());
  }
  const btn = document.getElementById('mobileSubmitBtn');
  if (btn) btn.disabled = _submitInFlight || _recordSubmitted;
}

function buildShareUrl(id, token) {
  return (
    window.location.origin +
    window.location.pathname +
    '?jir=' + encodeURIComponent(id) +
    '&token=' + encodeURIComponent(token) +
    '&sharedTab=esr' +
    '&type=engineering'
  );
}
async function openShareModal() {
  const modal = document.getElementById('shareModal');
  const input = document.getElementById('shareLinkInput');
  const statusEl = document.getElementById('shareModalStatus');
  modal.style.display = 'flex';
  statusEl.textContent = '';
  if (_currentJirId && _currentJirToken) {
    input.value = buildShareUrl(_currentJirId, _currentJirToken);
    return;
  }
  if (_shareCreateInFlight) return; // a create call is already in progress -- don't fire a second one
  _shareCreateInFlight = true;
  input.value = 'Generating link…';
  try {
    const payload = buildAutosavePayload().fields;
    payload.__modeState = modeState;
    payload.__conditionState = conditionState;
    const created = await apiCreateRecord(payload);
    _currentJirId = created.id;
    _currentJirToken = created.token;
    loadRetryQueue();
    try { history.replaceState(null, '', buildShareUrl(created.id, created.token)); } catch (e) { }
    input.value = buildShareUrl(created.id, created.token);
    if (!isBackendConfigured()) {
      statusEl.textContent = 'Local demo mode: this link only opens the record in this same browser (no backend configured yet — see backend/README.md).';
    }
  } catch (err) {
    input.value = '';
    statusEl.textContent = 'Could not create a shareable link. Please try again.';
  } finally {
    _shareCreateInFlight = false;
  }
}

function closeShareModal() { document.getElementById('shareModal').style.display = 'none'; }

function copyShareLink() {
  const input = document.getElementById('shareLinkInput');
  if (!input.value || input.value === 'Generating link…') return;
  input.select();
  const done = function () { showToast('success', 'Link Copied', 'The field link is on your clipboard.'); };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(input.value).then(done).catch(function () { document.execCommand('copy'); done(); });
  } else {
    document.execCommand('copy'); done();
  }
}

function sendShareLinkViaWhatsApp() {
  const link = document.getElementById('shareLinkInput').value;
  if (!link || link === 'Generating link…') return;
  const jirNum = SURVEY_RECORD.jirNumber || 'this ESR';
  const message = 'Please complete the Engineering Survey Report ' + jirNum + ' using this link: ' + link;
  window.open('https://wa.me/?text=' + encodeURIComponent(message), '_blank');
}

async function finalizeSubmit() {
  if (!_currentJirId) {
    // Standalone/demo mode -- no shared-link record to submit to. Preserve exactly today's
    // behavior: local approval confirmation + auto-download, nothing server-side to do.
    showToast('success', 'ESR Approved & Submitted', 'A PDF copy is downloading to this device now.');
    runAutoPdfDownload();
    return;
  }
  _submitInFlight = true;
  updateSubmitReadiness();
  showToast('info', 'Submitting…', 'Generating the PDF and sending your submission.');
  try {
    const pdfBlob = await runAutoPdfDownload({ returnBlob: true });
    await apiSubmitRecord(_currentJirId, _currentJirToken, {
      photoDataUrl: SURVEY_RECORD['representativePhoto'],
      signatureDataUrls: {
        representative: SURVEY_RECORD['representativeSignature'],
        surveyor: SURVEY_RECORD['surveyorSignature'] || null
      },
      pdfBlob: pdfBlob,
      finalSnapshot: buildAutosavePayload().fields
    });
    _recordSubmitted = true;
    showToast('success', 'ESR Approved & Submitted', 'Your submission was received.');
  } catch (err) {
    showToast('error', 'Submit Failed', 'Submit failed — check your connection. Your entry is saved and will retry.');
    _retryQueue.push({ __submitRetry: true });
    saveRetryQueue();
  } finally {
    _submitInFlight = false;
    updateSubmitReadiness();
  }
}

/* ---------------- M8: pagination-aware PDF generation, mirroring the print break rules ---------------- */
function computePageBreaksPt() {
  const zoomSlider = document.getElementById('zoomSlider');
  const zoomFactor = zoomSlider ? (parseFloat(zoomSlider.value) / 100) : 1;
  const units = [{ startPt: 0, endPt: HEADER_H_PT }];
  let cursorPt = HEADER_H_PT;
  const thead = document.querySelector('table.jir-table thead');
  if (thead) {
    const h = (thead.getBoundingClientRect().height / zoomFactor) * PT_PER_PX;
    units.push({ startPt: cursorPt, endPt: cursorPt + h }); cursorPt += h;
  }
  document.querySelectorAll('#jirTableBody tr').forEach(function (tr) {
    const h = (tr.getBoundingClientRect().height / zoomFactor) * PT_PER_PX;
    units.push({ startPt: cursorPt, endPt: cursorPt + h }); cursorPt += h;
  });
  const tfoot = document.querySelector('table.jir-table tfoot');
  if (tfoot) {
    const h = (tfoot.getBoundingClientRect().height / zoomFactor) * PT_PER_PX;
    units.push({ startPt: cursorPt, endPt: cursorPt + h }); cursorPt += h;
  }
  units.push({ startPt: cursorPt, endPt: cursorPt + FOOTER_H_PT }); // footer -- atomic, never split

  const pages = [];
  let pageStart = 0, pageCapacity = PAGE1_USABLE_PT, pageContentEnd = 0;
  units.forEach(function (u) {
    const fits = (u.endPt - pageStart) <= pageCapacity;
    if (!fits && u.startPt > pageStart) {
      pages.push({ startPt: pageStart, endPt: pageContentEnd });
      pageStart = u.startPt;
      pageCapacity = PAGE2_USABLE_PT;
    }
    pageContentEnd = u.endPt;
  });
  pages.push({ startPt: pageStart, endPt: pageContentEnd });
  return pages;
}

async function runAutoPdfDownload(options) {
  options = options || {};
  if (typeof html2canvas === 'undefined' || typeof window.jspdf === 'undefined') {
    showToast('error', 'PDF Unavailable', 'The PDF library did not load (check your connection) — use Print / PDF instead.');
    return options.returnBlob ? null : undefined;
  }
  /* FIX: Remove zoom transform so syncPctLossOverlay computes positions against
     the unscaled layout — identical to what html2canvas will capture. */
  const _pdfW = document.getElementById('zoomWrapper');
  const _pdfTx = _pdfW ? _pdfW.style.transform : '';
  const _pdfWi = _pdfW ? _pdfW.style.width : '';
  const _pdfHi = _pdfW ? _pdfW.style.height : '';
  if (_pdfW) { _pdfW.style.transform = 'none'; _pdfW.style.width = ''; _pdfW.style.height = ''; }
  syncPctLossOverlay();
  prepareSampleDataForPrint();
  const toastStack = document.getElementById('toast-stack');
  const modal = document.getElementById('signatureModal');
  const prevToastDisplay = toastStack ? toastStack.style.display : '';
  const prevModalDisplay = modal ? modal.style.display : '';
  if (toastStack) toastStack.style.display = 'none';
  if (modal) modal.style.display = 'none';

  try {
    const pages = computePageBreaksPt();
    const a4page = document.getElementById('a4Page');
    const canvas = await html2canvas(a4page, { scale: 2.5, useCORS: true, backgroundColor: '#ffffff' });
    const pxPerPt = canvas.width / A4_LANDSCAPE_W_PT;
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: [A4_LANDSCAPE_W_PT, A4_LANDSCAPE_H_PT] });

    pages.forEach(function (pg, i) {
      if (i > 0) pdf.addPage([A4_LANDSCAPE_W_PT, A4_LANDSCAPE_H_PT], 'landscape');
      const marginTopPt = (i === 0) ? 0 : 28.35; // 10mm top margin on page 2+, matches @page CSS
      const srcY = pg.startPt * pxPerPt;
      const srcH = (pg.endPt - pg.startPt) * pxPerPt;
      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = Math.max(1, Math.round(srcH));
      sliceCanvas.getContext('2d').drawImage(canvas, 0, srcY, canvas.width, srcH, 0, 0, canvas.width, srcH);
      pdf.addImage(sliceCanvas.toDataURL('image/png'), 'PNG', 0, marginTopPt, A4_LANDSCAPE_W_PT, pg.endPt - pg.startPt);
    });

    const safeJir = (SURVEY_RECORD.jirNumber || 'jir').replace(/[^\w-]+/g, '_');
    if (!_pdfAlreadyDownloadedLocally) {
      pdf.save(safeJir + '.pdf');
      _pdfAlreadyDownloadedLocally = true;
    }
    if (options.returnBlob) return pdf.output('blob');
  } catch (err) {
    showToast('error', 'PDF Failed', 'Could not generate the PDF automatically — please use Print / PDF instead.');
    if (options.returnBlob) return null;
  } finally {
    if (toastStack) toastStack.style.display = prevToastDisplay;
    if (modal) modal.style.display = prevModalDisplay;
    /* Restore the zoom transform that was removed for correct overlay syncing */
    if (_pdfW) { _pdfW.style.transform = _pdfTx; _pdfW.style.width = _pdfWi; _pdfW.style.height = _pdfHi; }
    restoreSampleDataAfterPrint();
  }
}

const PRINT_DATE_FIELDS = ['dispatchedOn', 'dateOfLoss', 'intimatedOn', 'invoiceDate', 'dateOfJIR'];
const PRINT_DATE_RANGE_FIELDS = ['validity'];
let _printRestoreQueue = [];

function prepareSampleDataForPrint() {
  _printRestoreQueue = [];
  /* .cell-input.is-sample-data (table cells) are intentionally excluded:
     clearing their values leaves rows 1-4 visually blank in print, breaking
     the table grid. The print CSS renders them at opacity:1 / font-style:normal. */
  document.querySelectorAll('.dyn-field.is-sample-data, .pct-loss-overlay.is-sample-data').forEach(el => {
    const key = el.getAttribute('data-key');
    const isSelect = el.tagName === 'SELECT';
    _printRestoreQueue.push({ el, value: el.value, isSelect });
    if (isSelect) {
      const blankOpt = document.createElement('option');
      blankOpt.value = '__print_blank__';
      blankOpt.setAttribute('data-print-temp', '1');
      el.insertBefore(blankOpt, el.firstChild);
      el.value = '__print_blank__';
    } else if (PRINT_DATE_FIELDS.includes(key)) {
      el.value = 'DD/MM/YYYY';
    } else if (PRINT_DATE_RANGE_FIELDS.includes(key)) {
      el.value = 'DD/MM/YYYY  to  DD/MM/YYYY';
    } else {
      el.value = '';
    }
  });
}

function restoreSampleDataAfterPrint() {
  _printRestoreQueue.forEach(({ el, value, isSelect }) => {
    if (isSelect) {
      const temp = el.querySelector('option[data-print-temp]');
      if (temp) temp.remove();
    }
    el.value = value;
  });
  _printRestoreQueue = [];
}

/* FIX: Remove zoom transform before syncing the overlay so that the pixel offsets
   are computed against the un-scaled layout that print CSS will actually render.
   Without this, syncPctLossOverlay saw the zoom-transformed coordinates → wrong
   pct-loss overlay position when print CSS set transform:none. */
window.addEventListener('beforeprint', function _beforePrintFix() {
  const _w = document.getElementById('zoomWrapper');
  const _tx = _w ? _w.style.transform : '';
  const _wi = _w ? _w.style.width : '';
  const _hi = _w ? _w.style.height : '';
  if (_w) { _w.style.transform = 'none'; _w.style.width = ''; _w.style.height = ''; }
  syncPctLossOverlay();
  if (_w) { _w.style.transform = _tx; _w.style.width = _wi; _w.style.height = _hi; }
});
window.addEventListener('beforeprint', prepareSampleDataForPrint);
window.addEventListener('beforeprint', updatePageNumberLabels);
window.addEventListener('afterprint', restoreSampleDataAfterPrint);
window.addEventListener('afterprint', clearPageNumberLabels);
window.addEventListener('beforeunload', flushAutosave);
window.addEventListener('orientationchange', function () { setTimeout(syncPctLossOverlay, 200); });
window.addEventListener('orientationchange', debouncedRefitOnResize);

export async function initSurvey() {
  await loadRemoteRecordIfLinked(); // §3: if opened via a shared link, this overtakes the demo data below
  initDynamicCheckboxes();
  initDynamicTextFields();
  initSignaturePads();
  updateJirApprovalStatus();
  initPhotoCapture();
  //initJirTable();
  //applyResponsiveDefaultZoom();
  //initPinchZoom();
  initMobileDock();
  initFieldAmplification();
  initTooltipPortal();
  updateSubmitReadiness();
  setSaveStatus('saved');
  checkForDraft();
  setTimeout(syncPctLossOverlay, 150);

  window.addEventListener('online', flushRetryQueue);

  document.querySelectorAll('.dyn-field[data-key="phone1"],.dyn-field[data-key="phone2"]').forEach(el => {
    el.style.fontWeight = '600'; el.style.letterSpacing = '0.04em'; el.style.color = '#1a1a1a';
  });

  setTimeout(function () {
    showToast('info', 'SURVEYMASTER v9 Ready', 'Lightweight canvas loaded. Ctrl+S to save · Ctrl+P to print.');
  }, 800);
}

// Called by React after component mounts to re-run init logic
// (DOMContentLoaded already fired by the time React mounts, so the above
//  addEventListener callback may have already run if scripts loaded sync.
//  This is a safe no-op re-export for the useEffect call site.)

// ── Public API: all functions called from JSX event handlers ──────────────
export {
  setZoom, nudgeZoom, handleResetZoomClick, toggleSafeZoneBtn,
  addTableRow, deleteLastTableRow, deleteTableRow, exportTableCSV, triggerImportRows,
  toggleDataDropdown, closeDataDropdown, flushAutosaveNow, discardDraft,
  openShareModal, closeShareModal, copyShareLink, sendShareLinkViaWhatsApp,
  openSignaturePad, closeSignatureModal, clearSigCanvas, saveSignature, uploadSignatureFile,
  sigCanvasWrap_click, triggerPhotoCapture, onPhotoFileChosen,
  toggleChk, chkKey, onFieldChange, onTableCellInput,
  toggleDockSheet, startMobileSubmitFlow, closeFloatingFieldCard,
  tryLockLandscape, restoreDraft, showToast, scheduleAutosave, syncPctLossOverlay,
};

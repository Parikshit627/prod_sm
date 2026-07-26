import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';

@Component({
  selector: 'app-sm-statement-record',
  templateUrl: './sm-statement-record.component.html',
  styleUrls: ['./sm-statement-record.component.scss']
})
export class SmStatementRecordComponent implements OnInit, OnDestroy {


  firebaseConfig = {
    apiKey: "AIzaSyBVsCuoox7DakKdkVUCN_AlVhY_gZcYM_o",
    authDomain: "sm-statements.firebaseapp.com",
    projectId: "sm-statements",
    storageBucket: "sm-statements.firebasestorage.app",
    messagingSenderId: "969906923552",
    appId: "1:969906923552:web:b61287970549705fab7445"
  };
  db: any;
  storage: any;

  apiConstant = API_PATH;

  uploadedDocuments: any[] = [];

  constructor(
    private service: CommonService,
    private http: HttpClient
  ) { }

  initFirebase() {
    if (!(window as any).firebase) {
      setTimeout(() => this.initFirebase(), 100);
      return;
    }
    if (!(window as any).firebase.apps.length) {
      (window as any).firebase.initializeApp(this.firebaseConfig);
    }
    this.db = (window as any).firebase.firestore();
    this.storage = (window as any).firebase.storage();
    this.checkFBAndLoad();
  }

  /* ════════════════════════════════════════════════
     FIREBASE — CREDENTIALS UNCHANGED
  ════════════════════════════════════════════════ */

  /* ════════════════════════════════════════════════
     STATE
  ════════════════════════════════════════════════ */
  S: any = {
    token: null, tokenData: null, claimId: null, safeId: null,
    gps: null, device: {}, stmtId: null, openedAt: new Date(),
    recognition: null, isRecording: false, lastPayload: null,
    voiceFinal: '',       // FIX: stored in S, not closure
    statementDocRef: null,
    cameraStream: null,
    selfieDataUrl: null,
    selfieUploaded: false,
    isDemo: false,
    submitting: false,    // double-submit guard
    referenceNo: '',
    insurenceClaimId: '',
  };

  _tt: any;

  /* ── HELPERS ── */
  safeId(id: any) { return String(id || '').replace(/\//g, '_').replace(/\s/g, '_') }
  fmtDate(d: any) { return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }) }
  fmtShort(d: any) { return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }
  set(id: string, v: any) { const e = (document.getElementById(id) as any); if (e) e.textContent = v || '—' }
  showScreen(id: string) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('on'));
    (document.getElementById(id) as any)!.classList.add('on');
    document.querySelectorAll('.zi').forEach(z => z.scrollTop = 0);
  }
  genStmtId() { return 'SM-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase() }

  toast(msg: string, type: string = '') {
    const t = (document.getElementById('toast') as any);
    t.textContent = msg;
    t.className = 'toast on ' + (type === 'ok' ? 'ok' : type === 'err' ? 'err' : '');
    clearTimeout(this._tt); this._tt = setTimeout(() => t.className = 'toast', 4000);
  }

  /* ── PROGRESS ── */
  setProgress(n: number) {
    for (let i = 1; i <= 4; i++) {
      const dot = (document.getElementById('sd' + i) as any), dc = (document.getElementById('dc' + i) as any);
      dot.classList.remove('active', 'done');
      if (i < n) { dot.classList.add('done'); dc.textContent = '✓' }
      if (i === n) { dot.classList.add('active'); dc.textContent = (i === 4 ? '✓' : i) }
      if (i > n) { dc.textContent = i }
    }
  }

  /* ── NAVIGATION ── */
  go(n: number) {
    if (n === 2 && !this.checkConsent()) return;
    this.showScreen('s' + n);
    if (n >= 1 && n <= 4) this.setProgress(n);
    if (n === 3) this.prepReview();
  }

  /* ── CONSENT ── */
  onConsentChange(event: any) { const checked = event.target.checked; (document.getElementById("btn-to2") as any)!.disabled = !checked; }
  checkConsent() {
    if (!(document.getElementById('consent-cb') as any).checked) { this.toast('Please tick the consent checkbox to proceed.', 'err'); return false }
    return true;
  }

  /* ── DEMO DATA ── */
  DEMO: any = { claimId: 'CLM100232', claimType: 'Motor Vehicle Insurance — Accident Claim', vehicle: 'MH12AB1234', policy: 'POL98765432', incidentDate: '12 Apr 2026', surveyor: 'Rajesh Kumar', name: 'Rahul Mehta', role: 'Insured / Policyholder', phone: '+91 98908 97800', address: 'Sector 12, Gurugram, Haryana', used: false };

  /* ── OFFLINE DETECTION ── */
  updateOnlineState = () => {
    const banner = (document.getElementById('offline-banner') as any);
    if (navigator.onLine) { banner.classList.remove('show') }
    else { banner.classList.add('show') }
  }

  /* ── VISIBILITY — stop camera if user navigates away ── */
  onVisibilityChange() {
    if (document.hidden && this.S.cameraStream) this.stopCamera();
  }

  /* ── BEFORE UNLOAD — warn if statement in progress ── */
  onBeforeUnload(e: any) {
    const stmtText = ((document.getElementById('stmt-ta') as any) || {}).value || '';
    const onSuccess = (document.getElementById('s4') as any)!.classList.contains('on');
    if (stmtText.length > 20 && !onSuccess && !this.S.isDemo) {
      e.preventDefault();
      e.returnValue = 'Your statement has not been submitted yet. Are you sure you want to leave?';
      return e.returnValue;
    }
  }

  /* ── TOKEN LOAD ── */
  async onDOMContentLoaded() {
    this.updateOnlineState();
    this.set('open-ts', this.fmtDate(this.S.openedAt).split(', ').slice(1).join(', '));
    const p = new URLSearchParams(window.location.search);
    this.S.token = p.get('token');
    this.S.referenceNo = p.get('referenceNo');
    this.S.insurenceClaimId = p.get('insurenceClaimId');
    this.S.isDemo = p.get('demo') === 'true';

    if (this.S.isDemo) {
      this.S.token = 'this.DEMO'; this.S.tokenData = this.DEMO; this.S.claimId = this.DEMO.claimId; this.S.safeId = this.safeId(this.DEMO.claimId);
      const b = document.createElement('div');
      b.style.cssText = 'position:fixed;top:0;left:0;right:0;background:#b45309;color:#fff;font-size:10px;font-weight:600;text-align:center;padding:4px;z-index:300;letter-spacing:.05em';
      b.textContent = '⚙ Demo Mode — No data saved to Firebase';
      document.body.prepend(b);
      this.renderClaim(); this.initVoice(); this.showScreen('s1'); this.setProgress(1); return;
    }

    if (!this.S.token) { this.setErr('🔗', 'No Token Found', 'This link is incomplete. Please use the full link sent to your mobile.'); return }

    try {
      const doc = await this.db.collection('tokens').doc(this.S.token).get();
      if (!doc.exists) { this.setErr('❌', 'Invalid Link', 'Link not recognised. Please contact your surveyor.'); return }
      this.S.tokenData = doc.data();
      if (this.S.tokenData.used) {
        this.setErr('🔒', 'Already Submitted',
          'This link was used on ' + (this.S.tokenData.usedAt ? this.fmtShort(this.S.tokenData.usedAt.toDate()) : 'a previous date') +
          '. Each link is single-use.'); return;
      }
      if (this.S.tokenData.createdAt) {
        const c = this.S.tokenData.createdAt.toDate();
        if ((Date.now() - c.getTime()) / 36e5 > (this.S.tokenData.expiryHours || 48)) {
          this.setErr('⏰', 'Link Expired', 'This link has expired (valid 48 hours). Please ask your surveyor for a new link.'); return;
        }
      }
      this.S.claimId = this.S.tokenData.claimId; this.S.safeId = this.safeId(this.S.claimId);
      this.renderClaim(); this.initVoice(); this.showScreen('s1'); this.setProgress(1);
    } catch (err: any) {
      this.setErr('⚠️', 'Connection Error', 'Could not verify your link: ' + err.message);
    }
  }

  setErr(ico: any, title: any, msg: any) {
    this.set('err-ico', ico);
    this.set('err-title', title);
    this.set('err-msg', msg);
    this.showScreen('s-err');
  }

  /* ── RENDER CLAIM ── */
  renderClaim() {
    const td = this.S.tokenData, name = td.name || '';
    this.set('d-claimno', this.S.claimId); this.set('d-reference', this.S.referenceNo || '—'); this.set('d-insurenceClaimId', this.S.insurenceClaimId || '—'); this.set('d-type', td.claimType || 'Insurance Claim');
    this.set('d-vehicle', td.vehicle || '—'); this.set('d-policy', td.policy || '—');
    this.set('d-idate', td.incidentDate || '—'); this.set('d-surveyor', td.surveyor || '—');
    this.set('d-name', name); this.set('d-role', td.role || 'Stakeholder');
    this.set('d-phone', td.phone || '—'); this.set('d-addr', td.address || '—');
    (document.getElementById('d-avatar') as any)!.textContent = name.charAt(0).toUpperCase() || '?';
    this.set('c-name', name); this.set('c-claimno', this.S.claimId); this.set('foot-claim', this.S.claimId);
    this.set('s2-claimno', this.S.claimId);
  }

  /* ════════════════════════════════════════════════
     VOICE — transcript in this.S.voiceFinal (not closure)
  ════════════════════════════════════════════════ */
  initVoice() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      (document.getElementById('no-voice') as any).style.display = 'block';
      (document.getElementById('mic-outer') as any).style.opacity = '0.4';
      (document.getElementById('mic-outer') as any).style.pointerEvents = 'none';
      return;
    }
    this.S.recognition = new SR();
    this.S.recognition.continuous = true;
    this.S.recognition.interimResults = true;
    this.S.recognition.lang = 'en-IN'; // handles both Indian English and Hindi words

    this.S.recognition.onresult = (e: any) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) { this.S.voiceFinal += t + ' '; if (this.S.voiceFinal.length > 5000) this.S.voiceFinal = this.S.voiceFinal.substring(0, 5000); } else { interim = t }
      }
      const ta = (document.getElementById('stmt-ta') as any);
      // Respect 5000 char limit
      const combined = (this.S.voiceFinal + interim).substring(0, 5000);
      ta.value = combined;
      this.updCC(); ta.scrollTop = ta.scrollHeight;
    };

    this.S.recognition.onerror = (e: any) => {
      if (e.error === 'not-allowed' || e.error === 'permission-denied') {
        this.toast('Microphone permission denied. Tap Settings → allow microphone.', 'err');
        this.stopVoice();
      } else if (e.error === 'network') {
        this.toast('Network error — please check your connection.', 'err');
        this.stopVoice();
      } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
        this.stopVoice();
        this.toast('Mic stopped: ' + e.error, 'err');
      }
    };
    this.S.recognition.onend = () => { if (this.S.isRecording) this.S.recognition.start() };
  }

  toggleVoice() {
    // Keyboard accessibility
    this.S.isRecording ? this.stopVoice() : this.startVoice();
  }
  onMicKeydown(e: any) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.toggleVoice(); } }

  startVoice() {
    if (!this.S.recognition) return;
    this.S.voiceFinal = (document.getElementById('stmt-ta') as any).value;
    if (this.S.voiceFinal && !this.S.voiceFinal.endsWith(' ')) this.S.voiceFinal += ' ';
    try { this.S.recognition.start() } catch (e: any) {/* already running */ }
    this.S.isRecording = true;
    (document.getElementById('mic-outer') as any)!.classList.add('rec');
    (document.getElementById('voice-card') as any)!.classList.add('live');
    (document.getElementById('waveform') as any)!.classList.add('live');
    (document.getElementById('rec-pill') as any)!.classList.add('on');
    this.set('mic-label', 'Tap to Stop Recording');
    this.set('mic-sub', 'Listening — speak clearly…');
  }

  stopVoice() {
    if (!this.S.recognition) return;
    this.S.isRecording = false;
    try { this.S.recognition.stop() } catch (e: any) { }
    this.S.voiceFinal = (document.getElementById('stmt-ta') as any).value;
    (document.getElementById('mic-outer') as any)!.classList.remove('rec');
    (document.getElementById('voice-card') as any)!.classList.remove('live');
    (document.getElementById('waveform') as any)!.classList.remove('live');
    (document.getElementById('rec-pill') as any)!.classList.remove('on');
    this.set('mic-label', 'Tap to Speak');
    this.set('mic-sub', 'Hindi & English · speak naturally');
  }

  updCC() {
    const val = (document.getElementById('stmt-ta') as any).value || '';
    const chars = val.length, words = val.trim() ? val.trim().split(/\s+/).length : 0;
    this.set('cc', chars.toLocaleString('en-IN')); this.set('wc', words.toLocaleString('en-IN'));
    const pct = Math.min(100, (chars / 5000) * 100);
    const fill = (document.getElementById('char-fill') as any);
    fill.style.width = pct + '%';
    fill.className = 'char-fill' + (chars >= 4500 ? ' over' : chars >= 2500 ? ' good' : chars >= 1000 ? ' warn' : '');
  }

  /* ── GPS ── */
  acquireGPS() {
    const bar = (document.getElementById('gps-bar') as any);
    if (!navigator.geolocation) { bar.className = 'gps-bar'; this.set('gps-txt', 'GPS unavailable — device info used'); return }
    bar.className = 'gps-bar acq'; this.set('gps-txt', 'Acquiring GPS…');
    navigator.geolocation.getCurrentPosition(
      (pos: any) => {
        this.S.gps = { lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6), acc: Math.round(pos.coords.accuracy) + 'm' };
        bar.className = 'gps-bar got';
        this.set('gps-txt', '✓ ' + this.S.gps.lat + ', ' + this.S.gps.lng + ' (±' + this.S.gps.acc + ')');
        this.set('aud-gps', this.S.gps.lat + ', ' + this.S.gps.lng); this.set('aud-acc', this.S.gps.acc);
        this.set('doc-sign-gps', 'GPS: ' + this.S.gps.lat + ', ' + this.S.gps.lng);
      },
      err => {
        bar.className = 'gps-bar';
        const msg = err.code === 1 ? 'GPS permission denied — device info used' : 'GPS unavailable — device info used';
        this.set('gps-txt', msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  /* ── DEVICE ── */
  collectDevice() {
    const ua = navigator.userAgent;
    const plat = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : 'Other';
    const brw = /Chrome/.test(ua) ? 'Chrome' : /Firefox/.test(ua) ? 'Firefox' : /Safari/.test(ua) ? 'Safari' : 'Browser';
    const fp = (() => { try { return btoa(ua.substring(0, 64)).substring(0, 16).toUpperCase() } catch (e: any) { return ('SM' + Date.now().toString(36)).substring(0, 16).toUpperCase() } })();
    this.S.device = { platform: plat, browser: brw, screen: window.screen.width + '×' + window.screen.height, language: navigator.language || 'en-IN', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, fingerprint: fp };
  }

  /* ── PARA SPLIT — only on real newlines ── */
  getParas(text: any) {
    if (!text) return [''];
    const parts = text.split(/\n\s*\n/);
    if (parts.length > 1) return parts.map((p: any) => p.replace(/\n/g, ' ').trim()).filter((p: any) => p);
    const singles = text.split(/\n/).map((p: any) => p.trim()).filter((p: any) => p);
    if (singles.length > 1) return singles;
    return [text.trim()];
  }

  /* ── REVIEW ── */
  goReview() {
    const txt = (document.getElementById('stmt-ta') as any).value.trim();
    if (!txt || txt.length < 20) { this.toast('Please provide a statement of at least 20 characters.', 'err'); return }
    if (this.S.isRecording) this.stopVoice();
    this.collectDevice(); this.acquireGPS();
    if (!this.S.stmtId) this.S.stmtId = this.genStmtId();
    this.go(3);
  }

  prepReview() {
    const td = this.S.tokenData, now = new Date(), ts = this.fmtDate(now);
    this.set('rv-name', td.name || '—'); this.set('rv-claim', this.S.claimId); this.set('rv-role', td.role || '—'); this.set('rv-dt', ts);
    this.set('doc-sid', this.S.stmtId);
    this.set('doc-claimno', this.S.claimId); this.set('doc-reference', this.S.referenceNo || '—'); this.set('doc-insurenceClaimId', this.S.insurenceClaimId || '—'); this.set('doc-policy', td.policy || '—'); this.set('doc-idate', td.incidentDate || '—');
    this.set('doc-type', td.claimType || 'Insurance Claim'); this.set('doc-vehicle', td.vehicle || '—'); this.set('doc-surveyor', td.surveyor || '—');
    this.set('doc-name', td.name || '—'); this.set('doc-role', td.role || '—'); this.set('doc-phone', td.phone || '—'); this.set('doc-addr', td.address || '—');
    // Smart paragraphs
    const rawStmt = (document.getElementById('stmt-ta') as any).value.trim();
    const paras = this.getParas(rawStmt);
    const display = (document.getElementById('doc-stmt-display') as any) as any;
    display!.innerHTML = '';
    paras.forEach((p: any) => { const d = document.createElement('div'); d.className = 'stmt-para'; d.textContent = p; display!.appendChild(d) });
    // Role-specific
    const roleMap: any = { 'Insured / Policyholder': 'insured', 'Driver': 'driver', 'Witness': 'witness', 'Third Party': 'third party' };
    const roleCap = roleMap[td.role] || (td.role || 'declarant').toLowerCase();
    this.set('doc-decl-name', td.name || '—'); this.set('doc-decl-role-cap', roleCap);
    this.set('doc-signer', td.name || '—'); this.set('doc-sign-role2', td.role || '—'); this.set('doc-sign-phone', td.phone || '—'); this.set('doc-sign-addr', td.address || '—');
    this.set('doc-sign-dt', ts); this.set('doc-sign-gps', this.S.gps ? 'GPS: ' + this.S.gps.lat + ', ' + this.S.gps.lng : 'GPS: Not available');
    this.set('dl-phone', td.phone || '—');
    this.set('aud-sid', this.S.stmtId); this.set('aud-ts', ts);
    this.set('aud-gps', this.S.gps ? this.S.gps.lat + ', ' + this.S.gps.lng : 'Not available'); this.set('aud-acc', this.S.gps ? this.S.gps.acc : '—');
    this.set('aud-plat', this.S.device.platform || '—'); this.set('aud-brw', this.S.device.browser || '—');
    this.set('aud-scr', this.S.device.screen || '—');
    this.set('aud-lang', (this.S.device.language || '—') + ' / ' + (this.S.device.timezone || '—'));
    this.set('aud-opened', this.fmtDate(this.S.openedAt)); this.set('aud-hash', this.S.device.fingerprint || '—');
  }

  /* ── SUBMIT ── */
  async doSubmit() {
    if (this.S.submitting) return; // double-submit guard
    if (!navigator.onLine) { this.toast('No internet connection. Please reconnect and try again.', 'err'); return }

    this.S.submitting = true;
    const btn = (document.getElementById('btn-sub') as any) as any;
    btn!.disabled = true;
    btn!.innerHTML = '<div style="width:20px;height:20px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .8s linear infinite;margin:0 auto"></div>';

    if (!this.S.stmtId) this.S.stmtId = this.genStmtId();
    const now = new Date();
    const stmtText = (document.getElementById('stmt-ta') as any).value.trim();

    const payload = {
      statementId: this.S.stmtId, originalClaimId: this.S.claimId, safeClaimId: this.S.safeId, token: this.S.token,
      name: this.S.tokenData.name || '', role: this.S.tokenData.role || '', phone: this.S.tokenData.phone || '', address: this.S.tokenData.address || '',
      vehicle: this.S.tokenData.vehicle || '', policy: this.S.tokenData.policy || '', claimType: this.S.tokenData.claimType || '',
      incidentDate: this.S.tokenData.incidentDate || '', surveyor: this.S.tokenData.surveyor || '',
      statement: stmtText, gps: this.S.gps || null, device: this.S.device,
      consentGiven: true, consentTimestamp: now, linkOpenedAt: this.S.openedAt, submittedAt: now, createdAt: now, status: 'submitted',
    };
    this.S.lastPayload = payload;

    try {
      if (this.S.isDemo) {
        await new Promise(r => setTimeout(r, 1200));
      } else {
        this.S.statementDocRef = await this.db.collection('claims').doc(this.S.safeId).collection('statements').add(payload);
        await this.db.collection('tokens').doc(this.S.token).update({ used: true, usedAt: now, stmtId: this.S.stmtId });
      }
      await this.startCamera();
    } catch (err: any) {
      this.S.submitting = false;
      btn!.disabled = false;
      btn!.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> Submit Statement';
      this.toast('Submission failed: ' + err.message, 'err');
    }
  }

  /* ════════════════════════════════════════════════
     CAMERA
  ════════════════════════════════════════════════ */
  async startCamera() {
    this.showScreen('s-photo'); this.setProgress(4);
    // Reset UI
    (document.getElementById('cam-video') as any)!.style.display = 'block';
    (document.getElementById('cam-preview') as any)!.style.display = 'none';
    (document.getElementById('face-oval') as any)!.style.display = 'block';
    (document.getElementById('cam-controls-capture') as any)!.style.display = 'flex';
    (document.getElementById('cam-controls-confirm') as any)!.style.display = 'none';
    (document.getElementById('cam-error') as any)!.style.display = 'none';
    (document.getElementById('btn-shutter') as any)!.disabled = false;
    this.S.selfieDataUrl = null;

    // FIX: check API availability before calling
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.showCameraError('Camera API not available. Please use Chrome on Android for camera support.');
      return;
    }

    try {
      let stream = null;
      const constraints = [
        { video: { facingMode: { exact: 'user' }, width: { ideal: 720 }, height: { ideal: 720 } }, audio: false },
        { video: { facingMode: 'user' }, audio: false },
        { video: { width: { ideal: 640 }, height: { ideal: 480 } }, audio: false },
      ];
      for (const c of constraints) {
        try { stream = await navigator.mediaDevices.getUserMedia(c); if (stream) break } catch (e: any) { }
      }
      if (!stream) throw Object.assign(new Error('No camera available'), { name: 'NoCameraError' });
      this.S.cameraStream = stream;
      const vid = (document.getElementById('cam-video') as any) as HTMLVideoElement;
      vid.srcObject = stream;
      await vid.play().catch(() => { });
    } catch (err: any) {
      const msg = (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
        ? 'Camera permission was denied.<br>To enable: tap the camera icon in your browser address bar, then allow.'
        : (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError')
          ? 'No camera found on this device.<br>You can continue without a photo.'
          : 'Camera unavailable.<br>You can continue without a photo.';
      this.showCameraError(msg);
    }
  }

  showCameraError(msg: string) {
    (document.getElementById('cam-error-txt') as any)!.innerHTML = msg;
    (document.getElementById('cam-error') as any)!.style.display = 'flex';
    (document.getElementById('face-oval') as any)!.style.display = 'none';
    (document.getElementById('cam-controls-capture') as any)!.style.display = 'none';
  }

  stopCamera() {
    if (this.S.cameraStream) { this.S.cameraStream.getTracks().forEach((t: any) => t.stop()); this.S.cameraStream = null; }
  }

  capturePhoto() {
    const video = (document.getElementById('cam-video') as any) as HTMLVideoElement;
    if (!video.videoWidth || !video.videoHeight) {
      this.toast('Camera not ready — please wait a moment.', 'err'); return;
    }
    let canvas = (document.getElementById('cam-canvas') as any) as HTMLCanvasElement;
    if (!canvas) { canvas = document.createElement('canvas'); canvas.id = 'cam-canvas'; }

    // FIX: correct centered crop + horizontal mirror for selfie
    const vw = video.videoWidth, vh = video.videoHeight;
    const side = Math.min(vw, vh);
    canvas.width = side; canvas.height = side;
    const ctx = canvas.getContext('2d')!;
    ctx.save();
    // Mirror: translate to right edge, scale -1 on x
    ctx.translate(side, 0);
    ctx.scale(-1, 1);
    // Draw centered crop from video (src x, y, w, h → dst x, y, w, h)
    ctx.drawImage(video, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, side, side);
    ctx.restore();

    this.S.selfieDataUrl = canvas.toDataURL('image/jpeg', 0.88);
    const preview = (document.getElementById('cam-preview') as any) as HTMLImageElement;
    preview.src = this.S.selfieDataUrl;
    preview.style.display = 'block';
    (document.getElementById('cam-video') as any)!.style.display = 'none';
    (document.getElementById('face-oval') as any)!.style.display = 'none';
    (document.getElementById('cam-controls-capture') as any)!.style.display = 'none';
    (document.getElementById('cam-controls-confirm') as any)!.style.display = 'flex';
  }

  retakePhoto() {
    this.S.selfieDataUrl = null;
    (document.getElementById('cam-preview') as any)!.style.display = 'none';
    (document.getElementById('cam-video') as any)!.style.display = 'block';
    (document.getElementById('face-oval') as any)!.style.display = 'block';
    (document.getElementById('cam-controls-capture') as any)!.style.display = 'flex';
    (document.getElementById('cam-controls-confirm') as any)!.style.display = 'none';
  }

  async confirmPhoto() {
    this.stopCamera();
    this.uploadSelfie().catch(e => console.warn('Selfie upload:', e));
    this.generatePDF(this.S.lastPayload, this.S.selfieDataUrl);
    this.showSuccessScreen(this.S.lastPayload, true);
  }

  skipSelfie() {
    this.stopCamera();
    this.generatePDF(this.S.lastPayload, null);
    this.showSuccessScreen(this.S.lastPayload, false);
  }

  async uploadSelfie() {
    if (!this.S.selfieDataUrl || this.S.isDemo) return;
    try {
      const blob = await (await fetch(this.S.selfieDataUrl)).blob();
      const ref = this.storage.ref('selfies/' + this.S.stmtId + '.jpg');
      const snap = await ref.put(blob, { contentType: 'image/jpeg' });
      const url = await snap.ref.getDownloadURL();
      this.S.selfieUploaded = true;
      if (this.S.statementDocRef) await this.S.statementDocRef.update({ selfieUrl: url, selfieAt: new Date() });
    } catch (e: any) { console.warn('Selfie upload failed:', e) }
  }

  /* ── SUCCESS ── */
  showSuccessScreen(p: any, hasSelfie: any) {
    (document.getElementById('stmt-ta') as any)!.disabled = true;
    this.showScreen('s4'); this.setProgress(4);
    const ts = this.fmtDate(p.submittedAt);
    this.set('suc-person-name', p.name);
    this.set('f-sid', p.statementId); this.set('f-claim', p.originalClaimId);
    this.set('f-referenceNo', this.S.referenceNo || '--');
    this.set('f-insurenceClaimId', this.S.insurenceClaimId || '--');
    this.set('f-name', p.name); this.set('f-time', ts);
    this.set('f-gps', p.gps ? p.gps.lat + ', ' + p.gps.lng : 'Not available');
    this.set('f-device', (p.device?.platform || '?') + ' · ' + (p.device?.browser || '?'));
    this.set('f-verify', 'Consent + Device' + (p.gps ? ' + GPS' : '') + (hasSelfie ? ' + Selfie' : ''));
    this.set('f-ts', ts);
    this.set('suc-selfie-name', p.name); this.set('suc-selfie-role', p.role);
    if (hasSelfie && this.S.selfieDataUrl) {
      const img = (document.getElementById('suc-selfie-img') as any) as HTMLImageElement;
      img.src = this.S.selfieDataUrl; img.style.display = 'block';
      (document.getElementById('suc-selfie-placeholder') as any)!.style.display = 'none';
      this.set('suc-selfie-status', '✓ Identity photo captured');
    } else {
      this.set('suc-selfie-status', '✓ Statement recorded');
    }
    this.toast('Statement submitted successfully!', 'ok');
  }

  /* ════════════════════════════════════════════════
     PDF GENERATION — ALL OVERFLOW BUGS FIXED
     Fixes applied:
     1. Audit box height: 28→40mm (fingerprint row no longer overflows)
     2. drawJLine: Math.max(0,...) prevents negative gap / backwards text
     3. Declaration: manual line placement, reliable 4.2mm spacing
     4. Audit values: splitTextToSize + first-line only (no raw truncation)
     5. safeW used consistently throughout
  ════════════════════════════════════════════════ */
  async generatePDF(p: any, selfieDataUrl: any) {
    try {
      const { jsPDF } = (window as any).jspdf;
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const PW = 210, ML = 13, MR = 13, CW = PW - ML - MR; // 184mm content
      const safeW = CW - 0.5; // 0.5mm safety against measurement drift
      const NAVY = [11, 37, 69], GOLD = [201, 168, 76], TEXT = [26, 26, 46],
        MUTED = [120, 126, 130], LIGHT = [244, 243, 239], BORDER = [210, 206, 198], STMTBG = [250, 250, 248];
      let y = 0;

      /* Section band */
      function secBand(title: any, yy: any) {
        doc.setFillColor(...LIGHT); doc.rect(ML, yy, CW, 5, 'F');
        doc.setFontSize(6); doc.setFont('helvetica', 'bold'); doc.setTextColor(...MUTED);
        doc.text(title, ML + 2, yy + 3.5);
        return yy + 6;
      }

      /* Page check */
      function chk(need: any) { if (y + need > 277) { doc.addPage(); y = 14 } }

      /* FIX 2: justified line — gap clamped to [0, 5mm], never negative */
      function jLine(line: any, x: any, ty: any, maxW: any, isLast: any) {
        if (isLast || !line.trim()) { doc.text(line, x, ty); return }
        const words = line.trim().split(/\s+/).filter((w: any) => w);
        if (words.length <= 1) { doc.text(line, x, ty); return }
        const ww = words.map((w: any) => doc.getTextWidth(w));
        const totalW = ww.reduce((a: any, b: any) => a + b, 0);
        const gap = Math.max(0, Math.min((maxW - totalW) / (words.length - 1), 5)); // FIX
        let cx = x;
        words.forEach((w: any, i: any) => { doc.text(w, cx, ty); cx += ww[i] + (i < words.length - 1 ? gap : 0) });
      }

      /* FIX 4: safe value for PDF — get first line that fits column */
      function safeVal(val: any, colW: any) {
        const lines = doc.splitTextToSize(String(val || '—'), colW - 1.5);
        return lines[0] || '—';
      }

      /* ── LETTERHEAD 19mm ── */
      doc.setFillColor(...NAVY); doc.rect(0, 0, PW, 19, 'F');
      doc.setFillColor(...GOLD); doc.roundedRect(ML, 4, 8, 8, 1, 1, 'F');
      doc.setFontSize(5.5); doc.setTextColor(11, 37, 69); doc.setFont('helvetica', 'bold'); doc.text('SM', ML + 4, 9, { align: 'center' });
      doc.setFontSize(11); doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.text('SurveyMaster', ML + 11, 9);
      doc.setFontSize(6); doc.setFont('helvetica', 'normal'); doc.setTextColor(155, 160, 185); doc.text('STATEMENT OF FACT — INSURANCE CLAIM', ML + 11, 13.5);
      doc.setFontSize(6); doc.setTextColor(155, 160, 185); doc.text('STATEMENT ID', PW - MR, 7, { align: 'right' });
      doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.setTextColor(...GOLD); doc.text(p.statementId || '—', PW - MR, 12, { align: 'right' });
      doc.setFontSize(6); doc.setFont('helvetica', 'normal'); doc.setTextColor(155, 160, 185); doc.text(this.fmtDate(new Date(p.submittedAt)), PW - MR, 16.5, { align: 'right' });
      y = 23;

      /* ── CLAIM INFO 3-col ── */
      y = secBand('CLAIM INFORMATION', y);
      const c3 = CW / 3;
      [[['CLAIM NO.', p.originalClaimId], ['REFERENCE NO.', this.S.referenceNo], ['INSURANCE GEN ID', this.S.insurenceClaimId]],
      [['POLICY NO.', p.policy], ['INCIDENT DATE', p.incidentDate], ['CLAIM TYPE', p.claimType || '—']],
      [['ASSET DETAIL', p.vehicle], ['SURVEYOR', p.surveyor]]
      ].forEach(row => {
        row.forEach((item: any, i: any) => {
          const x = ML + i * c3;
          /* FIX OVERLAP: label baseline at y+2 (cap top y+0.6mm, clears band bottom) */
          doc.setFontSize(5.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...MUTED); doc.text(item[0], x, y + 2);
          doc.setFontSize(8.5); doc.setFont('helvetica', 'bold'); doc.setTextColor(...TEXT);
          doc.text(safeVal(item[1], c3), x, y + 6.5);
        }); y += 11;/* was 10 — +1mm for bottom clearance */
      }); y += 1;

      /* ── CLAIMANT INFO 2-col ── */
      y = secBand('CLAIMANT / WITNESS', y);
      const c2 = CW / 2;
      [[['NAME', p.name], ['ROLE / CAPACITY', p.role]], [['MOBILE', p.phone], ['ADDRESS', p.address || '—']]].forEach(row => {
        row.forEach((item: any, i: any) => {
          const x = ML + i * c2;
          /* FIX OVERLAP: label baseline at y+2 (cap top y+0.6mm, clears band bottom) */
          doc.setFontSize(5.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...MUTED); doc.text(item[0], x, y + 2);
          doc.setFontSize(8.5); doc.setFont('helvetica', 'bold'); doc.setTextColor(...TEXT);
          doc.text(safeVal(item[1], c2), x, y + 6.5);
        }); y += 11;/* was 10 */
      }); y += 1;

      /* ── STATEMENT BOX — dynamic height, justified ── */
      y = secBand('STATEMENT OF FACT', y);
      const sPad = 3.5, sInnerW = safeW - sPad * 2, lineH = 4.5, pgap = 2.5, sFSize = 9.5;
      const paras = this.getParas(p.statement || '');
      doc.setFontSize(sFSize); doc.setFont('helvetica', 'normal');
      const pLines = paras.map((pa: any) => doc.splitTextToSize(pa, sInnerW));
      let boxH = sPad * 2;
      pLines.forEach((lines: any, pi: any) => { boxH += lines.length * lineH; if (pi < pLines.length - 1) boxH += pgap });
      boxH = Math.max(boxH, 18);
      chk(boxH + 6);
      doc.setDrawColor(...BORDER); doc.setLineWidth(0.4); doc.setFillColor(...STMTBG);
      doc.roundedRect(ML, y, CW, boxH, 1.5, 1.5, 'FD');
      let ty = y + sPad + sFSize * 0.352; // ≈ baseline offset for 9.5pt
      doc.setFontSize(sFSize); doc.setFont('helvetica', 'normal'); doc.setTextColor(...TEXT);
      pLines.forEach((lines: any, pi: any) => {
        lines.forEach((line: any, li: any) => { jLine(line, ML + sPad, ty, sInnerW, li === lines.length - 1); ty += lineH });
        if (pi < pLines.length - 1) ty += pgap;
      });
      y += boxH + 4;

      /* ── DECLARATION — FIX 3: manual line placement ── */
      const roleMap: any = { 'Insured / Policyholder': 'insured', 'Driver': 'driver', 'Witness': 'witness', 'Third Party': 'third party' };
      const roleCap = roleMap[p.role] || (p.role || 'declarant').toLowerCase();
      const declT = `I, ${p.name}, as the ${roleCap} hereby solemnly declare that the statement provided above is true, correct and complete to the best of my knowledge. I have given this statement voluntarily without coercion. I am aware that a false statement may attract legal consequences.`;
      doc.setFontSize(9); doc.setFont('helvetica', 'normal');
      const declLines = doc.splitTextToSize(declT, safeW);
      const declLH = 4.2; // 9pt line height in mm
      /* FIX OVERLAP: declH = 3.5mm text offset + lines*4.2 + 3.5mm bottom margin
         First baseline at y+3.5 → cap top at y+0.3mm (clear of band bottom at y-1mm) */
      const declH = declLines.length * declLH + 7;
      chk(declH + 12);
      y = secBand('DECLARATION', y);
      doc.setFontSize(9); doc.setFont('helvetica', 'normal'); doc.setTextColor(...TEXT);
      declLines.forEach((line: any, i: any) => { doc.text(line, ML, y + 3.5 + i * declLH) });
      y += declH;

      /* ── SIGNOFF — selfie thumbnail left + details right ── */
      const hasPhoto = !!(selfieDataUrl && selfieDataUrl.startsWith('data:image'));
      const photoW = 26, photoH = 34;
      const sigX = hasPhoto ? ML + photoW + 4 : ML;
      const sigAvailW = hasPhoto ? CW - photoW - 4 : CW;
      chk(hasPhoto ? photoH + 10 : 26);

      if (hasPhoto) {
        try { doc.addImage(selfieDataUrl, 'JPEG', ML, y, photoW, photoH); } catch (e: any) { }
        doc.setDrawColor(...BORDER); doc.setLineWidth(0.3); doc.rect(ML, y, photoW, photoH);
        doc.setFontSize(5.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...MUTED);
        doc.text('IDENTITY PHOTO', ML + photoW / 2, y + photoH + 3.5, { align: 'center' });
      }

      // Signature underline
      doc.setDrawColor(...BORDER); doc.setLineWidth(0.3);
      doc.line(sigX, y, sigX + Math.min(sigAvailW * 0.6, 68), y);
      // Left col: name, role, phone, address
      doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.setTextColor(...TEXT);
      doc.text(safeVal(p.name, sigAvailW), sigX, y + 5);
      doc.setFontSize(7.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...MUTED);
      doc.text(safeVal(p.role, sigAvailW), sigX, y + 9.5);
      doc.text(safeVal(p.phone, sigAvailW), sigX, y + 13.5);
      if (p.address) {
        const addrW = Math.min(sigAvailW - 2, 80);
        const addrLines = doc.splitTextToSize(p.address, addrW);
        doc.text(addrLines[0], sigX, y + 17.5);
      }
      // Right col: date, GPS
      doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.setTextColor(...TEXT);
      doc.text(this.fmtDate(new Date(p.submittedAt)), PW - MR, y + 5, { align: 'right' });
      doc.setFontSize(7.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...MUTED);
      const gpsStr = p.gps ? p.gps.lat + ', ' + p.gps.lng : 'GPS not available';
      doc.text(gpsStr, PW - MR, y + 9.5, { align: 'right' });
      doc.text('Date & Time of Submission', PW - MR, y + 13.5, { align: 'right' });
      y += Math.max(hasPhoto ? photoH + 8 : 22, 22);

      /* ── AUDIT TRAIL — FIX 1: box height 40mm (was 28) ── */
      const auditH = 40;
      chk(auditH + 4);
      doc.setFillColor(248, 247, 243); doc.setDrawColor(...BORDER); doc.setLineWidth(0.3);
      doc.roundedRect(ML, y, CW, auditH, 1.5, 1.5, 'FD');
      doc.setFontSize(6); doc.setFont('helvetica', 'bold'); doc.setTextColor(...MUTED);
      doc.text('ELECTRONIC EVIDENCE RECORD — IMMUTABLE AUDIT TRAIL', ML + 2, y + 4);
      const c3a = CW / 3;
      const auditItems = [
        ['STATEMENT ID', p.statementId],
        ['GPS COORDINATES', p.gps ? p.gps.lat + ', ' + p.gps.lng : 'Not available'],
        ['DEVICE', (p.device?.platform || '—') + ' / ' + (p.device?.browser || '—')],
        ['SUBMITTED AT', this.fmtDate(new Date(p.submittedAt))],
        ['GPS ACCURACY', p.gps ? p.gps.acc : '—'],
        ['SCREEN / LANG', (p.device?.screen || '—') + ' · ' + (p.device?.language || '—')],
        ['LINK OPENED', this.fmtDate(new Date(p.linkOpenedAt))],
        ['TIMEZONE', p.device?.timezone || '—'],
        ['IDENTITY', hasPhoto ? 'Selfie captured' : 'Declaration only'],
      ];
      let ay = y + 8;
      auditItems.forEach((item: any, i: any) => {
        const col = i % 3, row = Math.floor(i / 3);
        const ax = ML + 2 + col * c3a, ar = ay + row * 7;
        doc.setFontSize(5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...MUTED);
        doc.text(item[0], ax, ar);
        doc.setFontSize(6.5); doc.setFont('helvetica', 'bold'); doc.setTextColor(...TEXT);
        // FIX 4: use safeVal to keep text within column
        doc.text(safeVal(item[1], c3a), ax, ar + 3.5);
      });
      // Fingerprint + Firestore path — last row
      const fpY = y + 8 + 3 * 7 + 1; // y+30
      doc.setFontSize(5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...MUTED);
      doc.text('DEVICE FINGERPRINT', ML + 2, fpY);
      doc.text('FIRESTORE PATH', ML + c3a * 1.5 + 2, fpY);
      doc.setFontSize(6.5); doc.setFont('helvetica', 'bold'); doc.setTextColor(...TEXT);
      doc.text(p.device?.fingerprint || '—', ML + 2, fpY + 3.5);
      doc.text(safeVal('claims/' + p.safeClaimId + '/statements/', c3a * 1.5), ML + c3a * 1.5 + 2, fpY + 3.5);
      y += auditH + 3;

      /* ── FOOTER all pages ── */
      const total = doc.getNumberOfPages();
      for (let pg = 1; pg <= total; pg++) {
        doc.setPage(pg);
        doc.setFillColor(...NAVY); doc.rect(0, 287, PW, 10, 'F');
        doc.setFontSize(6); doc.setFont('helvetica', 'normal'); doc.setTextColor(150, 155, 175);
        doc.text('SurveyMaster  ·  Statement of Fact  ·  ' + p.originalClaimId + '  ·  ' + p.statementId, ML, 293);
        doc.text('Page ' + pg + ' of ' + total, PW - MR, 293, { align: 'right' });
      }

      const fname = 'Statement_' + p.originalClaimId + '_' + p.statementId + '.pdf';
      doc.save(fname);
      this.toast('PDF saved to your device!', 'ok');
      const pdfBlob = doc.output('blob');

      // formdata
      const formData = new FormData();

      formData.append(
        'file',
        pdfBlob,
        fname
      );

      formData.append(
        'uploadType',
        'document'
      );

      formData.append(
        'referenceNo',
        this.S.referenceNo || ''
      );
      formData.append('insurenceGenId', this.S.insurenceClaimId || '');

      // upload api
      this.service.postService(
        this.apiConstant.Save_File_Syste_Data_RefNo,
        formData
      ).subscribe(

        (uploadRes: any) => {

          console.log(
            'Upload Response:',
            uploadRes
          );

          this.uploadedDocuments = [];

          this.uploadedDocuments.push({

            docUuid: uploadRes.uuid,

            docName:
              uploadRes.fileName || fname,

            docType: 'pdf',

            docUploadTime:
              new Date().toISOString()
          });

          // final payload
          const payload = {

            referenceNo:
              this.S.referenceNo,

            claimId:
              p.originalClaimId,

            statementId:
              p.statementId,

            documents:
              this.uploadedDocuments,

            insurenceGenId:
              this.S.insurenceClaimId || '',

            action: 'submit'
          };

          // final api
          this.service.postService(
            this.apiConstant.Upload_Media_File,
            payload
          ).subscribe(

            (finalRes: any) => {

              console.log(
                'Final Submit Response:',
                finalRes
              );

              this.toast(
                'PDF saved to device and uploaded successfully!',
                'ok'
              );
            },

            (err: any) => {

              console.error(
                'Final submit error',
                err
              );

              this.toast(
                'PDF saved locally but server upload failed.',
                'err'
              );
            }
          );
        },

        (err: any) => {

          console.error(
            'Upload error',
            err
          );

          this.toast(
            'PDF saved locally but upload failed.',
            'err'
          );
        }
      );
    } catch (err: any) {
      console.error('PDF error:', err);
      this.toast('PDF could not be generated. Please screenshot the Review screen.', 'err');
    }
  }

  rePDF() {
    if (!this.S.lastPayload) { this.toast('No statement data found.', 'err'); return }
    const btn = (document.getElementById('pdf-btn') as any) as any;
    btn!.disabled = true; btn!.textContent = 'Generating…';
    setTimeout(() => {
      this.generatePDF(this.S.lastPayload, this.S.selfieDataUrl);
      btn!.disabled = false;
      btn!.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Download Statement PDF';
    }, 50);
  }

  ngOnInit() {
    this.loadScripts();
  }

  ngOnDestroy() {
    window.removeEventListener('online', this.updateOnlineState);
    window.removeEventListener('offline', this.updateOnlineState);
  }

  loadScripts() {
    const scripts = [
      'https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.0/firebase-storage-compat.js',
      'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
    ];

    let loaded = 0;
    scripts.forEach(src => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => {
        loaded++;
        if (loaded === scripts.length) {
          this.initFirebase();
        }
      };
      document.head.appendChild(script);
    });
  }

  checkFBAndLoad() {
    this.onDOMContentLoaded();
    window.addEventListener('online', () => this.updateOnlineState());
    window.addEventListener('offline', () => this.updateOnlineState());
  }

  @HostListener('document:visibilitychange', ['$event'])
  handleVisibilityChange(event: any) {
    this.onVisibilityChange();
  }

  @HostListener('window:beforeunload', ['$event'])
  handleBeforeUnload(event: any) {
    return this.onBeforeUnload(event);
  }

}

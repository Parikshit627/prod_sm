import { Component, OnInit, OnDestroy } from '@angular/core';

declare var firebase: any;

@Component({
  selector: 'app-sm-statement',
  templateUrl: './sm-statement.component.html',
  styleUrls: ['./sm-statement.component.scss']
})
export class SmStatementComponent implements OnInit, OnDestroy {
  allToks: any[] = [];
  curFilter: string = 'all';
  _tt: any;
  db: any;

  NAMES = ['Rahul Mehta', 'Priya Sharma', 'Amit Singh', 'Sunita Patel', 'Vijay Kumar', 'Anita Joshi', 'Deepak Nair', 'Kavita Verma'];
  VEHS = ['MH12AB1234', 'DL9CAB1234', 'KA05MH7890', 'GJ01AA2222', 'RJ14DC5678', 'UP32BT9090'];
  CITIES = ['Sector 12, Gurugram, Haryana', 'Andheri West, Mumbai, Maharashtra', 'Koramangala, Bengaluru, Karnataka', 'Salt Lake, Kolkata, WB', 'Vaishali, Ghaziabad, UP'];
  SURVS = ['Rajesh Kumar', 'Vinod Sharma', 'Pradeep Nair', 'Sanjay Mehta', 'Anil Tripathi'];

  referenceNo: any;
  insurenceClaimId: any;
  data: any;
  constructor() { }

  ngOnInit() {
    this.loadFirebaseScripts();
  }

  loadFirebaseScripts() {
    if (typeof firebase !== 'undefined') {
      this.initApp();
      return;
    }
    const script1 = document.createElement('script');
    script1.src = 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js';
    script1.onload = () => {
      const script2 = document.createElement('script');
      script2.src = 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore-compat.js';
      script2.onload = () => {
        this.initApp();
      };
      document.head.appendChild(script2);
    };
    document.head.appendChild(script1);
  }

  initApp() {
    try {
      if (!firebase.apps.length) {
        const firebaseConfig = {
          apiKey: "AIzaSyBVsCuoox7DakKdkVUCN_AlVhY_gZcYM_o",
          authDomain: "sm-statements.firebaseapp.com",
          projectId: "sm-statements",
          storageBucket: "sm-statements.firebasestorage.app",
          messagingSenderId: "969906923552",
          appId: "1:969906923552:web:b61287970549705fab7445"
        };
        firebase.initializeApp(firebaseConfig);
      }
      this.db = firebase.firestore();

      this.checkFB();
      this.loadStats();
      this.loadRecent();

      const sv = localStorage.getItem('sm_surv');
      if (sv && document.getElementById('f-surv')) {
        (document.getElementById('f-surv') as HTMLInputElement).value = sv;
      }

      if (document.getElementById('f-idate')) {
        (document.getElementById('f-idate') as HTMLInputElement).value = new Date().toISOString().split('T')[0];
      }
      if (document.getElementById('f-cid')) {
        (document.getElementById('f-cid') as HTMLInputElement).value = 'CLM' + Math.floor(100200 + Math.random() * 100);
      }

      this.onWindowLoad();
    } catch (e) {
      console.error(e);
    }
  }

  onWindowLoad() {
    const raw = localStorage.getItem('statementClaimData');
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      this.data = data;
      this.referenceNo = data.referenceNo || '';
      this.insurenceClaimId = data.insurenceClaimId || '';
      if (document.getElementById('f-cid')) (document.getElementById('f-cid') as HTMLInputElement).value = data.claimId || '';
      if (document.getElementById('f-ctype')) (document.getElementById('f-ctype') as HTMLSelectElement).value = data.claimType || '';
      if (document.getElementById('f-veh')) (document.getElementById('f-veh') as HTMLInputElement).value = data.vehicle || '';
      if (document.getElementById('f-pol')) (document.getElementById('f-pol') as HTMLInputElement).value = data.policy || '';

      if (data.incidentDate && document.getElementById('f-idate')) {
        const d = new Date(data.incidentDate);
        (document.getElementById('f-idate') as HTMLInputElement).value = d.toISOString().split('T')[0];
      }

      if (document.getElementById('f-surv')) (document.getElementById('f-surv') as HTMLInputElement).value = data.surveyor || '';
      if (document.getElementById('f-name')) (document.getElementById('f-name') as HTMLInputElement).value = data.name || '';
      if (document.getElementById('f-phone')) (document.getElementById('f-phone') as HTMLInputElement).value = data.phone || '';
      if (document.getElementById('f-role')) (document.getElementById('f-role') as HTMLSelectElement).value = data.role || '';
      if (document.getElementById('f-addr')) (document.getElementById('f-addr') as HTMLInputElement).value = data.address || '';
    } catch (e) { }
  }

  ngOnDestroy() {
    if (this._tt) {
      clearTimeout(this._tt);
    }
  }

  baseUrl() {
    const l = window.location;
    return l.origin + '/insuretech/home/sm-statement-record';
  }

  genTokId() {
    return 'TKN-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 7).toUpperCase();
  }

  fmtDate(d: any) {
    if (!d) return '—';
    return new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
  }

  timeAgo(s: any) {
    if (!s) return '';
    const d = Date.now() - new Date(s).getTime();
    if (d < 60000) return 'just now';
    if (d < 3600000) return Math.floor(d / 60000) + 'm ago';
    if (d < 86400000) return Math.floor(d / 3600000) + 'h ago';
    return Math.floor(d / 86400000) + 'd ago';
  }

  timeLeft(s: any, hrs: any) {
    if (!s || !hrs) return '';
    const e = new Date(s).getTime() + hrs * 3600000, l = e - Date.now();
    if (l <= 0) return 'Expired';
    if (l < 3600000) return Math.floor(l / 60000) + 'm left';
    if (l < 86400000) return Math.floor(l / 3600000) + 'h left';
    return Math.floor(l / 86400000) + 'd left';
  }

  isExpired(t: any) {
    if (!t._createdLocal || !t.expiryHours || t.expiryHours >= 9999) return false;
    return Date.now() - new Date(t._createdLocal).getTime() > t.expiryHours * 3600000;
  }

  status(t: any) {
    if (t.used) return 'used';
    if (this.isExpired(t)) return 'expired';
    return 'fresh';
  }

  toast(msg: string, type: string = '') {
    const e = document.getElementById('toast');
    if (!e) return;
    e.textContent = msg;
    e.className = 'toast on' + (type ? ' ' + type : '');
    clearTimeout(this._tt);
    this._tt = setTimeout(() => e.className = 'toast', 3500);
  }

  alrt(id: string, msg: string, type: string) {
    const e = document.getElementById(id);
    if (!e) return;
    e.textContent = msg;
    e.className = 'alrt on ' + type;
    if (type !== 'err') setTimeout(() => e.classList.remove('on'), 5000);
  }

  showSec(id: string, tab: any) {
    document.querySelectorAll('.sec').forEach(s => s.classList.remove('on'));
    const sec = document.getElementById('sec-' + id);
    if (sec) sec.classList.add('on');
    document.querySelectorAll('.ntab').forEach(t => t.classList.remove('on'));
    if (tab && tab.classList) tab.classList.add('on');
    else if (tab && tab.target) (tab.target as HTMLElement).closest('.ntab')?.classList.add('on');
    else {
      const tabs = document.querySelectorAll('.ntab');
      if (id === 'create' && tabs[0]) tabs[0].classList.add('on');
      if (id === 'tokens' && tabs[1]) tabs[1].classList.add('on');
      if (id === 'guide' && tabs[2]) tabs[2].classList.add('on');
      if (id === 'rules' && tabs[3]) tabs[3].classList.add('on');
    }
    if (id === 'tokens') this.loadTokens();
  }

  async checkFB() {
    const dot = document.getElementById('fb-dot'), txt = document.getElementById('fb-txt'), det = document.getElementById('fb-det');
    if (!dot || !txt || !det) return;
    try {
      const t0 = Date.now();
      await this.db.collection('tokens').limit(1).get();
      const ms = Date.now() - t0;
      dot.className = 'fb-dot ok';
      txt.textContent = 'Connected';
      det.innerHTML = `<span style="color:var(--ok)">✓ Connected — ${ms}ms</span><br><span style="font-size:11px;color:var(--muted)">sm-statements · Firestore live</span>`;
    } catch (e: any) {
      dot.className = 'fb-dot err';
      txt.textContent = 'Error';
      det.innerHTML = `<span style="color:var(--err)">✗ ${e.message}</span>`;
    }
  }

  async loadStats() {
    try {
      const snap = await this.db.collection('tokens').limit(200).get();
      let f = 0, u = 0, ex = 0, st = 0;
      snap.forEach((d: any) => {
        const t = d.data();
        if (t.used) u++; else if (this.isExpired(t)) ex++; else f++;
        if (t.stmtId) st++;
      });
      const stTot = document.getElementById('st-tot'); if (stTot) stTot.textContent = snap.size.toString();
      const stFrsh = document.getElementById('st-frsh'); if (stFrsh) stFrsh.textContent = f.toString();
      const stUsed = document.getElementById('st-used'); if (stUsed) stUsed.textContent = u.toString();
      const stExp = document.getElementById('st-exp'); if (stExp) stExp.textContent = ex.toString();
      const stStm = document.getElementById('st-stm'); if (stStm) stStm.textContent = st.toString();
    } catch (e) { }
  }

  fillRandom() {
    (document.getElementById('f-cid') as HTMLInputElement).value = 'CLM' + Math.floor(100000 + Math.random() * 899999);
    (document.getElementById('f-name') as HTMLInputElement).value = this.NAMES[Math.floor(Math.random() * this.NAMES.length)];
    (document.getElementById('f-veh') as HTMLInputElement).value = this.VEHS[Math.floor(Math.random() * this.VEHS.length)];
    (document.getElementById('f-pol') as HTMLInputElement).value = 'POL' + Math.floor(10000000 + Math.random() * 89999999);
    (document.getElementById('f-addr') as HTMLInputElement).value = this.CITIES[Math.floor(Math.random() * this.CITIES.length)];
    (document.getElementById('f-surv') as HTMLInputElement).value = this.SURVS[Math.floor(Math.random() * this.SURVS.length)];
    (document.getElementById('f-phone') as HTMLInputElement).value = '+91 ' + Math.floor(7000000000 + Math.random() * 2999999999);
    const d = new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000);
    (document.getElementById('f-idate') as HTMLInputElement).value = d.toISOString().split('T')[0];
    const roles = (document.getElementById('f-role') as HTMLSelectElement).options;
    roles[Math.floor(Math.random() * roles.length)].selected = true;
    this.toast('Random data filled', 'ok');
  }

  nextClaimNum() {
    const v = (document.getElementById('f-cid') as HTMLInputElement).value || 'CLM100000';
    const n = parseInt(v.replace(/\D/g, '')) || 100000;
    (document.getElementById('f-cid') as HTMLInputElement).value = 'CLM' + (n + 1);
  }

  async createToken() {
    const claimId = (document.getElementById('f-cid') as HTMLInputElement).value.trim();
    const name = (document.getElementById('f-name') as HTMLInputElement).value.trim();
    if (!claimId || !name) { this.alrt('c-err', 'Claim Number and Full Name are required.', 'err'); return; }

    const btn = document.getElementById('btn-cr') as HTMLButtonElement;
    btn.disabled = true;
    btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="spin"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg> Creating…';

    const tokenId = this.genTokId();
    const exp = parseInt((document.getElementById('f-exp') as HTMLSelectElement).value);
    const now = new Date();

    const idRaw = (document.getElementById('f-idate') as HTMLInputElement).value;
    const incidentDate = idRaw ? new Date(idRaw).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

    const data = {
      claimId, claimType: (document.getElementById('f-ctype') as HTMLSelectElement).value,
      vehicle: (document.getElementById('f-veh') as HTMLInputElement).value.trim(),
      policy: (document.getElementById('f-pol') as HTMLInputElement).value.trim(),
      incidentDate, surveyor: (document.getElementById('f-surv') as HTMLInputElement).value.trim(),
      name, phone: (document.getElementById('f-phone') as HTMLInputElement).value.trim(),
      role: (document.getElementById('f-role') as HTMLSelectElement).value,
      address: (document.getElementById('f-addr') as HTMLInputElement).value.trim(),
      _notes: (document.getElementById('f-notes') as HTMLTextAreaElement).value.trim(),
      used: false,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      expiryHours: exp, _createdLocal: now.toISOString(), _source: 'token-generator',
    };

    try {
      await this.db.collection('tokens').doc(tokenId).set(data);
      const link = this.baseUrl() + '?referenceNo=' + encodeURIComponent(this.referenceNo) + '&insurenceClaimId=' + encodeURIComponent(this.insurenceClaimId) + '&token=' + tokenId;

      (document.getElementById('out-tid') as HTMLElement).textContent = tokenId;
      (document.getElementById('out-lnk') as HTMLElement).textContent = link;
      (document.getElementById('out-lnk') as HTMLElement).dataset['link'] = link;
      (document.getElementById('out-lnk') as HTMLElement).dataset['name'] = name;
      (document.getElementById('out-lnk') as HTMLElement).dataset['claim'] = claimId;
      (document.getElementById('out-lnk') as HTMLElement).dataset['phone'] = (document.getElementById('f-phone') as HTMLInputElement).value.trim();
      (document.getElementById('out-open') as HTMLAnchorElement).href = link;
      (document.getElementById('cpy-ok') as HTMLElement).style.display = 'none';
      (document.getElementById('qr-img') as HTMLImageElement).src = 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&ecc=M&data=' + encodeURIComponent(link);
      (document.getElementById('out-panel') as HTMLElement).classList.add('on');

      this.alrt('c-ok', `Token created! Expires in ${exp} hour(s).`, 'ok');
      this.toast('Token created', 'ok');
      localStorage.setItem('sm_surv', (document.getElementById('f-surv') as HTMLInputElement).value.trim());
      this.loadStats(); this.loadRecent();
    } catch (e: any) { this.alrt('c-err', 'Error: ' + e.message, 'err'); this.toast('Failed', 'err'); }

    btn.disabled = false;
    btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg> Create Token &amp; Generate Link';
  }

  cpyLink() {
    const lnk = document.getElementById('out-lnk')?.dataset['link']; if (!lnk) return;
    navigator.clipboard.writeText(lnk).then(() => {
      const e = document.getElementById('cpy-ok'); if (e) e.style.display = 'block';
      setTimeout(() => { if (e) e.style.display = 'none' }, 2500); this.toast('Link copied', 'ok');
    });
  }

  copyDemo() { navigator.clipboard.writeText(this.baseUrl() + '?demo=true').then(() => this.toast('Demo link copied', 'ok')); }
  openDemo() { window.open(this.baseUrl() + '?demo=true', '_blank'); }

  doWA() {
    const el = document.getElementById('out-lnk');
    if (!el) return;
    const link = el.dataset['link'], name = el.dataset['name'] || '', cid = el.dataset['claim'] || '';
    if (!link) return;
    const msg = `नमस्ते ${name} जी,\n\nआपके बीमा दावे (${cid}) के लिए बयान दर्ज करने का अनुरोध है।\n\nलिंक: ${link}\n\nयह लिंक 48 घंटों में समाप्त होगी।\n— SurveyMaster`;
    window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
  }

  cpySMS() {
    const el = document.getElementById('out-lnk');
    if (!el) return;
    const link = el.dataset['link'], name = el.dataset['name'] || '', cid = el.dataset['claim'] || '';
    if (!link) return;
    const msg = `Dear ${name}, please submit your statement for claim ${cid}: ${link} (Valid 48hrs). -SurveyMaster`;
    navigator.clipboard.writeText(msg).then(() => this.toast('SMS text copied', 'ok'));
  }

  cpyTok(link: string) { navigator.clipboard.writeText(link).then(() => this.toast('Copied', 'ok')); }

  async loadTokens() {
    const list = document.getElementById('tok-list');
    if (!list) return;
    list.innerHTML = '<div class="empty">Loading…</div>';
    try {
      const snap = await this.db.collection('tokens').orderBy('createdAt', 'desc').limit(60).get();
      this.allToks = []; snap.forEach((d: any) => this.allToks.push({ id: d.id, ...d.data() }));
      this.renderTokens();
      this.updateStatsFromList(this.allToks);
    } catch (e: any) { list.innerHTML = `<div class="empty" style="color:var(--err)">Error: ${e.message}</div>`; }
  }

  async loadRecent() {
    const list = document.getElementById('recent-list');
    if (!list) return;
    list.innerHTML = '<div class="empty" style="padding:8px">Loading…</div>';
    try {
      const snap = await this.db.collection('tokens').orderBy('createdAt', 'desc').limit(5).get();
      const toks: any[] = []; snap.forEach((d: any) => toks.push({ id: d.id, ...d.data() }));
      if (!toks.length) { list.innerHTML = '<div class="empty" style="padding:8px">No tokens yet</div>'; return; }

      (window as any).cpyTok = this.cpyTok.bind(this);

      list.innerHTML = toks.map(t => {
        const st = this.status(t);
        const cc = st === 'fresh' ? 'chip-f' : st === 'used' ? 'chip-u' : 'chip-e';
        const ct = st === 'fresh' ? 'Fresh ✓' : st === 'used' ? 'Used' : 'Expired';
        const link = this.baseUrl() + '?referenceNo=' + encodeURIComponent(this.referenceNo || '') + '&insurenceClaimId=' + encodeURIComponent(this.insurenceClaimId || '') + '&token=' + t.id;
        return `<div class="tcard ${t.used ? 'used' : this.isExpired(t) ? 'expired' : ''}">
          <div class="tc-top"><div class="tc-id">${t.id}</div><div class="tc-chip ${cc}">${ct}</div></div>
          <div class="tc-meta"><strong>${t.claimId || '?'}</strong> · ${t.name || '?'} · ${t.role || ''}</div>
          ${!t.used && !this.isExpired(t) ? `<div class="tc-acts"><button class="btn ghost" onclick="cpyTok('${link}')">Copy</button><a class="btn ghost" href="${link}" target="_blank">Open →</a></div>` : ''}
        </div>`;
      }).join('');
    } catch (e) { }
  }

  updateStatsFromList(toks: any[]) {
    let f = 0, u = 0, ex = 0, st = 0;
    toks.forEach(t => { if (t.used) u++; else if (this.isExpired(t)) ex++; else f++; if (t.stmtId) st++; });
    const stTot = document.getElementById('st-tot'); if (stTot) stTot.textContent = toks.length.toString();
    const stFrsh = document.getElementById('st-frsh'); if (stFrsh) stFrsh.textContent = f.toString();
    const stUsed = document.getElementById('st-used'); if (stUsed) stUsed.textContent = u.toString();
    const stExp = document.getElementById('st-exp'); if (stExp) stExp.textContent = ex.toString();
    const stStm = document.getElementById('st-stm'); if (stStm) stStm.textContent = st.toString();
  }

  setF(f: string, event: Event) {
    this.curFilter = f;
    document.querySelectorAll('.mtab').forEach(t => t.classList.remove('on'));
    if (event && event.target) (event.target as HTMLElement).classList.add('on');
    this.renderTokens();
  }

  renderTokens() {
    const list = document.getElementById('tok-list');
    if (!list) return;
    const srchInput = document.getElementById('srch') as HTMLInputElement;
    const q = srchInput ? srchInput.value || '' : '';
    const ql = q.toLowerCase();
    let toks = this.allToks.filter(t => {
      const st = this.status(t);
      if (this.curFilter === 'fresh') return st === 'fresh';
      if (this.curFilter === 'used') return st === 'used';
      if (this.curFilter === 'expired') return st === 'expired';
      return true;
    }).filter(t => !q || (t.id + t.claimId + t.name + t.role + t.phone).toLowerCase().includes(ql));

    if (!toks.length) { list.innerHTML = '<div class="empty">No tokens found</div>'; return; }

    (window as any).cpyTok = this.cpyTok.bind(this);

    list.innerHTML = toks.map(t => {
      const st = this.status(t);
      const cc = st === 'fresh' ? 'chip-f' : st === 'used' ? 'chip-u' : 'chip-e';
      const ct = st === 'fresh' ? 'Fresh ✓' : st === 'used' ? 'Used' : 'Expired';
      const link = this.baseUrl() + '?referenceNo=' + encodeURIComponent(this.referenceNo || '') + '&insurenceClaimId=' + encodeURIComponent(this.insurenceClaimId || '') + '&token=' + t.id;
      const tl = st === 'fresh' ? this.timeLeft(t._createdLocal, t.expiryHours) : '';
      const isFresh = st === 'fresh';
      const waMsg = encodeURIComponent(`Dear ${t.name}, your statement link for claim ${t.claimId}: ${link} (Valid 48hrs). -SurveyMaster`);
      return `<div class="tcard ${t.used ? 'used' : !isFresh ? 'expired' : ''}">
        <div class="tc-top">
          <div style="flex:1;min-width:0">
            <div class="tc-id">${t.id}</div>
            <div class="tc-meta" style="margin-top:2px"><strong>${t.claimId || '?'}</strong> · ${t.name || '?'} · <em>${t.role || ''}</em>${t.phone ? ' · ' + t.phone : ''}</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px;flex-shrink:0">
            <div class="tc-chip ${cc}">${ct}</div>
            ${tl ? `<div style="font-size:9px;color:var(--warn)">⏰ ${tl}</div>` : ''}
          </div>
        </div>
        <div class="tc-time">Created ${this.timeAgo(t._createdLocal)} · ${t.vehicle || '?'} · ${t.surveyor || '?'}</div>
        ${isFresh ? `<div class="tc-acts">
          <button class="btn ghost" onclick="cpyTok('${link}')">📋 Copy</button>
          <a class="btn wa" href="https://wa.me/?text=${waMsg}" target="_blank">WhatsApp</a>
          <a class="btn ghost" href="${link}" target="_blank">Test →</a>
        </div>` : ''}
        ${t.used && t.stmtId ? `<div class="tc-acts"><span style="font-size:11px;color:var(--ok)">✓ Stmt: ${t.stmtId}</span></div>` : ''}
      </div>`;
    }).join('');
  }

  async delToks(type: string) {
    const lbl: any = { used: 'used tokens', expired: 'expired tokens', both: 'used and expired tokens' };
    if (!confirm(`Delete all ${lbl[type]}? Cannot be undone.`)) return;
    const snap = await this.db.collection('tokens').limit(200).get();
    const refs: any[] = [];
    snap.forEach((d: any) => {
      const t = d.data();
      if (type === 'used' && t.used) refs.push(d.ref);
      else if (type === 'expired' && !t.used && this.isExpired(t)) refs.push(d.ref);
      else if (type === 'both' && (t.used || this.isExpired(t))) refs.push(d.ref);
    });
    if (!refs.length) { this.toast('Nothing to delete'); return; }
    const batch = this.db.batch(); refs.forEach((r: any) => batch.delete(r));
    await batch.commit();
    this.toast(`Deleted ${refs.length} token(s)`, 'ok');
    this.loadTokens();
  }

  onRoleChnage(role: any) {

    if (role === 'Insured / Policyholder') {
      (document.getElementById('f-name') as HTMLInputElement).value = this.data.name || '';
      if (document.getElementById('f-phone')) (document.getElementById('f-phone') as HTMLInputElement).value = this.data.phone || '';
      if (document.getElementById('f-addr')) (document.getElementById('f-addr') as HTMLInputElement).value = this.data.address || '';
    } else {
      (document.getElementById('f-name') as HTMLInputElement).value = '';
      if (document.getElementById('f-phone')) (document.getElementById('f-phone') as HTMLInputElement).value = '';
      if (document.getElementById('f-addr')) (document.getElementById('f-addr') as HTMLInputElement).value = '';
    }
  }
}
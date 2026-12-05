/* ============================================================
   영어 문법 학습지 — 앱 로직
   ============================================================ */
(function () {
  'use strict';
  const GW = window.GW;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.prototype.slice.call((el || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- 프로필 & 저장 ---------- */
  const PROFILES = {
    chick: { id: 'chick', name: '둘째', emoji: '🐣', label: '영어 첫걸음' },
    arin: { id: 'arin', name: '첫째', emoji: '✏️', label: '초등 문법' },
    guest: { id: 'guest', name: '게스트', emoji: '👤', label: '자유 연습' }
  };
  const CFG_KEY = 'gw.cfg.v1';
  const P_KEY = 'gw.data.v1.';

  function loadJSON(k, d) {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
  }
  function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  let CFG = Object.assign({ theme: 'light', profile: 'arin', sound: true, autoTts: true, pin: '0623', qcount: 15 }, loadJSON(CFG_KEY, {}));
  if (!PROFILES[CFG.profile]) CFG.profile = 'arin';
  let P = null;

  /* 학습지 문항 수 (10 / 15 / 20 / 30) — 기본 15문제 */
  const QCOUNTS = [10, 15, 20, 30];
  function qCount() { const n = Number(CFG.qcount); return QCOUNTS.indexOf(n) >= 0 ? n : 15; }

  /* 약점 카드 아이콘 */
  const TAG_EM = {
    pronoun_basic: '🙋', a_an_s: '🍎', am_is_are_basic: '🧩',
    dem_basic: '👉', possess_adj: '🏷️', adjective_basic: '🎨', prep_basic: '📦',
    be_negative: '🚫', be_question: '❓', this_that: '👉', pronoun_replace: '🔄',
    verb_basic: '🏃', imperative: '📣', there_is: '🏠', possess_pron: '🔑',
    do_does: '🔀', is_are: '⚖️', pronoun_answer: '👤', does_base_verb: '🧲', present_prog: '🏃',
    do_neg: '🙅', frequency: '⏰', prog_negq: '❓',
    past_be: '🕰️', past_did: '📜', irregular_past: '🌀', past_prog: '🎞️',
    past_reg: '📝', past_neg: '🙅',
    future_will: '🔮', going_to: '🗓️', modal: '🔑', comparative: '📏',
    can_modal: '💪', may_modal: '🙏', must_modal: '⚠️', should_modal: '💡', superlative: '🥇',
    preposition: '📍', conjunction: '🔗', word_order: '🧱', qna: '💬',
    time_prep: '🕒', wh_question: '❔', infinitive: '➡️', gerund: '🔁',
    present_perfect: '✅', passive: '🔄', relative: '🧩'
  };

  /* ---------- ★ 3단계 마스터 ----------
     한 장을 끝까지 풀 때마다 회독 1회. 별은 회독 수(최대 3)이고,
     예전에 만든 기록(runs 없음)은 완료 1회 = ★1로 자연스럽게 이어진다. */
  function sheetRuns(rec) {
    if (!rec) return 0;
    const r = Number(rec.runs) || 0;
    return r > 0 ? r : 1;
  }
  function starTxt(n) {
    const k = Math.max(0, Math.min(3, n | 0));
    return '★★★'.slice(0, k) + '☆☆☆'.slice(0, 3 - k);
  }
  function totalStars() {
    return GW.SHEETS.reduce((a, s) => a + Math.min(3, sheetRuns(P.sheets[s.id])), 0);
  }

  /* ---------- 이름 마이그레이션 (아린 → 첫째) ----------
     프로필 키(id)는 'arin' 그대로 두어 기존 진도·오답노트가 그대로 살아 있고,
     저장된 표시 이름에 옛 이름이 남아 있으면 '첫째'로 바꿔 다시 저장한다. */
  const NAME_FIX = { '아린': '첫째' };
  const fixName = v => (NAME_FIX[v] || v);
  (function migrateNames() {
    let dirty = false;
    if (typeof CFG.name === 'string' && NAME_FIX[CFG.name]) { CFG.name = NAME_FIX[CFG.name]; dirty = true; }
    if (CFG.names && typeof CFG.names === 'object') {
      Object.keys(CFG.names).forEach(k => {
        if (NAME_FIX[CFG.names[k]]) { CFG.names[k] = NAME_FIX[CFG.names[k]]; dirty = true; }
      });
    }
    if (dirty) saveCfg();
    Object.keys(PROFILES).forEach(k => {
      const raw = loadJSON(P_KEY + k, null);
      if (!raw || typeof raw !== 'object') return;
      if (typeof raw.name === 'string' && NAME_FIX[raw.name]) { raw.name = NAME_FIX[raw.name]; saveJSON(P_KEY + k, raw); }
    });
  })();
  function profName(id) {
    const p = PROFILES[id] || PROFILES.arin;
    const custom = CFG.names && CFG.names[p.id];
    return fixName(custom || p.name);
  }

  function blankProfile() {
    return { xp: 0, stamps: 0, solved: 0, correct: 0, sheets: {}, replays: {}, tags: {}, notes: {}, day: { d: '', n: 0 }, streak: { d: '', n: 0 }, log: [], updatedAt: 0, resetAt: 0 };
  }
  function loadProfile() {
    P = Object.assign(blankProfile(), loadJSON(P_KEY + CFG.profile, {}));
    P.tags = P.tags || {}; P.notes = P.notes || {}; P.sheets = P.sheets || {}; P.replays = P.replays || {};
    /* 예전 기록 호환: 학습지 기록이 있는데 runs가 없으면 완료 1회(★1)로 본다 */
    Object.keys(P.sheets).forEach(sid => { const r = P.sheets[sid]; if (r && !Number(r.runs)) r.runs = 1; });
    if (!P.day) P.day = { d: '', n: 0 };
    if (!P.streak) P.streak = { d: '', n: 0 };
  }
  function saveP() { P.updatedAt = Date.now(); saveJSON(P_KEY + CFG.profile, P); cloudTouch(); }
  function saveCfg() { saveJSON(CFG_KEY, CFG); }

  /* ============================================================
     ☁️ 가족 클라우드 동기화 — row `grammar_0623`
     ─ 폭스 컴퍼니 게임·학습앱팀과 같은 Supabase(family_sync)를 쓰되,
       포켓몬 `0623` 과 섞이지 않도록 이 앱은 별도 row(grammar_0623)에만 쓴다.
     ─ 올리는 것: 첫째·둘째·게스트의 XP·풀이 수·정답 수·도장·연속 학습일·
       약점 태그(오답 횟수·연속 정답·정복)·완료 학습지·갱신 시각.
     ─ 시작할 때 클라우드를 읽어 이 기기 기록과 합치고(진도는 잃지 않는 쪽),
       풀이 완료·오답·정복 때 1.2초 디바운스로 올린다.
     ─ 인터넷이 없거나 서버가 죽어도 조용히 무시한다 — 이 기기(localStorage)만으로 정상 동작.
     ============================================================ */
  const CLOUD = {
    url: 'https://hiruybkapzuhjrzjoyik.supabase.co',
    key: 'sb_publishable_e5JJbvCPDhY91uXaUEVNVA_8Byv_gI8',
    table: 'family_sync',
    code: 'grammar_0623'
  };
  const CLOUD_META = 'gw.cloud.v1';
  let CL = { state: 'idle', at: 0 };
  let cloudTimer = null, cloudBusy = false, cloudQueued = false;

  function cloudMeta() { return loadJSON(CLOUD_META, {}) || {}; }
  function cloudSet(state) {
    CL = { state: state, at: Date.now() };
    const m = cloudMeta(); m.state = state; m.at = CL.at; saveJSON(CLOUD_META, m);
    cloudPaint();
  }
  function cloudHHMM(t) {
    const d = new Date(Number(t) || Date.now());
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function cloudStatusText() {
    if (CL.state === 'offline') return '오프라인 — 이 기기에만 저장 중';
    if (CL.state === 'error') return '클라우드 연결 안 됨 — 이 기기에 저장 중';
    if (CL.state === 'syncing') return '가족 클라우드와 맞추는 중…';
    if (CL.state === 'ok' && CL.at) return '가족 클라우드(0623) · ' + cloudHHMM(CL.at) + ' 동기화';
    return '가족 클라우드(0623)에 자동 저장';
  }
  function cloudPaint() {
    const row = document.getElementById('mCloud');
    if (row) { const sm = row.querySelector('small'); if (sm) sm.textContent = cloudStatusText(); }
  }
  function cloudDevice() {
    try {
      const u = navigator.userAgent || '';
      if (/iPad|Tablet/i.test(u)) return 'tablet';
      if (/Mobile|Android|iPhone/i.test(u)) return 'phone';
      return 'pc';
    } catch (e) { return 'device'; }
  }

  /* 이 기기의 한 프로필 → 클라우드 모양 */
  function cloudProfileOf(id, p) {
    p = p || blankProfile();
    const tags = [];
    Object.keys(p.tags || {}).forEach(t => {
      const r = p.tags[t] || {};
      const w = Number(r.w) || 0, sn = Number(r.streak) || 0;
      if (!w && !sn && !r.mastered) return;
      tags.push({ tag: t, ko: TAGKO(t), w: w, streak: sn, mastered: !!r.mastered, repair: !!r.repair, last: Number(r.last) || 0 });
    });
    const sheets = Object.keys(p.sheets || {}).map(sid => {
      const x = p.sheets[sid] || {};
      return { id: sid, best: Number(x.best) || 0, n: Number(x.n) || 0, at: Number(x.at) || 0, runs: Number(x.runs) || 1 };
    });
    const st = p.streak || {};
    return {
      id: id, name: profName(id),
      xp: Number(p.xp) || 0, solved: Number(p.solved) || 0, correct: Number(p.correct) || 0, stamps: Number(p.stamps) || 0,
      streak: { d: String(st.d || ''), n: Number(st.n) || 0 },
      wrongTags: tags, completedSheets: sheets,
      updatedAt: Number(p.updatedAt) || 0, resetAt: Number(p.resetAt) || 0
    };
  }

  /* 태그 하나 합치기 — 오답 횟수는 최댓값(잃지 않음), 정복 여부·연속 정답은 '더 최근에 푼 쪽'을 따른다.
     (다른 기기에서 정복했어도 이 기기에서 방금 또 틀렸으면 다시 약점이다) */
  function cloudMergeTag(cur, t) {
    const cw = Number(cur.w) || 0, tw = Number(t.w) || 0;
    const cl = Number(cur.last) || 0, tl = Number(t.last) || 0;
    const from = tl > cl ? t : cur;
    const mastered = !!from.mastered;
    const out = Object.assign({}, cur, {
      w: Math.max(cw, tw),
      streak: Number(from.streak) || 0,
      mastered: mastered,
      repair: mastered ? false : !!from.repair,
      last: Math.max(cl, tl)
    });
    return out;
  }

  /* 두 기록 합치기 — 진도는 절대 줄이지 않는다(최댓값). 초기화(resetAt)는 그쪽이 이긴다. */
  function cloudMergeProf(a, b) {
    if (!a) return b || null;
    if (!b) return a;
    const aU = Number(a.updatedAt) || 0, bU = Number(b.updatedAt) || 0;
    const aR = Number(a.resetAt) || 0, bR = Number(b.resetAt) || 0;
    if (aR && aR >= bU) return a;
    if (bR && bR >= aU) return b;
    const byTag = {};
    (Array.isArray(a.wrongTags) ? a.wrongTags : []).concat(Array.isArray(b.wrongTags) ? b.wrongTags : []).forEach(t => {
      const k = String((t && t.tag) || ''); if (!k) return;
      const cur = byTag[k];
      if (!cur) { byTag[k] = { tag: k, ko: t.ko || TAGKO(k), w: Number(t.w) || 0, streak: Number(t.streak) || 0, mastered: !!t.mastered, repair: !!t.repair, last: Number(t.last) || 0 }; return; }
      byTag[k] = Object.assign(cur, cloudMergeTag(cur, t));
    });
    const bySheet = {};
    (Array.isArray(a.completedSheets) ? a.completedSheets : []).concat(Array.isArray(b.completedSheets) ? b.completedSheets : []).forEach(x => {
      const k = String((x && x.id) || ''); if (!k) return;
      const cur = bySheet[k];
      if (!cur) { bySheet[k] = { id: k, best: Number(x.best) || 0, n: Number(x.n) || 0, at: Number(x.at) || 0, runs: Number(x.runs) || 1 }; return; }
      cur.best = Math.max(cur.best, Number(x.best) || 0);
      cur.n = Math.max(cur.n, Number(x.n) || 0);
      cur.at = Math.max(cur.at, Number(x.at) || 0);
      cur.runs = Math.max(Number(cur.runs) || 1, Number(x.runs) || 1);
    });
    const sa = a.streak || {}, sb = b.streak || {};
    let streak;
    if (String(sb.d || '') > String(sa.d || '')) streak = { d: String(sb.d || ''), n: Number(sb.n) || 0 };
    else if (String(sb.d || '') < String(sa.d || '')) streak = { d: String(sa.d || ''), n: Number(sa.n) || 0 };
    else streak = { d: String(sa.d || sb.d || ''), n: Math.max(Number(sa.n) || 0, Number(sb.n) || 0) };
    return {
      id: a.id || b.id, name: a.name || b.name,
      xp: Math.max(Number(a.xp) || 0, Number(b.xp) || 0),
      solved: Math.max(Number(a.solved) || 0, Number(b.solved) || 0),
      correct: Math.max(Number(a.correct) || 0, Number(b.correct) || 0),
      stamps: Math.max(Number(a.stamps) || 0, Number(b.stamps) || 0),
      streak: streak,
      wrongTags: Object.keys(byTag).map(k => byTag[k]),
      completedSheets: Object.keys(bySheet).map(k => bySheet[k]),
      updatedAt: Math.max(aU, bU), resetAt: Math.max(aR, bR)
    };
  }

  function cloudLocalDoc() {
    const profs = {};
    Object.keys(PROFILES).forEach(id => {
      const p = (id === CFG.profile && P) ? P : loadJSON(P_KEY + id, null);
      if (!p || typeof p !== 'object') return;
      profs[id] = cloudProfileOf(id, p);
    });
    return { v: 1, app: 'grammar-worksheet', code: CLOUD.code, device: cloudDevice(), pushedAt: new Date().toISOString(), profiles: profs };
  }

  /* 클라우드 기록을 이 기기에 반영 — 오답노트 원문·오늘 푼 수는 이 기기 것을 그대로 둔다 */
  function cloudApplyProf(id, cp) {
    if (!cp) return false;
    const local = (id === CFG.profile && P) ? P : (loadJSON(P_KEY + id, null) || blankProfile());
    const shape = p => JSON.stringify([p.xp, p.solved, p.correct, p.stamps, p.streak, p.tags, p.sheets, p.resetAt]);
    const before = shape(local);
    local.xp = Number(cp.xp) || 0;
    local.solved = Number(cp.solved) || 0;
    local.correct = Number(cp.correct) || 0;
    local.stamps = Number(cp.stamps) || 0;
    local.streak = { d: String((cp.streak && cp.streak.d) || ''), n: Number((cp.streak && cp.streak.n)) || 0 };
    local.resetAt = Number(cp.resetAt) || 0;
    const tags = (local.tags && typeof local.tags === 'object') ? local.tags : {};
    (Array.isArray(cp.wrongTags) ? cp.wrongTags : []).forEach(t => {
      if (!t || !t.tag) return;
      const cur = tags[t.tag] || { w: 0, r: 0, streak: 0, mastered: false, repair: false, last: 0 };
      tags[t.tag] = cloudMergeTag(cur, t);
    });
    local.tags = tags;
    const sheets = (local.sheets && typeof local.sheets === 'object') ? local.sheets : {};
    (Array.isArray(cp.completedSheets) ? cp.completedSheets : []).forEach(x => {
      if (!x || !x.id) return;
      const cur = sheets[x.id] || { best: 0, n: 0, at: 0 };
      sheets[x.id] = {
        best: Math.max(Number(cur.best) || 0, Number(x.best) || 0),
        n: Number(cur.n) || Number(x.n) || 0,
        at: Math.max(Number(cur.at) || 0, Number(x.at) || 0),
        runs: Math.max(Number(cur.runs) || 0, Number(x.runs) || 0) || 1
      };
    });
    local.sheets = sheets;
    if (before === shape(local)) return false;
    local.updatedAt = Math.max(Number(local.updatedAt) || 0, Number(cp.updatedAt) || 0);
    saveJSON(P_KEY + id, local);
    return true;
  }

  /* 내용 서명 — 같은 내용이면 서버에 다시 쓰지 않는다 */
  function cloudSig(profs) {
    const ids = Object.keys(profs || {}).sort();
    return JSON.stringify(ids.map(id => {
      const p = profs[id] || {};
      const st = p.streak || {};
      const tags = (Array.isArray(p.wrongTags) ? p.wrongTags : []).map(t => [t.tag, t.w, t.streak, t.mastered ? 1 : 0, t.repair ? 1 : 0, t.last || 0].join(':')).sort().join(',');
      const sheets = (Array.isArray(p.completedSheets) ? p.completedSheets : []).map(x => [x.id, x.best, x.n, x.at, x.runs || 1].join(':')).sort().join(',');
      return [id, p.xp || 0, p.solved || 0, p.correct || 0, p.stamps || 0, st.d || '', st.n || 0, tags, sheets].join('|');
    }));
  }

  function cloudHeaders() { return { apikey: CLOUD.key, Authorization: 'Bearer ' + CLOUD.key, 'Content-Type': 'application/json' }; }
  function cloudRowUrl() {
    return CLOUD.url + '/rest/v1/' + CLOUD.table + '?code=eq.' + encodeURIComponent(CLOUD.code) + '&select=code,data,updated_at';
  }

  function cloudSync(opts) {
    opts = opts || {};
    if (cloudBusy) { cloudQueued = true; return Promise.resolve('busy'); }
    if (navigator.onLine === false) { cloudSet('offline'); return Promise.resolve('offline'); }
    cloudBusy = true;
    cloudSet('syncing');
    let changedLocal = 0;
    const localDoc = cloudLocalDoc();
    return fetch(cloudRowUrl(), { headers: cloudHeaders(), cache: 'no-store' })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(rows => {
        const row = Array.isArray(rows) && rows.length ? rows[0] : null;
        const remoteDoc = row && row.data && row.data.profiles ? row.data : null;
        const merged = { v: 1, app: 'grammar-worksheet', code: CLOUD.code, device: cloudDevice(), pushedAt: new Date().toISOString(), profiles: {} };
        Object.keys(PROFILES).forEach(id => {
          const a = localDoc.profiles[id] || null;
          const b = remoteDoc ? (remoteDoc.profiles || {})[id] || null : null;
          const m = cloudMergeProf(a, b);
          if (m) merged.profiles[id] = m;
        });
        Object.keys(merged.profiles).forEach(id => { if (cloudApplyProf(id, merged.profiles[id])) changedLocal++; });
        const meta = cloudMeta();
        meta.remoteAt = row ? String(row.updated_at || '') : '';
        meta.lastPullAt = Date.now();
        saveJSON(CLOUD_META, meta);
        if (remoteDoc && cloudSig(remoteDoc.profiles) === cloudSig(merged.profiles)) return 'same';
        /* 클라우드에 아직 행이 없고 이 기기에도 올릴 진도가 없으면 빈 행을 만들지 않는다
           (초기화 resetAt 은 '올릴 것'으로 본다 — 다른 기기에 알려야 함) */
        const hasContent = Object.keys(merged.profiles).some(id => {
          const p = merged.profiles[id] || {};
          return (Number(p.xp) || 0) + (Number(p.solved) || 0) + (Number(p.stamps) || 0) + (Number(p.resetAt) || 0) +
            (Array.isArray(p.wrongTags) ? p.wrongTags.length : 0) + (Array.isArray(p.completedSheets) ? p.completedSheets.length : 0) > 0;
        });
        if (!remoteDoc && !hasContent) return 'empty';
        return fetch(CLOUD.url + '/rest/v1/' + CLOUD.table + '?on_conflict=code', {
          method: 'POST',
          headers: Object.assign(cloudHeaders(), { Prefer: 'resolution=merge-duplicates,return=minimal' }),
          body: JSON.stringify([{ code: CLOUD.code, data: merged, updated_at: new Date().toISOString() }]),
          cache: 'no-store',
          keepalive: true
        }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); const m = cloudMeta(); m.lastPushAt = Date.now(); saveJSON(CLOUD_META, m); return 'pushed'; });
      })
      .then(res => {
        cloudSet('ok');
        return res;
      })
      .catch(() => {
        cloudSet(navigator.onLine === false ? 'offline' : 'error');
        return 'error';
      })
      .then(res => {
        cloudBusy = false;
        if (cloudQueued) { cloudQueued = false; setTimeout(() => cloudSync({ quiet: true }), 300); }
        if (changedLocal && !opts.quiet) cloudRefreshView();
        return res;
      });
  }

  /* 다른 기기 기록을 받았을 때 화면만 새로 그린다(학습지 푸는 중에는 건드리지 않는다) */
  function cloudRefreshView() {
    if (run) return;
    loadProfile();
    updateChrome();
    if (view === 'home') renderHome();
    else if (view === 'notes') renderNotes();
    else if (view === 'manage') renderManage();
  }

  function cloudTouch() {
    if (cloudTimer) clearTimeout(cloudTimer);
    cloudTimer = setTimeout(() => { cloudTimer = null; cloudSync({ quiet: true }); }, 1200);
  }

  function tagRec(tag) {
    if (!P.tags[tag]) P.tags[tag] = { w: 0, r: 0, streak: 0, mastered: false, repair: false, last: 0 };
    return P.tags[tag];
  }
  const TAGKO = t => (GW.TAGS[t] ? GW.TAGS[t].ko : t);
  const TAG_GEN = {};
  Object.keys(GW.G).forEach(g => { TAG_GEN[GW.G[g].tag] = g; });

  /* ---------- 문법 색깔 ---------- */
  const AUX = new Set(['do', 'does', 'did', "don't", "doesn't", "didn't", 'will', 'can', 'must', 'should', 'may', 'might', 'would', 'could', 'shall', 'not', 'cannot']);
  const QW = new Set(['what', 'where', 'when', 'why', 'how', 'who', 'which', 'whose', 'now', 'today', 'yesterday', 'tomorrow', 'tonight', 'last', 'next', 'every', 'day', 'usually', 'always', 'often', 'sometimes', 'already', 'yet', 'then']);
  const BEV = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'been', "isn't", "aren't", "wasn't", "weren't"]);
  const VERB = new Set(['am', 'is', 'are', 'was', 'were', 'be', "isn't", "aren't", "wasn't", "weren't"]);
  GW.VB.forEach(v => { VERB.add(v.b); VERB.add(v.s); VERB.add(v.ing); VERB.add(v.past); });
  GW.IRREG.forEach(v => VERB.add(v.p));
  GW.IRREG.forEach(v => VERB.add(v.b));
  const SUBJ = new Set(['i', 'you', 'he', 'she', 'it', 'we', 'they', 'there', 'this', 'that', 'these', 'those',
    'cat', 'cats', 'dog', 'dogs', 'boy', 'girl', 'teacher', 'friends', 'pencils', 'shoes', 'boy', 'mom', 'dad', 'sister', 'brother', 'students', 'baby', 'shoes']);
  GW.KIDS.forEach(k => SUBJ.add(k.n.toLowerCase()));

  function wordClass(w) {
    const bare = w.toLowerCase().replace(/^[^a-z']+|[^a-z']+$/g, '');
    if (!bare) return '';
    if (AUX.has(bare)) return 'c-q';
    if (VERB.has(bare)) return 'c-v';
    if (QW.has(bare)) return 'c-q';
    if (SUBJ.has(bare)) return 'c-s';
    if (/ing$/.test(bare) && bare.length > 4) return 'c-v';
    return '';
  }
  function paint(text) {
    if (!text) return '';
    return String(text).split(' ').map(w => {
      if (w === '___') return '<span class="blank"></span>';
      const c = wordClass(w);
      return '<span class="w ' + c + '">' + esc(w) + '</span>';
    }).join(' ');
  }

  /* ---------- TTS ---------- */
  let voices = [];
  function loadVoices() { try { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; } catch (e) { voices = []; } }
  if (window.speechSynthesis) {
    loadVoices();
    try { window.speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {}
  }
  let lastSpoken = '';
  function speak(text, rate) {
    if (!CFG.sound || !text || !window.speechSynthesis) return;
    try {
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'en-US';
      u.rate = rate || 0.82;
      u.pitch = 1.02;
      const v = voices.filter(x => /en[-_]US/i.test(x.lang))[0] || voices.filter(x => /^en/i.test(x.lang))[0];
      if (v) u.voice = v;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      lastSpoken = text;
    } catch (e) {}
  }

  /* ---------- 토스트 ---------- */
  function toast(msg, ms) {
    const box = $('#toasts');
    while (box.children.length >= 2) box.removeChild(box.firstChild);
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = msg;
    box.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, ms || 2200);
  }

  /* ---------- 모달 ---------- */
  let modalOnClose = null;
  function openModal(html, onClose) {
    const scrim = $('#scrim'), m = $('#modal');
    m.innerHTML = html;
    scrim.classList.add('on');
    modalOnClose = onClose || null;
    $$('[data-close]', m).forEach(b => b.addEventListener('click', closeModal));
  }
  function closeModal() {
    $('#scrim').classList.remove('on');
    $('#modal').innerHTML = '';
    if (modalOnClose) { const f = modalOnClose; modalOnClose = null; f(); }
  }
  $('#scrim').addEventListener('click', e => { if (e.target.id === 'scrim') closeModal(); });

  function askPin(title, desc, okLabel, cb) {
    openModal(
      '<h3>' + esc(title) + '</h3>' +
      '<p class="mdesc">' + esc(desc) + '</p>' +
      '<div class="pinbox">' +
      [0, 1, 2, 3].map(i => '<input inputmode="numeric" maxlength="1" type="password" data-pin="' + i + '" aria-label="PIN ' + (i + 1) + '">').join('') +
      '</div><p class="pinerr" id="pinerr"></p>' +
      '<div class="acts"><button class="btn" id="pinOk">' + esc(okLabel) + '</button>' +
      '<button class="btn ghost" data-close>취소</button></div>'
    );
    const inputs = $$('#modal [data-pin]');
    inputs[0].focus();
    inputs.forEach((inp, i) => {
      inp.addEventListener('input', () => {
        inp.value = inp.value.replace(/\D/g, '').slice(0, 1);
        if (inp.value && inputs[i + 1]) inputs[i + 1].focus();
      });
      inp.addEventListener('keydown', e => {
        if (e.key === 'Backspace' && !inp.value && inputs[i - 1]) inputs[i - 1].focus();
        if (e.key === 'Enter') submitPin();
      });
    });
    function submitPin() {
      const v = inputs.map(x => x.value).join('');
      if (v === String(CFG.pin)) { closeModal(); cb(); }
      else {
        $('#pinerr').textContent = 'PIN이 맞지 않아요. 보호자에게 다시 물어보세요.';
        inputs.forEach(x => x.value = '');
        inputs[0].focus();
      }
    }
    $('#pinOk').addEventListener('click', submitPin);
  }

  /* ---------- 프로필 ---------- */
  function switchProfile(id) {
    if (!PROFILES[id]) return;
    CFG.profile = id; saveCfg(); loadProfile(); closeModal(); go('home');
    toast(PROFILES[id].emoji + ' ' + profName(id) + ' 프로필로 바꿨어요');
  }
  function openProfilePicker() {
    openModal(
      '<h3>누가 공부할까요?</h3><p class="mdesc">프로필마다 진도·XP·오답노트가 따로 쌓여요.</p>' +
      '<div class="proflist">' + Object.keys(PROFILES).map(k => {
        const p = PROFILES[k], st = loadJSON(P_KEY + k, {}) || {};
        const done = Object.keys(st.sheets || {}).length;
        return '<button class="profbtn ' + (CFG.profile === k ? 'on' : '') + '" data-prof="' + k + '">' +
          '<span class="em">' + p.emoji + '</span><span class="tx"><b>' + esc(profName(k)) + '</b><small>' + esc(p.label) + ' · 학습지 ' + done + '장 완료</small></span></button>';
      }).join('') + '</div>' +
      '<div class="acts"><button class="btn ghost" data-close>닫기</button></div>'
    );
    $$('#modal [data-prof]').forEach(b => b.addEventListener('click', () => switchProfile(b.dataset.prof)));
  }

  /* ---------- 화면 전환 ---------- */
  let view = 'home';
  function go(name) {
    view = name;
    $$('.view').forEach(v => v.classList.toggle('on', v.id === 'view-' + name));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (name === 'home') renderHome();
    if (name === 'notes') renderNotes();
    if (name === 'manage') renderManage();
  }

  /* ---------- 홈 ---------- */
  function weakTags(includeMastered) {
    return Object.keys(P.tags)
      .map(t => ({ tag: t, rec: P.tags[t] }))
      .filter(x => x.rec.repair && (includeMastered || !x.rec.mastered))
      .sort((a, b) => (b.rec.streak - a.rec.streak) || (b.rec.last - a.rec.last));
  }
  function masteredCount() { return Object.keys(P.tags).filter(t => P.tags[t].mastered).length; }
  function dueToday() { return P.day && P.day.d === today() ? P.day.n : 0; }

  function renderHome() {
    const p = PROFILES[CFG.profile];
    const total = P.solved || 0;
    const rate = total ? Math.round(P.correct / total * 100) : 0;
    const weak = weakTags(false);
    const stepCards = GW.STEPS.map(st => {
      const sheets = GW.SHEETS.filter(s => s.step === st.n);
      const done = sheets.filter(s => P.sheets[s.id]).length;
      const stStars = sheets.reduce((a, s) => a + Math.min(3, sheetRuns(P.sheets[s.id])), 0);
      return '<div class="paper step">' +
        '<div class="step-head"><span class="step-emoji">' + st.emoji + '</span>' +
        '<span class="step-info"><b>Step ' + st.n + ' · ' + esc(st.title) + '</b><small>' + esc(st.who) + '</small></span>' +
        '<span class="step-prog"><span class="ring">' + done + '/' + sheets.length + '</span>' +
        '<small class="starcnt">★' + stStars + '/' + (sheets.length * 3) + '</small></span></div>' +
        '<div class="sheets">' + sheets.map(s => {
          const rec = P.sheets[s.id];
          const runs = sheetRuns(rec);
          const att = Number(P.replays[s.id]) || 0;
          const info = att > runs ? (att + 1) + '회차 도전' : (runs ? '완료 ' + runs + '회' : '');
          return '<button class="sheetrow" data-sheet="' + s.id + '">' +
            '<span class="no">' + s.id.replace('-', ' ') + '</span>' +
            '<span class="t"><b>' + esc(s.title) + '</b><small>' + esc(s.sub) + ' · ' + qCount() + '문제' +
              (info ? ' · ' + esc(info) : '') + '</small></span>' +
            '<span class="stars" aria-label="별 ' + Math.min(3, runs) + '/3">' + starTxt(runs) + '</span>' +
            '<span class="st ' + (rec ? 'done' : '') + '">' + (rec ? (rec.best >= 80 ? '⭕' : '✓') : '▶') + '</span>' +
            '</button>';
        }).join('') + '</div></div>';
    }).join('');

    const weakCards = weak.slice(0, 8).map(w => {
      const rec = w.rec || { w: 0, streak: 0 };
      const pct = Math.min(100, Math.round((rec.streak || 0) / 3 * 100));
      const left = Math.max(0, 3 - (rec.streak || 0));
      return '<button class="rx-btn" data-rx="' + w.tag + '">' +
        '<b>' + (TAG_EM[w.tag] || '🎯') + ' ' + esc(TAGKO(w.tag)) + '</b>' +
        '<small>' + (rec.w || 0) + '번 틀림 · ' + (rec.streak ? rec.streak + '/3 · ' + left + '번 더' : '0/3 · 다시 시작') + '</small>' +
        '<span class="bar"><i style="width:' + pct + '%"></i></span></button>';
    }).join('');

    const qSel = '<span class="qc">' + QCOUNTS.map(n =>
      '<button class="' + (qCount() === n ? 'on' : '') + '" data-qc="' + n + '">' + n + '문제</button>').join('') + '</span>';

    $('#view-home').innerHTML =
      '<div class="paper hero">' +
        '<h2>' + esc(profName(p.id)) + ', 오늘은 몇 장 풀어 볼까요?</h2>' +
        '<p class="sub">' + (p.id === 'chick' ? '그림을 보고, 소리를 듣고, 눌러서 풀 수 있어요.' : '틀린 규칙은 정복할 때까지 비슷한 문제로 다시 나와요.') +
          ((P.streak && P.streak.n >= 2) ? ' <span class="streak">🔥 ' + P.streak.n + '일 연속</span>' : '') + '</p>' +
        '<div class="row">' +
          '<div class="stat"><b>' + dueToday() + '</b><span>오늘 푼 문제</span></div>' +
          '<div class="stat"><b>' + rate + '<small style="font-size:12px">%</small></b><span>정답률</span></div>' +
          '<div class="stat"><b>' + (P.stamps || 0) + '</b><span>도장</span></div>' +
          '<div class="stat"><b>' + masteredCount() + '</b><span>정복한 규칙</span></div>' +
        '</div>' +
        '<p class="herometa">⭐ 모은 별 <b>' + totalStars() + '</b> / ' + (GW.SHEETS.length * 3) +
          ' · 📚 학습지 <b>' + GW.SHEETS.length + '</b>장 · 3회독으로 ★★★ 마스터</p>' +
      '</div>' +

      '<div class="qcbar"><span class="qc-label">📝 학습지 한 장에</span>' + qSel + '</div>' +

      '<div class="sec-title"><span class="em">🎯</span> 내 약점 자동 처방</div>' +
      '<div class="paper rx">' +
        (weak.length
          ? '<div class="rx-head"><div><h3>내가 틀린 규칙 ' + weak.length + '개</h3><p>학습지를 풀다 틀린 규칙이 여기에 자동으로 쌓여요. 카드를 누르면 그 규칙만 다시 풀어요.</p></div></div>' +
            '<div class="rx-grid">' + weakCards + '</div>' +
            (weak.length > 8 ? '<div class="rx-more">외 ' + (weak.length - 8) + '개 규칙은 🩺 오답노트에서 볼 수 있어요.</div>' : '') +
            '<button class="rx-full" id="clinicAll">🔥 약점 집중 학습지 시작 (' + qCount() + '문제)</button>'
          : '<div class="rx-head"><div><h3>🔎 아직 모인 약점이 없어요!</h3><p>아래 학습지를 풀면 틀린 규칙이 여기에 자동으로 모여요.</p></div></div>') +
      '</div>' +

      '<div class="sec-title"><span class="em">📚</span> 단계별 학습지</div>' +
      stepCards +
      '<div style="height:18px"></div>';

    $$('#view-home [data-sheet]').forEach(b => b.addEventListener('click', () => startSheet(b.dataset.sheet)));
    $$('#view-home [data-rx]').forEach(b => b.addEventListener('click', () => startClinic(b.dataset.rx)));
    $$('#view-home [data-qc]').forEach(b => b.addEventListener('click', () => {
      CFG.qcount = Number(b.dataset.qc); saveCfg(); renderHome();
    }));
    const ca = $('#clinicAll'); if (ca) ca.addEventListener('click', () => startClinic(null));
    updateChrome();
  }

  function updateChrome() {
    const p = PROFILES[CFG.profile];
    $('#profileChip').innerHTML = p.emoji + ' ' + esc(profName(p.id));
    $('#xpChip').textContent = (P.xp || 0) + ' XP';
    $('#themeBtn').textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
  }

  /* ---------- 학습지 엔진 ---------- */
  let run = null;

  function startSheet(sheetId, count) {
    const sheet = GW.SHEETS.filter(s => s.id === sheetId)[0];
    if (!sheet) return;
    const n = QCOUNTS.indexOf(Number(count)) >= 0 ? Number(count) : qCount();
    const salt = (P.replays[sheetId] || 0) + 1;
    P.replays[sheetId] = salt; saveP();
    /* 난이도(별)는 완주 횟수로 — ★1을 끝내야 ★★2, ★★2를 끝내야 ★★★3 */
    const level = Math.min(3, sheetRuns(P.sheets[sheetId]) + 1);
    let items = GW.buildSheetItems(sheet, salt, n, level);
    run = {
      id: sheet.id, title: sheet.title, sub: sheet.sub, step: sheet.step,
      items: items, i: 0, res: [], mode: 'sheet', tags: {}, twinCount: 0, startTs: Date.now(), salt: salt, level: level
    };
    injectReview(run);
    renderSheet();
    go('sheet');
  }

  /* 오답노트에서 1~2문제를 학습지 맨 앞에 복습으로 끼운다 */
  function injectReview(r) {
    const weak = weakTags(false).slice(0, 2);
    if (!weak.length) return;
    const front = [];
    weak.forEach((w, k) => {
      const gk = TAG_GEN[w.tag]; if (!gk) return;
      const gen = GW.G[gk];
      const kind = gen.kinds[(k + 1) % gen.kinds.length];
      const q = GW.buildQ(gk, kind, (GW.hash(w.tag + '|review|' + Date.now() + k) % 800000) + 17);
      if (q) { q.origin = 'review'; front.push(q); }
    });
    r.items = front.concat(r.items);
  }

  function startClinic(tag, count) {
    const total = QCOUNTS.indexOf(Number(count)) >= 0 ? Number(count) : qCount();
    const items = [];
    const PAT = [0, 1, 2, 3, 1, 3, 0, 2, 1];
    if (tag) {
      const rec0 = tagRec(tag);
      if (!rec0.mastered) rec0.repair = true;
      const gk = TAG_GEN[tag];
      if (!gk) { toast('이 규칙은 아직 문제가 없어요'); return; }
      const gen = GW.G[gk];
      for (let i = 0; i < total; i++) {
        const kind = gen.kinds[PAT[i % PAT.length] % gen.kinds.length];
        const q = GW.buildQ(gk, kind, (GW.hash(tag + '|clinic|' + i + '|' + Date.now()) % 900000) + 11);
        if (q) items.push(q);
      }
      run = { id: 'CLINIC-' + tag, title: '약점 클리닉 · ' + TAGKO(tag), sub: '3번 연속 맞히면 정복 도장 🎓', step: GW.TAGS[tag] ? GW.TAGS[tag].step : 2, items: items, i: 0, res: [], mode: 'clinic', focusTag: tag, tags: {}, twinCount: 0, startTs: Date.now() };
    } else {
      const weak = weakTags(false);
      if (!weak.length) { toast('지금은 약점이 없어요. 학습지를 풀어 보세요!'); return; }
      weak.forEach(w => { if (!w.rec.mastered) w.rec.repair = true; });
      let k = 0;
      while (items.length < total && k < total * 6) {
        const w = weak[k % weak.length];
        const gk = TAG_GEN[w.tag];
        if (gk) {
          const gen = GW.G[gk];
          const kind = gen.kinds[(k + 1) % gen.kinds.length];
          const q = GW.buildQ(gk, kind, (GW.hash(w.tag + '|mix|' + k + '|' + Date.now()) % 900000) + 5);
          if (q) items.push(q);
        }
        k++;
      }
      run = { id: 'CLINIC-ALL', title: '내 약점 모아 클리닉', sub: '틀린 규칙만 골라 다시 풀어요', step: 2, items: items, i: 0, res: [], mode: 'clinic', tags: {}, twinCount: 0, startTs: Date.now() };
    }
    if (!items.length) { toast('문제를 만들지 못했어요'); return; }
    renderSheet(); go('sheet');
  }

  function curQ() { return run ? run.items[run.i] : null; }

  function renderSheet() {
    const q = curQ();
    const el = $('#view-sheet');
    if (!q) { renderResult(); return; }
    const total = run.items.length;
    const dots = run.items.map((_, i) => {
      const rr = run.res[i];
      const cls = rr ? (rr.ok ? 'ok' : 'ng') : (i === run.i ? 'now' : '');
      return '<i class="' + cls + '"></i>';
    }).join('');

    const kindLabel = { mc: '빈칸 고르기', ox: 'O · X', fix: '틀린 곳 고치기', order: '단어 조립', match: '짝꿍 연결' }[q.kind];
    const lv = run.mode === 'sheet' ? (run.level || GW.levelOf(run.salt)) : 0;
    el.innerHTML =
      '<div class="sheetwrap">' +
        '<div class="paper">' +
          '<div class="sheet-head">' +
            '<div class="sheet-meta"><button class="iconbtn" id="backBtn" aria-label="그만하기" style="width:28px;height:28px;font-size:13px">←</button>' +
            '<span>' + esc(run.id.replace('-', ' ')) + '</span><span>·</span><span>Step ' + run.step + '</span><span>·</span><span>' + total + '문제</span>' +
            (lv ? '<span>·</span><span class="roundpill">' + GW.LEVEL_TAG[lv] + ' · ' + run.salt + '회차</span>' : '') + '</div>' +
            '<h2>' + esc(run.title) + '</h2>' +
            '<p class="sub">' + esc(run.sub || '') + '</p>' +
            '<div class="namebar"><span>이름</span><span class="line"></span><span>' + today() + '</span></div>' +
          '</div>' +
          '<div class="dots">' + dots + '</div>' +
          '<div id="qhost"></div>' +
        '</div>' +
      '</div>';

    $('#backBtn').addEventListener('click', quitSheet);
    const host = $('#qhost');
    host.appendChild(buildQCard(q, run.i));
  }

  function quitSheet() {
    if (!run || run.i === 0) { go('home'); return; }
    openModal('<h3>학습지를 그만둘까요?</h3><p class="mdesc">지금까지 푼 ' + run.i + '문제는 저장돼요. 오답노트에도 쌓였어요.</p>' +
      '<div class="acts"><button class="btn" id="qOK">그만두기</button><button class="btn ghost" data-close>계속 풀기</button></div>');
    $('#qOK').addEventListener('click', () => { closeModal(); go('home'); });
  }

  /* ---------- 채점 표시 SVG ---------- */
  const MK_O = '<svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M66 5C29 1 7 15 8 30c1 16 28 26 51 24 21-2 34-12 33-24C91 18 73 5 47 5"/></svg>';
  const MK_X = '<svg viewBox="0 0 100 60" preserveAspectRatio="none"><line x1="20" y1="12" x2="80" y2="48"/><line x1="80" y1="12" x2="20" y2="48"/></svg>';
  const MK_TRI = '<svg viewBox="0 0 100 60" preserveAspectRatio="none"><polyline points="50,8 89,50 11,50 50,8"/></svg>';

  function mark(el, type, cls) {
    if (!el) return;
    const d = document.createElement('span');
    d.className = 'mk ' + (type === 'good' ? 'green ' : '') + (cls || '');
    d.innerHTML = type === 'good' ? MK_O : type === 'bad' ? MK_TRI : MK_X;
    el.appendChild(d);
  }

  /* ---------- 문제 카드 ---------- */
  function buildQCard(q, idx) {
    const el = document.createElement('div');
    el.className = 'qcard';
    el.dataset.qid = q.qid;
    el.dataset.kind = q.kind;
    const originBadge = q.origin === 'review' ? '<span class="origin">📌 오답노트에서 다시 나왔어요</span>'
      : q.origin === 'twin' ? '<span class="origin twin">🔁 방금 틀린 규칙 다시 확인</span>' : '';
    const kindLabel = { mc: '빈칸 고르기', ox: 'O · X', fix: '틀린 곳 고치기', order: '단어 조립', match: '짝꿍 연결' }[q.kind];
    const head =
      '<div class="thead"><span class="qnum">Q' + (idx + 1) + '</span>' +
      '<span class="kindpill">' + kindLabel + '</span>' +
      '<span class="tagpill">' + esc(TAGKO(q.tag)) + '</span>' +
      originBadge +
      (q.ko ? '<button class="kobtn" id="koBtn" aria-label="한글 힌트 보기·숨기기">한글 힌트</button>' : '') +
      '<button class="spk" id="spkBtn" aria-label="소리로 듣기">🔊</button></div>' +
      '<p class="ask">' + esc(q.ask) + '</p>';
    el.innerHTML = head + '<div id="body"></div>';
    const body = el.querySelector('#body');

    const koBtn = el.querySelector('#koBtn');
    if (koBtn) koBtn.addEventListener('click', () => {
      el.classList.toggle('ko-off');
      koBtn.classList.toggle('off', el.classList.contains('ko-off'));
    });
    const spk = el.querySelector('#spkBtn');
    spk.addEventListener('click', () => { speak(q.audio); spk.classList.add('on'); setTimeout(() => spk.classList.remove('on'), 700); });

    let locked = false;
    function lockAll() {
      locked = true;
      $$('.choice,.oxbtn,.word,.tok,.mbtn,button', body).forEach(b => b.classList.add('locked'));
      $$('button', body).forEach(b => { if (!b.classList.contains('mbtn')) b.classList.add('locked'); });
    }

    let submit;
    const finish = (ok, info, extraEl) => {
      if (locked) return;
      locked = true;
      $$('.choice,.oxbtn,.word,.mbtn,.tok', body).forEach(b => b.classList.add('locked'));
      $$('.validate', body).forEach(b => b.disabled = true);
      onAnswer(q, ok, info, el, body, extraEl);
    };

    if (q.kind === 'mc') {
      const longChoice = q.choices.some(c => String(c).length > 8);
      const wrap = document.createElement('div');
      wrap.className = 'choices' + (!longChoice && q.choices.length === 4 ? ' two' : '');
      wrap.innerHTML = (q.pic ? '<div class="pic" style="grid-column:1/-1">' + q.pic + '</div>' : '') +
        '<div class="stem en" style="grid-column:1/-1">' + paint(q.stem) + '</div>' +
        (q.ko ? '<p class="kohint" style="grid-column:1/-1">💡 ' + esc(q.ko) + (pronOf(q.ko) ? ' <span class="pron">· ' + esc(pronOf(q.ko)) + '</span>' : '') + '</p>' : '') +
        q.choices.map((c, i) => '<button class="choice" data-i="' + i + '"><span class="key">' + 'ABCD'[i] + '</span>' +
          '<span>' + esc(c) + (q.subs && q.subs[i] ? '<small class="sub">' + esc(q.subs[i]) + '</small>' : '') + '</span></button>').join('');
      body.appendChild(wrap);
      const picEl = $('.pic', wrap);
      if (picEl) { picEl.style.cursor = 'pointer'; picEl.title = '눌러서 들어 보기'; picEl.addEventListener('click', () => speak(q.audio)); }
      $$('.choice', wrap).forEach(btn => btn.addEventListener('click', () => {
        if (locked) return;
        const i = +btn.dataset.i;
        const ok = i === q.answer;
        const keyBox = btn.querySelector('.key');
        if (ok) { btn.classList.add('is-right'); mark(keyBox, 'good', 'wrap'); }
        else {
          btn.classList.add('is-wrong'); mark(btn, 'bad', 'edge');
          const right = $$('.choice', wrap)[q.answer];
          if (right) { right.classList.add('is-right'); mark(right.querySelector('.key'), 'good', 'wrap'); }
        }
        $$('.choice', wrap).forEach(b => b.classList.add('locked'));
        finish(ok, { mine: q.choices[i], correct: q.choices[q.answer] }, ok ? null : btn);
      }));
    }

    else if (q.kind === 'ox') {
      const wrap = document.createElement('div');
      wrap.innerHTML = (q.pic ? '<div class="pic">' + q.pic + '</div>' : '') +
        '<div class="oxsent en" id="oxSent">' + paint(q.sentence) + (q.ko ? '' : '') + '</div>' +
        (q.ko ? '<p class="kohint">💡 ' + esc(q.ko) + (pronOf(q.ko) ? ' <span class="pron">· ' + esc(pronOf(q.ko)) + '</span>' : '') + '</p>' : '') +
        '<div class="oxwrap"><button class="oxbtn" data-v="1">O<small>맞아요</small></button>' +
        '<button class="oxbtn" data-v="0">X<small>틀려요</small></button></div>';
      body.appendChild(wrap);
      $$('.oxbtn', wrap).forEach(btn => btn.addEventListener('click', () => {
        if (locked) return;
        const v = btn.dataset.v === '1';
        const ok = v === q.answer;
        const rightBtn = $$('.oxbtn', wrap)[q.answer ? 0 : 1];
        if (ok) { btn.classList.add('is-right'); mark(btn, 'good', 'corner'); }
        else { btn.classList.add('is-wrong'); mark(btn, 'bad', 'corner'); rightBtn.classList.add('is-right'); mark(rightBtn, 'good', 'corner'); }
        $$('.oxbtn', wrap).forEach(b => b.classList.add('locked'));
        finish(ok, { mine: v ? 'O (맞다)' : 'X (틀리다)', correct: q.answer ? 'O (맞다)' : 'X (틀리다)' });
      }));
    }

    else if (q.kind === 'fix') {
      const wrap = document.createElement('div');
      wrap.innerHTML = '<div class="words">' + q.words.map((w, i) =>
        '<button class="word tok ' + (w.c || '') + '" data-i="' + i + '">' + esc(w.t) + '</button>').join('') + '</div>' +
        '<div class="fixphase" id="fix2" style="display:none"><div class="lbl">어떻게 고칠까요? 바른 모양을 골라 보세요.</div>' +
        '<div class="words" id="fixChoices"></div></div>';
      body.appendChild(wrap);
      let badPicked = null;
      $$('.word', wrap).forEach(btn => btn.addEventListener('click', () => {
        if (locked) return;
        const i = +btn.dataset.i;
        if (i === q.answer) {
          btn.classList.add('is-right'); mark(btn, 'good', 'wrap');
          // 2단계: 바른 모양 고르기
          const fx = $('#fix2', wrap);
          fx.style.display = 'block';
          const holder = $('#fixChoices', wrap);
          holder.innerHTML = q.toChoices.map(c => '<button class="word" data-c="' + esc(c) + '">' + esc(c) + '</button>').join('');
          $$('.word', holder).forEach(cb => cb.addEventListener('click', () => {
            if (locked) return;
            const c = cb.dataset.c;
            const ok2 = c === q.to;
            $$('.word', holder).forEach(x => x.classList.add('locked'));
            if (ok2) cb.classList.add('is-right');
            else { cb.classList.add('is-wrong'); mark(cb, 'bad', 'edge'); }
            finish(ok2, { mine: (q.words[i] ? q.words[i].t : '') + ' → ' + c, correct: (q.words[i] ? q.words[i].t : '') + ' → ' + q.to });
          }));
          setTimeout(() => fx.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
        } else {
          btn.classList.add('is-wrong'); mark(btn, 'bad', 'edge');
          const right = $$('.word', wrap)[q.answer];
          if (right) { right.classList.add('is-right'); mark(right, 'good', 'wrap'); }
          $$('.word', wrap).forEach(b => b.classList.add('locked'));
          finish(false, { mine: q.words[i].t, correct: q.words[q.answer].t });
        }
      }));
    }

    else if (q.kind === 'order') {
      const picked = [];
      const wrap = document.createElement('div');
      wrap.innerHTML = (q.ctx ? '<div class="ctxline">' + paint(q.ctx) + '</div>' : '') +
        '<div class="slots" id="slots"></div><div class="blockpool" id="pool"></div>' +
        '<div class="checkbar"><button class="btn validate" id="chk" disabled>확인</button></div>';
      body.appendChild(wrap);
      const slots = $('#slots', wrap), pool = $('#pool', wrap), chk = $('#chk', wrap);
      function rowHTML(i) {
        const t = q.tokens[i];
        return '<button class="tok slot ' + (t.c || '') + '" data-p="' + i + '">' + esc(t.t) + '</button>';
      }
      function repaint() {
        slots.innerHTML = picked.map(rowHTML).join('');
        $$('[data-p]', slots).forEach(b => b.addEventListener('click', () => {
          if (locked) return;
          const idx = +b.dataset.p;
          const at = picked.indexOf(idx);
          if (at >= 0) picked.splice(at, 1);
          repaint();
        }));
        pool.innerHTML = q.display.map(i => '<button class="tok ' + (q.tokens[i].c || '') + ' ' + (picked.indexOf(i) >= 0 ? 'used' : '') + '" data-d="' + i + '">' + esc(q.tokens[i].t) + '</button>').join('');
        $$('[data-d]', pool).forEach(b => b.addEventListener('click', () => {
          if (locked) return;
          const i = +b.dataset.d;
          if (picked.indexOf(i) < 0) picked.push(i);
          repaint();
          if (picked.length === q.tokens.length) chk.disabled = false;
        }));
        chk.disabled = picked.length !== q.tokens.length;
      }
      repaint();
      chk.addEventListener('click', () => {
        if (locked) return;
        const ok = picked.every((v, i) => v === i);
        // 색 표시
        slots.innerHTML = picked.map((v, i) => {
          const t = q.tokens[v];
          return '<button class="tok slot ' + (t.c || '') + ' ' + (v === i ? 'good' : 'bad') + '">' + esc(t.t) + '</button>';
        }).join('');
        const pool = $('#pool', body), bar = $('.checkbar', body);
        if (pool) pool.style.display = 'none';
        if (bar) bar.style.display = 'none';
        finish(ok, { mine: picked.map(v => q.tokens[v].t).join(' '), correct: q.tokens.map(t => t.t).join(' ') });
      });
    }

    else if (q.kind === 'match') {
      const st = { sel: null, selSide: null, paired: {}, err: false, done: 0 };
      const wrap = document.createElement('div');
      wrap.innerHTML = '<div class="matchgrid"><div class="mcol" id="mL"></div><div class="mcol" id="mR"></div></div>' +
        '<p class="kohint" id="mHint" style="margin-top:10px">왼쪽을 하나 누르고, 오른쪽에서 짝을 눌러요.</p>';
      body.appendChild(wrap);
      const mL = $('#mL', wrap), mR = $('#mR', wrap), hint = $('#mHint', wrap);
      mL.innerHTML = q.pairs.map((p, i) => '<button class="mbtn" data-l="' + i + '">' + esc(p.l) + '</button>').join('');
      mR.innerHTML = q.rightOrder.map(j => '<button class="mbtn" data-r="' + j + '">' + esc(q.pairs[j].r) + '</button>').join('');

      function clearSel() {
        $$('.mbtn.sel', wrap).forEach(b => b.classList.remove('sel'));
        st.sel = null; st.selSide = null;
      }
      function tryPair(l, r) {
        const L = $$('[data-l="' + l + '"]', mL)[0], R = $$('[data-r="' + r + '"]', mR)[0];
        if (l === r) {
          L.classList.add('paired'); R.classList.add('paired');
          L.classList.remove('sel'); R.classList.remove('sel');
          st.paired[l] = true; st.done++;
          clearSel();
          if (st.done === q.pairs.length) {
            const ok = !st.err;
            finish(ok, { mine: ok ? '모든 짝을 바르게 연결' : '짝을 한 번 잘못 이었어요', correct: '모든 짝을 바르게 연결' });
          }
        } else {
          st.err = true;
          L.classList.add('bad'); R.classList.add('bad');
          hint.innerHTML = '❌ 이 짝은 아니에요. <b>' + esc(q.pairs[l].l) + '</b> 는 <b>' + esc(q.pairs[l].r) + '</b> 와 짝이에요.';
          setTimeout(() => { L.classList.remove('bad'); R.classList.remove('bad'); clearSel(); }, 620);
        }
      }
      $$('[data-l]', mL).forEach(b => b.addEventListener('click', () => {
        if (locked || b.classList.contains('paired')) return;
        $$('.mbtn.sel', mL).forEach(x => x.classList.remove('sel'));
        b.classList.add('sel'); st.sel = +b.dataset.l; st.selSide = 'l';
        speak(q.pairs[st.sel].l);
        if (st.selSide === 'l' && false) {}
      }));
      $$('[data-r]', mR).forEach(b => b.addEventListener('click', () => {
        if (locked || b.classList.contains('paired')) return;
        const r = +b.dataset.r;
        if (st.sel === null) {
          $$('.mbtn.sel', mR).forEach(x => x.classList.remove('sel'));
          b.classList.add('sel'); st.sel = r; st.selSide = 'r';
          return;
        }
        if (st.selSide === 'l') { tryPair(st.sel, r); }
        else {
          // 오른쪽 먼저 고른 경우: 왼쪽에서 고르게 안내
          hint.innerHTML = '이제 왼쪽에서 짝을 골라 보세요.';
          const tmp = st.sel; st.sel = null;
          b.classList.remove('sel');
          const left = $$('[data-l="' + tmp + '"]', mL)[0];
          if (left) { left.classList.add('sel'); st.sel = tmp; st.selSide = 'l'; }
        }
      }));
    }

    if (q.kind !== 'match' && CFG.autoTts && (q.step === 0 || CFG.profile === 'chick')) {
      setTimeout(() => speak(q.audio), 250);
    }
    return el;
  }

  /* ---------- 채점 후 처리 ---------- */
  function onAnswer(q, ok, info, cardEl, body, extraEl) {
    if (ok) {
      prize(q, cardEl);
      const fb = document.createElement('div');
      fb.className = 'fb ok';
      const praise = pickPraise();
      fb.innerHTML = '<div class="top">⭕ 정답! ' + praise + '</div>' +
        (q.kind === 'match' ? '' : '<p class="why">' + inlinePaint(q.why || '') + '</p>') +
        '<div class="gate"><button class="btn green" id="nextBtn">' + (run.i + 1 >= run.items.length ? '학습지 마치기 🎉' : '다음 문제 →') + '</button></div>';
      cardEl.appendChild(fb);
      $('#nextBtn', fb).addEventListener('click', nextQ);
      record(q, true);
    } else {
      bump(q);
      const fb = document.createElement('div');
      fb.className = 'fb no';
      fb.innerHTML = '<div class="top">✗ 아쉬워요 — 왜 그런지 보고 가요</div>' +
        '<div class="cmp"><div class="mine"><span>내가 고른 답</span><b>' + esc(info ? info.mine : '') + '</b></div>' +
        '<div class="real"><span>정답</span><b>' + esc(info ? info.correct : '') + '</b></div></div>' +
        '<p class="why">' + inlinePaint(q.why || '') + '</p>' +
        (q.magnet ? magnetHTML(q.magnet) : '') +
        '<div class="gate"><button class="btn green" id="gateBtn">이해했어요, 다음으로 ✅</button></div>';
      cardEl.appendChild(fb);
      if (q.magnet) setTimeout(() => { const m = $('.magnet', fb); if (m) playMagnet(m); }, 350);
      $('#gateBtn', fb).addEventListener('click', nextQ);
      record(q, false);
      scheduleTwin(q);
      fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    updateChrome();
  }

  /* 한글 발음 표기 (Step 0 힌트용) */
  const PRON = {
    dad: '대드', mom: '맘', tom: '톰', mina: '미나', amy: '에이미', ben: '벤', jinu: '지누', sujin: '수진', ella: '엘라', sam: '샘',
    yuna: '유나', minho: '민호', jisoo: '지수', nara: '나라', leo: '레오', hana: '하나', doyun: '도윤', sora: '소라', kevin: '케빈', anna: '안나', chris: '크리스', bomi: '보미', jun: '준', lily: '릴리',
    apple: '애플', apples: '애플스', egg: '에그', eggs: '에그스', book: '북', books: '북스', banana: '버내너', orange: '오린지',
    cat: '캣', dog: '독', umbrella: '엄브렐라', ant: '앤트', pencil: '펜슬', pencils: '펜슬스', bag: '백', ball: '볼', shoes: '슈즈',
    igloo: '이글루', elephant: '엘리펀트', insect: '인섹트', ostrich: '오스트리치', apron: '에이프런', cup: '컵', desk: '데스크', hat: '핫', kite: '카이트', robot: '로봇', sticker: '스티커', toy: '토이'
  };
  function pronOf(text) {
    const out = [];
    String(text).split(/[^A-Za-z가-힣=]+/).forEach(w => {
      const k = w.toLowerCase();
      if (PRON[k] && out.indexOf(PRON[k]) < 0) out.push(PRON[k]);
    });
    return out.join(' · ');
  }

  const PRAISE = ['잘했어요!', '딱 맞았어요!', '멋져요!', '정확해요!', '역시!'];
  const pickPraise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];

  /* 설명문 안의 영어 단어에도 색깔을 입힌다 */
  function inlinePaint(text) {
    if (!text) return '';
    return esc(text).replace(/[A-Za-z][A-Za-z'\-]*/g, w => {
      const c = wordClass(w);
      return c ? '<span class="' + c + '" style="font-weight:900">' + w + '</span>' : w;
    });
  }

  function prize(q, cardEl) {
    P.xp = (P.xp || 0) + 10;
    const say = q.kind === 'fix' ? (q.fixed || q.audio) : (q.audio || '');
    speak(say, 0.9);
  }
  function bump() { P.xp = (P.xp || 0) + 2; }

  function record(q, ok) {
    const rec = tagRec(q.tag);
    rec.last = Date.now();
    P.solved++; if (ok) P.correct++;
    const t = today();
    if (!P.day || P.day.d !== t) P.day = { d: t, n: 0 };
    P.day.n++;
    if (!P.streak || !P.streak.d) P.streak = { d: t, n: 1 };
    else if (P.streak.d !== t) {
      const last = new Date(P.streak.d + 'T00:00:00');
      const now = new Date(t + 'T00:00:00');
      const diff = Math.round((now - last) / 86400000);
      P.streak = { d: t, n: diff === 1 ? (P.streak.n || 1) + 1 : 1 };
    }
    if (ok) {
      rec.r++;
      if (rec.repair && !rec.mastered) {
        rec.streak = (rec.streak || 0) + 1;
        if (rec.streak >= 3) {
          rec.streak = 3; rec.mastered = true; rec.repair = false;
          P.xp = (P.xp || 0) + 30; P.stamps = (P.stamps || 0) + 1;
          toast('🎓 <b>' + esc(TAGKO(q.tag)) + '</b> 정복 완료! 도장 쾅! (+30 XP)', 2600);
          confetti(16);
        } else {
          toast('🎯 ' + esc(TAGKO(q.tag)) + ' ' + rec.streak + '/3 — ' + (3 - rec.streak) + '번 더 맞히면 정복!', 2000);
        }
      }
    } else {
      rec.w++; rec.streak = 0; rec.mastered = false; rec.repair = true;
      const seed = Number(String(q.qid).split('|')[2]) || 0;
      P.notes[q.tag] = { tag: q.tag, text: GW.qText(q), kind: q.kind, g: q.g, seed: seed, at: Date.now(), tries: ((P.notes[q.tag] || {}).tries || 0) + 1 };
    }
    run.res[run.i] = { qid: q.qid, ok: ok, tag: q.tag };
    saveP();
  }

  /* 틀린 규칙은 2~3문제 뒤 같은 규칙의 다른 문제로 다시 나온다 */
  function scheduleTwin(q) {
    if (!run) return;
    const already = Object.keys(run.tags).filter(t => run.tags[t] >= 2);
    if (already.indexOf(q.tag) >= 0) return;
    const twin = GW.makeTwin(q, (run.tags[q.tag] || 0) + 1 + run.twinCount, run.items.map(GW.qText));
    if (!twin) return;
    run.tags[q.tag] = (run.tags[q.tag] || 0) + 1;
    run.twinCount++;
    const at = Math.min(run.i + 3, run.items.length);
    run.items.splice(at, 0, twin);
    toast('🔁 같은 규칙을 ' + (at - run.i) + '문제 뒤에 다시 물어볼게요', 1900);
  }

  function nextQ() {
    run.i++;
    if (run.i >= run.items.length) { renderResult(); return; }
    renderSheet();
    const c = $('.qcard');
    if (c) c.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  /* ---------- does 자석 애니메이션 ---------- */
  function magnetHTML(m) {
    return '<div class="magnet" data-verb="' + esc(m.verb) + '" data-tail="' + esc(m.tail) + '">' +
      '<div class="mrow"><span class="badge">Does</span><span class="w c-s">' + esc(m.subj || 'Mina') + '</span>' +
      '<span class="w c-v">' + esc(m.verb) + '<span class="tail">' + esc(m.tail) + '</span></span>' +
      '<span class="w">' + esc(m.obj || 'soccer') + '</span><span class="w c-q">?</span></div>' +
      '<button class="mtoggle" type="button">🧲 의문문으로 바꿔 보기</button>' +
      '<p class="mnote">Does가 동사의 -s를 쏙 가져가요. 그래서 뒤에는 원래 모습(동사원형)만 남아요!</p></div>';
  }
  function playMagnet(m) {
    const badge = m.querySelector('.badge'), tail = m.querySelector('.tail');
    m.classList.remove('on');
    if (badge && tail) {
      const b = badge.getBoundingClientRect(), t = tail.getBoundingClientRect();
      if (b.width && t.width) {
        m.style.setProperty('--tx', (b.left - t.left + 4) + 'px');
        m.style.setProperty('--ty', (b.top - t.top + 2) + 'px');
      }
    }
    void m.offsetWidth;
    m.classList.add('on');
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.mtoggle');
    if (t) { const m = t.closest('.magnet'); m.classList.toggle('on'); if (m.classList.contains('on')) playMagnet(m); }
  });

  /* ---------- 결과 ---------- */
  function renderResult() {
    const total = run.items.length;
    const right = run.res.filter(r => r && r.ok).length;
    const pct = Math.round(right / total * 100);
    const stampTxt = pct >= 90 ? '참 잘했어요!' : pct >= 70 ? '수고했어요!' : '끝까지 했어요!';
    let starLine = '', againLabel = '이 학습지 다시 풀기 (새 문제)';
    if (run.mode === 'sheet') {
      const prev = P.sheets[run.id];
      const runs = sheetRuns(prev) + 1;
      P.sheets[run.id] = { best: Math.max(prev ? prev.best : 0, pct), n: total, at: Date.now(), runs: runs };
      P.xp = (P.xp || 0) + 20;
      if (pct >= 80) P.stamps = (P.stamps || 0) + 1;
      saveP();
      const stars = Math.min(3, runs);
      starLine = '<p class="starrow"><span class="stars big">' + starTxt(stars) + '</span> ' +
        (runs >= 3 ? '★★★ 마스터! 이 장을 ' + runs + '번 완주했어요'
          : runs === 1 ? '★1 완료 — 다음엔 ★★2 응용 문제가 나와요'
          : '★★2 완료 — 다음엔 ★★★3 함정 문제가 나와요') + '</p>';
      againLabel = '이 학습지 다시 풀기 (' + starTxt(Math.min(3, runs + 1)) + ' 새 문제)';
    } else {
      P.xp = (P.xp || 0) + 10; saveP();
    }
    const wrongTags = Array.from(new Set(run.res.filter(r => r && !r.ok).map(r => r.tag)));
    const weakTxt = wrongTags.length ? '틀린 규칙: ' + wrongTags.map(t => '<b>' + esc(TAGKO(t)) + '</b>').join(', ') : '틀린 규칙이 없어요!';

    $('#view-sheet').innerHTML =
      '<div class="sheetwrap"><div class="paper result">' +
        '<div class="stamp"><div class="ring"><span>도장 쾅!<br>' + today().slice(5).replace('-', '.') + '</span><b>' + stampTxt + '</b></div></div>' +
        '<h2>' + total + '문제 중 ' + right + '문제 정답</h2>' +
        '<div class="score">' + pct + '<small>%</small></div>' +
        starLine +
        '<p class="note">' + weakTxt + '</p>' +
        (run.mode === 'clinic' ? '<p class="note">' + (pct >= 100 ? '🎓 오늘은 이 규칙, 완벽해요!' : '틀린 문제는 다시 클리닉으로 나와요.') + '</p>' : '') +
        '<div class="acts">' +
          (wrongTags.length ? '<button class="btn red" id="reclinic">🩺 틀린 규칙만 다시 풀기</button>' : '') +
          '<button class="btn" id="again">' + againLabel + '</button>' +
          '<button class="btn ghost" id="printBtn">🖨️ 이 학습지 인쇄하기</button>' +
          '<button class="btn ghost" id="homeBtn">홈으로</button>' +
        '</div>' +
      '</div></div>';
    confetti(pct >= 80 ? 26 : 12);
    if (pct >= 80) speak('Great job!', 0.95);

    $('#again').addEventListener('click', () => {
      if (run.mode === 'sheet') startSheet(run.id);
      else startClinic(run.focusTag || null);
    });
    $('#homeBtn').addEventListener('click', () => go('home'));
    $('#printBtn').addEventListener('click', () => printRun());
    const rc = $('#reclinic');
    if (rc) rc.addEventListener('click', () => startClinic(wrongTags[0]));
    updateChrome();
  }

  function confetti(n) {
    const colors = ['#c9463f', '#c4781c', '#2f7d52', '#2f64b8', '#7c5aa6'];
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'confetti';
      d.style.left = (20 + Math.random() * 60) + 'vw';
      d.style.top = (30 + Math.random() * 20) + 'vh';
      d.style.background = colors[i % colors.length];
      d.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      d.style.transition = 'transform .9s ease-out, opacity .9s ease-out';
      document.body.appendChild(d);
      requestAnimationFrame(() => {
        d.style.transform = 'translate(' + ((Math.random() - .5) * 160) + 'px,' + (120 + Math.random() * 140) + 'px) rotate(' + (Math.random() * 720) + 'deg)';
        d.style.opacity = '0';
      });
      setTimeout(() => d.remove(), 1100);
    }
  }

  /* 오답노트 미리보기 문장 */
  function previewOf(note) {
    try {
      const q = GW.buildQ(note.g, note.kind, note.seed != null ? note.seed : (GW.hash(note.text) % 900000) + 5);
      if (q) {
        if (q.kind === 'match') return q.pairs.map(p => p.l + ' → ' + p.r).join('   ·   ');
        if (q.kind === 'order') return q.tokens.map(t => t.t).join(' ');
        if (q.kind === 'mc') return q.stem.replace('___', '（' + q.choices[q.answer] + '）');
        if (q.kind === 'fix') return q.broken + '  →  ' + q.fixed;
      }
    } catch (e) {}
    return note.text || '';
  }

  /* ---------- 오답노트 ---------- */
  function renderNotes() {
    const allTags = Object.keys(P.tags).map(t => ({ tag: t, rec: P.tags[t] }));
    const active = allTags.filter(w => w.rec.repair && !w.rec.mastered)
      .sort((a, b) => (b.rec.streak - a.rec.streak) || (b.rec.last - a.rec.last));
    const done = allTags.filter(w => w.rec.mastered).sort((a, b) => b.rec.last - a.rec.last);
    const header = '<div class="paper note-head"><h2>🩺 오답노트 · 약점 클리닉</h2>' +
      '<p>틀린 규칙은 <b>3번 연속</b> 맞힐 때까지 비슷한 문제로 다시 나와요. 틀리면 연속은 0으로 돌아가요.</p>' +
      '<div class="row" style="display:flex;gap:8px;margin-top:12px">' +
      '<div class="stat"><b>' + active.length + '</b><span>정복 중</span></div>' +
      '<div class="stat"><b>' + done.length + '</b><span>정복 완료</span></div>' +
      '<div class="stat"><b>' + (P.solved ? Math.round(P.correct / P.solved * 100) : 0) + '%</b><span>전체 정답률</span></div>' +
      '</div></div>';

    const card = (w, mastered) => {
      const n = w.rec.streak || 0;
      const note = P.notes[w.tag];
      return '<div class="tagcard ' + (mastered ? 'mastered-tag' : '') + '">' +
        '<div class="top"><b>' + esc(TAGKO(w.tag)) + '</b>' +
        '<span class="chip" style="font-size:10px">Step ' + (GW.TAGS[w.tag] ? GW.TAGS[w.tag].step : '-') + '</span>' +
        '<span class="pips">' + [0, 1, 2].map(i => '<i class="' + (i < n ? 'on' : '') + '"></i>').join('') + '</span></div>' +
        (note ? '<p class="qprev">' + esc(previewOf(note)) + '</p>' : '') +
        '<div class="foot"><small>' + (mastered ? '🎓 ' + n + '/3 정복 완료' : '🔥 ' + n + '/3 — ' + (3 - n) + '번 연속 맞히면 정복') + '</small>' +
        '<button class="btn ' + (mastered ? 'ghost' : '') + '" data-clinic="' + w.tag + '">' + (mastered ? '복습' : '다시 풀기') + '</button></div>' +
        '</div>';
    };

    $('#view-notes').innerHTML = header +
      '<div class="sec-title"><span class="em">📌</span> 정복 중인 규칙</div>' +
      '<div class="paper">' + (active.length ? active.map(w => card(w, false)).join('') :
        '<div class="empty"><span class="em">🌱</span><b>아직 정복 중인 규칙이 없어요.</b><br>학습지를 풀다 틀리면 여기에 자동으로 쌓여요.</div>') + '</div>' +
      (active.length ? '<div style="margin-top:10px"><button class="btn" id="mixClinic">🔥 약점 집중 학습지 시작 (' + qCount() + '문제)</button></div>' : '') +
      '<div class="sec-title"><span class="em">🎓</span> 정복한 규칙</div>' +
      '<div class="paper">' + (done.length ? done.map(w => card(w, true)).join('') :
        '<div class="empty"><span class="em">🏅</span><b>아직 없어요.</b><br>3번 연속 맞히면 여기로 졸업해요.</div>') + '</div>' +
      '<div style="height:20px"></div>';

    $$('#view-notes [data-clinic]').forEach(b => b.addEventListener('click', () => startClinic(b.dataset.clinic)));
    const mc = $('#mixClinic'); if (mc) mc.addEventListener('click', () => startClinic(null));
  }

  /* ---------- 관리 ---------- */
  function renderManage() {
    $('#view-manage').innerHTML =
      '<div class="sec-title"><span class="em">⚙️</span> 관리 · 보호자</div>' +
      '<div class="paper mng">' +
        '<button class="mrow" id="mProf"><span class="ic">👥</span><span class="tx"><b>프로필 바꾸기</b><small>지금 ' + PROFILES[CFG.profile].emoji + ' ' + esc(profName(CFG.profile)) + '</small></span><span class="ar">›</span></button>' +
        '<button class="mrow" id="mSound"><span class="ic">🔊</span><span class="tx"><b>소리 · 영어 읽어주기</b><small>' + (CFG.sound ? '켜짐' : '꺼짐') + '</small></span><span class="ar">' + (CFG.sound ? 'ON' : 'OFF') + '</span></button>' +
        '<button class="mrow" id="mAuto"><span class="ic">🐣</span><span class="tx"><b>Step 0 자동 읽기</b><small>' + (CFG.autoTts ? '문제가 뜨면 자동으로 읽어요' : '직접 🔊를 눌러야 읽어요') + '</small></span><span class="ar">' + (CFG.autoTts ? 'ON' : 'OFF') + '</span></button>' +
        '<button class="mrow" id="mTheme"><span class="ic">🎨</span><span class="tx"><b>라이트 / 다크</b><small>지금 ' + (CFG.theme === 'dark' ? '다크' : '라이트') + '</small></span><span class="ar">' + (CFG.theme === 'dark' ? '🌙' : '☀️') + '</span></button>' +
      '</div>' +
      '<div class="sec-title"><span class="em">💾</span> 기록</div>' +
      '<div class="paper mng">' +
        '<button class="mrow" id="mCloud"><span class="ic">☁️</span><span class="tx"><b>가족 클라우드 (0623)</b><small>' + esc(cloudStatusText()) + '</small></span><span class="ar">' + (CL.state === 'ok' ? 'ON' : CL.state === 'error' || CL.state === 'offline' ? '—' : '…') + '</span></button>' +
        '<button class="mrow" id="mBackup"><span class="ic">📤</span><span class="tx"><b>JSON 백업</b><small>모든 프로필의 진도·오답노트를 파일로 저장</small></span><span class="ar">›</span></button>' +
        '<button class="mrow" id="mRestore"><span class="ic">📥</span><span class="tx"><b>백업 복원</b><small>보호자 PIN이 필요해요</small></span><span class="ar">›</span></button>' +
        '<button class="mrow" id="mPrintNote"><span class="ic">🖨️</span><span class="tx"><b>오답노트 인쇄</b><small>지금까지 틀린 문제를 A4 문제지로</small></span><span class="ar">›</span></button>' +
      '</div>' +
      '<div class="sec-title"><span class="em">🔐</span> 보호자</div>' +
      '<div class="paper mng">' +
        '<button class="mrow" id="mPin"><span class="ic">🔑</span><span class="tx"><b>보호자 PIN 바꾸기</b><small>초기화·복원에 쓰는 4자리</small></span><span class="ar">›</span></button>' +
        '<button class="mrow" id="mReset"><span class="ic">🧹</span><span class="tx"><b>이 프로필 기록 초기화</b><small>진도·XP·오답노트를 지워요</small></span><span class="ar">›</span></button>' +
      '</div>' +
      '<p style="text-align:center;font-size:11px;color:var(--ink-3);margin:22px 0 8px">영어 문법 학습지 · Grammar Worksheet<br>기록은 이 기기에도 저장되고, 가족 클라우드(0623)와 자동으로 맞춰져요.</p>';

    $('#mProf').addEventListener('click', openProfilePicker);
    $('#mCloud').addEventListener('click', () => {
      cloudSet('syncing'); renderManage();
      cloudSync({ quiet: false }).then(r => {
        renderManage();
        toast(r === 'error' ? '☁️ 클라우드에 연결하지 못했어요 — 이 기기에는 그대로 저장됐어요' : r === 'offline' ? '오프라인 — 이 기기에 저장하고 있어요' : '☁️ 가족 클라우드(0623)와 맞췄어요');
      });
    });
    $('#mSound').addEventListener('click', () => { CFG.sound = !CFG.sound; saveCfg(); renderManage(); });
    $('#mAuto').addEventListener('click', () => { CFG.autoTts = !CFG.autoTts; saveCfg(); renderManage(); });
    $('#mTheme').addEventListener('click', toggleTheme);
    $('#mBackup').addEventListener('click', backup);
    $('#mRestore').addEventListener('click', () => askPin('백업 복원', '보호자 PIN을 입력해 주세요.', '확인', restore));
    $('#mPrintNote').addEventListener('click', printNotes);
    $('#mPin').addEventListener('click', changePinFlow);
    $('#mReset').addEventListener('click', () => askPin('기록 초기화', '이 프로필의 진도·XP·오답노트를 모두 지워요. 되돌릴 수 없어요.', '지우기', () => {
      P = blankProfile(); P.resetAt = Date.now(); P.updatedAt = Date.now(); saveJSON(P_KEY + CFG.profile, P); cloudTouch(); go('home'); toast('기록을 지웠어요');
    }));
  }

  function toggleTheme() {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    CFG.theme = next; saveCfg();
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#20232a' : '#fffdf7');
    updateChrome();
    if (view === 'manage') renderManage();
  }

  function backup() {
    const all = { app: 'grammar-worksheet', v: 1, at: new Date().toISOString(), cfg: CFG, data: {} };
    Object.keys(PROFILES).forEach(k => { all.data[k] = loadJSON(P_KEY + k, null); });
    const blob = new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'grammar-worksheet-backup-' + today() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('📤 백업 파일을 내려받았어요');
  }

  function restore() {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'application/json,.json';
    inp.addEventListener('change', () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const obj = JSON.parse(rd.result);
          if (!obj || !obj.data) throw new Error('bad');
          Object.keys(obj.data).forEach(k => { if (obj.data[k]) saveJSON(P_KEY + k, obj.data[k]); });
          if (obj.cfg) { CFG = Object.assign(CFG, obj.cfg); saveCfg(); }
          Object.keys(PROFILES).forEach(k => { const v = loadJSON(P_KEY + k, null); if (v) { v.updatedAt = Date.now(); saveJSON(P_KEY + k, v); } });
          cloudTouch();
          loadProfile(); go('home'); toast('📥 복원 완료!');
        } catch (e) { toast('복원할 수 없는 파일이에요'); }
      };
      rd.readAsText(f);
    });
    inp.click();
  }

  function changePinFlow() {
    askPin('PIN 확인', '지금 쓰는 보호자 PIN을 입력해 주세요.', '다음', () => {
      openModal('<h3>새 PIN 정하기</h3><p class="mdesc">아이가 모르는 4자리 숫자로 정해 주세요.</p>' +
        '<div class="pinbox">' + [0, 1, 2, 3].map(i => '<input inputmode="numeric" maxlength="1" type="password" data-pin2="' + i + '">').join('') + '</div>' +
        '<p class="pinerr" id="pinerr2"></p>' +
        '<div class="acts"><button class="btn" id="pin2ok">저장</button><button class="btn ghost" data-close>취소</button></div>');
      const ins = $$('#modal [data-pin2]');
      ins[0].focus();
      ins.forEach((x, i) => x.addEventListener('input', () => { x.value = x.value.replace(/\D/g, '').slice(0, 1); if (x.value && ins[i + 1]) ins[i + 1].focus(); }));
      $('#pin2ok').addEventListener('click', () => {
        const v = ins.map(x => x.value).join('');
        if (v.length !== 4) { $('#pinerr2').textContent = '4자리를 모두 입력해 주세요.'; return; }
        CFG.pin = v; saveCfg(); closeModal(); toast('🔑 PIN을 바꿨어요');
      });
    });
  }

  /* ---------- 인쇄 ---------- */
  function printHTML(sheets) {
    const out = sheets.map(sh => {
      const qs = sh.items.map((q, i) => printQ(q, i)).join('');
      const key = sh.items.map((q, i) => '<span style="margin-right:10px">' + (i + 1) + '. ' + esc(answerText(q)) + '</span>').join('');
      return '<section class="p-sheet"><div class="p-head"><h1>' + esc(sh.title) + '</h1>' +
        '<div class="p-name">이름 ____________  날짜 ____________  (' + sh.items.length + '문제)</div></div>' +
        qs + '<div class="p-key"><b>부모님 확인용 정답</b><br>' + key + '</div></section>';
    }).join('');
    $('#printArea').innerHTML = out;
  }
  function printQ(q, i) {
    let body = '';
    if (q.kind === 'mc') {
      body = '<div class="body en">' + esc(q.stem.replace('___', '（　　　　）')) + '</div>' +
        '<div class="opts">' + q.choices.map((c, k) => '①②③④'.charAt(k) + ' ' + esc(c)).join('　　') + '</div>';
    } else if (q.kind === 'ox') {
      body = '<div class="body en">' + esc(q.sentence) + '</div><div class="opts">（  O  /  X  ）</div>';
    } else if (q.kind === 'fix') {
      body = '<div class="body en">' + q.words.map(w => esc(w.t)).join('　') + '</div><div class="opts">틀린 단어에 동그라미하고, 바르게 고쳐 쓰세요: ______</div>';
    } else if (q.kind === 'order') {
      body = (q.ctx ? '<div class="body en" style="font-size:12px;color:#444">' + esc(q.ctx) + '</div>' : '') +
        '<div class="body en">' + q.display.map((ix, k) => '(' + (k + 1) + ') ' + esc(q.tokens[ix].t)).join('　') + '</div>' +
        '<div class="opts">번호를 순서대로 쓰세요: ______________________</div>';
    } else {
      body = '<div class="body en" style="display:flex;gap:20px"><div>' +
        q.pairs.map((p, k) => (k + 1) + '. ' + esc(p.l)).join('<br>') + '</div><div>' +
        q.rightOrder.map((j, k) => String.fromCharCode(65 + k) + '. ' + esc(q.pairs[j].r)).join('<br>') + '</div></div>';
    }
    return '<div class="p-q"><div class="no">' + (i + 1) + '. ' + esc(q.ask) + '</div>' + body + '</div>';
  }
  function answerText(q) {
    if (q.kind === 'mc') return q.choices[q.answer];
    if (q.kind === 'ox') return q.answer ? 'O' : 'X';
    if (q.kind === 'fix') return q.words[q.answer].t + ' → ' + q.to;
    if (q.kind === 'order') return q.tokens.map(t => t.t).join(' ');
    if (q.kind === 'match') return q.pairs.map(p => p.l + ' ↔ ' + p.r).join(' / ');
    return '';
  }
  function printRun() {
    if (!run) return;
    printHTML([{ title: run.title, items: run.items }]);
    setTimeout(() => window.print(), 120);
  }
  function printNotes() {
    const tags = Object.keys(P.notes);
    if (!tags.length) { toast('인쇄할 오답이 없어요'); return; }
    const items = tags.map(t => {
      const n = P.notes[t];
      const q = GW.buildQ(n.g, n.kind, n.seed != null ? n.seed : (GW.hash(n.text) % 900000) + 3) || null;
      return q || null;
    }).filter(Boolean);
    if (!items.length) { toast('인쇄할 오답이 없어요'); return; }
    printHTML([{ title: '오답노트 다시 풀기', items: items }]);
    setTimeout(() => window.print(), 120);
  }

  /* ---------- 시작 ---------- */
  function boot() {
    document.documentElement.setAttribute('data-theme', CFG.theme || 'light');
    loadProfile();
    $('#brandBtn').addEventListener('click', () => go('home'));
    $('#profileChip').addEventListener('click', openProfilePicker);
    $('#themeBtn').addEventListener('click', toggleTheme);
    go('home');
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    }
    /* ☁️ 가족 클라우드 — 시작할 때 한 번 받아 합치고, 다시 화면에 띄울 때·탭을 닫을 때 한 번 더 맞춘다 */
    setTimeout(() => cloudSync({ quiet: false }), 400);
    let lastVis = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      if (Date.now() - lastVis < 60000) return;
      lastVis = Date.now();
      cloudSync({ quiet: true });
    });
    window.addEventListener('pagehide', () => {
      if (!cloudTimer) return;
      clearTimeout(cloudTimer); cloudTimer = null;
      cloudSync({ quiet: true });
    });
    window.addEventListener('online', () => cloudSync({ quiet: true }));
  }
  boot();

  /* 테스트·디버그용 */
  window.__GW = { get run() { return run; }, get P() { return P; }, CFG: () => CFG, startSheet, startClinic, go, printRun, printNotes, printHTML, renderHome, renderNotes,
    cloud: { sync: cloudSync, status: () => CL, doc: cloudLocalDoc, merge: cloudMergeProf, code: CLOUD.code } };
})();

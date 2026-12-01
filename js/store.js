/* ============================================================
   讀書航空 — 資料儲存、統計、備份
   ============================================================ */
(function () {
  const SA = (window.SA = window.SA || {});
  const KEY = 'studyair.v2';
  const DAY = 86400000;

  SA.DEFAULT_SETTINGS = {
    serviceEvery: 50,   // 每幾分鐘問一次要不要休息（0 = 不提醒）
    breakMin: 10,       // 休息幾分鐘
    noise: true, noiseVol: 0.35,
    announce: true, chime: true, notify: true, wakeLock: true,
  };

  function blank() {
    return {
      version: 2,
      current: null,          // 飛行中的航班
      flights: [],            // 完成的航班
      manual: [],             // 手動補登
      daily: {},              // { 'YYYY-MM-DD': 讀書毫秒 }
      settings: { ...SA.DEFAULT_SETTINGS },
      prefs: { min: '', max: '', regions: [], preferNew: false },
      meta: { lastExportAt: 0, exportFlightCount: 0, firstDataAt: 0, backupSnoozeUntil: 0,
              achieved: {}, pendingReview: null },
    };
  }

  const pad2 = n => String(n).padStart(2, '0');
  SA.dateKey = ts => { const d = new Date(ts); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  SA.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function readJSON(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }

  /* 從第一版（單一檔案版）搬資料 */
  function migrateV1(s) {
    const log = readJSON('studyair.log');
    const cur = readJSON('studyair.current');
    if (Array.isArray(log)) {
      for (const e of log) {
        const ms = e.h * 3600000;
        s.flights.push({ id: SA.uid(), code: e.code, h: e.h, flightNo: e.flightNo, task: '',
          startedAt: e.completedAt - ms, completedAt: e.completedAt, segments: 1, rating: null, note: '' });
        const k = SA.dateKey(e.completedAt);
        s.daily[k] = (s.daily[k] || 0) + ms;
        s.meta.firstDataAt = s.meta.firstDataAt || e.completedAt;
      }
    }
    if (cur && SA.ROUTE[cur.code]) {
      const now = Date.now();
      const left = cur.status === 'running' ? Math.max(0, cur.endAt - now) : cur.remainingMs;
      s.current = newFlight(SA.ROUTE[cur.code], cur.flightNo, '', now);
      s.current.studiedMs = Math.max(0, cur.durationMs - left);
      s.current.state = cur.status === 'running' ? 'running' : 'paused';
      s.current.runStart = now;
    }
  }

  /* ret = true 表示回程（目的地 → 台北） */
  function newFlight(route, flightNo, task, now, ret = false) {
    return {
      id: SA.uid(), code: route.code, h: route.h, flightNo, task, ret,
      durationMs: route.h * 3600000, studiedMs: 0,
      state: 'running', runStart: now, startedAt: now, lastSeen: now,
      segment: 1, serviceAnchor: 0, servicePrompt: false,
      breakStartedAt: 0, breakEndAt: 0, breakDoneNotified: false, gap: null,
    };
  }
  SA.newFlight = newFlight;

  SA.load = function () {
    let s = readJSON(KEY);
    if (!s || s.version !== 2) { s = blank(); migrateV1(s); }
    const b = blank();
    s.settings = { ...b.settings, ...s.settings };
    s.prefs = { ...b.prefs, ...s.prefs };
    s.meta = { ...b.meta, ...s.meta };
    return s;
  };
  SA.save = function (s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  SA.STORE_KEY = KEY;

  /* 把一段讀書時間（from~to）記到每一天（跨午夜會拆開） */
  SA.addStudy = function (s, from, to) {
    if (!(to > from)) return;
    let t = from;
    while (t < to) {
      const d = new Date(t); d.setHours(24, 0, 0, 0);
      const end = Math.min(to, d.getTime());
      const k = SA.dateKey(t);
      s.daily[k] = (s.daily[k] || 0) + (end - t);
      t = end;
    }
    if (!s.meta.firstDataAt) s.meta.firstDataAt = from;
  };

  /* ---------- 統計 ---------- */
  SA.stats = function (s, liveMs = 0) {
    const daily = { ...s.daily };
    if (liveMs > 0) { const k = SA.dateKey(Date.now()); daily[k] = (daily[k] || 0) + liveMs; }
    const totalMs = Object.values(daily).reduce((a, b) => a + b, 0);
    const days = Object.keys(daily).filter(k => daily[k] >= 60000).sort();

    // 連續天數
    let longest = 0, run = 0, prev = null;
    for (const k of days) {
      const t = new Date(k + 'T00:00:00').getTime();
      run = prev !== null && Math.round((t - prev) / DAY) === 1 ? run + 1 : 1;
      longest = Math.max(longest, run); prev = t;
    }
    let streak = 0;
    const has = new Set(days);
    const cur = new Date(); cur.setHours(0, 0, 0, 0);
    if (!has.has(SA.dateKey(cur.getTime()))) cur.setDate(cur.getDate() - 1);
    while (has.has(SA.dateKey(cur.getTime()))) { streak++; cur.setDate(cur.getDate() - 1); }

    const visited = new Set(), counts = {}, regions = new Set();
    let miles = 0, longHaul = 0, fiveStars = 0;
    for (const f of s.flights) {
      const r = SA.ROUTE[f.code]; if (!r) continue;
      visited.add(f.code); counts[f.code] = (counts[f.code] || 0) + 1; regions.add(r.region);
      miles += r.miles; if (r.h >= 8) longHaul++; if (f.rating === 5) fiveStars++;
    }
    const japanCities = [...visited].filter(c => SA.ROUTE[c].region === '日本').length;
    const countries = new Set([...visited].map(c => SA.ROUTE[c].country)).size;
    const maxDayH = Math.max(0, ...Object.values(daily)) / 3600000;

    // 本週（週一開始）
    const wk = new Date(); wk.setHours(0, 0, 0, 0); wk.setDate(wk.getDate() - ((wk.getDay() + 6) % 7));
    let weekMs = 0;
    for (const [k, v] of Object.entries(daily)) if (new Date(k + 'T00:00:00') >= wk) weekMs += v;

    return { daily, totalMs, totalH: totalMs / 3600000, streak, longestStreak: longest,
      completed: s.flights.length, visited, counts, regions, miles, longHaul, fiveStars,
      japanCities, countries, maxDayH, weekMs, todayMs: daily[SA.dateKey(Date.now())] || 0 };
  };

  SA.tierOf = function (miles) {
    let i = 0;
    SA.TIERS.forEach((t, j) => { if (miles >= t.miles) i = j; });
    return { tier: SA.TIERS[i], next: SA.TIERS[i + 1] || null, index: i };
  };

  /* 檢查新解鎖的成就，回傳新解鎖清單 */
  SA.checkAchievements = function (s) {
    const st = SA.stats(s);
    const fresh = [];
    for (const a of SA.ACHIEVEMENTS) {
      if (!s.meta.achieved[a.id] && a.check(st)) { s.meta.achieved[a.id] = Date.now(); fresh.push(a); }
    }
    return fresh;
  };

  /* ---------- 備份 ---------- */
  SA.needsBackup = function (s) {
    const now = Date.now();
    const hasData = s.flights.length || s.manual.length;
    if (!hasData || now < s.meta.backupSnoozeUntil) return false;
    const since = s.flights.length - s.meta.exportFlightCount;
    const base = Math.max(s.meta.lastExportAt, s.meta.firstDataAt || now);
    return since >= 5 || now - base > 7 * DAY;
  };

  SA.exportData = function (s) {
    s.meta.lastExportAt = Date.now();
    s.meta.exportFlightCount = s.flights.length;
    const blob = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `讀書航空備份-${SA.dateKey(Date.now())}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  SA.parseImport = function (text) {
    const d = JSON.parse(text);
    if (!d || d.version !== 2 || !Array.isArray(d.flights) || typeof d.daily !== 'object')
      throw new Error('這不是讀書航空的備份檔');
    const b = blank();
    return { ...b, ...d, settings: { ...b.settings, ...d.settings }, prefs: { ...b.prefs, ...d.prefs },
      meta: { ...b.meta, ...d.meta }, manual: d.manual || [] };
  };
  SA.blank = blank;
})();

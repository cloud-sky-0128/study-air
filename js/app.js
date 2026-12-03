/* ============================================================
   讀書航空 — 主程式
   ============================================================ */
(function () {
  const SA = window.SA;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const pad2 = n => String(n).padStart(2, '0');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  SA.hText = h => {
    const H = Math.floor(h + 1e-9), M = Math.round((h - H) * 60);
    return [H ? H + ' 小時' : '', M ? M + ' 分' : ''].filter(Boolean).join(' ') || '0 分';
  };
  const hClock = h => `${pad2(Math.floor(h))}:${h % 1 ? '30' : '00'}`;
  const fmtMs = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 3600)}:${pad2(Math.floor(s / 60) % 60)}:${pad2(s % 60)}`; };
  const fmtMS = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`; };
  const fmtClock = t => { const d = new Date(t); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
  const fmtDate = t => { const d = new Date(t); return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`; };
  const hrs = ms => { const v = ms / 3600000; return v >= 10 ? Math.round(v) : Math.round(v * 10) / 10; };

  let S = SA.load();
  let view = 'fly';
  let drawn = null, flapping = false, flapTimer = null;
  let lastTick = Date.now(), lastPersist = 0;
  let active = true;
  let stampAnimId = null;
  let flightKey = '';
  let logLimit = 30;
  let heatSel = null;
  const TAB_ID = SA.uid();
  const LOCK = 'studyair.tab';
  const GAP_MS = 5 * 60000;
  const PAUSE_REMIND_MS = 15 * 60000;
  const LAST_STRETCH_MS = 10 * 60000;   // 快抵達的最後 10 分鐘不再問要不要休息

  function persist() { if (!active) return; if (S.current) S.current.lastSeen = Date.now(); SA.save(S); lastPersist = Date.now(); }

  /* ================= 通知 / 提示 ================= */
  function toast(msg, ms = 3200) {
    const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
    $('#toasts').appendChild(el); setTimeout(() => el.remove(), ms);
  }
  function askNotify() {
    if (S.settings.notify && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  }
  function notify(title, body, onlyHidden = false) {
    if (!S.settings.notify || (onlyHidden && document.visibilityState === 'visible')) return;
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body }); } catch {}
  }
  function showModal(html) { $('#modalBox').innerHTML = html; $('#modal').classList.add('show'); }
  function closeModal() { $('#modal').classList.remove('show'); $('#modalBox').innerHTML = ''; }

  /* ================= 時區 ================= */
  function tzMinutes(tz, at) {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(at);
    const g = t => +p.find(x => x.type === t).value;
    return Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute')) / 60000;
  }
  function localInfo(r, at) {
    const diff = (tzMinutes(r.tz, at) - tzMinutes('Asia/Taipei', at)) / 60;
    const time = new Intl.DateTimeFormat('zh-TW', { timeZone: r.tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at);
    const hh = +time.slice(0, 2), mm = +time.slice(3, 5);
    const spoken = `${hh < 5 ? '凌晨' : hh < 12 ? '上午' : hh < 13 ? '中午' : hh < 18 ? '下午' : '晚上'}${hh % 12 === 0 ? 12 : hh % 12}點${mm ? mm + '分' : '整'}`;
    const d = Math.abs(diff);
    const diffText = diff === 0 ? '與台灣同時間' : `比台灣${diff > 0 ? '快' : '慢'} ${d} 小時`;
    return { time, spoken, diffText };
  }

  /* 航段資訊：去程 TPE → 目的地，回程 目的地 → TPE */
  function leg(f) {
    const r = SA.ROUTE[f.code], O = SA.ORIGIN;
    return f.ret
      ? { from: r.code, fromCity: r.city, to: O.code, toCity: '台北桃園', toShort: '台北', dest: { tz: O.tz }, r }
      : { from: O.code, fromCity: O.city, to: r.code, toCity: r.city, toShort: r.city, dest: r, r };
  }
  SA.leg = leg;

  /* ================= 計時引擎 ================= */
  const C = () => S.current;
  const studied = (c = C(), now = Date.now()) => c.studiedMs + (c.state === 'running' ? Math.max(0, now - c.runStart) : 0);
  function commit(now = Date.now()) {
    const c = C();
    if (c && c.state === 'running' && now > c.runStart) {
      SA.addStudy(S, c.runStart, now); c.studiedMs += now - c.runStart; c.runStart = now;
    }
  }

  function tick() {
    if (!active) return;
    const now = Date.now(), c = C();
    // 裝置時間被往回調（起飛時間跑到未來）：從現在重新起算，不讓進度變負的
    if (c && c.state === 'running' && now < c.runStart) { c.runStart = now; persist(); }
    if (c && c.pausedAt > now) c.pausedAt = now;
    if (c && c.state === 'running') {
      const doneAt = c.runStart + (c.durationMs - c.studiedMs);
      const since = Math.max(lastTick, c.runStart);
      if (now - since > GAP_MS && !c.gap) {
        if (doneAt <= since) finishAt(doneAt);
        else { commit(since); c.state = 'paused'; c.gap = { from: since, to: now }; persist(); syncAmbience(); showGapModal(); }
      } else if (now >= doneAt) {
        finishAt(doneAt);
      } else if (S.settings.serviceEvery > 0 && !c.servicePrompt && doneAt - now > LAST_STRETCH_MS &&
                 studied(c, now) - c.serviceAnchor >= S.settings.serviceEvery * 60000) {
        c.servicePrompt = true; persist();
        if (S.settings.chime) SA.audio.soft();
        notify('☕ 機上服務時間', `你已經連續讀了 ${S.settings.serviceEvery} 分鐘，要休息一下嗎？`, true);
      }
    }
    if (c && c.state === 'paused' && !c.gap && c.pausedAt && !c.pauseReminded && now - c.pausedAt >= PAUSE_REMIND_MS) {
      c.pauseReminded = true; persist();
      if (S.settings.chime) SA.audio.soft();
      notify('⏸ 航班還在暫停中', '已經暫停 15 分鐘了，準備好就繼續飛行吧', true);
      toast('⏸ 已經暫停 15 分鐘了，記得回來繼續飛行喔', 6000);
    }
    if (c && c.state === 'break' && now >= c.breakEndAt && !c.breakDoneNotified) {
      c.breakDoneNotified = true; persist();
      if (S.settings.chime) SA.audio.chime();
      notify('☕ 休息時間到了', '準備好就回座位，繼續飛行吧', true);
    }
    lastTick = now;
    if (c && now - lastPersist > 5000) persist();   // 飛行中每 5 秒存一次（離開偵測用）
    renderLive();
  }

  function takeoff() {
    if (!drawn || C()) return;
    const r = SA.ROUTE[drawn.code], now = Date.now();
    const task = $('#taskInput').value.trim();
    S.current = SA.newFlight(r, drawn.flightNo, task, now);
    lastTick = now; persist();
    askNotify();
    if (S.settings.chime) SA.audio.chime();
    if (S.settings.announce) SA.audio.speak(`各位旅客您好，歡迎搭乘讀書航空 ${[...drawn.flightNo].join(' ')} 班機。本班機由台北飛往${r.city}，預計飛行時間${SA.hText(r.h)}。請繫好安全帶，祝您專注愉快。`);
    resetBoard(); syncAmbience(); renderFly();
  }
  function pause() {
    const c = C(); if (!c || c.state !== 'running') return;
    commit(); c.state = 'paused'; c.pausedAt = Date.now(); c.pauseReminded = false;
    persist(); syncAmbience(); renderFly();
  }
  /* 暫停（或離開）超過一次休息的長度，就當作已經休息過，機上服務重新計算 */
  const restMs = () => S.settings.breakMin * 60000;
  function resetService(c) { c.serviceAnchor = c.studiedMs; c.servicePrompt = false; }
  function resume() {
    const c = C(); if (!c) return;
    const now = Date.now();
    if (c.state === 'break' || c.state === 'overnight') resetService(c);
    if (c.state === 'paused' && c.pausedAt && now - c.pausedAt >= restMs()) {
      resetService(c); toast('☕ 暫停夠久了，當作休息過，機上服務重新計算');
    }
    if (c.state === 'overnight') { c.segment++; toast(`🛫 第 ${c.segment} 段航程起飛`); }
    c.state = 'running'; c.runStart = now; c.gap = null; c.pausedAt = 0;
    lastTick = now; persist(); syncAmbience(); renderFly();
  }
  function takeBreak() {
    const c = C(); if (!c) return;
    commit(); const now = Date.now();
    c.state = 'break'; c.servicePrompt = false;
    c.breakEndAt = now + S.settings.breakMin * 60000; c.breakDoneNotified = false;
    persist(); syncAmbience(); renderFly();
  }
  function skipService() { const c = C(); c.serviceAnchor = studied(c); c.servicePrompt = false; persist(); renderFly(); }
  function overnight() {
    const c = C(); if (!c || c.h < SA.OVERNIGHT_MIN_H) return;
    commit(); c.state = 'overnight'; c.servicePrompt = false; persist(); syncAmbience(); renderFly();
    toast('🌙 已降落過夜，進度已儲存。下次回來繼續飛！');
  }
  function abandon() {
    const c = C(); if (!c) return;
    if (!confirm(`確定要放棄飛往 ${leg(c).toShort} 的航班嗎？\n\n已經讀的時間會算進讀書時數，但不會蓋章、不給里程。`)) return;
    commit(); S.current = null; persist(); exitFocus(); syncAmbience();
    announceAchievements(SA.checkAchievements(S)); persist();
    renderAll();
  }
  function finishAt(t) {
    const c = C();
    if (c.state === 'running') { SA.addStudy(S, c.runStart, t); }
    c.studiedMs = c.durationMs;
    arrive(t);
  }
  function arrive(t) {
    const c = C(), L = leg(c);
    const f = { id: c.id, code: c.code, h: c.h, flightNo: c.flightNo, task: c.task, startedAt: c.startedAt,
      completedAt: t, segments: c.segment, rating: null, note: '', ret: !!c.ret };
    S.flights.push(f); S.current = null; S.meta.pendingReview = f.id;
    persist(); exitFocus(); syncAmbience();
    const li = localInfo(L.dest, new Date());
    if (S.settings.chime) SA.audio.chime();
    if (S.settings.announce) SA.audio.speak(f.ret
      ? `各位旅客，本班機已抵達台北桃園國際機場，現在時間${li.spoken}。歡迎回到台灣，感謝您搭乘讀書航空。`
      : `各位旅客，本班機已抵達${L.toCity}，當地時間${li.spoken}。感謝您搭乘讀書航空，辛苦了。`, 1800);
    notify(`🛬 已抵達 ${L.toShort}`, `完成 ${SA.hText(c.h)} 的專注飛行，辛苦了！`);
    renderAll();
    showArrivalModal(f);
  }

  /* ---------- 離開偵測（電腦休眠 / 關掉網頁） ---------- */
  function showGapModal() {
    const c = C(); if (!c || !c.gap) return;
    const gapMs = c.gap.to - c.gap.from, mins = Math.round(gapMs / 60000);
    const finish = gapMs >= c.durationMs - c.studiedMs;
    const span = mins >= 60 ? `${Math.floor(mins / 60)} 小時 ${mins % 60} 分鐘` : `${mins} 分鐘`;
    showModal(`<div class="emoji">⏸</div><h3>你離開了 ${span}</h3>
      <p>有一段時間沒有偵測到計時（${fmtClock(c.gap.from)} – ${fmtClock(c.gap.to)}），可能是電腦休眠或關掉了網頁。<br>這段時間你有在讀書嗎？</p>
      ${finish ? '<p class="local">如果算進去，這趟航班就會抵達 🛬</p>' : ''}
      <div class="actions"><button class="btn primary" id="gapYes">有，算進去</button><button class="btn ghost" id="gapNo">沒有，不算</button></div>`);
    $('#gapYes').onclick = () => resolveGap(true);
    $('#gapNo').onclick = () => resolveGap(false);
  }
  function resolveGap(count) {
    const c = C(); if (!c || !c.gap) return closeModal();
    const g = c.gap; c.gap = null; closeModal();
    if (count) {
      const add = Math.min(c.durationMs - c.studiedMs, g.to - g.from);
      SA.addStudy(S, g.from, g.from + add); c.studiedMs += add;
      if (c.studiedMs >= c.durationMs) { arrive(g.from + add); return; }
    } else if (g.to - g.from >= restMs()) resetService(c);
    resume();
  }

  /* ---------- 抵達視窗 ---------- */
  function showArrivalModal(f) {
    const L = leg(f), r = L.r, li = localInfo(L.dest, new Date());
    let rating = f.rating || 0;
    showModal(`${f.ret ? '<div class="emoji">🏠</div>' : `<div class="arr-stamp">${SA.stampSVG(f)}</div>`}
      <h3>${f.ret ? '歡迎回到台灣！' : `歡迎抵達 ${esc(r.city)}！`}</h3>
      <div class="local">${f.ret ? `🔁 完成 台北 ⇄ ${esc(r.city)} 來回・台灣時間 <b>${li.time}</b>`
                                  : `🕐 ${esc(r.city)}當地時間 <b>${li.time}</b>（${li.diffText}）`}</div>
      <p>SA${esc(f.flightNo)} 已降落 ${L.to}。<br>你完成了 <b style="color:var(--text)">${SA.hText(f.h)}</b> 的專注飛行，辛苦了！</p>
      ${f.task ? `<p>📖 ${esc(f.task)}</p>` : ''}
      <p style="margin-top:14px;color:var(--text)">這趟的專注程度？</p>
      <div class="rate" id="rate">${[1, 2, 3, 4, 5].map(i => `<button data-v="${i}" aria-label="${i} 顆星">★</button>`).join('')}</div>
      <input id="arrNote" maxlength="80" placeholder="一句心得" value="${esc(f.note)}">
      <div class="actions"><button class="btn primary" id="arrOk">蓋章收下 📮</button><button class="btn ghost" id="arrShare">📤 分享卡片</button></div>
      ${f.ret ? '' : `<div class="return-offer"><p>還想繼續讀嗎？搭回程班機飛回台灣，再專注 <b>${SA.hText(f.h)}</b>，完成來回會得到特別戳章。</p>
        <button class="btn go" id="arrReturn">🔁 搭回程班機</button></div>`}`);
    const paint = () => $$('#rate button').forEach(b => b.classList.toggle('on', +b.dataset.v <= rating));
    $$('#rate button').forEach(b => b.onclick = () => { rating = +b.dataset.v; paint(); });
    paint();
    const saveReview = () => { f.rating = rating || null; f.note = $('#arrNote').value.trim(); };
    const finishReview = () => { saveReview(); S.meta.pendingReview = null; const fresh = SA.checkAchievements(S); persist(); closeModal(); return fresh; };
    $('#arrShare').onclick = () => { saveReview(); persist(); openShare(f); };
    $('#arrOk').onclick = () => {
      const fresh = finishReview();
      stampAnimId = f.id; showView('passport');
      setTimeout(() => { if (S.settings.chime) SA.audio.stamp(); }, 330);
      setTimeout(() => announceAchievements(fresh), 900);
    };
    const rb = $('#arrReturn');
    if (rb) rb.onclick = () => { const fresh = finishReview(); takeReturn(f); setTimeout(() => announceAchievements(fresh), 900); };
  }

  /* 回程班機：目的地 → 台北，時間一樣長，班機號碼 +1 */
  function takeReturn(f) {
    if (C()) return;
    const r = SA.ROUTE[f.code], now = Date.now();
    const n = +f.flightNo, no = String(n >= 999 ? n - 1 : n + 1);
    S.current = SA.newFlight(r, no, f.task, now, true);
    lastTick = now; persist();
    if (S.settings.chime) SA.audio.chime();
    if (S.settings.announce) SA.audio.speak(`各位旅客您好，歡迎搭乘讀書航空 ${[...no].join(' ')} 班機。本班機由${r.city}飛往台北，預計飛行時間${SA.hText(r.h)}。祝您專注愉快。`);
    toast(`🔁 回程班機 SA${no} 起飛，${r.city} → 台北`);
    syncAmbience(); showView('fly');
  }
  function announceAchievements(list) { list.forEach((a, i) => setTimeout(() => toast(`🏅 解鎖成就：${a.icon} ${a.name}`, 4200), i * 700)); }

  /* ---------- 分享卡片 ---------- */
  async function openShare(f) {
    const st = SA.stats(S);
    const blob = await SA.makeShareCard(f, { totalH: hrs(st.totalMs), count: S.flights.indexOf(f) + 1 });
    if (!blob) return toast('產生圖片失敗');
    const url = URL.createObjectURL(blob);
    const file = new File([blob], `讀書航空-${f.code}-${SA.dateKey(f.completedAt)}.png`, { type: 'image/png' });
    const canShare = navigator.canShare && navigator.canShare({ files: [file] });
    $('#shareBox').innerHTML = `<img src="${url}" alt="分享卡片">
      <div class="actions"><button class="btn primary" id="shDl">⬇ 下載圖片</button>${canShare ? '<button class="btn ghost" id="shSh">分享</button>' : ''}<button class="btn ghost" id="shClose">關閉</button></div>`;
    $('#shareModal').classList.add('show');
    $('#shDl').onclick = () => { const a = document.createElement('a'); a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); };
    if (canShare) $('#shSh').onclick = () => navigator.share({ files: [file], title: '讀書航空' }).catch(() => {});
    $('#shClose').onclick = () => { $('#shareModal').classList.remove('show'); URL.revokeObjectURL(url); };
  }

  /* ================= 氛圍：白噪音 / 螢幕常亮 ================= */
  let wakeLock = null;
  function syncAmbience() {
    const c = C();
    const running = active && c && c.state === 'running';
    SA.audio.setNoise(!!(running && S.settings.noise), S.settings.noiseVol);
    const wantWake = active && S.settings.wakeLock && c && (c.state === 'running' || c.state === 'break') && document.visibilityState === 'visible';
    if (wantWake && !wakeLock && navigator.wakeLock) {
      navigator.wakeLock.request('screen').then(l => { wakeLock = l; l.addEventListener('release', () => { wakeLock = null; }); }).catch(() => {});
    } else if (!wantWake && wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
  }
  SA.audio._sync = syncAmbience;

  /* ================= 專注模式 ================= */
  function enterFocus() {
    document.body.classList.add('focus');
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  }
  function exitFocus() {
    document.body.classList.remove('focus');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) document.body.classList.remove('focus'); });
  $('#focusExit').onclick = exitFocus;

  /* ================= 單一分頁 ================= */
  function readLock() { try { return JSON.parse(localStorage.getItem(LOCK)); } catch { return null; } }
  function heartbeat() { if (active) try { localStorage.setItem(LOCK, JSON.stringify({ id: TAB_ID, ts: Date.now() })); } catch {} }
  function setActive(on) {
    active = on; $('#tabLock').hidden = on;
    if (on) {
      S = SA.load(); heartbeat();
      lastTick = S.current ? (S.current.lastSeen || Date.now()) : Date.now();
      renderAll();
    } else { exitFocus(); }
    syncAmbience();
  }
  window.addEventListener('storage', e => {
    if (e.key === LOCK && active) { let l = null; try { l = JSON.parse(e.newValue); } catch {} if (l && l.id !== TAB_ID) setActive(false); }
  });
  window.addEventListener('pagehide', () => {
    if (!active) return; persist();
    const l = readLock(); if (l && l.id === TAB_ID) try { localStorage.removeItem(LOCK); } catch {}
  });
  $('#btnClaim').onclick = () => setActive(true);

  /* ================= 頁面切換 ================= */
  function showView(v) {
    view = v;
    $$('section').forEach(s => s.classList.toggle('show', s.id === 'view-' + v));
    $$('nav button').forEach(b => b.classList.toggle('active', b.dataset.view === v));
    window.scrollTo(0, 0);
    renderAll();
  }
  $$('nav button').forEach(b => b.onclick = () => showView(b.dataset.view));

  function renderAll() {
    renderLive();
    if (view === 'fly') renderFly();
    if (view === 'passport') renderPassport();
    if (view === 'records') renderRecords();
    if (view === 'settings') renderSettings();
  }
  function renderLive() {
    const c = C();
    $('#navDot').hidden = !c;
    const icon = !c ? '' : { running: '✈', paused: '⏸', break: '☕', overnight: '🌙' }[c.state];
    document.title = c ? `${icon} ${fmtMs(c.durationMs - studied(c))} · ${leg(c).toShort}` : '讀書航空 ✈';
    if (view === 'fly') { if (c) renderFlight(); else renderPassEta(); }
  }

  /* ================= 抽航班 ================= */
  function filtered() {
    const p = S.prefs;
    const min = p.min === '' ? -Infinity : +p.min, max = p.max === '' ? Infinity : +p.max;
    return SA.ROUTES.filter(r => r.h >= min && r.h <= max && (!p.regions.length || p.regions.includes(r.region)));
  }
  function visitedSet() { return new Set(S.flights.map(f => f.code)); }

  function initFilters() {
    $('#timeChips').innerHTML = SA.TIME_CHIPS.map(c =>
      `<button class="chip" data-id="${c.id}">${c.label}${c.sub ? `<small>${c.sub}</small>` : ''}</button>`).join('');
    $$('#timeChips .chip').forEach(b => b.onclick = () => {
      const c = SA.TIME_CHIPS.find(x => x.id === b.dataset.id);
      S.prefs.min = c.min ?? ''; S.prefs.max = c.max ?? ''; persist(); renderBoard();
    });
    const opts = ['<option value="">不限</option>'];
    for (let h = 1; h <= 16; h += 0.5) opts.push(`<option value="${h}">${h}</option>`);
    $('#minH').innerHTML = $('#maxH').innerHTML = opts.join('');
    $('#minH').onchange = () => { S.prefs.min = $('#minH').value === '' ? '' : +$('#minH').value; persist(); renderBoard(); };
    $('#maxH').onchange = () => { S.prefs.max = $('#maxH').value === '' ? '' : +$('#maxH').value; persist(); renderBoard(); };
    $('#regionChips').innerHTML = SA.REGIONS.map(r => `<button class="chip" data-r="${r}">${r}</button>`).join('');
    $$('#regionChips .chip').forEach(b => b.onclick = () => {
      const r = b.dataset.r, L = S.prefs.regions;
      S.prefs.regions = L.includes(r) ? L.filter(x => x !== r) : [...L, r]; persist(); renderBoard();
    });
    $('#preferNew').onchange = () => { S.prefs.preferNew = $('#preferNew').checked; persist(); renderBoard(); };
  }

  const CITY_CHARS = [...new Set(SA.ROUTES.map(r => r.city).join(''))];
  const FIELDS = [
    { id: 'f-no', len: 3, charset: [...'0123456789'] },
    { id: 'f-city', len: 5, charset: CITY_CHARS },
    { id: 'f-code', len: 3, charset: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'] },
    { id: 'f-time', len: 5, charset: [...'0123456789'] },
  ];
  function buildCells() {
    FIELDS.forEach(f => {
      const el = document.getElementById(f.id); el.innerHTML = '';
      for (let i = 0; i < f.len; i++) { const c = document.createElement('span'); c.className = 'cell'; c.innerHTML = '&nbsp;'; el.appendChild(c); }
    });
  }
  function setCell(c, ch) { c.textContent = ch === ' ' ? ' ' : ch; c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip'); }
  function flapTo(values, onDone) {
    const t0 = performance.now(), cells = [];
    FIELDS.forEach((f, fi) => {
      const els = document.getElementById(f.id).children, chars = [...values[fi]];
      for (let i = 0; i < f.len; i++) cells.push({ el: els[i], final: chars[i] ?? ' ', charset: f.charset,
        settle: t0 + 800 + fi * 330 + i * 130 + Math.random() * 220, done: false });
    });
    clearInterval(flapTimer);
    flapTimer = setInterval(() => {
      const now = performance.now(); let all = true;
      for (const c of cells) {
        if (c.done) continue;
        if (now >= c.settle) { setCell(c.el, c.final); c.done = true; }
        else { all = false; setCell(c.el, c.charset[Math.floor(Math.random() * c.charset.length)]); }
      }
      if (all) { clearInterval(flapTimer); onDone && onDone(); }
    }, 70);
  }

  function draw() {
    if (flapping || C()) return;
    let pool = filtered(); if (!pool.length) return;
    if (S.prefs.preferNew) { const v = visitedSet(), fresh = pool.filter(r => !v.has(r.code)); if (fresh.length) pool = fresh; }
    const r = pool[Math.floor(Math.random() * pool.length)];
    drawn = { code: r.code, flightNo: String(100 + Math.floor(Math.random() * 900)) };
    flapping = true;
    $('#pass').classList.remove('show'); $('#passActions').hidden = true; $('#taskRow').hidden = true;
    $('#f-status').className = 'status f-status checking'; $('#f-status').textContent = '查詢中';
    renderBoard();
    flapTo([drawn.flightNo, r.city, r.code, hClock(r.h)], () => {
      flapping = false;
      $('#f-status').className = 'status f-status boarding'; $('#f-status').textContent = '登機中';
      $('#pCode').textContent = r.code; $('#pCity').textContent = r.city;
      $('#pTime').textContent = SA.hText(r.h); $('#pNo').textContent = 'SA' + drawn.flightNo;
      $('#pCountry').textContent = r.country; $('#pMiles').textContent = r.miles.toLocaleString() + ' 哩';
      $('#pass').classList.add('show'); $('#passActions').hidden = false; $('#taskRow').hidden = false;
      renderPassEta(); renderBoard();
    });
  }
  function resetBoard() {
    drawn = null; buildCells();
    $('#f-status').className = 'status f-status'; $('#f-status').textContent = '—';
    $('#pass').classList.remove('show'); $('#passActions').hidden = true; $('#taskRow').hidden = true;
    $('#taskInput').value = '';
  }
  function renderPassEta() {
    if (!drawn || flapping) return;
    const r = SA.ROUTE[drawn.code], eta = Date.now() + r.h * 3600000;
    const days = Math.round((new Date(eta).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000);
    const txt = fmtClock(eta) + (days === 1 ? '（明天）' : days > 1 ? `（${days} 天後）` : '');
    if ($('#pEta').textContent !== txt) $('#pEta').textContent = txt;
    const note = `現在起飛，預計 ${txt} 抵達・不含休息時間` + (r.h >= SA.OVERNIGHT_MIN_H ? '・可中途降落過夜，分幾天飛完' : '');
    if ($('#pNote').textContent !== note) $('#pNote').textContent = note;
  }
  function renderBoard() {
    const p = S.prefs;
    $$('#timeChips .chip').forEach(b => {
      const c = SA.TIME_CHIPS.find(x => x.id === b.dataset.id);
      b.classList.toggle('on', String(c.min ?? '') === String(p.min) && String(c.max ?? '') === String(p.max));
    });
    $('#minH').value = p.min; $('#maxH').value = p.max;
    $$('#regionChips .chip').forEach(b => b.classList.toggle('on', p.regions.includes(b.dataset.r)));
    $('#preferNew').checked = p.preferNew;
    const pool = filtered(), v = visitedSet(), fresh = pool.filter(r => !v.has(r.code)).length;
    $('#matchCount').textContent = `符合 ${pool.length} 條航線` + (p.preferNew ? `・其中 ${fresh} 條還沒去過` : '');
    $('#btnDraw').disabled = !pool.length || flapping;
    $('#btnDraw').hidden = !!drawn && !flapping;
    $('#boardHint').textContent = !pool.length ? '這個條件沒有航線，請調整篩選。' : '';
    // 最近的任務
    const tasks = [...new Set([...S.flights].reverse().map(f => f.task).concat(S.manual.map(m => m.task).reverse()).filter(Boolean))].slice(0, 10);
    $('#taskList').innerHTML = tasks.map(t => `<option value="${esc(t)}">`).join('');
  }

  /* ================= 飛行中畫面 ================= */
  const PLANE = 'M16 0 L4 -2.5 L-4 -13 L-8.5 -13 L-3 -2.5 L-10 -2.5 L-14 -7.5 L-17 -7.5 L-14.5 0 L-17 7.5 L-14 7.5 L-10 2.5 L-3 2.5 L-8.5 13 L-4 13 L4 2.5 Z';
  function renderFly() {
    const c = C();
    $('#boardArea').hidden = !!c; $('#flightArea').hidden = !c;
    $('#backupBanner').hidden = !!c || !SA.needsBackup(S);
    if (c) renderFlight(); else { flightKey = ''; renderBoard(); }
  }
  function buildFlight() {
    const c = C(), L = leg(c), r = L.r, long = c.h >= SA.OVERNIGHT_MIN_H;
    const btn = {
      running: `<button class="btn primary" id="fPause">⏸ 暫停</button>
        ${long ? '<button class="btn ghost secondary" id="fNight">🌙 降落過夜</button>' : ''}
        <button class="btn ghost secondary" id="fFocus">⛶ 專注模式</button>
        <button class="btn danger secondary" id="fAbandon">放棄航班</button>`,
      paused: `<button class="btn go" id="fResume">▶ 繼續飛行</button>
        ${long ? '<button class="btn ghost secondary" id="fNight">🌙 降落過夜</button>' : ''}
        <button class="btn danger secondary" id="fAbandon">放棄航班</button>`,
      break: `<button class="btn go" id="fResume">▶ 回座位，繼續飛行</button>
        <button class="btn danger secondary" id="fAbandon">放棄航班</button>`,
      overnight: `<button class="btn go big" id="fResume">🛫 繼續飛行（第 ${c.segment + 1} 段）</button>
        <button class="btn danger secondary" id="fAbandon">放棄航班</button>`,
    }[c.state];
    $('#flightArea').innerHTML = `<div class="panel">
      <div class="flight-title"><div><span class="fn">SA${esc(c.flightNo)}</span>${c.ret ? '🔁 回程・' : ''}${esc(L.fromCity)} → ${esc(L.toCity)} <span class="muted">${c.ret ? '台灣' : esc(r.country)}</span></div>
        ${c.task ? `<span class="task-chip">📖 ${esc(c.task)}</span>` : ''}</div>
      <svg class="route-svg" viewBox="0 0 700 190">
        <defs><linearGradient id="rg"><stop offset="0" stop-color="#5aa9ff"/><stop offset="1" stop-color="#4fd18b"/></linearGradient></defs>
        <path d="M 60 150 Q 350 -20 640 150" fill="none" stroke="#2a3756" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>
        <path id="rpDone" d="M 60 150 Q 350 -20 640 150" fill="none" stroke="url(#rg)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="60" cy="150" r="7" fill="#5aa9ff"/><circle cx="640" cy="150" r="7" fill="#4fd18b"/>
        <text x="60" y="180" fill="#e6ecf5" font-size="18" font-weight="700" text-anchor="middle" font-family="Consolas">${L.from}</text>
        <text x="640" y="180" fill="#e6ecf5" font-size="18" font-weight="700" text-anchor="middle" font-family="Consolas">${L.to}</text>
        <g id="plane"><path d="${PLANE}" fill="#ffc94a" stroke="#1a1400" stroke-width="1"/></g>
      </svg>
      <div class="state-label" id="stLabel"></div>
      <div class="countdown" id="cd"></div>
      <div class="sub-count" id="subCd"></div>
      <div class="bar"><div id="barFill"></div></div>
      <div class="flight-meta" id="fMeta"></div>
      ${c.servicePrompt && c.state === 'running' ? `<div class="service"><p>☕ 機上服務時間！你已經連續讀了 ${S.settings.serviceEvery} 分鐘，要休息一下嗎？</p>
        <div class="actions"><button class="btn primary" id="svBreak">休息 ${S.settings.breakMin} 分鐘</button><button class="btn ghost" id="svSkip">不用，繼續飛</button></div></div>` : ''}
      <div class="actions">${btn}</div></div>`;
    const on = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
    on('fPause', pause); on('fResume', resume); on('fNight', overnight); on('fAbandon', abandon);
    on('fFocus', enterFocus); on('svBreak', takeBreak); on('svSkip', skipService);
  }
  function renderFlight() {
    const c = C(); if (!c) return;
    const key = `${c.id}|${c.state}|${c.segment}|${c.servicePrompt}|${S.settings.serviceEvery}|${S.settings.breakMin}`;
    if (key !== flightKey || !$('#cd')) { flightKey = key; buildFlight(); }
    const now = Date.now(), st = studied(c, now), rem = c.durationMs - st, prog = Math.min(1, st / c.durationMs);
    const long = c.h >= SA.OVERNIGHT_MIN_H;
    const label = {
      running: '✈ 飛行中', paused: c.pausedAt ? `⏸ 暫停中・已暫停 ${Math.floor((now - c.pausedAt) / 60000)} 分鐘${now - c.pausedAt >= restMs() ? '（算休息過了）' : ''}` : '⏸ 暫停中',
      break: c.breakDoneNotified ? '☕ 休息時間到了，準備好就繼續飛行' : '☕ 機上服務中・休息時間不算讀書',
      overnight: `🌙 過夜中・第 ${c.segment} 段已完成`,
    }[c.state];
    $('#stLabel').textContent = label; $('#stLabel').className = 'state-label ' + c.state;
    const cd = $('#cd');
    if (c.state === 'break') {
      const left = c.breakEndAt - now;
      cd.textContent = left >= 0 ? fmtMS(left) : '+' + fmtMS(-left);
      cd.className = 'countdown break';
      $('#subCd').textContent = `剩餘飛行時間 ${fmtMs(rem)}`;
    } else {
      cd.textContent = fmtMs(rem);
      cd.className = 'countdown' + (c.state === 'paused' ? ' dim blink' : c.state === 'overnight' ? ' dim' : '');
      $('#subCd').textContent = '';
    }
    $('#barFill').style.width = (prog * 100).toFixed(2) + '%';
    const meta = [`已讀 <b>${fmtMs(st)}</b>`, `進度 <b>${(prog * 100).toFixed(1)}%</b>`];
    if (c.state === 'running') meta.push(`預計抵達 <b>${fmtClock(now + rem)}</b>`);
    const svcLeft = S.settings.serviceEvery * 60000 - (st - c.serviceAnchor);
    if (c.state === 'running' && S.settings.serviceEvery > 0 && !c.servicePrompt && svcLeft < rem - LAST_STRETCH_MS)
      meta.push(`下次休息提醒 <b>${fmtClock(now + svcLeft)}</b>`);
    if (long) meta.push(`第 ${c.segment} 段・已完成 <b>${hrs(st)} / ${c.h}</b> 小時`);
    const html = meta.map(m => `<span>${m}</span>`).join('');
    if ($('#fMeta').innerHTML !== html) $('#fMeta').innerHTML = html;
    const path = $('#rpDone'), L = path.getTotalLength();
    path.style.strokeDasharray = L; path.style.strokeDashoffset = L * (1 - prog);
    const a = path.getPointAtLength(L * prog), b0 = path.getPointAtLength(Math.max(0, L * prog - 1)), b = path.getPointAtLength(Math.min(L, L * prog + 1));
    $('#plane').setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - b0.y, b.x - b0.x) * 180 / Math.PI})`);
  }

  /* ================= 護照 ================= */
  function renderPassport() {
    const st = SA.stats(S), { tier, next } = SA.tierOf(st.miles);
    const pct = next ? ((st.miles - tier.miles) / (next.miles - tier.miles)) * 100 : 100;
    $('#memberCard').style.background = tier.bg;
    $('#memberCard').innerHTML = `<div class="m-top"><span>STUDY AIR 讀書航空</span><span>${tier.en}</span></div>
      <div class="m-tier">${tier.name}會員</div>
      <div class="m-miles">${st.miles.toLocaleString()} <small>哩</small></div>
      <div class="m-prog"><div style="width:${pct.toFixed(1)}%"></div></div>
      <div class="m-next"><span>${next ? `再飛 ${(next.miles - st.miles).toLocaleString()} 哩升級${next.name}` : '已達最高等級 💎'}</span><span>${st.completed} 趟・${hrs(st.totalMs)} 小時</span></div>`;

    const mv = S.prefs.mapView || (innerWidth < 700 ? 'asia' : 'world');
    $$('#mapSeg button').forEach(b => {
      b.classList.toggle('on', b.dataset.v === mv);
      b.onclick = () => { S.prefs.mapView = b.dataset.v; persist(); renderPassport(); };
    });
    $('#mapWrap').innerHTML = SA.renderWorldMap({ visited: st.visited, counts: st.counts, current: C() && C().code, view: mv });
    $('#mapInfo').textContent = `去過 ${st.visited.size} / ${SA.ROUTES.length} 個目的地・${st.countries} 個國家/地區`;

    const got = SA.ACHIEVEMENTS.filter(a => S.meta.achieved[a.id]).length;
    $('#achInfo').textContent = `${got} / ${SA.ACHIEVEMENTS.length}`;
    $('#achGrid').innerHTML = SA.ACHIEVEMENTS.map(a => {
      const t = S.meta.achieved[a.id];
      return `<div class="ach ${t ? '' : 'locked'}"><div class="a-ico">${a.icon}</div><div class="a-name">${a.name}</div>
        <div class="a-desc">${a.desc}</div>${t ? `<div class="a-date">${fmtDate(t)} 解鎖</div>` : ''}</div>`;
    }).join('');

    // 回程不另外蓋章，而是在去程的戳章上標示「來回」
    const out = S.flights.filter(f => !f.ret && SA.ROUTE[f.code]);
    const rt = {}, open = {};
    for (const f of S.flights) {
      if (!f.ret) { (open[f.code] = open[f.code] || []).push(f.id); continue; }
      const id = (open[f.code] || []).pop();
      if (id) { rt[id] = f; if (stampAnimId === f.id) stampAnimId = id; }
    }
    const trips = Object.keys(rt).length;
    const fold = S.prefs.fold || {};
    $('#achBox').open = !!fold.ach;
    $('#stampBox').open = fold.stamps !== false || !!stampAnimId;   // 剛蓋章時一定打開
    $('#stampInfo').textContent = out.length ? `${out.length} 個戳章` + (trips ? `・${trips} 趟來回` : '') : '';
    if (!out.length) { $('#stamps').innerHTML = '<div class="empty">還沒有任何戳章，完成第一趟飛行就能蓋章！</div>'; return; }
    $('#stamps').innerHTML = out.map((f, i) => ({ f, i })).reverse().map(({ f, i }) => {
      const hash = [...f.code].reduce((s, ch) => s + ch.charCodeAt(0), 0);
      const rot = ((i * 37 + hash) % 13) - 6;
      const anim = f.id === stampAnimId ? 'stamp-in' : '';
      const back = rt[f.id];
      return `<div class="stamp ${anim}" style="--r:${rot}deg" title="${esc(SA.stampName(f.code))}・${SA.hText(f.h)}${back ? `・${fmtDate(back.completedAt)} 回程` : ''}">
        ${SA.stampSVG(f)}${back ? '<span class="s-rt">⇄ 來回</span>' : ''}</div>`;
    }).join('');
    if (stampAnimId) setTimeout(() => $('#stampBox').scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    stampAnimId = null;
  }
  // 記住成就、護照的展開狀態
  [['#achBox', 'ach'], ['#stampBox', 'stamps']].forEach(([sel, key]) => $(sel).addEventListener('toggle', () => {
    S.prefs.fold = { ...(S.prefs.fold || {}), [key]: $(sel).open }; persist();
  }));

  /* ================= 紀錄 ================= */
  function renderRecords() {
    const c = C();
    const live = c && c.state === 'running' ? Date.now() - Math.max(c.runStart, new Date().setHours(0, 0, 0, 0)) : 0;
    const st = SA.stats(S, live);
    $('#stats').innerHTML = [
      [`${hrs(st.totalMs)}<small> 小時</small>`, '累積讀書'],
      [`${hrs(st.weekMs)}<small> 小時</small>`, '本週'],
      [`${hrs(st.todayMs)}<small> 小時</small>`, '今天'],
      [st.completed, '完成航班'],
      [`${st.streak}<small> 天</small>`, '目前連續'],
      [`${st.longestStreak}<small> 天</small>`, '最長連續'],
    ].map(([v, k]) => `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('');

    // 熱度圖：最近 53 週
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const start = new Date(today); start.setDate(start.getDate() - 52 * 7 - today.getDay());
    let html = '', d = new Date(start), lastMon = -1;
    while (d <= today || d.getDay() !== 0) {
      if (d.getDay() === 0) {
        const m = d.getMonth();
        html += `<span class="mon">${m !== lastMon && d.getDate() <= 7 ? (m + 1) + '月' : ''}</span>`;
        if (d.getDate() <= 7) lastMon = m;
      }
      const k = SA.dateKey(d.getTime()), ms = st.daily[k] || 0, h = ms / 3600000;
      const lv = d > today ? 'future' : h <= 0 ? 'l0' : h < 1 ? 'l1' : h < 2 ? 'l2' : h < 4 ? 'l3' : 'l4';
      html += `<i class="${lv}${+d === +today ? ' today' : ''}${k === heatSel ? ' sel' : ''}"${d > today ? '' : ` data-k="${k}"`} title="${k}・${ms ? hrs(ms) + ' 小時' : '沒有紀錄'}"></i>`;
      d.setDate(d.getDate() + 1);
    }
    const keepScroll = heatSel ? $('#heatWrap').scrollLeft : 99999;
    $('#heatWrap').innerHTML = `<div class="heat">${html}</div>`;
    $('#heatWrap').scrollLeft = keepScroll;
    $$('#heatWrap i[data-k]').forEach(el => el.onclick = () => {
      heatSel = heatSel === el.dataset.k ? null : el.dataset.k; renderRecords();
    });
    renderHeatDetail(st);

    // 紀錄列表
    const items = [
      ...S.flights.map(f => ({ t: f.completedAt, type: 'f', f })),
      ...S.manual.map(m => ({ t: new Date(m.date + 'T12:00:00').getTime() + (m.createdAt % 1000), type: 'm', m })),
    ].sort((a, b) => b.t - a.t);
    $('#logInfo').textContent = items.length ? `${items.length} 筆` : '';
    if (!items.length) { $('#logList').innerHTML = '<p class="muted center">還沒有紀錄。抽一班航班開始吧！</p>'; return; }
    $('#logList').innerHTML = items.slice(0, logLimit).map(it => {
      if (it.type === 'f') {
        const f = it.f, r = SA.ROUTE[f.code] || { city: f.code };
        return `<div class="log-item"><div class="log-ico">${f.ret ? '🔁' : '✈'}</div><div class="log-body">
          <div class="log-title">${f.ret ? `<span class="code">${f.code}</span> ${esc(r.city)} → TPE 回程` : `TPE → <span class="code">${f.code}</span> ${esc(r.city)}`} <span class="muted">・${SA.hText(f.h)}</span></div>
          <div class="log-sub">${fmtDate(f.completedAt)} ${fmtClock(f.completedAt)} 抵達・SA${esc(f.flightNo)}${f.segments > 1 ? `・分 ${f.segments} 段` : ''}
            ${f.rating ? `・<span class="stars">${'★'.repeat(f.rating)}${'☆'.repeat(5 - f.rating)}</span>` : ''}</div>
          ${f.task ? `<div class="log-note">📖 ${esc(f.task)}</div>` : ''}${f.note ? `<div class="log-note">💬 ${esc(f.note)}</div>` : ''}
          </div><div class="log-act"><button class="btn sm ghost" data-share="${f.id}">分享</button></div></div>`;
      }
      const m = it.m;
      return `<div class="log-item"><div class="log-ico">📝</div><div class="log-body">
        <div class="log-title">手動補登 <span class="muted">・${SA.hText(m.ms / 3600000)}</span></div>
        <div class="log-sub">${m.date.replace(/-/g, '.')}</div>${m.task ? `<div class="log-note">📖 ${esc(m.task)}</div>` : ''}
        </div><div class="log-act"><button class="btn sm danger" data-del="${m.id}">刪除</button></div></div>`;
    }).join('') + (items.length > logLimit ? `<div class="actions"><button class="btn ghost sm" id="logMore">顯示更多</button></div>` : '');
    $$('[data-share]').forEach(b => b.onclick = () => openShare(S.flights.find(f => f.id === b.dataset.share)));
    $$('[data-del]').forEach(b => b.onclick = () => deleteManual(b.dataset.del));
    const more = $('#logMore'); if (more) more.onclick = () => { logLimit += 30; renderRecords(); };
  }
  function renderHeatDetail(st) {
    const box = $('#heatDetail');
    if (!heatSel) { box.hidden = true; return; }
    const k = heatSel, ms = st.daily[k] || 0;
    const d = new Date(k + 'T00:00:00');
    const wd = '日一二三四五六'[d.getDay()];
    const flights = S.flights.filter(f => SA.dateKey(f.completedAt) === k);
    const manual = S.manual.filter(m => m.date === k);
    const rows = [
      ...flights.map(f => { const r = SA.ROUTE[f.code];
        return `<div class="hd-row">${f.ret ? '🔁' : '✈'} <b>${f.ret ? `${esc(r.city)} → 台北` : `台北 → ${esc(r.city)}`}</b>・${SA.hText(f.h)}${f.task ? `・📖 ${esc(f.task)}` : ''}</div>`; }),
      ...manual.map(m => `<div class="hd-row">📝 <b>補登</b>・${SA.hText(m.ms / 3600000)}${m.task ? `・📖 ${esc(m.task)}` : ''}</div>`),
    ];
    if (ms && !rows.length) rows.push('<div class="hd-row">這天有讀書，但航班在其他天抵達（例如長程分段或跨夜飛行）。</div>');
    box.innerHTML = `<div class="hd-title"><span>${k.replace(/-/g, '.')}（${wd}）</span><span>${ms ? hrs(ms) + ' 小時' : '沒有讀書紀錄'}</span></div>${rows.join('')}`;
    box.hidden = false;
  }
  function initManual() {
    $('#mH').innerHTML = Array.from({ length: 13 }, (_, i) => `<option value="${i}">${i}</option>`).join('');
    $('#mM').innerHTML = [0, 15, 30, 45].map(m => `<option value="${m}">${m}</option>`).join('');
    $('#mH').value = 1;
    $('#mDate').value = SA.dateKey(Date.now()); $('#mDate').max = SA.dateKey(Date.now());
    $('#mAdd').onclick = () => {
      const date = $('#mDate').value, ms = (+$('#mH').value * 60 + +$('#mM').value) * 60000;
      if (!date) return toast('請選擇日期');
      if (date > SA.dateKey(Date.now())) return toast('不能補登未來的日期');
      if (ms <= 0) return toast('請輸入讀書時間');
      const task = $('#mTask').value.trim();
      S.manual.push({ id: SA.uid(), date, ms, task, createdAt: Date.now() });
      S.daily[date] = (S.daily[date] || 0) + ms;
      if (!S.meta.firstDataAt) S.meta.firstDataAt = Date.now();
      const fresh = SA.checkAchievements(S); persist();
      $('#mTask').value = '';
      toast(`📝 已補登 ${date.replace(/-/g, '.')}・${SA.hText(ms / 3600000)}`);
      announceAchievements(fresh); renderRecords();
    };
  }
  function deleteManual(id) {
    const m = S.manual.find(x => x.id === id); if (!m) return;
    if (!confirm(`刪除 ${m.date} 的補登紀錄（${SA.hText(m.ms / 3600000)}）？`)) return;
    S.manual = S.manual.filter(x => x.id !== id);
    S.daily[m.date] = Math.max(0, (S.daily[m.date] || 0) - m.ms);
    if (!S.daily[m.date]) delete S.daily[m.date];
    persist(); renderRecords();
  }

  /* ================= 設定 ================= */
  function renderSettings() {
    const s = S.settings;
    $('#setService').value = s.serviceEvery; $('#setBreak').value = s.breakMin;
    $('#setNoise').checked = s.noise; $('#setVol').value = s.noiseVol;
    $('#setAnnounce').checked = s.announce; $('#setChime').checked = s.chime;
    $('#setNotify').checked = s.notify; $('#setWake').checked = s.wakeLock;
    renderInstall();
    $('#lastExport').textContent = S.meta.lastExportAt ? `上次備份：${fmtDate(S.meta.lastExportAt)} ${fmtClock(S.meta.lastExportAt)}` : '還沒有備份過';
  }
  function initSettings() {
    const bind = (id, key, get) => $(id).onchange = () => {
      S.settings[key] = get($(id)); persist(); syncAmbience();
      if (key === 'notify' && S.settings.notify) askNotify();
    };
    bind('#setService', 'serviceEvery', el => +el.value);
    bind('#setBreak', 'breakMin', el => +el.value);
    bind('#setNoise', 'noise', el => el.checked);
    bind('#setAnnounce', 'announce', el => el.checked);
    bind('#setChime', 'chime', el => el.checked);
    bind('#setNotify', 'notify', el => el.checked);
    bind('#setWake', 'wakeLock', el => el.checked);
    $('#setVol').oninput = () => { S.settings.noiseVol = +$('#setVol').value; syncAmbience(); };
    $('#setVol').onchange = () => persist();
    $('#btnExport').onclick = () => { SA.exportData(S); persist(); renderSettings(); toast('💾 已匯出備份檔'); };
    $('#btnImport').onclick = () => $('#fileImport').click();
    $('#fileImport').onchange = async e => {
      const file = e.target.files[0]; e.target.value = ''; if (!file) return;
      try {
        const data = SA.parseImport(await file.text());
        if (!confirm(`匯入這份備份？\n（${data.flights.length} 趟航班、${data.manual.length} 筆補登）\n\n目前這個瀏覽器裡的紀錄會被取代。`)) return;
        S = data; lastTick = Date.now(); persist(); syncAmbience(); toast('✅ 匯入完成'); renderAll();
      } catch (err) { alert('匯入失敗：' + err.message); }
    };
    $('#btnClearAll').onclick = () => {
      if (!confirm('確定要清除所有紀錄嗎？\n航班、戳章、時數、成就都會刪除，而且無法復原。\n\n（建議先匯出備份）')) return;
      const keep = S.settings; S = SA.blank(); S.settings = keep; persist(); syncAmbience(); resetBoard(); toast('已清除所有紀錄'); renderAll();
    };
    $('#bkNow').onclick = () => { SA.exportData(S); persist(); renderFly(); toast('💾 已匯出備份檔'); };
    $('#bkLater').onclick = () => { S.meta.backupSnoozeUntil = Date.now() + 3 * 86400000; persist(); renderFly(); };
  }

  /* ================= 使用導覽 ================= */
  const GUIDE = [
    { title: '歡迎搭乘讀書航空 ✈', art: () => `<div><div class="g-board">
        <div><small>FLIGHT</small><b>SA258</b></div><div><small>DESTINATION</small><b>大阪</b></div><div><small>TIME</small><b>2:30</b></div></div>
        <div class="g-chips"><span>1.5 小時</span><span>2 小時</span><span>3 小時</span><span>隨便</span></div></div>`,
      items: [['🎰', '抽一班從<b>桃園</b>起飛的直飛航班，<b>飛行時間就是這次要專心讀書的時間</b>。'],
              ['⏳', '先選「我現在有多少時間」，抽到的航班不會超過。'],
              ['📖', '起飛前可以寫下這趟要讀什麼，<b>不填也可以</b>。']] },
    { title: '飛行中', art: () => `<div style="text-align:center"><svg viewBox="0 0 300 90" width="260"><path d="M20 80 Q150 -10 280 80" fill="none" stroke="#2a3756" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>
        <path d="M20 80 Q85 16 150 12" fill="none" stroke="#5aa9ff" stroke-width="4" stroke-linecap="round"/><text x="150" y="20" font-size="26" text-anchor="middle" fill="#ffc94a">✈</text></svg>
        <div style="font:700 34px Consolas,monospace;letter-spacing:2px">1:24:36</div>
        <div class="g-chips"><span>⏸ 暫停</span><span>☕ 休息</span><span>🌙 過夜</span><span>⛶ 專注</span></div></div>`,
      items: [['☕', '每讀 50 分鐘會問要不要休息（可以在設定改），<b>休息時間不算讀書時間</b>。'],
              ['🌙', '6 小時以上的長程航班可以<b>降落過夜</b>，下次接著飛。'],
              ['⏸', '暫停太久會提醒你回來；離開網頁回來時，會問你那段時間要不要算進去。']] },
    { title: '抵達就蓋章', art: () => `<div class="g-stamps">${['NRT', 'CDG', 'SYD'].map((c, i) =>
        `<div style="transform:rotate(${[-6, 3, -2][i]}deg)">${SA.stampSVG({ id: 'g' + c, code: c, completedAt: Date.now() })}</div>`).join('')}</div>`,
      items: [['🛬', '抵達時看看當地時間，幫這趟的專注程度打星星。'],
              ['📮', '每個城市都有<b>專屬地標戳章</b>，收進你的讀書護照。'],
              ['🔁', '還想讀？直接搭<b>回程班機</b>，戳章會標示「來回」。']] },
    { title: '護照與紀錄', art: () => { const lv = [0, 1, 2, 0, 3, 4, 2, 1, 0, 2, 3, 1, 4, 2];
        return `<div style="text-align:center"><div class="g-card">STUDY AIR・GOLD<b>金卡會員</b>32,580 哩</div>
        <div class="g-heat">${Array.from({ length: 42 }, (_, i) => `<i class="l${lv[(i * 5 + (i >> 2)) % 14]}"></i>`).join('')}</div></div>`; },
      items: [['💳', '累積飛行里程，從普卡一路升級到鑽石卡；還有航線地圖和成就徽章。'],
              ['📊', '紀錄頁有讀書熱度圖，<b>點一下格子</b>就能看那天讀了什麼。'],
              ['📝', '忘記計時可以<b>手動補登</b>：只算讀書時數，不蓋章、不給里程。']] },
    { title: '出發前的小提醒', art: () => `<div class="g-tips"><span>💾</span><span>📲</span><span>🔔</span></div>`,
      items: [['💾', '紀錄<b>只存在這台裝置</b>，不會上傳。換手機或怕不見，記得到設定「匯出備份」。'],
              ['📲', '加到手機主畫面，就能像 App 一樣使用，沒網路也能飛。'],
              ['🔔', '允許通知，休息時間到和抵達時才會提醒你。']] },
  ];
  let guideAt = 0;
  function openGuide() {
    const g = $('#guide');
    g.innerHTML = `<div class="guide-box">
      <button class="guide-skip" id="gSkip">略過</button>
      <div class="guide-track" id="gTrack">${GUIDE.map(p => `<section class="guide-slide">
        <div class="g-art">${p.art()}</div><h3>${p.title}</h3>
        <ul>${p.items.map(([ic, t]) => `<li><span>${ic}</span><span>${t}</span></li>`).join('')}</ul></section>`).join('')}</div>
      <div class="guide-foot"><div class="guide-dots" id="gDots">${GUIDE.map((_, i) => `<button aria-label="第 ${i + 1} 頁"></button>`).join('')}</div>
        <button class="btn primary" id="gNext"></button></div></div>`;
    g.hidden = false;
    const track = $('#gTrack');
    const go = i => {
      const left = i * track.clientWidth;
      track.scrollTo({ left, behavior: 'smooth' });
      setTimeout(() => { if (Math.abs(track.scrollLeft - left) > 2) { track.scrollLeft = left; sync(); } }, 450);   // 動畫沒跑完時直接跳過去
    };
    const sync = () => {
      guideAt = track.clientWidth ? Math.round(track.scrollLeft / track.clientWidth) : 0;
      $$('#gDots button').forEach((b, i) => b.classList.toggle('on', i === guideAt));
      const last = guideAt === GUIDE.length - 1;
      $('#gNext').textContent = last ? '了解了，開始飛行 ✈' : '下一步';
      $('#gSkip').hidden = last;
    };
    track.addEventListener('scroll', sync, { passive: true });
    $$('#gDots button').forEach((b, i) => b.onclick = () => go(i));
    $('#gNext').onclick = () => guideAt === GUIDE.length - 1 ? closeGuide() : go(guideAt + 1);
    $('#gSkip').onclick = closeGuide;
    guideAt = 0; sync();
  }
  function closeGuide() {
    $('#guide').hidden = true; $('#guide').innerHTML = '';
    S.meta.guideSeen = Date.now(); persist();
  }
  document.addEventListener('keydown', e => {
    if ($('#guide').hidden) return;
    if (e.key === 'Escape') closeGuide();
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      $$('#gDots button')[Math.max(0, Math.min(GUIDE.length - 1, guideAt + (e.key === 'ArrowRight' ? 1 : -1)))].click();
    }
  });
  $('#btnGuide').onclick = openGuide;

  /* ================= PWA：安裝 / 離線 ================= */
  let installEvt = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (view === 'settings') renderInstall(); });
  window.addEventListener('appinstalled', () => { installEvt = null; toast('✅ 已安裝讀書航空'); if (view === 'settings') renderInstall(); });
  function renderInstall() {
    const box = $('#installBox');
    if (standalone()) { box.innerHTML = '<p class="install-ok">✅ 已經以 App 的方式在使用了</p><p class="muted small">手機上的紀錄跟電腦上的是分開的，可以用下面的「匯出／匯入備份」搬資料。</p>'; return; }
    if (location.protocol === 'file:') {
      box.innerHTML = `<p class="muted small">現在是直接打開電腦上的檔案，沒辦法安裝到手機。要先把 study-air 資料夾放到網路上（https 網址），再用手機打開那個網址安裝。</p>`;
      return;
    }
    let html = '';
    if (installEvt) html += '<div class="actions left"><button class="btn primary" id="btnInstall">📲 安裝讀書航空</button></div>';
    html += isIOS
      ? `<ol class="install-steps"><li>用 <b>Safari</b> 打開這個網址</li><li>點下方的「分享」按鈕 <b>⎋</b></li><li>選「<b>加入主畫面</b>」</li></ol>`
      : `<ol class="install-steps"><li>用 <b>Chrome</b> 打開這個網址</li><li>點右上角「⋮」選單</li><li>選「<b>安裝應用程式</b>」或「<b>加到主畫面</b>」</li></ol>`;
    html += '<p class="muted small">安裝後可以離線使用，也比較不會被系統清掉資料。手機和電腦的紀錄是分開的，可以用「匯出／匯入備份」搬過去。</p>';
    box.innerHTML = html;
    const b = $('#btnInstall');
    if (b) b.onclick = async () => { installEvt.prompt(); await installEvt.userChoice.catch(() => {}); installEvt = null; renderInstall(); };
  }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  // 請瀏覽器把資料當成「重要資料」保存，降低被自動清掉的機會
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  /* ================= 啟動 ================= */
  $('#btnDraw').onclick = draw;
  $('#btnRedraw').onclick = draw;
  $('#btnTakeoff').onclick = takeoff;
  $('#taskInput').addEventListener('keydown', e => { if (e.key === 'Enter') takeoff(); });
  document.addEventListener('visibilitychange', () => { tick(); syncAmbience(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('focus')) exitFocus(); });

  initFilters(); buildCells(); initManual(); initSettings();
  if (S.prefs.regions.length || S.prefs.preferNew ||
      !SA.TIME_CHIPS.some(c => String(c.min ?? '') === String(S.prefs.min) && String(c.max ?? '') === String(S.prefs.max))) $('#adv').open = true;
  const lock = readLock();
  if (lock && lock.id !== TAB_ID && Date.now() - lock.ts < 6000) { active = false; $('#tabLock').hidden = false; }
  else heartbeat();
  if (S.current) lastTick = S.current.lastSeen || Date.now();
  showView('fly');
  if (active) {
    if (S.current && S.current.gap) showGapModal();
    else {
      tick();
      const pf = S.meta.pendingReview && S.flights.find(f => f.id === S.meta.pendingReview);
      if (pf && !$('#modal').classList.contains('show')) showArrivalModal(pf);
    }
    // 第一次使用：顯示導覽（有其他視窗時先不打擾）
    if (!S.meta.guideSeen && !$('#modal').classList.contains('show')) openGuide();
    persist(); syncAmbience();
  }
  setInterval(tick, 250);
  setInterval(heartbeat, 2000);
})();

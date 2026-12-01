/* ============================================================
   讀書航空 — 聲音：引擎白噪音、提示音、蓋章聲、機長廣播
   全部用程式產生，不需要音檔
   ============================================================ */
(function () {
  const SA = (window.SA = window.SA || {});
  let ctx = null, noiseNode = null, noiseGain = null;

  function ac() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  // 瀏覽器規定要使用者點過畫面才能出聲，第一次點擊時解鎖
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
    document.addEventListener(ev, () => { ac(); SA.audio._sync && SA.audio._sync(); }, { passive: true }));

  function brownNoiseBuffer(c) {
    const len = c.sampleRate * 4, buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch); let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2;
      }
    }
    return buf;
  }

  function tone(c, freq, start, dur, vol, type = 'sine') {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(c.destination); o.start(start); o.stop(start + dur + 0.05);
  }

  SA.audio = {
    /* 引擎聲：on/off 與音量 */
    setNoise(on, vol) {
      const c = on ? ac() : ctx;
      if (!c) return;
      if (on && !noiseNode) {
        noiseNode = c.createBufferSource(); noiseNode.buffer = brownNoiseBuffer(c); noiseNode.loop = true;
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
        const hum = c.createBiquadFilter(); hum.type = 'peaking'; hum.frequency.value = 110; hum.gain.value = 6; hum.Q.value = 1.2;
        noiseGain = c.createGain(); noiseGain.gain.value = 0.0001;
        noiseNode.connect(lp).connect(hum).connect(noiseGain).connect(c.destination);
        noiseNode.start();
      }
      if (noiseGain) {
        const target = on ? Math.max(0.0001, vol * 0.6) : 0.0001;
        noiseGain.gain.cancelScheduledValues(c.currentTime);
        noiseGain.gain.setTargetAtTime(target, c.currentTime, 0.6);
      }
    },
    /* 機上廣播的「叮—咚」 */
    chime() {
      const c = ac(); if (!c) return;
      const t = c.currentTime + 0.05;
      tone(c, 880, t, 1.4, 0.22); tone(c, 1760, t, 0.6, 0.03);
      tone(c, 698.5, t + 0.55, 1.8, 0.22); tone(c, 1397, t + 0.55, 0.7, 0.03);
    },
    /* 輕提示（休息詢問） */
    soft() {
      const c = ac(); if (!c) return;
      tone(c, 1046.5, c.currentTime + 0.05, 0.8, 0.12);
    },
    /* 蓋章聲 */
    stamp() {
      const c = ac(); if (!c) return;
      const t = c.currentTime + 0.02;
      const len = Math.floor(c.sampleRate * 0.12), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = c.createBufferSource(); src.buffer = buf;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
      const g = c.createGain(); g.gain.value = 0.9;
      src.connect(lp).connect(g).connect(c.destination); src.start(t);
      const o = c.createOscillator(), og = c.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.18);
      og.gain.setValueAtTime(0.6, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(og).connect(c.destination); o.start(t); o.stop(t + 0.25);
    },
    /* 機長廣播（瀏覽器內建語音） */
    speak(text, delayMs = 1600) {
      if (!('speechSynthesis' in window)) return;
      setTimeout(() => {
        try {
          speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          const voices = speechSynthesis.getVoices();
          u.voice = voices.find(v => /zh[-_]TW/i.test(v.lang)) || voices.find(v => /^zh/i.test(v.lang)) || null;
          u.lang = u.voice ? u.voice.lang : 'zh-TW'; u.rate = 0.95; u.pitch = 1;
          speechSynthesis.speak(u);
        } catch {}
      }, delayMs);
    },
  };
  if ('speechSynthesis' in window) speechSynthesis.getVoices();
})();

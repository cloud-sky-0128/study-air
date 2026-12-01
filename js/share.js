/* ============================================================
   讀書航空 — 分享卡片（產生 1080×1350 的登機證圖片）
   ============================================================ */
(function () {
  const SA = (window.SA = window.SA || {});
  const FONT = '"Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif';
  const MONO = 'Consolas,"SF Mono",Menlo,monospace';

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wrap(ctx, text, x, y, maxW, lh, maxLines) {
    let line = '', lines = [];
    for (const ch of text) {
      if (ctx.measureText(line + ch).width > maxW) { lines.push(line); line = ch; } else line += ch;
    }
    if (line) lines.push(line);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…'; }
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  }

  /* f: 完成的航班；extra: { totalH, count } */
  SA.makeShareCard = function (f, extra = {}) {
    const r = SA.ROUTE[f.code];
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    const x = c.getContext('2d');

    // 背景
    const g = x.createLinearGradient(0, 0, 1080, 1350);
    g.addColorStop(0, '#0d1a33'); g.addColorStop(1, '#060b16');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 70; i++) { x.beginPath(); x.arc((i * 337) % 1080, (i * 211) % 1350, (i % 3) + 1, 0, 7); x.fill(); }

    x.fillStyle = '#ffc94a'; x.font = `700 44px ${FONT}`; x.textAlign = 'left';
    x.fillText('✈ 讀書航空', 90, 130);
    x.fillStyle = '#8a97b0'; x.font = `500 26px ${MONO}`; x.fillText('STUDY AIR', 330, 128);

    // 登機證
    const X = 90, Y = 200, W = 900, H = 880;
    x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 40; x.shadowOffsetY = 16;
    rr(x, X, Y, W, H, 34); x.fillStyle = '#f4f1e8'; x.fill(); x.restore();
    x.save(); rr(x, X, Y, W, H, 34); x.clip();
    x.fillStyle = '#1d3557'; x.fillRect(X, Y, W, 90);
    x.restore();
    x.fillStyle = '#fff'; x.font = `600 28px ${FONT}`; x.fillText('BOARDING PASS · 登機證', X + 50, Y + 58);

    // 航線
    const L = SA.leg(f);
    x.fillStyle = '#1b1b1b'; x.font = `800 130px ${MONO}`;
    x.fillText(L.from, X + 50, Y + 260);
    x.textAlign = 'right'; x.fillText(L.to, X + W - 50, Y + 260);
    x.font = `500 32px ${FONT}`; x.fillStyle = '#5b5646';
    x.textAlign = 'left'; x.fillText(L.fromCity, X + 54, Y + 310);
    x.textAlign = 'right'; x.fillText(L.toCity, X + W - 54, Y + 310);
    // 弧線
    x.strokeStyle = '#c08a00'; x.lineWidth = 4; x.setLineDash([4, 12]); x.lineCap = 'round';
    x.beginPath(); x.moveTo(X + 330, Y + 220); x.quadraticCurveTo(X + W / 2, Y + 130, X + W - 330, Y + 220); x.stroke();
    x.setLineDash([]); x.textAlign = 'center'; x.fillStyle = '#c08a00'; x.font = `56px ${FONT}`;
    x.fillText('✈', X + W / 2, Y + 200);

    // 撕線
    x.strokeStyle = '#c9c2ad'; x.lineWidth = 3; x.setLineDash([14, 12]);
    x.beginPath(); x.moveTo(X + 40, Y + 370); x.lineTo(X + W - 40, Y + 370); x.stroke(); x.setLineDash([]);

    // 欄位
    const field = (label, value, fx, fy, size = 46) => {
      x.textAlign = 'left'; x.fillStyle = '#7a7462'; x.font = `600 22px ${FONT}`; x.fillText(label, fx, fy);
      x.fillStyle = '#1b1b1b'; x.font = `800 ${size}px ${FONT}`; x.fillText(value, fx, fy + size + 10);
    };
    const d = new Date(f.completedAt);
    field('航班 FLIGHT', 'SA' + f.flightNo, X + 50, Y + 430);
    field('日期 DATE', `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`, X + 340, Y + 430);
    field(f.ret ? '航段' : '目的地', f.ret ? '回程 🔁' : r.country, X + 660, Y + 430);
    field('專注時間 STUDY TIME', SA.hText(f.h), X + 50, Y + 560, 58);
    if (f.rating) {
      x.fillStyle = '#7a7462'; x.font = `600 22px ${FONT}`; x.fillText('專注程度', X + 560, Y + 560);
      x.font = `48px ${FONT}`;
      for (let i = 0; i < 5; i++) { x.fillStyle = i < f.rating ? '#e0a400' : '#d6cfbb'; x.fillText('★', X + 560 + i * 56, Y + 625); }
    }
    if (f.task) {
      x.fillStyle = '#7a7462'; x.font = `600 22px ${FONT}`; x.fillText('這趟讀了', X + 50, Y + 710);
      x.fillStyle = '#1b1b1b'; x.font = `700 38px ${FONT}`;
      wrap(x, f.task, X + 50, Y + 760, W - 100, 50, 2);
    }

    // 印章
    x.save(); x.translate(X + W - 170, Y + H - 130); x.rotate(-0.22);
    x.strokeStyle = 'rgba(176,48,58,.85)'; x.fillStyle = 'rgba(176,48,58,.85)'; x.lineWidth = 6;
    x.beginPath(); x.arc(0, 0, 105, 0, 7); x.stroke();
    x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 92, 0, 7); x.stroke();
    x.textAlign = 'center'; x.font = `800 28px ${MONO}`; x.fillText(f.ret ? 'ROUND TRIP' : 'ARRIVED', 0, -38);
    x.font = `800 50px ${MONO}`; x.fillText(f.ret ? 'TPE' : r.code, 0, 18);
    x.font = `700 24px ${FONT}`; x.fillText(f.ret ? `${r.city} 來回` : r.city, 0, 56);
    x.restore();

    // 底部
    x.textAlign = 'center'; x.fillStyle = '#e6ecf5'; x.font = `700 40px ${FONT}`;
    x.fillText(`完成 ${SA.hText(f.h)} 的專注飛行 ✈`, 540, 1180);
    if (extra.totalH) {
      x.fillStyle = '#8a97b0'; x.font = `500 28px ${FONT}`;
      x.fillText(`累積讀書 ${extra.totalH} 小時 · 第 ${extra.count} 趟航班`, 540, 1235);
    }
    return new Promise(res => c.toBlob(res, 'image/png'));
  };
})();

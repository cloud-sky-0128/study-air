/* ============================================================
   讀書航空 — 目的地戳章
   復古郵戳風格，有 13 種樣式（圓形郵戳、點點雙圈、齒輪邊、橢圓、
   長方形、齒孔郵票、三角形、實心印章、航空郵件、緞帶、入境章、
   複合郵戳、六角形）。
   插畫用 class：o 線條、f 實心墨、t 淡墨、p 紙色（挖空），
   顏色來自 CSS 變數 --fg / --bg，所以實心印章可以反白。插畫只用 currentColor（墨色），
   所以換顏色只要改 color。
   插畫區域大約在 x 42–158、y 56–138。
   ============================================================ */
(function () {
  const SA = (window.SA = window.SA || {});
  const PAPER = '#f3eedf';

  /* 地區墨色 */
  const REGION_STYLE = {
    '日本': { ink: '#b8323b' },
    '韓國': { ink: '#5b4a9b' },
    '港澳': { ink: '#c2571b' },
    '中國': { ink: '#8f2f4d' },
    '東南亞': { ink: '#16775f' },
    '南亞中東': { ink: '#a3611a' },
    '歐洲': { ink: '#283f8c' },
    '北美': { ink: '#2f4f6f' },
    '大洋洲': { ink: '#1d7fa8' },
  };

  /* 戳章上的英文名（緞帶）與較短的中文名 */
  const EN = {
    HKG: 'HONG KONG', MFM: 'MACAU', NRT: 'TOKYO', HND: 'TOKYO', KIX: 'OSAKA', NGO: 'NAGOYA', FUK: 'FUKUOKA',
    CTS: 'SAPPORO', OKA: 'OKINAWA', ISG: 'ISHIGAKI', SDJ: 'SENDAI', HKD: 'HAKODATE', AOJ: 'AOMORI', HNA: 'HANAMAKI',
    KIJ: 'NIIGATA', IBR: 'IBARAKI', FSZ: 'SHIZUOKA', TOY: 'TOYAMA', KMQ: 'KOMATSU', OKJ: 'OKAYAMA', HIJ: 'HIROSHIMA',
    TAK: 'TAKAMATSU', MYJ: 'MATSUYAMA', KMJ: 'KUMAMOTO', KOJ: 'KAGOSHIMA', KMI: 'MIYAZAKI', HSG: 'SAGA',
    ICN: 'SEOUL', PUS: 'BUSAN', CJU: 'JEJU', TAE: 'DAEGU', CJJ: 'CHEONGJU',
    PVG: 'SHANGHAI', PEK: 'BEIJING', PKX: 'BEIJING', CAN: 'GUANGZHOU', SZX: 'SHENZHEN', XMN: 'XIAMEN', FOC: 'FUZHOU',
    HGH: 'HANGZHOU', NKG: 'NANJING', NGB: 'NINGBO', TFU: 'CHENGDU', CKG: 'CHONGQING', XIY: "XI'AN", WUH: 'WUHAN',
    TAO: 'QINGDAO', TSN: 'TIANJIN', DLC: 'DALIAN', SHE: 'SHENYANG', CSX: 'CHANGSHA', CGO: 'ZHENGZHOU', KMG: 'KUNMING',
    MNL: 'MANILA', CEB: 'CEBU', CRK: 'CLARK', BKK: 'BANGKOK', DMK: 'BANGKOK', CNX: 'CHIANG MAI', HKT: 'PHUKET',
    SIN: 'SINGAPORE', KUL: 'KUALA LUMPUR', PEN: 'PENANG', BKI: 'KOTA KINABALU', SGN: 'HO CHI MINH', HAN: 'HANOI',
    DAD: 'DA NANG', CXR: 'NHA TRANG', PQC: 'PHU QUOC', PNH: 'PHNOM PENH', CGK: 'JAKARTA', DPS: 'BALI', SUB: 'SURABAYA',
    DEL: 'DELHI', DXB: 'DUBAI', IST: 'ISTANBUL', AMS: 'AMSTERDAM', LHR: 'LONDON', CDG: 'PARIS', FRA: 'FRANKFURT',
    MUC: 'MUNICH', VIE: 'VIENNA', FCO: 'ROME', MXP: 'MILAN', PRG: 'PRAGUE',
    LAX: 'LOS ANGELES', SFO: 'SAN FRANCISCO', SEA: 'SEATTLE', ONT: 'ONTARIO', PHX: 'PHOENIX', ORD: 'CHICAGO',
    DFW: 'DALLAS', IAH: 'HOUSTON', JFK: 'NEW YORK', YVR: 'VANCOUVER', YYZ: 'TORONTO',
    GUM: 'GUAM', ROR: 'PALAU', BNE: 'BRISBANE', SYD: 'SYDNEY', MEL: 'MELBOURNE', AKL: 'AUCKLAND',
  };
  const SHORT = { NRT: '東京', HND: '東京', ICN: '首爾', PVG: '上海', PEK: '北京', PKX: '北京', DMK: '曼谷', MYJ: '松山' };
  SA.stampName = code => SHORT[code] || (SA.ROUTE[code] ? SA.ROUTE[code].city : code);

  /* 插畫用的 class：o 線條、f 實心墨、t 淡墨、p 紙色（挖空） */
  const sakura = (x, y, r = 3) => [0, 72, 144, 216, 288].map(a => {
    const rad = (a - 90) * Math.PI / 180;
    return `<circle class="f" cx="${(x + Math.cos(rad) * r).toFixed(1)}" cy="${(y + Math.sin(rad) * r).toFixed(1)}" r="${(r * 0.75).toFixed(1)}"/>`;
  }).join('') + `<circle class="p" cx="${x}" cy="${y}" r="${(r * 0.45).toFixed(1)}"/>`;
  const waves = (y, x0 = 46, x1 = 154) => {
    let d = `M${x0} ${y}`; for (let x = x0; x < x1; x += 12) d += ` q3 -3 6 0 t6 0`;
    return `<path class="o thin" d="${d}"/>`;
  };
  const cloud = (x, y, s = 1) => `<path class="o thin" d="M${x} ${y} h${22 * s} a${5 * s} ${5 * s} 0 0 0 -${6 * s} -${7 * s} a${7 * s} ${7 * s} 0 0 0 -${12 * s} ${1 * s} a${5 * s} ${5 * s} 0 0 0 -${4 * s} ${6 * s} z"/>`;

  const ART = {};

  /* 東京：富士山、鳥居、太陽、櫻花 */
  ART.TOKYO = `
    <circle class="t o" cx="128" cy="76" r="12"/>
    <path class="t o" d="M44 134 L82 80 Q100 70 118 80 L156 134 Z"/>
    <path class="f" d="M82 80 Q100 70 118 80 L111 90 L104 85 L98 92 L92 85 L86 90 Z"/>
    <path class="f" d="M54 98 Q76 92 98 98 L99 103 Q76 99 53 103 Z"/>
    <rect class="f" x="58" y="108" width="36" height="3.5"/>
    <rect class="f" x="62" y="101" width="4.5" height="33"/><rect class="f" x="86" y="101" width="4.5" height="33"/>
    <rect class="f" x="74" y="102" width="4" height="7"/>
    <path class="o" d="M42 134 H158"/>
    <path class="o thin" d="M158 96 Q144 100 132 112"/>
    ${sakura(146, 101)}${sakura(136, 110, 2.6)}${sakura(152, 112, 2.4)}`;

  /* 大阪：大阪城 */
  ART.KIX = `
    ${cloud(46, 72)}${cloud(132, 66, 0.8)}
    <path class="t o" d="M56 134 L64 112 H136 L144 134 Z"/>
    <path class="o thin" d="M60 123 H140 M74 112 V123 M100 112 V123 M126 112 V123 M86 123 V134 M114 123 V134"/>
    <rect class="t o" x="72" y="98" width="56" height="14"/>
    <path class="f" d="M60 100 Q70 97 74 91 H126 Q130 97 140 100 Z"/>
    <rect class="t o" x="80" y="80" width="40" height="11"/>
    <path class="f" d="M68 82 Q77 79 82 73 H118 Q123 79 132 82 Z"/>
    <rect class="t o" x="87" y="65" width="26" height="8"/>
    <path class="f" d="M78 67 Q86 64 90 57 H110 Q114 64 122 67 Z"/>
    <path class="f" d="M92 57 l-3 -4 l4 1 Z M108 57 l3 -4 l-4 1 Z"/>
    <path class="o thin" d="M86 102 v6 M100 102 v6 M114 102 v6 M92 83 v5 M108 83 v5"/>`;

  /* 首爾：光化門與北岳山 */
  ART.ICN = `
    <path class="t o" d="M42 118 Q66 82 92 104 Q114 76 158 116"/>
    <rect class="t o" x="56" y="108" width="88" height="26"/>
    <path class="p o" d="M88 134 V123 A12 12 0 0 1 112 123 V134"/>
    <path class="o thin" d="M56 117 H84 M116 117 H144"/>
    <rect class="o" x="66" y="96" width="68" height="12"/>
    <path class="o thin" d="M78 96 v12 M90 96 v12 M110 96 v12 M122 96 v12"/>
    <path class="f" d="M48 99 Q60 96 64 89 H136 Q140 96 152 99 Z"/>
    <rect class="o" x="78" y="80" width="44" height="9"/>
    <path class="f" d="M60 82 Q72 79 76 72 H124 Q128 79 140 82 Z"/>`;

  /* 香港：維港天際線與紅帆船 */
  ART.HKG = `
    <path class="o thin" d="M42 104 Q66 74 96 90 Q124 66 158 96"/>
    <path class="t o" d="M50 114 V96 H58 V114 M60 114 V84 H68 V114 M70 114 V90 H76 V114 M120 114 V88 H128 V114 M130 114 V78 L134 70 L138 78 V114 M140 114 V94 H150 V114"/>
    <path class="o" d="M44 114 H156"/>
    ${waves(122)}${waves(130, 52, 148)}
    <path class="f" d="M68 118 Q100 126 134 118 L127 128 H76 Z"/>
    <path class="f" d="M84 117 V78 Q97 88 98 117 Z"/><path class="f" d="M101 117 V68 Q118 80 118 117 Z"/>
    <path class="p" d="M85 86 Q92 89 95 92 M85 96 Q92 99 96 102 M85 106 Q92 108 97 110 M102 78 Q110 82 114 86 M102 90 Q110 94 116 98 M102 102 Q110 105 117 108" style="stroke:var(--bg);stroke-width:1.3;fill:none"/>`;

  /* 曼谷：鄭王廟 */
  const prang = (x, top, base, w) => {
    const h = base - top, s = w / 2;
    return `<path class="t o" d="M${x} ${top} L${x + s * 0.18} ${top + h * 0.2} L${x + s * 0.35} ${top + h * 0.26} L${x + s * 0.45} ${top + h * 0.5} L${x + s * 0.65} ${top + h * 0.56} L${x + s * 0.75} ${top + h * 0.82} L${x + s} ${top + h * 0.88} V${base} H${x - s} V${top + h * 0.88} L${x - s * 0.75} ${top + h * 0.82} L${x - s * 0.65} ${top + h * 0.56} L${x - s * 0.45} ${top + h * 0.5} L${x - s * 0.35} ${top + h * 0.26} L${x - s * 0.18} ${top + h * 0.2} Z"/>
      <path class="o thin" d="M${x - s * 0.35} ${top + h * 0.26} H${x + s * 0.35} M${x - s * 0.65} ${top + h * 0.56} H${x + s * 0.65} M${x - s} ${top + h * 0.88} H${x + s}"/>`;
  };
  ART.BKK = `
    ${cloud(126, 66, 0.8)}
    <path class="o" d="M100 50 V58"/>${prang(100, 58, 134, 52)}
    ${prang(60, 90, 134, 26)}${prang(140, 90, 134, 26)}
    <path class="o" d="M42 134 H158"/>
    <path class="f" d="M92 134 V124 A8 8 0 0 1 108 124 V134 Z"/>`;

  /* 新加坡：南洋店屋與蘭花 */
  const shophouse = (x, w, top) => `
    <rect class="t o" x="${x}" y="${top}" width="${w}" height="${134 - top}"/>
    <path class="f" d="M${x - 2} ${top} H${x + w + 2} V${top + 5} H${x - 2} Z"/>
    <path class="p o" d="M${x + w * 0.2} ${top + 26} V${top + 16} A${w * 0.15} ${w * 0.15} 0 0 1 ${x + w * 0.5} ${top + 16} V${top + 26} Z M${x + w * 0.5} ${top + 26} V${top + 16} A${w * 0.15} ${w * 0.15} 0 0 1 ${x + w * 0.8} ${top + 16} V${top + 26} Z"/>
    <path class="o thin" d="M${x} ${top + 32} H${x + w}"/>
    <path class="p o" d="M${x + w * 0.3} 134 V${top + 42} H${x + w * 0.7} V134"/>`;
  ART.SIN = `
    ${shophouse(50, 32, 80)}${shophouse(84, 32, 72)}${shophouse(118, 32, 84)}
    <path class="o" d="M42 134 H158"/>
    <g transform="translate(66 62)"><path class="f" d="M0 0 C-8 -10 -14 -4 -10 2 Z M0 0 C8 -10 14 -4 10 2 Z M0 0 C-10 4 -8 12 -2 8 Z M0 0 C10 4 8 12 2 8 Z M0 0 C-3 -12 3 -12 0 0 Z"/><circle class="p" r="2"/></g>`;

  /* 巴黎：艾菲爾鐵塔 */
  ART.CDG = `
    ${cloud(46, 76)}${cloud(126, 64, 0.9)}
    <path class="o" d="M100 50 V58"/>
    <path class="t o" d="M97 58 H103 L106 82 L109 100 Q113 118 126 134 H112 Q106 120 100 120 Q94 120 88 134 H74 Q87 118 91 100 L94 82 Z"/>
    <path class="o" d="M86 100 H114 M91 82 H109"/>
    <path class="o thin" d="M95 84 L105 98 M105 84 L95 98 M97 64 L103 78 M103 64 L97 78 M92 104 L108 116 M108 104 L92 116"/>
    <path class="o" d="M42 134 H158"/>
    <path class="t o" d="M48 134 V124 Q54 114 60 124 V134 M140 134 V124 Q146 114 152 124 V134"/>`;

  /* 倫敦：大笨鐘與雙層巴士 */
  ART.LHR = `
    <path class="f" d="M55 72 L67 52 L79 72 Z"/>
    <rect class="t o" x="56" y="72" width="22" height="62"/>
    <circle class="p o" cx="67" cy="84" r="7"/><path class="o thin" d="M67 84 V79.5 M67 84 L70 86"/>
    <path class="o thin" d="M56 96 H78 M56 112 H78 M62 100 v8 M72 100 v8 M62 116 v8 M72 116 v8"/>
    <rect class="f" x="88" y="94" width="64" height="36" rx="5"/>
    <path class="p" d="M93 99 h10 v8 h-10 Z M106 99 h10 v8 h-10 Z M119 99 h10 v8 h-10 Z M132 99 h15 v8 h-15 Z M93 114 h8 v8 h-8 Z M104 114 h10 v8 h-10 Z M117 114 h10 v8 h-10 Z M137 114 h10 v13 h-10 Z"/>
    <circle class="p o" cx="101" cy="131" r="5"/><circle class="p o" cx="139" cy="131" r="5"/>
    <path class="o" d="M42 134 H158"/>`;

  /* 紐約：自由女神與帝國大廈 */
  ART.JFK = `
    <path class="t o" d="M112 134 V98 H116 V86 H120 V74 H123 V60 H125 V74 H128 V86 H132 V98 H136 V134"/>
    <path class="t o" d="M98 134 V104 H110 V134 M138 134 V92 H150 V134"/>
    <path class="o thin" d="M118 92 v6 M124 80 v6 M124 92 v6 M130 92 v6 M124 104 v24 M118 104 v24 M130 104 v24"/>
    <rect class="t o" x="54" y="116" width="32" height="18"/><path class="o thin" d="M58 122 H82"/>
    <path class="f" d="M62 116 L65 96 Q70 90 75 96 L78 116 Z"/>
    <circle class="f" cx="70" cy="88" r="5"/>
    <path class="o thin" d="M64 86 l-4 -3 M66 83 l-2 -5 M70 82 v-5 M74 83 l2 -5 M76 86 l4 -3"/>
    <path class="o" d="M74 95 L82 72" style="stroke-width:3.2"/>
    <path class="f" d="M78 72 H86 L84 66 H80 Z M82 66 Q78 60 82 55 Q86 60 82 66 Z"/>
    <path class="o" d="M42 134 H158"/>`;

  /* 雪梨：港灣大橋與帆船 */
  ART.SYD = `
    <circle class="t o" cx="132" cy="70" r="9"/>
    <path class="o" d="M48 112 Q100 58 152 112" style="stroke-width:3"/>
    <path class="o thin" d="M54 112 Q100 72 146 112"/>
    <path class="o thin" d="M64 112 V94 M76 112 V84 M88 112 V79 M100 112 V77 M112 112 V79 M124 112 V84 M136 112 V94"/>
    <path class="o" d="M42 112 H158" style="stroke-width:3"/>
    <rect class="f" x="40" y="98" width="12" height="18"/><rect class="f" x="148" y="98" width="12" height="18"/>
    ${waves(122)}${waves(130, 52, 148)}
    <path class="f" d="M70 126 H90 L86 132 H74 Z M80 125 V108 L90 124 Z"/>`;

  /* ---------- 更多城市地標 ---------- */
  const ground = '<path class="o" d="M42 134 H158"/>';
  const sun = (x, y, r = 11) => `<circle class="t o" cx="${x}" cy="${y}" r="${r}"/>`;
  const snow = (x, y, s = 5) => `<path class="o thin" d="M${x - s} ${y} H${x + s} M${x - s / 2} ${y - s * 0.87} L${x + s / 2} ${y + s * 0.87} M${x + s / 2} ${y - s * 0.87} L${x - s / 2} ${y + s * 0.87}"/>`;
  const palm = (x, base, lean = 6, top = 74) => `
    <path class="o" style="stroke-width:3" d="M${x} ${base} Q${x - lean / 2} ${(base + top) / 2} ${x + lean} ${top}"/>
    <path class="f" d="M${x + lean} ${top} q-14 -8 -26 2 q13 -4 24 2 Z M${x + lean} ${top} q14 -10 28 -2 q-14 0 -26 4 Z M${x + lean} ${top} q-6 -14 -18 -14 q10 6 16 16 Z M${x + lean} ${top} q16 2 22 14 q-10 -8 -22 -12 Z"/>`;
  const pine = (x, base, h = 26) => `<path class="f" d="M${x} ${base - h} L${x + h * 0.3} ${base - h * 0.55} H${x + h * 0.15} L${x + h * 0.42} ${base - h * 0.15} H${x + 2} V${base} H${x - 2} V${base - h * 0.15} H${x - h * 0.42} L${x - h * 0.15} ${base - h * 0.55} H${x - h * 0.3} Z"/>`;
  const balloon = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path class="t o" d="M0 -16 C-14 -16 -16 0 -6 10 L-4 14 H4 L6 10 C16 0 14 -16 0 -16 Z"/>
    <path class="o thin" d="M0 -16 C-6 -6 -5 6 -3 13 M0 -16 C6 -6 5 6 3 13 M-15 -4 H15"/>
    <rect class="f" x="-3.5" y="17" width="7" height="5"/><path class="o thin" d="M-4 14 L-3 17 M4 14 L3 17"/></g>`;
  const pagodaTiers = (x, top, n, w0, dw, gap) => Array.from({ length: n }, (_, i) => {
    const y = top + i * gap, w = w0 + i * dw;
    return `<path class="f" d="M${x - w} ${y + 4} Q${x - w + 5} ${y + 2} ${x - w + 7} ${y - 2} H${x + w - 7} Q${x + w - 5} ${y + 2} ${x + w} ${y + 4} Z"/><rect class="t o" x="${x - w * 0.55}" y="${y + 4}" width="${w * 1.1}" height="${gap - 4}"/>`;
  }).join('');
  const lantern = (x, y) => `<path class="o thin" d="M${x} ${y - 10} V${y - 7}"/><ellipse class="f" cx="${x}" cy="${y}" rx="5" ry="7"/><path class="p" d="M${x - 5} ${y - 2} H${x + 5} V${y - 1} H${x - 5} Z M${x - 5} ${y + 2} H${x + 5} V${y + 3} H${x - 5} Z"/>`;

  /* === 日本 === */
  ART.FUK = `${lantern(152, 98)}${lantern(46, 98)}
    <path class="f" d="M48 80 H152 L144 90 H56 Z"/>
    <rect class="t o" x="58" y="90" width="84" height="14"/>
    <path class="o thin" d="M72 90 V104 M86 90 V104 M100 90 V104 M114 90 V104 M128 90 V104"/>
    <rect class="o" x="54" y="104" width="92" height="20"/><path class="o thin" d="M54 112 H146"/>
    <circle class="p o" cx="72" cy="127" r="6"/><circle class="p o" cx="128" cy="127" r="6"/>
    <path class="o thin" d="M90 70 q3 -5 0 -10 M100 70 q3 -5 0 -10 M110 70 q3 -5 0 -10"/>${ground}`;
  ART.CTS = `${snow(52, 64)}${snow(148, 70)}${snow(60, 84, 3.5)}${snow(140, 88, 3.5)}
    <rect class="t o" x="62" y="102" width="76" height="32"/>
    <path class="f" d="M54 104 L100 84 L146 104 Z"/>
    <rect class="t o" x="90" y="66" width="20" height="20"/>
    <circle class="p o" cx="100" cy="76" r="6"/><path class="o thin" d="M100 76 V72 M100 76 L103 77"/>
    <path class="f" d="M86 66 L100 52 L114 66 Z"/>
    <path class="p o" d="M70 112 h8 v12 h-8 Z M86 112 h8 v12 h-8 Z M106 112 h8 v12 h-8 Z M122 112 h8 v12 h-8 Z"/>${ground}`;
  ART.OKA = `${sun(140, 64, 9)}
    <path class="f" d="M48 102 Q58 98 62 92 H138 Q142 98 152 102 Z"/>
    <rect class="t o" x="68" y="84" width="64" height="8"/>
    <path class="f" d="M60 86 Q70 82 74 76 H126 Q130 82 140 86 Z"/>
    <rect class="f" x="60" y="102" width="5" height="32"/><rect class="f" x="80" y="102" width="5" height="32"/>
    <rect class="f" x="115" y="102" width="5" height="32"/><rect class="f" x="135" y="102" width="5" height="32"/>
    <rect class="o" x="92" y="78" width="16" height="6"/>
    ${sakura(52, 66, 5)}${ground}`;
  ART.ISG = `${sun(128, 70)}
    <path class="t o" d="M44 116 Q62 92 80 116 Z M70 118 Q92 100 112 118 Z"/>
    <path class="f" d="M118 112 H150 L144 120 H124 Z M134 111 V88 L148 108 Z"/>
    ${waves(122)}${waves(130, 52, 148)}
    <path class="o thin" d="M56 80 q6 -4 12 0 M64 70 q5 -3 10 0"/>`;
  ART.NGO = `
    <path class="f" d="M44 112 Q68 106 78 94 H122 Q132 106 156 112 Z"/>
    <path class="f" d="M80 94 C76 84 84 74 92 74 C88 80 90 86 96 88 C90 90 84 92 80 94 Z"/>
    <path class="f" d="M120 94 C124 84 116 74 108 74 C112 80 110 86 104 88 C110 90 116 92 120 94 Z"/>
    <path class="f" d="M84 93 H116 V96 H84 Z"/>
    <rect class="t o" x="56" y="112" width="88" height="22"/>
    <path class="p o" d="M66 118 h10 v8 h-10 Z M86 118 h10 v8 h-10 Z M104 118 h10 v8 h-10 Z M124 118 h10 v8 h-10 Z"/>
    ${cloud(46, 72)}${cloud(132, 70, 0.8)}`;
  ART.HKD = `
    <path class="t o" d="M100 62 L109 86 L136 86 L114 101 L122 126 L100 111 L78 126 L86 101 L64 86 L91 86 Z"/>
    <path class="o thin" d="M100 52 L113 82 L148 82 L120 102 L131 136 L100 117 L69 136 L80 102 L52 82 L87 82 Z"/>
    <rect class="f" x="96" y="92" width="8" height="8"/>
    ${pine(58, 134, 18)}${pine(144, 134, 18)}`;
  ART.AOJ = `
    <path class="t o" d="M76 84 C60 78 50 94 54 108 C58 124 72 130 78 126 C84 130 98 124 100 108 C104 94 92 78 76 84 Z"/>
    <path class="t o" d="M124 92 C110 86 102 100 106 112 C110 126 122 130 126 127 C131 130 144 124 146 112 C148 100 138 86 124 92 Z"/>
    <path class="o" d="M77 84 Q78 74 82 70 M125 92 Q126 82 129 78"/>
    <path class="f" d="M82 72 Q92 64 98 72 Q90 76 82 72 Z M129 80 Q138 72 144 80 Q136 84 129 80 Z"/>
    <path class="o thin" d="M64 98 Q62 106 66 112 M114 104 Q112 110 115 115"/>${ground}`;
  ART.HIJ = `
    <path class="t o" d="M42 104 Q62 80 84 98 Q104 76 130 96 Q144 86 158 100"/>
    <path class="f" d="M62 96 Q100 88 138 96 L139 102 Q100 95 61 102 Z"/>
    <rect class="f" x="66" y="108" width="68" height="4"/>
    <rect class="f" x="72" y="100" width="6" height="30"/><rect class="f" x="122" y="100" width="6" height="30"/>
    <rect class="f" x="97" y="101" width="6" height="8"/>
    ${waves(126)}${waves(133, 52, 148)}`;
  ART.KMJ = `${cloud(46, 70)}
    <path class="o" d="M52 134 L60 116 H140 L148 134"/>
    <path class="o thin" d="M56 125 H144"/>
    <path class="f" d="M62 116 V104 H138 V116 Z M70 104 Q64 100 58 100 Q70 98 74 92 H126 Q130 98 142 100 Q136 100 130 104 Z"/>
    <path class="f" d="M78 92 V82 H122 V92 Z M84 82 Q78 78 72 78 Q82 76 86 70 H114 Q118 76 128 78 Q122 78 116 82 Z"/>
    <path class="f" d="M88 70 V62 H112 V70 Z M92 62 L100 54 L108 62 Z"/>
    <path class="p" d="M70 107 h6 v5 h-6 Z M86 107 h6 v5 h-6 Z M108 107 h6 v5 h-6 Z M124 107 h6 v5 h-6 Z M94 85 h4 v4 h-4 Z M104 85 h4 v4 h-4 Z"/>`;
  ART.KOJ = `
    <path class="t o" d="M52 116 L84 76 Q100 70 116 76 L148 116 Z"/>
    <path class="o" d="M90 72 q-6 -8 2 -12 q-2 -8 8 -8 q6 -6 12 2 q8 0 6 8"/>
    <path class="f" d="M84 76 Q100 70 116 76 L112 82 Q100 78 88 82 Z"/>
    ${waves(122)}
    <path class="f" d="M100 126 H140 L134 133 H106 Z"/><rect class="f" x="112" y="118" width="16" height="8"/><path class="o thin" d="M122 118 V112"/>`;
  ART.TAK = `
    <path class="o thin" d="M80 74 q4 -6 0 -12 M100 72 q4 -6 0 -12 M120 74 q4 -6 0 -12"/>
    <path class="t o" d="M50 90 H150 Q148 122 118 128 H82 Q52 122 50 90 Z"/>
    <path class="o" d="M50 90 H150"/>
    <path class="o thin" d="M62 96 Q80 104 98 96 Q116 104 136 96 M66 104 Q84 112 100 104 Q118 112 132 104"/>
    <rect class="f" x="86" y="128" width="28" height="5"/>
    <path class="o" style="stroke-width:3" d="M118 60 L150 92 M126 56 L154 86"/>`;
  ART.FSZ = `${sun(132, 62, 8)}
    <path class="t o" d="M56 100 L88 66 Q100 60 112 66 L144 100 Z"/>
    <path class="f" d="M88 66 Q100 60 112 66 L106 72 L100 68 L94 73 Z"/>
    <path class="f" d="M42 110 Q100 98 158 110 V116 Q100 104 42 116 Z M42 122 Q100 110 158 122 V128 Q100 116 42 128 Z"/>
    <path class="o thin" d="M42 104 Q100 92 158 104"/>${ground}`;
  ART.SDJ = `
    <path class="o" d="M44 56 H156"/>
    ${[62, 100, 138].map(x => `<path class="o thin" d="M${x} 56 V64"/><circle class="t o" cx="${x}" cy="74" r="10"/>
      <path class="f" d="M${x - 10} 84 H${x + 10} L${x + 12} 132 H${x + 6} L${x + 4} 92 L${x} 132 L${x - 4} 92 L${x - 6} 132 H${x - 12} Z"/>`).join('')}`;
  ART.KIJ = `
    <path class="t o" d="M78 58 H92 V66 Q108 76 106 100 V130 Q106 134 102 134 H68 Q64 134 64 130 V100 Q62 76 78 66 Z"/>
    <rect class="f" x="70" y="96" width="30" height="20"/><path class="p" d="M78 102 H92 M78 108 H92" style="stroke:var(--bg);stroke-width:2"/>
    <path class="t o" d="M114 112 H134 L132 132 H116 Z"/>
    <path class="o" d="M144 134 Q146 100 140 70 M150 134 Q152 104 156 80"/>
    <path class="f" d="M140 70 q-4 6 0 12 q4 -6 0 -12 Z M141 84 q-5 5 -1 11 q5 -5 1 -11 Z M156 80 q-4 6 0 12 q4 -6 0 -12 Z M154 94 q-5 5 -1 11 q5 -5 1 -11 Z"/>`;
  ART.TOY = `
    <path class="t o" d="M42 106 L64 72 L78 88 L98 58 L120 90 L134 76 L158 106 Z"/>
    <path class="f" d="M64 72 L70 81 L66 84 L61 77 Z M98 58 L106 70 L100 74 L94 68 L90 70 Z M134 76 L140 85 L135 87 Z"/>
    ${[56, 74, 92, 110, 128, 146].map((x, i) => `<path class="o thin" d="M${x} 134 V118"/><path class="${i % 2 ? 'f' : 't o'}" d="M${x - 5} 112 Q${x - 5} 120 ${x} 120 Q${x + 5} 120 ${x + 5} 112 L${x + 2.5} 115 L${x} 111 L${x - 2.5} 115 Z"/>`).join('')}
    <path class="f" d="M42 112 H158 V116 H42 Z" style="fill-opacity:.25"/>${ground}`;
  ART.KMQ = `
    <path class="t o" d="M70 80 H130 L120 70 H80 Z"/><path class="f" d="M96 70 L100 62 L104 70 Z"/>
    <rect class="t o" x="88" y="80" width="24" height="14"/><rect class="p o" x="94" y="84" width="12" height="7"/>
    <path class="f" d="M84 94 H116 V98 H84 Z"/>
    <path class="o" style="stroke-width:3.4" d="M92 98 L84 126 M108 98 L120 120"/>
    ${waves(124, 46, 154)}${waves(131, 58, 142)}
    <path class="o" d="M136 70 Q150 60 158 64"/><path class="f" d="M140 64 q8 -6 14 0 q-8 2 -14 0 Z M148 70 q6 -5 10 0 q-5 2 -10 0 Z"/>`;
  ART.OKJ = `
    <path class="t o" d="M100 70 C76 70 60 92 66 112 C72 130 92 134 100 126 C108 134 128 130 134 112 C140 92 124 70 100 70 Z"/>
    <path class="o" d="M100 72 Q96 96 100 126"/>
    <path class="f" d="M100 70 Q84 56 70 62 Q82 74 100 70 Z M100 70 Q114 54 130 60 Q118 74 100 70 Z"/>
    <path class="o thin" d="M100 70 V62"/>${ground}`;
  ART.MYJ = `
    <path class="f" d="M50 104 Q60 100 64 94 H136 Q140 100 150 104 Z"/>
    <rect class="t o" x="60" y="104" width="80" height="30"/>
    <path class="o thin" d="M60 114 H140 M76 104 V134 M92 104 V134 M108 104 V134 M124 104 V134"/>
    <rect class="t o" x="74" y="84" width="52" height="10"/>
    <path class="f" d="M66 86 Q76 82 80 76 H120 Q124 82 134 86 Z"/>
    <rect class="t o" x="90" y="64" width="20" height="12"/><path class="f" d="M84 66 L100 54 L116 66 Z"/>
    <path class="o thin" d="M50 76 q3 -5 0 -10 q-3 -5 0 -10 M150 76 q3 -5 0 -10 q-3 -5 0 -10"/>`;
  ART.KMI = `${sun(70, 68, 10)}
    ${palm(128, 120, 8, 70)}
    <path class="f" d="M42 120 H112 V124 H42 Z M48 126 H106 V129 H48 Z M54 131 H100 V134 H54 Z"/>
    ${waves(122, 112, 158)}`;
  ART.HSG = `${balloon(70, 86, 1.25)}${balloon(124, 74, 1)}${balloon(142, 112, 0.7)}
    <path class="o thin" d="M42 134 Q70 124 100 130 Q130 136 158 128"/>${cloud(48, 120, 0.8)}`;
  ART.HNA = `${[[54, 62], [80, 56], [118, 60], [148, 66], [66, 78], [136, 80]].map(([x, y]) => `<circle class="f" cx="${x}" cy="${y}" r="1.8"/>`).join('')}
    <path class="o thin" d="M44 104 Q100 70 156 60"/>
    <path class="f" d="M58 100 H94 V122 H54 V108 Z"/><rect class="f" x="62" y="88" width="10" height="12"/><path class="f" d="M60 86 H74 V89 H60 Z"/>
    <rect class="t o" x="98" y="96" width="26" height="26"/><rect class="t o" x="128" y="98" width="24" height="24"/>
    <path class="p o" d="M102 101 h7 v7 h-7 Z M113 101 h7 v7 h-7 Z M132 103 h7 v7 h-7 Z M142 103 h6 v7 h-6 Z"/>
    ${[64, 84, 106, 118, 134, 146].map(x => `<circle class="p o" cx="${x}" cy="126" r="5"/>`).join('')}
    <path class="o thin" d="M66 84 q-4 -6 4 -10 q0 -8 10 -6"/>${ground}`;
  ART.IBR = `${sun(128, 66, 9)}
    <path class="t o" d="M42 134 Q60 92 100 100 Q138 108 158 96 V134 Z"/>
    ${[[56, 118], [66, 110], [78, 104], [90, 112], [104, 106], [118, 110], [132, 104], [146, 104], [72, 124], [98, 122], [124, 120], [146, 118], [60, 128], [112, 128], [138, 128]].map(([x, y]) => `<circle class="f" cx="${x}" cy="${y}" r="2.2"/>`).join('')}
    ${pine(70, 98, 18)}`;

  /* === 韓國 === */
  ART.PUS = `
    <path class="t o" d="M42 134 V110 L58 98 L74 104 L92 88 L112 94 L130 80 L158 92 V134 Z"/>
    ${[[50, 112, 12, 10], [66, 116, 14, 10], [84, 104, 12, 12], [100, 112, 14, 10], [118, 98, 12, 12], [134, 106, 14, 10], [56, 124, 14, 10], [76, 122, 12, 12], [96, 124, 14, 10], [116, 118, 12, 12], [134, 120, 14, 12]].map(([x, y, w, h], i) =>
      `<rect class="${i % 3 ? 't o' : 'f'}" x="${x}" y="${y}" width="${w}" height="${h}"/><path class="o thin" d="M${x - 1} ${y} L${x + w / 2} ${y - 4} L${x + w + 1} ${y}"/>`).join('')}
    <path class="o thin" d="M118 66 q6 -4 12 0 M128 60 q5 -3 10 0"/>`;
  ART.CJU = `
    <path class="t o" d="M110 134 Q122 84 158 80"/>
    <path class="t o" d="M68 66 Q68 54 86 54 Q104 54 104 66 L108 70 H64 Z"/>
    <path class="t o" d="M70 70 Q66 88 68 104 Q66 124 72 134 H100 Q106 124 104 104 Q106 88 102 70 Z"/>
    <ellipse class="p o" cx="78" cy="82" rx="5" ry="6"/><ellipse class="p o" cx="94" cy="82" rx="5" ry="6"/>
    <path class="o" d="M86 86 Q82 96 86 98 Q90 96 86 86"/><path class="o thin" d="M80 104 Q86 106 92 104"/>
    <path class="o" d="M70 114 Q82 108 86 116 M102 110 Q92 108 88 118"/>
    <circle class="t o" cx="136" cy="118" r="7"/><path class="f" d="M136 111 q4 -4 8 -2 q-4 3 -8 2 Z"/>${ground}`;

  /* === 中國 === */
  ART.PVG = `
    <path class="t o" d="M44 116 V92 H60 V116 M60 116 V86 H80 V116 M80 116 V96 H92 V116 M108 116 V96 H120 V116 M120 116 V84 H140 V116 M140 116 V94 H156 V116"/>
    <path class="t o" d="M92 116 V78 H108 V116"/><path class="f" d="M90 78 H110 L100 62 Z"/><path class="o thin" d="M100 62 V54"/>
    <circle class="p o" cx="100" cy="88" r="4"/>
    <path class="f" d="M62 86 Q70 78 78 86 Z M122 84 Q130 74 138 84 Z"/>
    <path class="o thin" d="M48 100 h8 M64 96 h12 M64 104 h12 M124 94 h12 M124 102 h12 M144 102 h8"/>
    <path class="o" d="M42 116 H158"/>${waves(124)}
    <path class="f" d="M62 128 H96 L92 133 H66 Z"/><rect class="f" x="72" y="122" width="14" height="6"/>`;
  ART.PEK = `
    <path class="o" d="M100 50 V56"/>
    <path class="f" d="M86 66 Q100 52 114 66 Z"/><rect class="t o" x="88" y="66" width="24" height="8"/>
    <path class="f" d="M76 80 Q100 64 124 80 Z"/><rect class="t o" x="80" y="80" width="40" height="8"/>
    <path class="f" d="M64 96 Q100 76 136 96 Z"/><rect class="t o" x="70" y="96" width="60" height="14"/>
    <path class="o thin" d="M80 96 V110 M90 96 V110 M100 96 V110 M110 96 V110 M120 96 V110"/>
    <path class="t o" d="M58 110 H142 V118 H58 Z M50 118 H150 V126 H50 Z M44 126 H156 V134 H44 Z"/>
    <path class="o thin" d="M92 110 V134 M108 110 V134"/>`;
  ART.CAN = `
    <path class="o thin" d="M84 64 q4 -6 0 -12 M100 62 q4 -6 0 -12 M116 64 q4 -6 0 -12"/>
    <path class="t o" d="M60 76 Q100 64 140 76 V84 H60 Z"/>
    <rect class="t o" x="60" y="84" width="80" height="20"/><path class="o thin" d="M60 90 H140 M60 98 H140"/>
    <rect class="t o" x="56" y="104" width="88" height="22"/><path class="o thin" d="M56 110 H144 M56 118 H144"/>
    <ellipse class="p o" cx="80" cy="80" rx="8" ry="3"/><ellipse class="p o" cx="100" cy="78" rx="8" ry="3"/><ellipse class="p o" cx="120" cy="80" rx="8" ry="3"/>
    <path class="o" style="stroke-width:3" d="M128 128 L156 98 M134 130 L158 104"/>${ground}`;
  ART.PKX = ART.PEK;
  ART.HGH = `
    <path class="t o" d="M42 104 Q72 80 104 100"/>
    <path class="o" d="M70 62 V56"/>${pagodaTiers(70, 62, 4, 9, 2, 10)}
    <path class="o" d="M42 104 H158"/>
    <path class="o" d="M104 116 Q122 96 140 116"/><path class="o thin" d="M98 116 H146"/>
    ${waves(122)}${waves(130, 52, 148)}
    <path class="o" d="M148 56 Q144 78 152 104 M148 60 Q138 76 140 96 M150 58 Q158 74 156 92"/>`;
  ART.TFU = `
    <path class="o" style="stroke-width:3" d="M138 134 V56 M152 134 V66"/><path class="o thin" d="M138 80 H140 M138 104 H140 M152 92 H154 M152 114 H154"/>
    <path class="f" d="M138 70 q10 -6 16 -2 q-8 4 -16 2 Z M152 84 q-10 -6 -16 -2 q8 4 16 2 Z"/>
    <path class="t o" d="M66 134 Q54 116 66 100 Q78 92 96 100 Q110 112 104 134 Z"/>
    <circle class="t o" cx="84" cy="80" r="17"/>
    <circle class="f" cx="70" cy="66" r="6"/><circle class="f" cx="98" cy="66" r="6"/>
    <ellipse class="f" cx="77" cy="80" rx="5" ry="6" transform="rotate(-20 77 80)"/><ellipse class="f" cx="91" cy="80" rx="5" ry="6" transform="rotate(20 91 80)"/>
    <circle class="p" cx="78" cy="80" r="1.6"/><circle class="p" cx="90" cy="80" r="1.6"/><ellipse class="f" cx="84" cy="88" rx="3" ry="2"/>
    <path class="f" d="M64 104 Q56 114 62 124 L72 120 Q70 112 74 106 Z M98 104 Q112 106 122 98 L124 104 Q112 114 100 114 Z"/>
    <path class="f" d="M66 126 h14 v8 h-14 Z M90 126 h14 v8 h-14 Z"/>${ground}`;
  ART.CKG = `
    <path class="o thin" d="M80 70 q4 -6 0 -12 M100 66 q4 -6 0 -12 M120 70 q4 -6 0 -12"/>
    <path class="o" style="stroke-width:3" d="M52 86 H148"/>
    <path class="t o" d="M56 86 Q60 124 100 124 Q140 124 144 86 Z"/>
    <path class="f" d="M100 86 Q88 96 100 106 Q112 116 100 124 Q138 120 142 86 Z"/>
    <path class="p" d="M114 94 q6 -2 8 4 q-6 2 -8 -4 Z M124 104 q6 -2 8 4 q-6 2 -8 -4 Z M112 110 q5 -1 6 4 q-5 1 -6 -4 Z"/>
    <path class="o" d="M60 124 L56 134 M140 124 L144 134 M46 86 h6 M148 86 h6"/>${ground}`;
  ART.XIY = `
    <path class="t o" d="M42 134 V104 H158 V134"/>
    <path class="o" d="M42 104 V98 h8 v6 h8 v-6 h8 v6 h8 v-6 h8 M118 104 v-6 h8 v6 h8 v-6 h8 v6 h8 v-6 h8 V104"/>
    <path class="p o" d="M90 134 V118 A10 10 0 0 1 110 118 V134"/>
    <rect class="t o" x="74" y="84" width="52" height="20"/><path class="o thin" d="M74 92 H126 M84 92 V104 M96 92 V104 M104 92 V104 M116 92 V104"/>
    <path class="f" d="M62 86 Q72 82 76 76 H124 Q128 82 138 86 Z"/>
    <rect class="t o" x="84" y="66" width="32" height="10"/><path class="f" d="M74 68 Q84 64 88 58 H112 Q116 64 126 68 Z"/>`;
  ART.TAO = `
    <path class="o" d="M42 112 H100"/><path class="o thin" d="M48 112 V122 M62 112 V122 M76 112 V122 M90 112 V122"/>
    <path class="t o" d="M98 112 V92 H138 V112 Z"/>
    <path class="f" d="M92 92 Q104 86 108 76 H128 Q132 86 144 92 Z"/><path class="f" d="M110 76 Q118 64 126 76 Z"/><path class="o thin" d="M118 66 V58"/>
    <path class="o thin" d="M104 92 V112 M112 92 V112 M124 92 V112 M132 92 V112"/>
    ${waves(122)}${waves(130, 52, 148)}
    <path class="o thin" d="M56 74 q5 -4 10 0 q5 -4 10 0 M64 86 q4 -3 8 0 q4 -3 8 0"/>`;
  ART.KMG = `
    <path class="t o" d="M48 134 L52 96 L58 70 L64 98 L66 134 Z M70 134 L74 86 L82 60 L88 92 L90 134 Z M96 134 L98 104 L104 80 L110 104 L112 134 Z M116 134 L120 92 L128 66 L134 96 L136 134 Z M140 134 L142 106 L148 88 L152 110 L154 134 Z"/>
    <path class="o thin" d="M58 80 L56 100 M82 72 L80 96 M128 78 L126 100"/>
    ${sakura(104, 66, 4)}${sakura(146, 72, 3)}${ground}`;

  /* === 東南亞 === */
  ART.MNL = `
    <path class="f" d="M56 84 H136 V90 H56 Z"/>
    <path class="t o" d="M54 90 H138 Q150 92 152 104 V120 H48 V100 Q48 90 54 90 Z"/>
    <path class="p o" d="M60 94 h12 v10 h-12 Z M76 94 h12 v10 h-12 Z M92 94 h12 v10 h-12 Z M108 94 h12 v10 h-12 Z"/>
    <path class="o" d="M124 94 V120 M48 110 H152"/><rect class="f" x="140" y="104" width="12" height="10"/>
    <circle class="p o" cx="66" cy="122" r="8"/><circle class="p o" cx="134" cy="122" r="8"/>
    <path class="f" d="M92 84 l-4 -12 l6 6 l4 -10 l4 10 l6 -6 l-4 12 Z"/>
    <path class="o thin" d="M48 104 h-4 M64 116 H72 M42 132 H158"/>`;
  ART.CNX = `
    <path class="o" d="M130 50 V60"/>${prang(130, 60, 108, 22)}
    <path class="f" d="M112 108 H148 L156 116 H104 Z"/>
    <path class="f" d="M52 132 V112 Q48 96 62 90 Q76 84 90 92 Q100 98 98 112 V132 H90 V118 H82 V132 H74 V120 H66 V132 Z"/>
    <path class="f" d="M50 104 Q42 112 44 124 Q48 124 48 118 Q50 112 54 110 Z"/>
    <circle class="p" cx="58" cy="98" r="1.8"/><path class="p o thin" d="M62 104 Q66 108 64 112" style="stroke:var(--bg)"/>
    ${ground}`;
  ART.HKT = `
    <path class="t o" d="M52 120 Q46 92 56 78 Q66 70 70 86 Q74 104 70 120 Z M108 120 Q102 84 116 66 Q130 60 132 84 Q134 104 128 120 Z M136 120 Q134 104 142 98 Q150 96 150 108 V120 Z"/>
    <path class="o thin" d="M58 84 Q60 98 58 112 M118 74 Q122 92 118 112"/>
    ${waves(124)}
    <path class="f" d="M72 124 Q98 132 106 120 H78 Z"/><path class="o" d="M106 120 L112 112"/><path class="o thin" d="M78 120 L74 112"/>`;
  ART.KUL = `
    <path class="t o" d="M48 134 V104 H152 V134"/>
    <path class="p o" d="M56 134 V120 A5 5 0 0 1 66 120 V134 M76 134 V120 A5 5 0 0 1 86 120 V134 M114 134 V120 A5 5 0 0 1 124 120 V134 M134 134 V120 A5 5 0 0 1 144 120 V134"/>
    <rect class="t o" x="90" y="76" width="20" height="58"/><circle class="p o" cx="100" cy="88" r="5"/>
    <path class="f" d="M88 76 Q100 56 112 76 Z"/><path class="o thin" d="M100 60 V52"/>
    <path class="f" d="M50 104 Q60 88 70 104 Z M130 104 Q140 88 150 104 Z"/><path class="o thin" d="M60 92 V86 M140 92 V86"/>
    <path class="o thin" d="M48 112 H90 M110 112 H152"/>`;
  ART.PEN = `
    <circle class="p o" cx="64" cy="120" r="13"/><circle class="p o" cx="136" cy="120" r="13"/>
    <path class="o thin" d="M64 107 V133 M51 120 H77 M136 107 V133 M123 120 H149"/>
    <path class="t o" d="M52 84 Q50 108 64 108 H96 Q102 96 96 84 Z"/>
    <path class="f" d="M48 84 Q74 72 100 84 Z"/>
    <path class="o" d="M96 104 L120 108 L136 120 M120 108 L118 90 M112 88 H124 M64 108 V120"/>
    <circle class="f" cx="118" cy="80" r="5"/><path class="o" d="M118 85 L116 100 L126 104"/>`;
  ART.BKI = `${sun(100, 98, 16)}
    <path class="t o" d="M42 116 L66 84 L74 92 L84 70 L92 80 L98 64 L106 78 L114 70 L122 88 L132 82 L158 116 Z"/>
    ${waves(122)}${waves(130, 52, 148)}
    <path class="f" d="M118 126 H150 L144 132 H124 Z"/><path class="o" d="M134 126 V108 L146 124"/>`;
  ART.SGN = `
    <path class="t o" d="M62 134 V82 H82 V134 M118 134 V82 H138 V134"/>
    <path class="f" d="M60 82 L72 52 L84 82 Z M116 82 L128 52 L140 82 Z"/>
    <path class="t o" d="M82 134 V98 L100 84 L118 98 V134"/>
    <circle class="p o" cx="100" cy="104" r="7"/><path class="p o" d="M92 134 V120 A8 8 0 0 1 108 120 V134"/>
    <path class="o thin" d="M66 96 h12 M66 108 h12 M122 96 h12 M122 108 h12 M72 52 V46 M128 52 V46"/>
    <path class="o thin" d="M68 48 H76 M124 48 H132"/>${ground}`;
  ART.HAN = `
    <path class="f" d="M64 82 Q80 78 86 68 H114 Q120 78 136 82 Z"/><path class="f" d="M94 68 Q100 58 106 68 Z"/>
    <rect class="t o" x="74" y="82" width="52" height="16"/><path class="o thin" d="M74 90 H126 M86 82 V98 M100 82 V98 M114 82 V98"/>
    <path class="f" d="M70 98 H130 V102 H70 Z"/><path class="o" style="stroke-width:5" d="M100 102 V124"/>
    ${waves(126)}${waves(133, 52, 148)}
    <path class="f" d="M52 118 q6 -10 12 0 q-6 4 -12 0 Z M136 116 q6 -10 12 0 q-6 4 -12 0 Z"/>
    <path class="o thin" d="M58 118 V126 M142 116 V126"/>`;
  ART.DAD = `
    <path class="o" style="stroke-width:4" d="M44 112 Q58 82 72 112 Q86 142 100 112 Q114 82 128 112 Q138 132 148 108"/>
    <path class="f" d="M146 110 L158 98 L154 108 L160 112 L150 114 Z"/>
    <path class="o thin" d="M48 106 l-4 -6 M60 92 l-2 -7 M72 96 l2 -6 M110 92 l-2 -7 M122 96 l2 -6"/>
    <path class="o" d="M42 118 H158"/><path class="o thin" d="M50 118 V126 M78 118 V126 M106 118 V126 M134 118 V126"/>
    ${waves(130)}`;
  ART.CXR = `
    <path class="t o" d="M78 134 V100 H122 V134"/>
    <path class="t o" d="M84 100 V84 H116 V100 M90 84 V72 H110 V84 M94 72 L100 58 L106 72"/>
    <path class="p o" d="M94 134 V116 A6 6 0 0 1 106 116 V134"/>
    <path class="o thin" d="M78 110 H122 M84 92 H116"/>
    ${palm(54, 134, 4, 92)}${palm(146, 134, -6, 96)}`;
  ART.PNH = `
    <path class="o" d="M100 48 V58"/>
    <path class="f" d="M96 58 H104 L108 76 H92 Z"/>
    <path class="f" d="M50 104 Q66 100 76 84 H124 Q134 100 150 104 Z"/>
    <path class="f" d="M70 88 Q82 86 88 76 H112 Q118 86 130 88 Z"/>
    <path class="f" d="M48 104 l-6 -8 l8 4 Z M152 104 l6 -8 l-8 4 Z"/>
    <rect class="t o" x="62" y="104" width="76" height="30"/>
    <path class="o thin" d="M62 112 H138 M76 112 V134 M90 112 V134 M110 112 V134 M124 112 V134"/>`;
  ART.CGK = `
    <path class="f" d="M100 54 Q92 58 96 66 Q94 60 100 58 Q106 60 104 66 Q108 58 100 54 Z"/>
    <path class="f" d="M95 66 H105 V70 H95 Z"/>
    <path class="t o" d="M97 70 L94 112 H106 L103 70 Z"/>
    <path class="t o" d="M60 112 H140 L132 122 H68 Z"/><rect class="t o" x="56" y="122" width="88" height="12"/>
    <path class="o thin" d="M74 122 V134 M88 122 V134 M112 122 V134 M126 122 V134"/>
    ${pine(48, 134, 16)}${pine(152, 134, 16)}`;
  ART.DPS = `
    <path class="t o" d="M52 134 V118 H58 V100 H64 V82 H70 V66 L78 58 V134 Z"/>
    <path class="t o" d="M148 134 V118 H142 V100 H136 V82 H130 V66 L122 58 V134 Z"/>
    <path class="o thin" d="M58 118 H78 M64 100 H78 M70 82 H78 M122 82 H130 M122 100 H136 M122 118 H142"/>
    <path class="o" d="M86 134 V128 H114 V134 M90 128 V122 H110 V128"/>
    <path class="f" d="M100 70 l3 -6 l3 6 l-3 6 Z M100 70 l-6 -3 l6 -3 Z" transform="translate(-3 18)"/>
    ${sun(100, 74, 9)}${ground}`;

  /* === 南亞中東 === */
  ART.DEL = `
    <path class="t o" d="M66 134 V76 H134 V134 H114 V104 A14 14 0 0 0 86 104 V134 Z"/>
    <path class="f" d="M60 76 H140 V70 H60 Z M74 70 H126 V62 H74 Z"/>
    <path class="o thin" d="M66 88 H134 M72 94 H82 M118 94 H128"/>
    <path class="o thin" d="M100 62 V54"/><path class="f" d="M96 54 Q100 46 104 54 Z"/>
    <path class="o" d="M50 134 H150"/><path class="o thin" d="M54 130 H146"/>`;
  ART.DXB = `
    <path class="t o" d="M46 118 V90 H58 V118 M56 118 V96 H92 V118"/>
    <rect class="t o" x="62" y="70" width="14" height="26"/><path class="o thin" d="M66 74 V86 M72 74 V86"/>
    <path class="f" d="M60 70 H78 V66 H60 Z"/>
    <path class="t o" d="M96 118 V100 H112 V118"/>
    <path class="o" d="M42 118 H158"/>${waves(126, 46, 154)}
    <path class="f" d="M112 112 Q134 124 156 108 L152 118 H118 Z"/>
    <path class="f" d="M132 110 V72 Q148 84 152 104 Z"/><path class="o" d="M132 110 V66"/>`;
  ART.IST = `
    <path class="t o" d="M72 104 Q72 76 100 70 Q128 76 128 104 Z"/><path class="o thin" d="M100 70 V60"/>
    <path class="f" d="M96 60 A4 4 0 1 0 103 56 A3 3 0 1 1 96 60 Z"/>
    <path class="t o" d="M60 110 Q60 94 74 92 V110 Z M140 110 Q140 94 126 92 V110 Z"/>
    <rect class="t o" x="56" y="104" width="88" height="30"/>
    <path class="p o" d="M92 134 V120 Q100 110 108 120 V134"/>
    <path class="o thin" d="M64 116 v8 M74 116 v8 M126 116 v8 M136 116 v8"/>
    ${[46, 52, 148, 154].map((x, i) => `<path class="t o" d="M${x - 2} 134 V${74 + (i % 2) * 8} L${x} ${66 + (i % 2) * 8} L${x + 2} ${74 + (i % 2) * 8} V134"/>`).join('')}
    <path class="o thin" d="M118 58 q4 -4 8 0 q4 -4 8 0"/>`;

  /* === 歐洲 === */
  const gable = (x, w, top, kind) => {
    const m = x + w / 2, roof = {
      step: `M${x} ${top + 14} V${top + 8} H${x + w * 0.2} V${top + 2} H${x + w * 0.4} V${top - 4} H${x + w * 0.6} V${top + 2} H${x + w * 0.8} V${top + 8} H${x + w} V${top + 14}`,
      bell: `M${x} ${top + 14} Q${x} ${top + 4} ${x + w * 0.25} ${top + 2} Q${x + w * 0.3} ${top - 6} ${m} ${top - 6} Q${x + w * 0.7} ${top - 6} ${x + w * 0.75} ${top + 2} Q${x + w} ${top + 4} ${x + w} ${top + 14}`,
      point: `M${x} ${top + 14} L${m} ${top - 6} L${x + w} ${top + 14}`,
    }[kind];
    return `<path class="t o" d="${roof} V134 H${x} Z"/>
      <path class="p o" d="M${x + w * 0.2} ${top + 20} h${w * 0.22} v8 h-${w * 0.22} Z M${x + w * 0.58} ${top + 20} h${w * 0.22} v8 h-${w * 0.22} Z M${x + w * 0.2} ${top + 36} h${w * 0.22} v8 h-${w * 0.22} Z M${x + w * 0.58} ${top + 36} h${w * 0.22} v8 h-${w * 0.22} Z"/>`;
  };
  ART.AMS = `${gable(48, 24, 72, 'step')}${gable(74, 24, 64, 'bell')}${gable(100, 24, 70, 'point')}${gable(126, 26, 66, 'step')}
    <path class="o" d="M42 120 H158"/>${waves(127)}`;
  ART.FRA = `${gable(48, 34, 70, 'step')}${gable(84, 32, 62, 'step')}${gable(118, 34, 70, 'step')}
    <path class="o thin" d="M48 98 L82 110 M82 98 L48 110 M84 90 L116 104 M116 90 L84 104 M118 98 L152 110 M152 98 L118 110"/>${ground}`;
  ART.MUC = `
    <rect class="t o" x="70" y="70" width="22" height="64"/><rect class="t o" x="108" y="70" width="22" height="64"/>
    <path class="f" d="M68 70 Q68 52 81 52 Q94 52 94 70 Z M106 70 Q106 52 119 52 Q132 52 132 70 Z"/>
    <path class="o thin" d="M81 52 V46 M119 52 V46"/>
    <path class="t o" d="M92 134 V96 L100 88 L108 96 V134"/>
    <path class="p o" d="M76 80 h10 v10 h-10 Z M114 80 h10 v10 h-10 Z M96 134 V118 A4 4 0 0 1 104 118 V134"/>
    <path class="t o" d="M46 134 V110 L58 100 L70 110 M130 110 L142 100 L154 110 V134"/>${ground}`;
  ART.VIE = `
    <circle class="o" cx="100" cy="88" r="36"/><circle class="o thin" cx="100" cy="88" r="30"/>
    <path class="o thin" d="${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `M100 88 L${(100 + Math.cos(a) * 36).toFixed(1)} ${(88 + Math.sin(a) * 36).toFixed(1)}`; }).join(' ')}"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<rect class="f" x="${(100 + Math.cos(a) * 36 - 4).toFixed(1)}" y="${(88 + Math.sin(a) * 36 + 1).toFixed(1)}" width="8" height="6" rx="1"/>`; }).join('')}
    <circle class="f" cx="100" cy="88" r="4"/>
    <path class="o" d="M100 88 L80 134 M100 88 L120 134"/>${ground}`;
  ART.FCO = `
    <path class="t o" d="M46 134 V82 Q100 70 154 82 V134 Z"/>
    <path class="p" d="M128 70 L154 70 V96 L140 92 Z"/>
    <path class="o" d="M46 98 Q100 88 154 98 M46 116 Q100 106 154 116"/>
    ${[54, 66, 78, 90, 102, 114, 126, 138].map(x => `<path class="p o" d="M${x} 116 V108 A4 4 0 0 1 ${x + 8} 108 V116 Z M${x} 134 V126 A4 4 0 0 1 ${x + 8} 126 V134 M${x + 1} 96 V91 A3.5 3.5 0 0 1 ${x + 8} 91 V96 Z"/>`).join('')}`;
  ART.MXP = `
    <path class="t o" d="M56 134 V92 L100 70 L144 92 V134 Z"/>
    ${[56, 70, 84, 116, 130, 144].map((x, i) => `<path class="o" d="M${x} ${i < 3 ? 92 - i * 7 : 92 - (5 - i) * 7} V${i < 3 ? 70 - i * 6 : 70 - (5 - i) * 6}"/><path class="f" d="M${x - 2} ${i < 3 ? 70 - i * 6 : 70 - (5 - i) * 6} L${x} ${i < 3 ? 62 - i * 6 : 62 - (5 - i) * 6} L${x + 2} ${i < 3 ? 70 - i * 6 : 70 - (5 - i) * 6} Z"/>`).join('')}
    <path class="o" d="M100 70 V52"/><path class="f" d="M98 52 L100 46 L102 52 Z"/>
    <path class="p o" d="M92 134 V114 L100 104 L108 114 V134 M66 134 V116 L72 110 L78 116 V134 M122 134 V116 L128 110 L134 116 V134"/>
    <circle class="p o" cx="100" cy="92" r="6"/>`;
  ART.PRG = `
    <path class="t o" d="M84 134 V82 H116 V134"/><path class="f" d="M80 82 L100 54 L120 82 Z"/>
    <path class="f" d="M80 82 l-6 -10 l8 6 Z M120 82 l6 -10 l-8 6 Z"/>
    <path class="p o" d="M92 134 V112 A8 8 0 0 1 108 112 V134"/><path class="o thin" d="M84 96 H116 M92 88 v4 M100 88 v4 M108 88 v4"/>
    <path class="o" d="M42 112 H84 M116 112 H158"/>
    <path class="o" d="M44 134 Q54 118 64 134 M64 134 Q74 118 84 134 M116 134 Q126 118 136 134 M136 134 Q146 118 156 134"/>
    <path class="o thin" d="M50 112 V104 M62 112 V102 M74 112 V104 M126 112 V104 M138 112 V102 M150 112 V104"/>
    <circle class="f" cx="62" cy="100" r="2"/><circle class="f" cx="138" cy="100" r="2"/>`;

  /* === 北美 === */
  ART.LAX = `
    <path class="t o" d="M60 116 A40 40 0 0 1 140 116 Z"/>
    <path class="o thin" d="M64 104 H136 M70 94 H130 M80 84 H120"/>
    ${palm(70, 134, 6, 72)}${palm(134, 134, -8, 66)}${palm(152, 134, -4, 90)}
    <path class="o" d="M42 116 H158"/>${waves(124)}`;
  ART.SFO = `
    <path class="t o" d="M42 120 Q70 84 100 92 Q130 100 158 74 V120 Z"/>
    <path class="o" d="M42 76 L158 56"/>
    <g transform="rotate(-10 100 96)">
      <rect class="t o" x="66" y="86" width="68" height="28" rx="3"/>
      <path class="f" d="M62 80 H138 V86 H62 Z"/>
      <path class="p o" d="M72 90 h10 v10 h-10 Z M86 90 h10 v10 h-10 Z M104 90 h10 v10 h-10 Z M118 90 h10 v10 h-10 Z"/>
      <path class="o" d="M100 80 V70"/><circle class="p o" cx="78" cy="117" r="5"/><circle class="p o" cx="122" cy="117" r="5"/>
    </g>`;
  ART.SEA = `
    <path class="t o" d="M52 110 L86 66 Q100 58 114 66 L148 110 Z"/>
    <path class="f" d="M86 66 Q100 58 114 66 L108 76 L100 70 L92 78 Z"/>
    ${pine(48, 134, 30)}${pine(62, 134, 22)}${pine(140, 134, 26)}${pine(154, 134, 20)}
    ${waves(122, 72, 132)}
    <path class="f" d="M80 128 H124 L118 134 H86 Z"/><rect class="f" x="90" y="120" width="24" height="8"/><path class="o thin" d="M108 120 V114"/>`;
  ART.ONT = `
    <path class="t o" d="M42 100 L64 78 L82 92 L104 70 L126 88 L142 76 L158 92 V100 Z"/>
    ${[[70, 116], [100, 112], [130, 116], [84, 126], [116, 126]].map(([x, y]) => `<circle class="t o" cx="${x}" cy="${y}" r="10"/><path class="f" d="M${x} ${y - 10} q6 -6 12 -4 q-6 4 -12 4 Z"/><circle class="f" cx="${x - 3}" cy="${y - 3}" r="1.2"/>`).join('')}`;
  ART.PHX = `${sun(118, 74, 14)}
    <path class="t o" d="M42 106 H62 L68 96 H96 L100 106 H158"/>
    <path class="f" d="M78 134 V78 Q78 70 84 70 Q90 70 90 78 V134 Z M78 108 H70 Q64 108 64 102 V90 Q64 86 67 86 Q70 86 70 90 V100 H78 Z M90 98 H96 V84 Q96 80 99 80 Q102 80 102 84 V100 Q102 106 96 106 H90 Z"/>
    <path class="o thin" d="M84 76 V130 M140 134 q-4 -10 0 -16 q4 6 0 16"/>${ground}`;
  ART.ORD = `
    <path class="t o" d="M70 134 V96 H130 V134"/>
    <path class="t o" d="M88 96 V64 H112 V96"/><path class="f" d="M86 64 H114 L100 48 Z"/>
    ${[70, 80, 120, 130].map(x => `<path class="f" d="M${x - 3} 96 V86 L${x} 82 L${x + 3} 86 V96 Z"/>`).join('')}
    <path class="o thin" d="M88 72 H112 M88 80 H112 M84 64 V60 H116 V64"/>
    <path class="p o" d="M94 134 V116 A6 6 0 0 1 106 116 V134 M76 108 h8 v10 h-8 Z M116 108 h8 v10 h-8 Z"/>
    <path class="t o" d="M42 134 V80 H58 V134 M142 134 V88 H158 V134"/>`;
  ART.DFW = `
    <path class="f" d="M100 54 L104 66 L117 66 L107 74 L111 86 L100 78 L89 86 L93 74 L83 66 L96 66 Z"/>
    <path class="t o" d="M74 108 Q72 92 86 92 Q100 88 114 92 Q128 92 126 108 Z"/>
    <path class="f" d="M48 110 Q100 120 152 110 Q150 120 100 122 Q50 120 48 110 Z"/>
    <path class="o thin" d="M74 102 Q100 106 126 102"/>
    <path class="o" d="M60 134 Q100 126 140 134"/>`;
  ART.IAH = `
    <path class="t o" d="M100 50 Q112 62 112 84 V114 H88 V84 Q88 62 100 50 Z"/>
    <circle class="p o" cx="100" cy="78" r="5"/>
    <path class="f" d="M88 98 L76 116 H88 Z M112 98 L124 116 H112 Z M94 114 H106 L104 120 H96 Z"/>
    <path class="o" d="M96 124 Q100 134 104 124"/>
    <path class="o thin" d="M70 134 Q86 120 100 128 Q114 120 130 134"/>
    ${[[56, 64], [148, 70], [64, 94], [140, 100], [132, 58]].map(([x, y]) => `<circle class="f" cx="${x}" cy="${y}" r="1.8"/>`).join('')}`;
  ART.YVR = `
    <path class="t o" d="M42 110 L68 74 L82 88 L104 62 L130 92 L142 80 L158 98 V110 Z"/>
    <path class="f" d="M104 62 L112 72 L106 76 L100 70 L96 72 Z M68 74 L74 82 L70 84 L66 80 Z"/>
    ${waves(118)}${waves(126, 52, 148)}
    <path class="f" d="M74 96 H126 L130 100 H70 Z M96 92 H112 V96 H96 Z"/><path class="o" d="M84 100 V106 M116 100 V106 M78 106 H92 M108 106 H122"/>`;
  ART.YYZ = `
    <path class="f" d="M100 54 L106 68 L114 64 L112 80 L124 72 L122 80 L134 82 L126 90 L130 96 L112 96 L114 104 H104 V116 H96 V104 H86 L88 96 L70 96 L74 90 L66 82 L78 80 L76 72 L88 80 L86 64 L94 68 Z"/>
    <path class="t o" d="M46 134 V118 H58 V134 M60 134 V110 H72 V134 M128 134 V112 H140 V134 M142 134 V120 H154 V134"/>${ground}`;

  /* === 大洋洲 === */
  ART.GUM = `${sun(130, 70, 10)}
    ${[66, 92].map(x => `<path class="t o" d="M${x - 5} 134 L${x - 4} 104 H${x + 4} L${x + 5} 134 Z"/><path class="f" d="M${x - 11} 104 Q${x} 92 ${x + 11} 104 Z"/>`).join('')}
    ${palm(136, 134, -8, 86)}${ground}`;
  ART.ROR = `
    ${[[70, 76, 1], [118, 70, 0.8], [100, 104, 0.9]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">
      <path class="t o" d="M-16 4 Q-16 -14 0 -14 Q16 -14 16 4 Q8 1 0 4 Q-8 1 -16 4 Z"/>
      <path class="o thin" d="M-10 4 q-3 8 0 14 q3 6 0 12 M-3 4 q-3 9 0 16 M4 4 q3 8 0 15 q-3 6 0 10 M10 4 q3 7 0 13"/></g>`).join('')}
    ${waves(132, 46, 154)}`;
  ART.BNE = `
    <path class="o" style="stroke-width:3.2" d="M42 120 Q100 108 158 62"/>
    <path class="f" d="M128 76 q8 -10 18 -4 q-10 2 -18 4 Z M112 92 q-10 -6 -14 2 q8 0 14 -2 Z"/>
    <ellipse class="t o" cx="98" cy="98" rx="20" ry="22"/>
    <circle class="t o" cx="96" cy="72" r="14"/><circle class="t o" cx="82" cy="62" r="8"/><circle class="t o" cx="110" cy="62" r="8"/>
    <ellipse class="f" cx="96" cy="76" rx="4" ry="5"/><circle class="f" cx="90" cy="70" r="1.8"/><circle class="f" cx="102" cy="70" r="1.8"/>
    <path class="o" d="M110 96 Q122 96 124 104 M84 116 Q84 124 92 124"/>`;
  ART.MEL = `
    <path class="o thin" d="M42 74 H158 M100 74 L108 86"/>
    <rect class="t o" x="54" y="86" width="92" height="34" rx="6"/>
    <path class="f" d="M58 86 H142 V92 H58 Z"/>
    <path class="p o" d="M62 96 h12 v12 h-12 Z M78 96 h12 v12 h-12 Z M110 96 h12 v12 h-12 Z M126 96 h12 v12 h-12 Z"/>
    <path class="o" d="M94 96 V120 M106 96 V120"/>
    <circle class="p o" cx="72" cy="124" r="5"/><circle class="p o" cx="128" cy="124" r="5"/>
    <path class="o" d="M42 132 H158"/>`;
  ART.AKL = `
    <path class="t o" d="M42 106 Q68 66 98 106 Z"/>
    ${waves(112, 42, 158)}
    <path class="f" d="M108 104 V60 L130 100 Z M106 64 L90 98 H106 Z"/><path class="f" d="M86 106 H136 L128 112 H94 Z"/>
    <ellipse class="f" cx="128" cy="124" rx="14" ry="9"/><circle class="f" cx="140" cy="118" r="5"/>
    <path class="o" d="M144 119 L158 128 M124 132 V134 M132 132 V134"/>`;



  /* === 補齊其他城市 === */
  ART.TAE = `${sun(100, 74, 18)}
    <path class="o thin" d="M100 50 V46 M76 60 L72 56 M124 60 L128 56 M70 80 H64 M130 80 H136"/>
    <path class="t o" d="M68 128 L100 98 L132 128 Q100 112 68 128 Z"/>
    <path class="o thin" d="M100 98 L76 124 M100 98 L88 120 M100 98 V118 M100 98 L112 120 M100 98 L124 124"/>
    <path class="o" style="stroke-width:3" d="M100 98 V134"/>`;
  ART.CJJ = `
    <path class="t o" d="M52 118 Q76 110 100 118 Q124 110 148 118 V132 Q124 124 100 132 Q76 124 52 132 Z"/><path class="o" d="M100 118 V132"/>
    ${[[60, 70], [80, 70], [100, 70], [120, 70], [140, 70], [70, 92], [90, 92], [110, 92], [130, 92]].map(([x, y], i) => `<rect class="${i % 3 ? 't o' : 'f'}" x="${x - 8}" y="${y - 8}" width="16" height="16" rx="2"/><path class="${i % 3 ? 'f' : 'p'}" d="M${x - 3} ${y - 3} h6 v2 h-6 Z M${x - 1} ${y} h2 v4 h-2 Z"/>`).join('')}`;
  ART.SZX = `
    <path class="t o" d="M48 116 V84 H60 V116 M62 116 V66 L68 58 L74 66 V116 M76 116 V78 H88 V116 M104 116 V60 H116 V116 M118 116 V74 L124 70 L130 74 V116 M132 116 V88 H144 V116"/>
    <path class="o thin" d="M66 74 V110 M70 74 V110 M108 66 V110 M112 66 V110"/>
    <path class="o" d="M42 116 H158"/>
    <path class="o" d="M42 126 Q70 120 100 126 Q130 132 158 124"/><path class="o thin" d="M56 124 V130 M84 122 V130 M116 128 V134 M144 125 V132"/>`;
  ART.XMN = `${palm(142, 134, -6, 78)}
    <rect class="t o" x="50" y="80" width="68" height="40" rx="3"/>
    <path class="f" d="M48 76 H120 V82 H48 Z"/><rect class="p o" x="56" y="88" width="56" height="12"/>
    <path class="f" d="M54 100 H114 V108 H54 Z"/>
    <path class="p" d="${Array.from({ length: 10 }, (_, i) => `M${57 + i * 6} 100 h3 v5 h-3 Z`).join(' ')}"/>
    <path class="o" d="M54 120 V134 M114 120 V134"/>
    <path class="o thin" d="M74 64 v10 a3 3 0 1 1 -3 -3 M84 60 v12 a3 3 0 1 1 -3 -3 M74 64 L84 60"/>${ground}`;
  ART.FOC = `
    ${[[46, 36], [84, 34], [120, 36]].map(([x, w]) => `<path class="t o" d="M${x} 134 V96 Q${x} 86 ${x + 6} 84 Q${x + w * 0.3} 74 ${x + w / 2} 72 Q${x + w * 0.7} 74 ${x + w - 6} 84 Q${x + w} 86 ${x + w} 96 V134"/>
      <path class="f" d="M${x - 2} 96 H${x + w + 2} V100 H${x - 2} Z"/><path class="p o" d="M${x + w * 0.35} 134 V112 H${x + w * 0.65} V134"/>`).join('')}${ground}`;
  ART.NKG = `
    <path class="f" d="M64 82 Q78 78 84 70 H116 Q122 78 136 82 Z"/>
    <rect class="t o" x="72" y="82" width="56" height="20"/><path class="p o" d="M82 102 V90 H92 V102 M96 102 V90 H104 V102 M108 102 V90 H118 V102"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<path class="o thin" d="M${66 - i * 4} ${106 + i * 5} H${134 + i * 4}"/>`).join('')}
    <path class="o" d="M60 104 H140 M44 134 H156"/>
    ${sakura(50, 70, 3.5)}${sakura(150, 66, 3.5)}${sakura(58, 82, 2.6)}`;
  ART.NGB = `
    <path class="f" d="M60 90 Q74 86 80 76 H120 Q126 86 140 90 Z"/>
    <rect class="t o" x="68" y="90" width="64" height="24"/><path class="o thin" d="M68 98 H132 M80 98 V114 M92 98 V114 M108 98 V114 M120 98 V114"/>
    <path class="f" d="M64 114 H136 V118 H64 Z"/>
    ${waves(124)}${waves(131, 52, 148)}
    <path class="t o" d="M46 104 Q52 92 62 96 Q60 104 54 112 Z M150 102 Q144 92 136 98 Q140 106 146 110 Z"/>`;
  ART.WUH = `<path class="o" d="M100 50 V56"/>${pagodaTiers(100, 56, 5, 12, 6, 15)}
    <path class="o thin" d="M128 62 q10 -8 22 -4 M128 62 q8 2 10 8 M150 58 l6 -2"/><path class="f" d="M134 62 q8 -4 14 -2 q-6 4 -14 2 Z"/>${ground}`;
  ART.TSN = `
    <circle class="o" cx="100" cy="82" r="28"/><path class="o thin" d="${Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return `M100 82 L${(100 + Math.cos(a) * 28).toFixed(1)} ${(82 + Math.sin(a) * 28).toFixed(1)}`; }).join(' ')}"/>
    ${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<circle class="f" cx="${(100 + Math.cos(a) * 28).toFixed(1)}" cy="${(82 + Math.sin(a) * 28).toFixed(1)}" r="3"/>`; }).join('')}
    <path class="o" d="M100 82 L88 112 M100 82 L112 112"/>
    <path class="t o" d="M42 112 H158 V118 H42 Z"/><path class="o" d="M56 118 Q70 106 84 118 M116 118 Q130 106 144 118"/>
    ${waves(128)}`;
  ART.DLC = `
    <path class="t o" d="M92 126 L95 70 H105 L108 126 Z"/><path class="o thin" d="M93 88 H107 M92 104 H108"/>
    <rect class="f" x="91" y="62" width="18" height="8"/><path class="f" d="M90 62 L100 52 L110 62 Z"/>
    <path class="o thin" d="M88 66 L60 58 M112 66 L140 58"/>
    <path class="t o" d="M80 134 L86 126 H114 L120 134 Z"/>
    ${waves(130, 46, 78)}${waves(130, 122, 154)}
    <path class="o thin" d="M54 80 q4 -4 8 0 q4 -4 8 0 M128 86 q4 -4 8 0 q4 -4 8 0"/>`;
  ART.SHE = `
    <path class="o" d="M100 50 V56"/><path class="f" d="M70 80 Q86 74 92 56 H108 Q114 74 130 80 Z"/>
    <path class="t o" d="M74 80 H126 L132 90 V112 H68 V90 Z"/>
    <path class="o thin" d="M68 90 H132 M80 90 V112 M92 90 V112 M108 90 V112 M120 90 V112"/>
    <path class="t o" d="M60 112 H140 V120 H60 Z M54 120 H146 V128 H54 Z"/>
    <path class="o" d="M46 134 V70 M154 134 V70"/><path class="f" d="M46 70 h14 l-4 5 l4 5 h-14 Z M154 70 h-14 l4 5 l-4 5 h14 Z"/>${ground}`;
  ART.CSX = `
    <path class="f" d="M64 92 Q82 86 88 76 H112 Q118 86 136 92 Z"/>
    <rect class="t o" x="74" y="92" width="52" height="6"/><path class="o" d="M78 98 V130 M122 98 V130 M92 98 V130 M108 98 V130"/>
    <path class="t o" d="M68 130 H132 V134 H68 Z"/>
    ${[[52, 66], [148, 62], [56, 98], [144, 102], [70, 60]].map(([x, y]) => `<path class="f" d="M${x} ${y - 8} l2 5 l5 -2 l-2 5 l5 2 l-6 2 l1 5 l-5 -3 l-5 3 l1 -5 l-6 -2 l5 -2 l-2 -5 l5 2 Z"/>`).join('')}`;
  ART.CGO = `
    ${[[58, 84], [80, 70], [100, 60], [120, 70], [142, 84]].map(([x, top]) => { const h = 134 - top;
      return `<path class="t o" d="M${x - 9} 134 V${top + h * 0.35} L${x} ${top} L${x + 9} ${top + h * 0.35} V134 Z"/><path class="o thin" d="M${x - 9} ${top + h * 0.55} H${x + 9} M${x - 9} ${top + h * 0.75} H${x + 9}"/><path class="o thin" d="M${x} ${top} V${top - 6}"/>`; }).join('')}${ground}`;
  ART.CEB = `
    <path class="o" style="stroke-width:3" d="M100 58 V96 M88 70 H112"/>
    <path class="f" d="M68 92 L100 74 L132 92 Z"/>
    <path class="t o" d="M74 92 H126 V134 H74 Z"/>
    <path class="p o" d="M86 134 V108 A6 6 0 0 1 98 108 V134 M102 134 V108 A6 6 0 0 1 114 108 V134"/>
    ${palm(52, 134, 4, 88)}${palm(148, 134, -6, 92)}`;
  ART.CRK = `
    <path class="t o" d="M42 118 L72 76 Q86 70 94 80 Q100 74 106 80 Q114 70 128 76 L158 118 Z"/>
    <path class="f" d="M88 84 Q100 92 112 84 L110 90 Q100 96 90 90 Z"/>
    <path class="o thin" d="M66 96 l6 6 M130 94 l-6 8"/>
    <path class="f" d="M64 120 H96 V114 Q92 108 84 108 H72 L66 114 Z"/><circle class="p o" cx="72" cy="122" r="4"/><circle class="p o" cx="90" cy="122" r="4"/>
    ${ground}`;
  ART.PQC = `${sun(100, 96, 18)}
    <path class="o" d="M42 106 H158"/>${waves(114)}${waves(122, 52, 148)}
    <path class="f" d="M74 102 Q100 110 126 102 L122 106 H78 Z"/><path class="o" d="M100 102 V84 M100 86 L112 100"/>
    <path class="f" d="M140 128 l3 -7 l3 7 l7 1 l-6 4 l2 7 l-6 -4 l-6 4 l2 -7 l-6 -4 Z"/>`;
  ART.SUB = `
    <path class="t o" d="M95 58 Q100 52 105 58 L110 116 H90 Z"/><path class="o thin" d="M96 72 H104 M94 92 H106"/>
    <path class="t o" d="M78 116 H122 V124 H78 Z M70 124 H130 V134 H70 Z"/>
    <path class="o" d="M52 134 V80 M148 134 V80"/><path class="f" d="M52 80 h16 v6 h-16 Z M148 80 h-16 v6 h16 Z"/>
    <path class="p o" d="M52 86 h16 v6 h-16 Z M148 86 h-16 v6 h16 Z"/>${ground}`;

  /* ---------- 各地區的通用插畫（還沒有專屬地標的城市） ---------- */
  const REGION_ART = {
    /* 日本：五重塔、太陽、櫻花 */
    '日本': `
      <circle class="t o" cx="130" cy="78" r="13"/>
      ${[0, 1, 2, 3, 4].map(i => { const y = 70 + i * 13, w = 18 + i * 4;
        return `<path class="f" d="M${100 - w} ${y + 4} Q${100 - w + 6} ${y + 2} ${100 - w + 8} ${y - 2} H${100 + w - 8} Q${100 + w - 6} ${y + 2} ${100 + w} ${y + 4} Z"/><rect class="t o" x="${100 - w * 0.5}" y="${y + 4}" width="${w}" height="9"/>`; }).join('')}
      <path class="o" d="M100 54 V68"/><path class="o thin" d="M96 58 H104 M96 62 H104"/>
      <path class="o" d="M42 134 H158"/>
      ${sakura(56, 96)}${sakura(66, 108, 2.6)}${sakura(50, 112, 2.4)}`,
    /* 韓國：韓屋 */
    '韓國': `
      ${cloud(48, 70)}
      <path class="f" d="M44 96 Q60 92 66 82 H134 Q140 92 156 96 L150 100 H50 Z"/>
      <rect class="t o" x="58" y="100" width="84" height="34"/>
      <path class="o thin" d="M58 108 H142 M72 108 V134 M86 108 V134 M114 108 V134 M128 108 V134"/>
      <path class="p o" d="M90 134 V114 H110 V134"/><path class="o thin" d="M100 114 V134"/>
      <circle class="f" cx="136" cy="68" r="6"/><path class="o thin" d="M136 62 Q140 56 146 58"/>
      <path class="o" d="M42 134 H158"/>`,
    /* 港澳：大三巴牌坊 */
    '港澳': `
      <path class="t o" d="M58 134 V100 H142 V134 Z M66 100 V82 H134 V100 M76 82 V68 H124 V82 M88 68 L100 56 L112 68"/>
      <path class="o thin" d="M58 117 H142 M78 100 V134 M122 100 V134 M88 82 V100 M112 82 V100"/>
      <path class="p o" d="M92 134 V120 A8 8 0 0 1 108 120 V134 M64 134 V124 A5 5 0 0 1 74 124 V134 M126 134 V124 A5 5 0 0 1 136 124 V134"/>
      <circle class="p o" cx="100" cy="91" r="4"/><path class="o thin" d="M100 60 V66 M97 62 H103"/>
      <path class="o" d="M42 134 H158"/>`,
    /* 中國：牌樓與祥雲 */
    '中國': `
      ${cloud(48, 68)}${cloud(128, 64, 0.85)}
      <path class="f" d="M52 86 Q62 84 66 78 H134 Q138 84 148 86 Z"/>
      <path class="f" d="M74 76 Q80 74 84 68 H116 Q120 74 126 76 Z"/>
      <rect class="t o" x="60" y="88" width="80" height="12"/>
      <rect class="f" x="62" y="100" width="6" height="34"/><rect class="f" x="132" y="100" width="6" height="34"/>
      <rect class="f" x="84" y="100" width="5" height="34"/><rect class="f" x="111" y="100" width="5" height="34"/>
      <rect class="t o" x="92" y="90" width="16" height="8"/>
      <path class="o" d="M42 134 H158"/>`,
    /* 東南亞：椰子樹、海、長尾船 */
    '東南亞': `
      <circle class="t o" cx="126" cy="76" r="14"/>
      <path class="o" d="M66 124 Q62 96 72 70" style="stroke-width:3"/>
      <path class="f" d="M72 70 Q58 62 44 72 Q58 68 70 74 Z M72 70 Q84 56 100 62 Q86 64 74 74 Z M72 70 Q66 52 52 54 Q64 60 70 72 Z M72 70 Q90 70 98 84 Q86 76 72 74 Z"/>
      ${waves(124)}${waves(132, 52, 148)}
      <path class="f" d="M98 116 H146 Q142 122 136 122 H104 Z"/><path class="o thin" d="M140 116 L150 106"/>`,
    /* 南亞中東：圓頂與宣禮塔 */
    '南亞中東': `
      <path class="t o" d="M74 104 Q74 76 100 66 Q126 76 126 104 Z"/><path class="o" d="M100 66 V56"/>
      <path class="f" d="M97 56 A4 4 0 1 0 103 52 A3 3 0 1 1 97 56 Z"/>
      <rect class="t o" x="66" y="104" width="68" height="30"/>
      <path class="p o" d="M90 134 V118 Q100 106 110 118 V134"/>
      <path class="t o" d="M50 134 V84 L54 76 L58 84 V134 M142 134 V84 L146 76 L150 84 V134"/>
      <path class="o thin" d="M50 96 H58 M142 96 H150"/>
      <path class="o" d="M42 134 H158"/>`,
    /* 歐洲：老城街屋與教堂 */
    '歐洲': `
      <path class="t o" d="M88 134 V82 L100 58 L112 82 V134"/><path class="o thin" d="M100 50 V58 M96 53 H104"/>
      <circle class="p o" cx="100" cy="92" r="5"/>
      <path class="t o" d="M50 134 V96 L60 84 L70 96 V134 M70 134 V102 L79 90 L88 102 M112 102 L121 90 L130 102 V134 M130 134 V94 L140 82 L150 94 V134"/>
      <path class="p o" d="M56 104 h8 v8 h-8 Z M75 108 h8 v8 h-8 Z M117 108 h8 v8 h-8 Z M136 102 h8 v8 h-8 Z M95 134 V118 A5 5 0 0 1 105 118 V134"/>
      <path class="o" d="M42 134 H158"/>`,
    /* 北美：城市天際線與松樹 */
    '北美': `
      <path class="t o" d="M60 134 V92 H74 V134 M76 134 V70 H90 V134 M92 134 V82 L99 74 L106 82 V134 M108 134 V62 H120 V134 M122 134 V96 H138 V134"/>
      <path class="o thin" d="M80 78 h6 M80 88 h6 M80 98 h6 M112 70 h4 M112 80 h4 M112 90 h4 M112 100 h4 M64 100 h6 M126 104 h8"/>
      <path class="f" d="M48 134 L48 124 L42 124 L50 112 L45 112 L52 100 L59 112 L54 112 L62 124 L56 124 V134 Z M146 134 V126 L140 126 L148 114 L143 114 L150 104 L157 114 L152 114 L160 126 L154 126 V134 Z"/>
      <path class="o" d="M42 134 H158"/>`,
    /* 大洋洲：小島、椰子樹、海龜 */
    '大洋洲': `
      <circle class="t o" cx="70" cy="74" r="12"/>
      <path class="t o" d="M88 112 Q112 98 140 112 Z"/>
      <path class="o" d="M116 106 Q118 86 110 68" style="stroke-width:2.8"/>
      <path class="f" d="M110 68 Q96 62 86 70 Q98 68 108 72 Z M110 68 Q122 58 136 64 Q122 64 112 72 Z M110 68 Q108 54 96 54 Q106 60 108 70 Z M110 68 Q126 70 132 82 Q122 74 110 72 Z"/>
      ${waves(118)}${waves(126, 52, 148)}
      <g transform="translate(64 128)"><ellipse class="f" rx="9" ry="5"/><circle class="f" cx="11" cy="-1" r="3"/><path class="f" d="M-6 -4 l-5 -4 l3 6 Z M-6 4 l-5 4 l3 -6 Z M5 -4 l4 -5 l0 6 Z M5 4 l4 5 l0 -6 Z"/></g>`,
  };

  const artFor = code => {
    const r = SA.ROUTE[code];
    const key = { NRT: 'TOKYO', HND: 'TOKYO', DMK: 'BKK' }[code] || code;
    return ART[key] || REGION_ART[r && r.region] || REGION_ART['日本'];
  };

  /* ---------- 戳章樣式 ----------
     所有戳章都是 260×200，中心 (130,100)。
     每個城市固定一種樣式（同一個城市每次蓋出來都一樣），整本護照看起來多樣。 */
  const CX = 130, CY = 100;
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const TYPE = `'Courier New',Courier,'Nimbus Mono PS',monospace`;
  const FONT = `'Microsoft JhengHei','PingFang TC','Noto Sans TC',sans-serif`;
  const pad2 = n => String(n).padStart(2, '0');
  const hashOf = s => [...String(s)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const n1 = v => +v.toFixed(1);

  /* 文字小工具：打字機英文、中文、沿路徑的英文 */
  const fit = (text, avail, max, ls) => Math.max(8, Math.min(max, (avail / text.length - ls) / 0.6));
  const ty = (text, x, y, size, fill, anchor = 'middle', ls = 1.5) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-family="${TYPE}" font-weight="700" font-size="${n1(size)}" letter-spacing="${ls}">${text}</text>`;
  const zh = (text, x, y, size, fill, anchor = 'middle') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-family="${FONT}" font-weight="900" font-size="${size}" letter-spacing="3">${text}</text>`;
  const onPath = (id, text, size, fill, ls = 2) =>
    `<text fill="${fill}" font-family="${TYPE}" font-weight="700" font-size="${n1(size)}" letter-spacing="${ls}"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${text}</textPath></text>`;
  const arc = (id, rx, ry, top) =>
    `<path id="${id}" d="M${CX - rx} ${CY} A${rx} ${ry} 0 0 ${top ? 1 : 0} ${CX + rx} ${CY}"/>`;
  const star = (x, y, r = 4.5) => {
    let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += `${i ? 'L' : 'M'}${n1(x + Math.cos(a) * rr)} ${n1(y + Math.sin(a) * rr)}`; }
    return `<path class="f" d="${d}Z"/>`;
  };
  const zigzag = (n, r1, r2, cls, style = '') => {
    let d = '';
    for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? r2 : r1; d += `${i ? 'L' : 'M'}${n1(CX + Math.cos(a) * rr)} ${n1(CY + Math.sin(a) * rr)} `; }
    return `<path d="${d}Z" class="${cls}" style="${style}"/>`;
  };
  /* 波浪銷印線 */
  const cancel = (side, x0 = side > 0 ? 196 : 4, len = 60, ys = [62, 78, 94, 110, 126, 142]) => ys.map((y, i) => {
    const s = side > 0 ? x0 : x0; let d = `M${s} ${y}`;
    for (let x = 0; x < len; x += 15) d += ` q3.75 ${i % 2 ? 5 : -5} 7.5 0 t7.5 0`;
    return `<path class="o" style="stroke-width:1.8" d="${d}"/>`;
  }).join('');

  /* c = { en, name, date, code, ink, art(cx,cy,scale), h } */
  const T = {
    /* 1. 經典圓形郵戳＋波浪銷印 */
    postmark: c => `<defs>${arc('sa-pm-t', 73, 73, 1)}${arc('sa-pm-b', 85, 85, 0)}</defs>
      ${cancel(c.h % 2 ? 1 : -1)}
      <circle cx="${CX}" cy="${CY}" r="92" class="o" style="stroke-width:4.2"/>
      <circle cx="${CX}" cy="${CY}" r="66" class="o" style="stroke-width:2.4"/>
      ${onPath('sa-pm-t', c.en, fit(c.en, 175, 18, 2.5), c.ink, 2.5)}${onPath('sa-pm-b', `${c.code} · ${c.date}`, 12, c.ink, 1)}
      ${star(CX - 79, CY)}${star(CX + 79, CY)}
      ${c.art(CX, 90, 0.78)}
      <path class="o" style="stroke-width:1.6" d="M${CX - 36} 129 H${CX + 36}"/>${zh(c.name, CX, 149, c.nameSize, c.ink)}`,

    /* 2. 點點雙圈，沒有波浪 */
    dots: c => `<defs>${arc('sa-dt-t', 72, 72, 1)}${arc('sa-dt-b', 84, 84, 0)}</defs>
      <circle cx="${CX}" cy="${CY}" r="93" class="o" style="stroke-width:2.6"/>
      <circle cx="${CX}" cy="${CY}" r="88" class="o" style="stroke-width:2.2;stroke-dasharray:0 6.4"/>
      <circle cx="${CX}" cy="${CY}" r="65" class="o" style="stroke-width:2"/>
      <circle cx="${CX}" cy="${CY}" r="61" class="o thin"/>
      ${onPath('sa-dt-t', c.en, fit(c.en, 170, 17, 3), c.ink, 3)}${onPath('sa-dt-b', c.date, 12.5, c.ink, 2)}
      <circle class="f" cx="${CX - 78}" cy="${CY}" r="3"/><circle class="f" cx="${CX + 78}" cy="${CY}" r="3"/>
      ${c.art(CX, 92, 0.72)}${zh(c.name, CX, 146, c.nameSize - 1, c.ink)}`,

    /* 3. 齒輪邊徽章 */
    scallop: c => `<defs>${arc('sa-sc-t', 70, 70, 1)}${arc('sa-sc-b', 82, 82, 0)}</defs>
      ${zigzag(20, 96, 88, 'o', 'stroke-width:2.6')}
      <circle cx="${CX}" cy="${CY}" r="64" class="o" style="stroke-width:2.2;stroke-dasharray:5 3"/>
      ${onPath('sa-sc-t', c.en, fit(c.en, 165, 16.5, 2), c.ink, 2)}${onPath('sa-sc-b', `★ ${c.date} ★`, 11.5, c.ink, 1)}
      ${c.art(CX, 92, 0.72)}${zh(c.name, CX, 146, c.nameSize - 1, c.ink)}`,

    /* 4. 橫向橢圓（像羅馬競技場那款） */
    oval: c => `<defs>${arc('sa-ov-t', 110, 76, 1)}${arc('sa-ov-b', 114, 87, 0)}</defs>
      <ellipse cx="${CX}" cy="${CY}" rx="123" ry="93" class="o" style="stroke-width:3.6"/>
      <ellipse cx="${CX}" cy="${CY}" rx="101" ry="70" class="o" style="stroke-width:2"/>
      ${onPath('sa-ov-t', c.en, fit(c.en, 190, 18, 3), c.ink, 3)}${onPath('sa-ov-b', `${c.code} · ${c.date}`, 11.5, c.ink, 1.5)}
      ${star(CX - 112, CY, 4)}${star(CX + 112, CY, 4)}
      ${c.art(CX, 88, 0.82)}
      <path class="o thin" d="M${CX - 40} 133 H${CX + 40}"/>${zh(c.name, CX, 153, c.nameSize - 1, c.ink)}`,

    /* 5. 直式長方形，虛線內框、四角叉叉（像希臘神殿那款） */
    rect: c => `
      <rect x="40" y="8" width="180" height="184" rx="3" class="o" style="stroke-width:3.4"/>
      <rect x="50" y="18" width="160" height="164" class="o thin" style="stroke-dasharray:6 4"/>
      ${[[58, 26], [202, 26], [58, 174], [202, 174]].map(([x, y]) => `<path class="o thin" d="M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}"/>`).join('')}
      ${ty(c.en, CX, 45, fit(c.en, 118, 17, 2), c.ink, 'middle', 2)}
      <path class="o thin" d="M64 53 H196"/>
      ${c.art(CX, 98, 0.86)}
      <path class="o thin" d="M64 141 H196"/>
      ${zh(c.name, CX, 161, c.nameSize - 1, c.ink)}${ty(c.date, CX, 176, 10.5, c.ink, 'middle', 1)}`,

    /* 6. 齒孔郵票，角落壓一個小郵戳 */
    postage: c => {
      let holes = '';
      for (let x = 54; x <= 206; x += 9.5) holes += `<circle class="p" cx="${n1(x)}" cy="6" r="3.3"/><circle class="p" cx="${n1(x)}" cy="194" r="3.3"/>`;
      for (let y = 10; y <= 190; y += 9.5) holes += `<circle class="p" cx="50" cy="${n1(y)}" r="3.3"/><circle class="p" cx="210" cy="${n1(y)}" r="3.3"/>`;
      return `<rect x="50" y="6" width="160" height="188" class="f" style="fill-opacity:.1"/>
        <rect x="50" y="6" width="160" height="188" class="o" style="stroke-width:1.4"/>${holes}
        <rect x="62" y="18" width="136" height="140" class="o" style="stroke-width:2"/>
        ${ty(c.code, 68, 34, 13, c.ink, 'start', 1)}
        ${c.art(CX, 96, 0.9)}
        ${zh(c.name, 64, 180, c.nameSize - 2, c.ink, 'start')}${ty(c.en, 196, 179, fit(c.en, 72, 11, 0.5), c.ink, 'end', 0.5)}
        <g style="opacity:.85">
          <circle cx="190" cy="40" r="27" class="o" style="stroke-width:1.6"/><circle cx="190" cy="40" r="21" class="o thin"/>
          ${ty(c.date.slice(0, 6), 190, 38, 8.5, c.ink, 'middle', 0.5)}${ty(c.date.slice(7), 190, 48, 8.5, c.ink, 'middle', 0.5)}
          ${cancel(1, 214, 38, [30, 40, 50])}
        </g>`;
    },

    /* 7. 三角形，文字沿著兩邊（適合高高的地標） */
    triangle: c => `<defs><path id="sa-tr-l" d="M51.7 175 L130 36.5"/><path id="sa-tr-r" d="M130 36.5 L208.3 175"/></defs>
      <path class="o" style="stroke-width:3.6" d="M130 6 L234 190 L26 190 Z"/>
      <path class="o" style="stroke-width:2" d="M130 46.7 L199.7 170 L60.3 170 Z"/>
      ${onPath('sa-tr-l', c.en, fit(c.en, 120, 15, 2), c.ink, 2)}${onPath('sa-tr-r', c.date, 11.5, c.ink, 1.5)}
      ${ty(`${c.code} · STUDY AIR`, CX, 186, 9.5, c.ink, 'middle', 1.5)}
      ${c.art(CX, 114, 0.74)}${zh(c.name, CX, 163, c.nameSize - 3, c.ink)}`,

    /* 8. 實心印章：墨色底、紙色圖案（反白） */
    seal: c => `<defs>${arc('sa-se-t', 67, 67, 1)}${arc('sa-se-b', 77, 77, 0)}</defs>
      ${zigzag(16, 95, 89, 'f')}
      <circle cx="${CX}" cy="${CY}" r="82" style="fill:none;stroke:var(--bg);stroke-width:1.6"/>
      <circle cx="${CX}" cy="${CY}" r="61" style="fill:none;stroke:var(--bg);stroke-width:2.2"/>
      ${onPath('sa-se-t', c.en, fit(c.en, 150, 15, 2), 'var(--bg)', 2)}${onPath('sa-se-b', c.date, 11, 'var(--bg)', 1.5)}
      <g style="--fg:var(--paper);--bg:${c.ink}">${c.art(CX, 86, 0.8)}</g>
      <path style="fill:none;stroke:var(--paper);stroke-width:1.4" d="M${CX - 32} 123 H${CX + 32}"/>
      ${zh(c.name, CX, 142, c.nameSize - 2, 'var(--paper)')}`,

    /* 9. 航空郵件：斜紋邊框，左圖右字 */
    airmail: c => `<defs><clipPath id="sa-am"><path clip-rule="evenodd" d="M20 28 H240 V172 H20 Z M31 39 V161 H229 V39 Z"/></clipPath></defs>
      <g clip-path="url(#sa-am)">${Array.from({ length: 24 }, (_, i) => `<path class="o" style="stroke-width:6;stroke-linecap:butt" d="M${i * 16 - 150} 180 L${i * 16} 20"/>`).join('')}</g>
      <rect x="20" y="28" width="220" height="144" class="o" style="stroke-width:2"/>
      <rect x="31" y="39" width="198" height="122" class="o" style="stroke-width:1.6"/>
      ${c.art(88, 100, 0.78)}
      <path class="o thin" style="stroke-dasharray:4 3" d="M142 50 V150"/>
      ${ty('AIR MAIL', 186, 62, 11, c.ink, 'middle', 2)}
      ${zh(c.name, 186, 92, c.nameSize, c.ink)}
      ${ty(c.en, 186, 110, fit(c.en, 78, 11, 0.5), c.ink, 'middle', 0.5)}
      <path class="o thin" d="M158 119 H214"/>
      ${ty(c.date, 186, 134, 9.5, c.ink, 'middle', 0.5)}${ty('PAR AVION', 186, 150, 8.5, c.ink, 'middle', 1.5)}`,

    /* 10. 圓形＋橫跨的緞帶 */
    banner: c => `
      <circle cx="${CX}" cy="${CY}" r="92" class="o" style="stroke-width:4"/>
      <circle cx="${CX}" cy="${CY}" r="85" class="o thin"/>
      ${zh(c.name, CX, 50, c.nameSize - 1, c.ink)}
      ${c.art(CX, 94, 0.78)}
      <path class="f" d="M18 133 H242 L231 144 L242 155 H18 L29 144 Z"/>
      ${ty(c.en, CX, 148.5, fit(c.en, 170, 14, 2), 'var(--bg)', 'middle', 2)}
      ${ty(c.date, CX, 169, 10.5, c.ink, 'middle', 1)}`,
    /* 11. 入境章：上方色帶、左圖、右邊大日期（參考各國護照入境章） */
    entry: c => `
      <rect x="22" y="22" width="216" height="156" rx="12" class="o" style="stroke-width:3.2"/>
      <path class="f" d="M22 34 Q22 22 34 22 H226 Q238 22 238 34 V48 H22 Z"/>
      ${ty('ARRIVAL · ADMITTED', CX, 40, 11.5, 'var(--bg)', 'middle', 2)}
      ${c.art(72, 104, 0.7)}
      ${ty(`TPE → ${c.code}`, 74, 164, 10.5, c.ink, 'middle', 1)}
      <path class="o thin" style="stroke-dasharray:3 3" d="M122 58 V168"/>
      ${ty(c.date.slice(0, 2), 180, 94, 36, c.ink, 'middle', 1)}${ty(c.date.slice(3), 180, 114, 13, c.ink, 'middle', 1.5)}
      <path class="o thin" d="M136 124 H224"/>
      ${zh(c.name, 180, 146, c.nameSize - 2, c.ink)}${ty(c.en, 180, 164, fit(c.en, 90, 10.5, 0.5), c.ink, 'middle', 0.5)}`,

    /* 12. 複合郵戳：左邊圓形日戳＋右邊橫條銷印 */
    duplex: c => `<defs>
        <path id="sa-dx-t" d="M26 100 A62 62 0 0 1 150 100"/><path id="sa-dx-b" d="M18 100 A70 70 0 0 0 158 100"/>
        <clipPath id="sa-dx-k"><ellipse cx="200" cy="100" rx="46" ry="62"/></clipPath></defs>
      <circle cx="88" cy="100" r="76" class="o" style="stroke-width:3.4"/><circle cx="88" cy="100" r="54" class="o" style="stroke-width:2"/>
      ${onPath('sa-dx-t', c.en, fit(c.en, 150, 15, 2), c.ink, 2)}${onPath('sa-dx-b', c.date, 11.5, c.ink, 1.5)}
      ${c.art(88, 98, 0.66)}
      <g clip-path="url(#sa-dx-k)">${[42, 52, 62, 72, 128, 138, 148, 158].map(y => `<path class="o" style="stroke-width:5.5;stroke-linecap:butt" d="M150 ${y} H250"/>`).join('')}</g>
      ${zh(c.name, 200, 102, c.nameSize - 2, c.ink)}${ty(c.code, 200, 118, 12, c.ink, 'middle', 3)}`,

    /* 13. 六角形 */
    hexagon: c => `
      <path class="o" style="stroke-width:3.4" d="M34 100 L82 17 H178 L226 100 L178 183 H82 Z"/>
      <path class="o thin" d="M46 100 L88 27 H172 L214 100 L172 173 H88 Z"/>
      ${ty(c.en, CX, 49, fit(c.en, 88, 16, c.en.length > 9 ? 1 : 2.5), c.ink, 'middle', c.en.length > 9 ? 1 : 2.5)}
      ${c.art(CX, 96, 0.78)}
      <path class="o thin" d="M${CX - 36} 132 H${CX + 36}"/>
      ${zh(c.name, CX, 151, c.nameSize - 1, c.ink)}${ty(c.date, CX, 168, 10.5, c.ink, 'middle', 1)}
      ${star(58, 100, 4)}${star(202, 100, 4)}`,
  };
  const POOL = ['postmark', 'dots', 'scallop', 'oval', 'rect', 'postage', 'seal', 'airmail', 'banner', 'entry', 'duplex', 'hexagon'];
  /* 有專屬地標的城市，指定最適合的樣式 */
  const PICK = { NRT: 'postmark', HND: 'banner', KIX: 'seal', ICN: 'rect', HKG: 'oval', BKK: 'triangle', DMK: 'airmail',
    SIN: 'postage', CDG: 'triangle', LHR: 'banner', JFK: 'postage', SYD: 'oval' };
  SA.stampTemplates = Object.keys(T);

  const STYLE = `.o{fill:none;stroke:var(--fg);stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round}.o.thin,.thin{stroke-width:1.2}.art .o{stroke-width:2.8}.art .o.thin,.art .thin{stroke-width:1.6}.f{fill:var(--fg)}.t{fill:var(--fg);fill-opacity:.14}.p{fill:var(--bg)}`;

  /* f：完成的航班。回傳完整的 <svg> 字串（網頁和分享卡片都用這個）。
     opts.template 可以強制指定樣式（預覽用） */
  SA.stampSVG = function (f, opts = {}) {
    const r = SA.ROUTE[f.code]; if (!r) return '';
    const ink = (REGION_STYLE[r.region] || REGION_STYLE['日本']).ink;
    const h = hashOf(f.code);
    const tpl = opts.template || PICK[f.code] || POOL[(SA.ROUTES.indexOf(r) * 5) % POOL.length];   // 依航線順序輪流分配，相鄰城市不會重複
    const d = new Date(f.completedAt);
    const name = SA.stampName(f.code);
    const c = {
      en: EN[f.code] || f.code, name, code: f.code, ink, h,
      date: `${pad2(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
      nameSize: name.length > 4 ? 15 : 18,
      art: (x, y, s) => `<g class="art" transform="translate(${x} ${y}) scale(${s}) translate(-100 -93)">${artFor(f.code)}</g>`,
    };
    const seed = hashOf(f.id || f.code) % 6;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 200" style="--fg:${ink};--bg:${PAPER};--paper:${PAPER};color:${ink}" class="stamp-svg" role="img" aria-label="${name} 戳章 ${c.date}">
      <style>${STYLE}</style>
      <defs><filter id="sa-worn-${seed}" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="${seed + 3}" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  11 0 0 0 -3.1" result="m"/>
        <feComposite in="SourceGraphic" in2="m" operator="in"/>
      </filter></defs>
      <g filter="url(#sa-worn-${seed})">${T[tpl](c)}</g>
    </svg>`;
  };

  /* 轉成圖片（分享卡片用） */
  SA.stampImage = function (f) {
    return new Promise(res => {
      const img = new Image();
      img.onload = () => res(img); img.onerror = () => res(null);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SA.stampSVG(f));
    });
  };
})();

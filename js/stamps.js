/* ============================================================
   讀書航空 — 目的地戳章
   復古郵戳風格：外圈環形英文城市名與日期、中間地標插畫、
   下方中文城市名，旁邊有波浪銷印線與斑駁墨跡。插畫只用 currentColor（墨色），
   所以換顏色只要改 color。
   插畫區域大約在 x 42–158、y 56–138。
   ============================================================ */
(function () {
  const SA = (window.SA = window.SA || {});
  const PAPER = '#f3eedf';

  /* 地區：墨色 + 外框形狀 */
  const REGION_STYLE = {
    '日本': { ink: '#b8323b', frame: 'plain' },
    '韓國': { ink: '#5b4a9b', frame: 'plain' },
    '港澳': { ink: '#c2571b', frame: 'plain' },
    '中國': { ink: '#8f2f4d', frame: 'plain' },
    '東南亞': { ink: '#16775f', frame: 'scallop' },
    '南亞中東': { ink: '#a3611a', frame: 'dots' },
    '歐洲': { ink: '#283f8c', frame: 'dots' },
    '北美': { ink: '#2f4f6f', frame: 'dots' },
    '大洋洲': { ink: '#1d7fa8', frame: 'scallop' },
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
    <path class="p" d="M85 86 Q92 89 95 92 M85 96 Q92 99 96 102 M85 106 Q92 108 97 110 M102 78 Q110 82 114 86 M102 90 Q110 94 116 98 M102 102 Q110 105 117 108" style="stroke:${PAPER};stroke-width:1.3;fill:none"/>`;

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

  /* ---------- 復古郵戳外框 ----------
     座標：郵戳圓心 (130,100)，外圈 r92、內圈 r66；兩圈之間是環形文字。
     viewBox 260 寬，左右留空間給郵戳的波浪銷印線。 */
  const CX = 130, CY = 100;
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const ring = {
    plain: `<circle cx="${CX}" cy="${CY}" r="92" class="o" style="stroke-width:4.2"/>`,
    dots: `<circle cx="${CX}" cy="${CY}" r="92" class="o" style="stroke-width:3"/><circle cx="${CX}" cy="${CY}" r="86.5" class="o" style="stroke-width:2;stroke-dasharray:0 6.2"/>`,
    scallop: (() => {
      let d = '';
      for (let i = 0; i <= 36; i++) {
        const a = i / 36 * Math.PI * 2, rr = i % 2 ? 88 : 95;
        d += `${i ? 'L' : 'M'}${(CX + Math.cos(a) * rr).toFixed(1)} ${(CY + Math.sin(a) * rr).toFixed(1)} `;
      }
      return `<path d="${d}Z" class="o" style="stroke-width:2.6"/>`;
    })(),
  };
  const star = (x, y, r = 4.5) => {
    let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`; }
    return `<path class="f" d="${d}Z"/>`;
  };
  /* 波浪銷印線：從郵戳邊緣延伸出去 */
  const cancel = side => {
    const x0 = side > 0 ? 196 : 4, x1 = side > 0 ? 256 : 64;
    return [62, 78, 94, 110, 126, 142].map((y, i) => {
      let d = `M${x0} ${y}`; for (let x = x0; x < x1; x += 15) d += ` q3.75 ${i % 2 ? 5 : -5} 7.5 0 t7.5 0`;
      return `<path class="o" style="stroke-width:1.8" d="${d}"/>`;
    }).join('');
  };

  const STYLE = `.o{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round}.o.thin,.thin{stroke-width:1.2}.art .o{stroke-width:2.8}.art .o.thin,.art .thin{stroke-width:1.6}.f{fill:currentColor}.t{fill:currentColor;fill-opacity:.14}.p{fill:${PAPER}}`;
  const FONT = `'Microsoft JhengHei','PingFang TC','Noto Sans TC',sans-serif`;
  const TYPE = `'Courier New',Courier,'Nimbus Mono PS',monospace`;
  const pad2 = n => String(n).padStart(2, '0');
  const hashOf = s => [...String(s)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

  /* f：完成的航班。回傳完整的 <svg> 字串（網頁和分享卡片都用這個） */
  SA.stampSVG = function (f) {
    const r = SA.ROUTE[f.code]; if (!r) return '';
    const st = REGION_STYLE[r.region] || REGION_STYLE['日本'];
    const h = hashOf(f.id || f.code), seed = h % 6, side = h % 3 === 0 ? -1 : 1;
    const name = SA.stampName(f.code);
    const en = EN[f.code] || f.code;
    const d = new Date(f.completedAt);
    const date = `${f.code} · ${pad2(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    const enSize = en.length > 11 ? 13 : en.length > 8 ? 15.5 : 18;
    const enSpace = en.length > 11 ? 1.5 : 3;
    const nameSize = name.length > 4 ? 15 : 18;
    const fid = `sa-worn-${seed}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 200" style="color:${st.ink}" class="stamp-svg" role="img" aria-label="${name} 戳章 ${date}">
      <style>${STYLE}</style>
      <defs>
        <filter id="${fid}" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="${seed + 3}" result="n"/>
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  11 0 0 0 -3.1" result="m"/>
          <feComposite in="SourceGraphic" in2="m" operator="in"/>
        </filter>
        <path id="sa-top" d="M${CX - 73} ${CY} A73 73 0 0 1 ${CX + 73} ${CY}"/>
        <path id="sa-bot" d="M${CX - 85} ${CY} A85 85 0 0 0 ${CX + 85} ${CY}"/>
      </defs>
      <g filter="url(#${fid})">
        ${cancel(side)}
        ${ring[st.frame]}
        <circle cx="${CX}" cy="${CY}" r="66" class="o" style="stroke-width:2.4"/>
        <text fill="currentColor" font-family="${TYPE}" font-weight="700" font-size="${enSize}" letter-spacing="${enSpace}"><textPath href="#sa-top" startOffset="50%" text-anchor="middle">${en}</textPath></text>
        <text fill="currentColor" font-family="${TYPE}" font-weight="700" font-size="12" letter-spacing="1"><textPath href="#sa-bot" startOffset="50%" text-anchor="middle">${date}</textPath></text>
        ${star(CX - 79, CY)}${star(CX + 79, CY)}
        <g class="art" transform="translate(${CX} 90) scale(0.78) translate(-100 -95)">${artFor(f.code)}</g>
        <path class="o" style="stroke-width:1.6" d="M${CX - 36} 129 H${CX + 36}"/>
        <text x="${CX}" y="149" text-anchor="middle" fill="currentColor" font-family="${FONT}" font-weight="900" font-size="${nameSize}" letter-spacing="3">${name}</text>
      </g>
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

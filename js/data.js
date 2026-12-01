/* ============================================================
   讀書航空 — 資料
   航線：從桃園 (TPE) 直飛的國際航線。飛行時間為大約值，
   已四捨五入到半小時。要增減航線，改 ROUTES 即可。
   格式：[代碼, 城市, 國家/地區, 區域, 飛行小時, 緯度, 經度, 時區]
   ============================================================ */
(function () {
  const SA = (window.SA = window.SA || {});

  SA.ORIGIN = { code: 'TPE', city: '台北桃園', lat: 25.08, lon: 121.23, tz: 'Asia/Taipei' };

  SA.REGIONS = ['港澳', '日本', '韓國', '中國', '東南亞', '南亞中東', '歐洲', '北美', '大洋洲'];

  const R = [
    ['HKG','香港','香港','港澳',2,22.31,113.91,'Asia/Hong_Kong'],
    ['MFM','澳門','澳門','港澳',2,22.15,113.59,'Asia/Macau'],

    ['NRT','東京成田','日本','日本',3,35.77,140.39,'Asia/Tokyo'],
    ['HND','東京羽田','日本','日本',3,35.55,139.78,'Asia/Tokyo'],
    ['KIX','大阪','日本','日本',2.5,34.43,135.24,'Asia/Tokyo'],
    ['NGO','名古屋','日本','日本',2.5,34.86,136.81,'Asia/Tokyo'],
    ['FUK','福岡','日本','日本',2,33.59,130.45,'Asia/Tokyo'],
    ['CTS','札幌','日本','日本',4,42.78,141.69,'Asia/Tokyo'],
    ['OKA','沖繩','日本','日本',1.5,26.20,127.65,'Asia/Tokyo'],
    ['ISG','石垣島','日本','日本',1,24.40,124.25,'Asia/Tokyo'],
    ['SDJ','仙台','日本','日本',3,38.14,140.92,'Asia/Tokyo'],
    ['HKD','函館','日本','日本',3.5,41.77,140.82,'Asia/Tokyo'],
    ['AOJ','青森','日本','日本',3.5,40.73,140.69,'Asia/Tokyo'],
    ['HNA','花卷','日本','日本',3.5,39.43,141.14,'Asia/Tokyo'],
    ['KIJ','新潟','日本','日本',3,37.96,139.12,'Asia/Tokyo'],
    ['IBR','茨城','日本','日本',3,36.18,140.41,'Asia/Tokyo'],
    ['FSZ','靜岡','日本','日本',3,34.80,138.19,'Asia/Tokyo'],
    ['TOY','富山','日本','日本',3,36.65,137.19,'Asia/Tokyo'],
    ['KMQ','小松','日本','日本',3,36.39,136.41,'Asia/Tokyo'],
    ['OKJ','岡山','日本','日本',2.5,34.76,133.86,'Asia/Tokyo'],
    ['HIJ','廣島','日本','日本',2.5,34.44,132.92,'Asia/Tokyo'],
    ['TAK','高松','日本','日本',2.5,34.21,134.02,'Asia/Tokyo'],
    ['MYJ','愛媛松山','日本','日本',2.5,33.83,132.70,'Asia/Tokyo'],
    ['KMJ','熊本','日本','日本',2,32.84,130.86,'Asia/Tokyo'],
    ['KOJ','鹿兒島','日本','日本',2,31.80,130.72,'Asia/Tokyo'],
    ['KMI','宮崎','日本','日本',2,31.88,131.45,'Asia/Tokyo'],
    ['HSG','佐賀','日本','日本',2,33.15,130.30,'Asia/Tokyo'],

    ['ICN','首爾仁川','韓國','韓國',2.5,37.46,126.44,'Asia/Seoul'],
    ['PUS','釜山','韓國','韓國',2,35.18,128.94,'Asia/Seoul'],
    ['CJU','濟州','韓國','韓國',2,33.51,126.49,'Asia/Seoul'],
    ['TAE','大邱','韓國','韓國',2,35.89,128.66,'Asia/Seoul'],
    ['CJJ','清州','韓國','韓國',2.5,36.72,127.50,'Asia/Seoul'],

    ['PVG','上海浦東','中國','中國',1.5,31.14,121.81,'Asia/Shanghai'],
    ['PEK','北京首都','中國','中國',3.5,40.08,116.58,'Asia/Shanghai'],
    ['PKX','北京大興','中國','中國',3.5,39.51,116.41,'Asia/Shanghai'],
    ['CAN','廣州','中國','中國',2,23.39,113.30,'Asia/Shanghai'],
    ['SZX','深圳','中國','中國',2,22.64,113.81,'Asia/Shanghai'],
    ['XMN','廈門','中國','中國',1.5,24.54,118.13,'Asia/Shanghai'],
    ['FOC','福州','中國','中國',1.5,25.93,119.66,'Asia/Shanghai'],
    ['HGH','杭州','中國','中國',2,30.23,120.43,'Asia/Shanghai'],
    ['NKG','南京','中國','中國',2,31.74,118.86,'Asia/Shanghai'],
    ['NGB','寧波','中國','中國',1.5,29.83,121.46,'Asia/Shanghai'],
    ['TFU','成都','中國','中國',3.5,30.32,104.44,'Asia/Shanghai'],
    ['CKG','重慶','中國','中國',3,29.72,106.64,'Asia/Shanghai'],
    ['XIY','西安','中國','中國',3.5,34.45,108.75,'Asia/Shanghai'],
    ['WUH','武漢','中國','中國',2.5,30.78,114.21,'Asia/Shanghai'],
    ['TAO','青島','中國','中國',2.5,36.36,120.09,'Asia/Shanghai'],
    ['TSN','天津','中國','中國',3,39.12,117.35,'Asia/Shanghai'],
    ['DLC','大連','中國','中國',3,38.97,121.54,'Asia/Shanghai'],
    ['SHE','瀋陽','中國','中國',3.5,41.64,123.48,'Asia/Shanghai'],
    ['CSX','長沙','中國','中國',2,28.19,113.22,'Asia/Shanghai'],
    ['CGO','鄭州','中國','中國',2.5,34.52,113.84,'Asia/Shanghai'],
    ['KMG','昆明','中國','中國',3.5,25.10,102.93,'Asia/Shanghai'],

    ['MNL','馬尼拉','菲律賓','東南亞',2,14.51,121.02,'Asia/Manila'],
    ['CEB','宿霧','菲律賓','東南亞',2.5,10.31,123.98,'Asia/Manila'],
    ['CRK','克拉克','菲律賓','東南亞',2,15.19,120.56,'Asia/Manila'],
    ['BKK','曼谷','泰國','東南亞',4,13.69,100.75,'Asia/Bangkok'],
    ['DMK','曼谷廊曼','泰國','東南亞',4,13.91,100.61,'Asia/Bangkok'],
    ['CNX','清邁','泰國','東南亞',3.5,18.77,98.96,'Asia/Bangkok'],
    ['HKT','普吉島','泰國','東南亞',4.5,8.11,98.32,'Asia/Bangkok'],
    ['SIN','新加坡','新加坡','東南亞',4.5,1.36,103.99,'Asia/Singapore'],
    ['KUL','吉隆坡','馬來西亞','東南亞',4.5,2.74,101.71,'Asia/Kuala_Lumpur'],
    ['PEN','檳城','馬來西亞','東南亞',4.5,5.30,100.28,'Asia/Kuala_Lumpur'],
    ['BKI','亞庇','馬來西亞','東南亞',3.5,5.94,116.05,'Asia/Kuala_Lumpur'],
    ['SGN','胡志明市','越南','東南亞',3.5,10.82,106.66,'Asia/Ho_Chi_Minh'],
    ['HAN','河內','越南','東南亞',3,21.22,105.81,'Asia/Ho_Chi_Minh'],
    ['DAD','峴港','越南','東南亞',3,16.04,108.20,'Asia/Ho_Chi_Minh'],
    ['CXR','芽莊','越南','東南亞',3.5,12.00,109.22,'Asia/Ho_Chi_Minh'],
    ['PQC','富國島','越南','東南亞',3.5,10.17,103.99,'Asia/Ho_Chi_Minh'],
    ['PNH','金邊','柬埔寨','東南亞',3.5,11.55,104.84,'Asia/Phnom_Penh'],
    ['CGK','雅加達','印尼','東南亞',5,-6.13,106.66,'Asia/Jakarta'],
    ['DPS','峇里島','印尼','東南亞',5.5,-8.75,115.17,'Asia/Makassar'],
    ['SUB','泗水','印尼','東南亞',5,-7.38,112.79,'Asia/Jakarta'],

    ['DEL','德里','印度','南亞中東',6.5,28.56,77.10,'Asia/Kolkata'],
    ['DXB','杜拜','阿聯','南亞中東',9.5,25.25,55.36,'Asia/Dubai'],

    ['IST','伊斯坦堡','土耳其','歐洲',13,41.26,28.74,'Europe/Istanbul'],
    ['AMS','阿姆斯特丹','荷蘭','歐洲',13.5,52.31,4.76,'Europe/Amsterdam'],
    ['LHR','倫敦','英國','歐洲',14,51.47,-0.45,'Europe/London'],
    ['CDG','巴黎','法國','歐洲',13.5,49.01,2.55,'Europe/Paris'],
    ['FRA','法蘭克福','德國','歐洲',13.5,50.03,8.56,'Europe/Berlin'],
    ['MUC','慕尼黑','德國','歐洲',13,48.35,11.79,'Europe/Berlin'],
    ['VIE','維也納','奧地利','歐洲',13,48.11,16.57,'Europe/Vienna'],
    ['FCO','羅馬','義大利','歐洲',14,41.80,12.25,'Europe/Rome'],
    ['MXP','米蘭','義大利','歐洲',13.5,45.63,8.72,'Europe/Rome'],
    ['PRG','布拉格','捷克','歐洲',13,50.10,14.26,'Europe/Prague'],

    ['LAX','洛杉磯','美國','北美',11.5,33.94,-118.41,'America/Los_Angeles'],
    ['SFO','舊金山','美國','北美',11,37.62,-122.38,'America/Los_Angeles'],
    ['SEA','西雅圖','美國','北美',11,47.45,-122.31,'America/Los_Angeles'],
    ['ONT','安大略','美國','北美',11.5,34.06,-117.60,'America/Los_Angeles'],
    ['PHX','鳳凰城','美國','北美',12.5,33.43,-112.01,'America/Phoenix'],
    ['ORD','芝加哥','美國','北美',13.5,41.98,-87.90,'America/Chicago'],
    ['DFW','達拉斯','美國','北美',13.5,32.90,-97.04,'America/Chicago'],
    ['IAH','休士頓','美國','北美',14,29.98,-95.34,'America/Chicago'],
    ['JFK','紐約','美國','北美',15.5,40.64,-73.78,'America/New_York'],
    ['YVR','溫哥華','加拿大','北美',11,49.19,-123.18,'America/Vancouver'],
    ['YYZ','多倫多','加拿大','北美',14,43.68,-79.63,'America/Toronto'],

    ['GUM','關島','美國','大洋洲',4,13.48,144.80,'Pacific/Guam'],
    ['ROR','帛琉','帛琉','大洋洲',3.5,7.37,134.54,'Pacific/Palau'],
    ['BNE','布里斯本','澳洲','大洋洲',8.5,-27.38,153.12,'Australia/Brisbane'],
    ['SYD','雪梨','澳洲','大洋洲',9,-33.95,151.18,'Australia/Sydney'],
    ['MEL','墨爾本','澳洲','大洋洲',9.5,-37.67,144.84,'Australia/Melbourne'],
    ['AKL','奧克蘭','紐西蘭','大洋洲',11,-37.01,174.79,'Pacific/Auckland'],
  ];

  function miles(lat1, lon1, lat2, lon2) {
    const rad = d => d * Math.PI / 180;
    const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 +
      Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
    return Math.round(3958.8 * 2 * Math.asin(Math.sqrt(a)));
  }

  SA.ROUTES = R.map(([code, city, country, region, h, lat, lon, tz]) => ({
    code, city, country, region, h, lat, lon, tz,
    miles: miles(SA.ORIGIN.lat, SA.ORIGIN.lon, lat, lon),
  }));
  SA.ROUTE = Object.fromEntries(SA.ROUTES.map(r => [r.code, r]));

  /* 可以中途降落過夜的門檻（小時） */
  SA.OVERNIGHT_MIN_H = 6;

  /* 快速選時間 */
  /* 快速選時間：「我有 X 小時」＝ 抽 X−0.5 ~ X 小時的航線，不會超過 */
  SA.TIME_CHIPS = [
    { id: '1.5', label: '1.5 小時', min: 1, max: 1.5, sub: '1–1.5 h' },
    { id: '2', label: '2 小時', min: 1.5, max: 2, sub: '1.5–2 h' },
    { id: '3', label: '3 小時', min: 2.5, max: 3, sub: '2.5–3 h' },
    { id: '4', label: '4 小時', min: 3.5, max: 4, sub: '3.5–4 h' },
    { id: '5', label: '5 小時', min: 4.5, max: 5, sub: '4.5–5 h' },
    { id: '6', label: '6 小時以上', min: 6, max: null, sub: '可中途過夜' },
    { id: 'any', label: '隨便', min: null, max: null, sub: '全部航線' },
  ];

  /* 會員等級 */
  SA.TIERS = [
    { name: '普卡', en: 'BLUE', miles: 0, bg: 'linear-gradient(135deg,#2b4f8a,#1a2f57)' },
    { name: '銀卡', en: 'SILVER', miles: 10000, bg: 'linear-gradient(135deg,#9aa4b2,#5c6573)' },
    { name: '金卡', en: 'GOLD', miles: 30000, bg: 'linear-gradient(135deg,#d9b24c,#8a6a1c)' },
    { name: '白金卡', en: 'PLATINUM', miles: 60000, bg: 'linear-gradient(135deg,#cfd8e3,#6f7f96 60%,#3b4658)' },
    { name: '鑽石卡', en: 'DIAMOND', miles: 100000, bg: 'linear-gradient(135deg,#1b1b2f,#3a2d6b 45%,#7fd3ff)' },
  ];

  /* 成就（check 接收統計資料 s） */
  SA.ACHIEVEMENTS = [
    { id: 'first', icon: '🛫', name: '首航', desc: '完成第一趟航班', check: s => s.completed >= 1 },
    { id: 'japan10', icon: '🗾', name: '日本通', desc: '飛過 10 個日本城市', check: s => s.japanCities >= 10 },
    { id: 'pacific', icon: '🌊', name: '跨越太平洋', desc: '完成一趟北美航班', check: s => s.regions.has('北美') },
    { id: 'europe', icon: '🏰', name: '抵達歐洲', desc: '完成一趟歐洲航班', check: s => s.regions.has('歐洲') },
    { id: 'streak7', icon: '🔥', name: '連續 7 天', desc: '連續 7 天都有讀書', check: s => s.longestStreak >= 7 },
    { id: 'h100', icon: '💯', name: '百小時俱樂部', desc: '累積讀書 100 小時', check: s => s.totalH >= 100 },
    { id: 'day6', icon: '☀️', name: '超長日', desc: '單日讀書 6 小時', check: s => s.maxDayH >= 6 },
    { id: 'longhaul', icon: '🌏', name: '長程旅人', desc: '完成一趟 8 小時以上的航班', check: s => s.longHaul >= 1 },
    { id: 'star10', icon: '⭐', name: '專注大師', desc: '五顆星專注 10 次', check: s => s.fiveStars >= 10 },
  ];
})();

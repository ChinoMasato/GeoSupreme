// ============================================================
// GeoSupreme — 全世界国家データ（195カ国）
// 人口・GDP・軍事力は2023-2024年の実データに基づく
// ============================================================

export const GOVERNMENT_TYPES = {
  DEMOCRACY: 'democracy',
  AUTHORITARIAN: 'authoritarian',
  COMMUNIST: 'communist',
};

export const RESOURCE_KEYS = ['oil', 'food', 'minerals', 'industrialGoods', 'consumerGoods', 'energy'];

export const RESOURCE_LABELS = {
  oil: '石油', food: '食糧', minerals: '鉱物',
  industrialGoods: '工業品', consumerGoods: '消費財', energy: 'エネルギー',
};

export const INITIAL_MARKET_PRICES = {
  oil: 70, food: 30, minerals: 50, industrialGoods: 80, consumerGoods: 100, energy: 40,
};

export const TECH_CATEGORIES = { ECONOMIC: 'economic', SOCIAL: 'social', MILITARY: 'military' };

export const REGIONS = {
  EA: { name: '東アジア', color: '#e84057' },
  SEA: { name: '東南アジア', color: '#f97316' },
  SA: { name: '南アジア', color: '#eab308' },
  CA: { name: '中央アジア', color: '#a3e635' },
  ME: { name: '中東', color: '#d97706' },
  EU: { name: 'ヨーロッパ', color: '#3b82f6' },
  EE: { name: '東欧', color: '#8b5cf6' },
  AF: { name: 'アフリカ', color: '#22c55e' },
  NA: { name: '北米', color: '#0ea5e9' },
  LA: { name: '中南米', color: '#10b981' },
  OC: { name: 'オセアニア', color: '#06b6d4' },
};

// 同盟グループ（初期関係値に反映）
const ALLIANCE_GROUPS = {
  nato: ['us', 'ca', 'gb', 'fr', 'de', 'it', 'es', 'nl', 'be', 'pt', 'dk', 'no', 'is', 'lu', 'tr', 'gr', 'pl', 'cz', 'hu', 'bg', 'ro', 'hr', 'sk', 'si', 'ee', 'lv', 'lt', 'al', 'me', 'mk', 'ba'],
  eu: ['de', 'fr', 'it', 'es', 'nl', 'be', 'at', 'se', 'dk', 'fi', 'ie', 'pt', 'gr', 'pl', 'cz', 'hu', 'bg', 'ro', 'hr', 'sk', 'si', 'ee', 'lv', 'lt', 'lu', 'mt', 'cy'],
  brics: ['br', 'ru', 'in', 'cn', 'za', 'eg', 'et', 'ir', 'ae', 'sa'],
  asean: ['id', 'ph', 'vn', 'th', 'mm', 'my', 'kh', 'la', 'sg', 'bn', 'tl'],
  gcc: ['sa', 'ae', 'kw', 'qa', 'bh', 'om'],
  au_alliance: ['us', 'jp', 'au', 'kr', 'nz', 'gb'],
  csto: ['ru', 'by', 'kz', 'kg', 'tj', 'am'],
};

// 敵対関係
const RIVALRY_PAIRS = [
  ['us', 'ru'], ['us', 'cn'], ['us', 'ir'], ['us', 'kp'],
  ['in', 'pk'], ['in', 'cn'], ['il', 'ir'], ['il', 'sy'],
  ['sa', 'ir'], ['jp', 'kp'], ['kr', 'kp'], ['ua', 'ru'],
  ['gr', 'tr'], ['am', 'az'], ['tw', 'cn'],
];

// ============================================================
// 研究プロジェクト定義
// ============================================================
export const RESEARCH_PROJECTS = {
  advancedMining: { id: 'advancedMining', name: '先進採掘技術', category: 'economic', cost: 500, turns: 6, prereqs: [], effects: { mineralProduction: 0.15, oilProduction: 0.10 }, description: '鉱物・石油の生産効率を向上' },
  greenEnergy: { id: 'greenEnergy', name: 'グリーンエネルギー', category: 'economic', cost: 600, turns: 8, prereqs: [], effects: { energyProduction: 0.20, darBonus: 2 }, description: '再生可能エネルギーで電力増加＆支持向上' },
  industrialAutomation: { id: 'industrialAutomation', name: '産業自動化', category: 'economic', cost: 800, turns: 10, prereqs: ['advancedMining'], effects: { industrialProduction: 0.25, consumerProduction: 0.15 }, description: '工業品・消費財の自動化生産' },
  advancedAgriculture: { id: 'advancedAgriculture', name: '先進農業', category: 'economic', cost: 400, turns: 5, prereqs: [], effects: { foodProduction: 0.20 }, description: '食糧生産の近代化' },
  tradeNetworks: { id: 'tradeNetworks', name: '貿易ネットワーク拡大', category: 'economic', cost: 700, turns: 7, prereqs: ['industrialAutomation'], effects: { tradeEfficiency: 0.15, gdpGrowth: 0.03 }, description: '国際貿易効率向上でGDP底上げ' },
  publicHealth: { id: 'publicHealth', name: '公衆衛生改革', category: 'social', cost: 450, turns: 6, prereqs: [], effects: { darBonus: 5, populationGrowth: 0.002 }, description: '医療制度改善で支持率と人口成長向上' },
  educationReform: { id: 'educationReform', name: '教育改革', category: 'social', cost: 500, turns: 7, prereqs: [], effects: { researchSpeed: 0.15, darBonus: 3 }, description: '教育水準向上で研究速度と支持率アップ' },
  digitalInfra: { id: 'digitalInfra', name: 'デジタルインフラ', category: 'social', cost: 900, turns: 10, prereqs: ['educationReform'], effects: { gdpGrowth: 0.05, researchSpeed: 0.10, darBonus: 4 }, description: '情報通信インフラ整備で多面的効果' },
  socialWelfare: { id: 'socialWelfare', name: '社会福祉充実', category: 'social', cost: 600, turns: 8, prereqs: ['publicHealth'], effects: { darBonus: 8, taxEfficiency: 0.05 }, description: '福祉制度拡充で支持の安定基盤' },
  modernWeapons: { id: 'modernWeapons', name: '近代兵器開発', category: 'military', cost: 700, turns: 8, prereqs: [], effects: { armyStrength: 0.15, navyStrength: 0.10, airStrength: 0.10 }, description: '全兵科の基本戦闘力を向上' },
  cyberWarfare: { id: 'cyberWarfare', name: 'サイバー戦能力', category: 'military', cost: 800, turns: 9, prereqs: ['modernWeapons'], effects: { espionage: 0.20, defenseBonus: 0.10 }, description: 'サイバー攻撃・防御能力' },
  missileDefense: { id: 'missileDefense', name: 'ミサイル防衛', category: 'military', cost: 1000, turns: 12, prereqs: ['modernWeapons'], effects: { defenseBonus: 0.25 }, description: 'ミサイル防衛で防御力大幅強化' },
  navalExpansion: { id: 'navalExpansion', name: '海軍拡張', category: 'military', cost: 600, turns: 7, prereqs: [], effects: { navyStrength: 0.25, tradeEfficiency: 0.05 }, description: '海軍増強とシーレーン防衛' },
  airSuperiority: { id: 'airSuperiority', name: '航空優勢', category: 'military', cost: 750, turns: 9, prereqs: ['modernWeapons'], effects: { airStrength: 0.30 }, description: '制空権確保能力の飛躍的向上' },
};

// ============================================================
// コンパクト国家データ
// [id, nameJP, nameEN, flag, region, gov, popM, gdpPC, lat, lng,
//  oilP, foodP, minP, indP, conP, eneP, armyK, navyK, airK]
//
// popM=人口(百万), gdpPC=一人当たりGDP(USD), oilP-eneP=生産力(0-100),
// armyK/navyK/airK=兵力(千人)
// ============================================================
const C = [
  // ── 東アジア ──
  ['cn', '中国', 'China', '🇨🇳', 'EA', 'C', 1425, 12541, 35.9, 104.2, 48, 78, 72, 95, 82, 78, 2035, 260, 395],
  ['jp', '日本', 'Japan', '🇯🇵', 'EA', 'D', 124, 33950, 36.2, 138.3, 3, 48, 12, 82, 78, 62, 247, 151, 197],
  ['kr', '韓国', 'South Korea', '🇰🇷', 'EA', 'D', 52, 32255, 37.6, 127.0, 0, 30, 8, 80, 76, 55, 500, 70, 65],
  ['kp', '北朝鮮', 'North Korea', '🇰🇵', 'EA', 'C', 26, 640, 39.0, 125.8, 1, 22, 35, 18, 8, 20, 1280, 60, 110],
  ['mn', 'モンゴル', 'Mongolia', '🇲🇳', 'EA', 'D', 3.4, 4780, 47.9, 106.9, 2, 15, 45, 5, 3, 8, 9, 0, 1],
  ['tw', '台湾', 'Taiwan', '🇹🇼', 'EA', 'D', 24, 32756, 25.0, 121.5, 0, 15, 3, 78, 72, 48, 215, 45, 55],
  // ── 東南アジア ──
  ['id', 'インドネシア', 'Indonesia', '🇮🇩', 'SEA', 'D', 277, 4788, -6.2, 106.8, 32, 68, 52, 35, 28, 42, 400, 65, 30],
  ['ph', 'フィリピン', 'Philippines', '🇵🇭', 'SEA', 'D', 117, 3859, 14.6, 121.0, 2, 55, 22, 18, 15, 18, 145, 24, 17],
  ['vn', 'ベトナム', 'Vietnam', '🇻🇳', 'SEA', 'C', 100, 4164, 21.0, 105.8, 12, 62, 18, 42, 35, 30, 482, 40, 30],
  ['th', 'タイ', 'Thailand', '🇹🇭', 'SEA', 'D', 72, 7066, 13.8, 100.5, 5, 72, 12, 40, 38, 28, 361, 70, 46],
  ['mm', 'ミャンマー', 'Myanmar', '🇲🇲', 'SEA', 'A', 55, 1208, 19.8, 96.2, 3, 45, 22, 8, 5, 12, 406, 16, 23],
  ['my', 'マレーシア', 'Malaysia', '🇲🇾', 'SEA', 'D', 34, 12570, 3.1, 101.7, 22, 55, 18, 42, 35, 30, 109, 18, 16],
  ['kh', 'カンボジア', 'Cambodia', '🇰🇭', 'SEA', 'A', 17, 1789, 11.6, 104.9, 0, 48, 2, 8, 5, 5, 124, 3, 2],
  ['la', 'ラオス', 'Laos', '🇱🇦', 'SEA', 'C', 7.5, 2056, 18.0, 102.6, 0, 42, 12, 5, 3, 25, 29, 0, 4],
  ['sg', 'シンガポール', 'Singapore', '🇸🇬', 'SEA', 'D', 6, 65233, 1.4, 103.8, 0, 2, 0, 55, 48, 8, 51, 9, 14],
  ['tl', '東ティモール', 'Timor-Leste', '🇹🇱', 'SEA', 'D', 1.4, 1729, -8.6, 125.7, 18, 15, 2, 2, 1, 3, 4, 0, 0],
  ['bn', 'ブルネイ', 'Brunei', '🇧🇳', 'SEA', 'A', 0.45, 31086, 4.9, 114.9, 38, 3, 1, 5, 3, 15, 7, 1, 2],
  // ── 南アジア ──
  ['in', 'インド', 'India', '🇮🇳', 'SA', 'D', 1430, 2485, 20.6, 79.0, 18, 75, 42, 52, 45, 48, 1455, 67, 170],
  ['pk', 'パキスタン', 'Pakistan', '🇵🇰', 'SA', 'D', 240, 1505, 30.4, 69.3, 4, 62, 12, 18, 12, 18, 654, 24, 70],
  ['bd', 'バングラデシュ', 'Bangladesh', '🇧🇩', 'SA', 'D', 173, 2688, 23.8, 90.4, 2, 62, 3, 22, 30, 8, 163, 24, 14],
  ['np', 'ネパール', 'Nepal', '🇳🇵', 'SA', 'D', 30, 1337, 28.4, 84.1, 0, 38, 5, 5, 3, 8, 96, 0, 0],
  ['lk', 'スリランカ', 'Sri Lanka', '🇱🇰', 'SA', 'D', 22, 3815, 7.9, 80.8, 0, 45, 8, 12, 10, 5, 346, 28, 28],
  ['af', 'アフガニスタン', 'Afghanistan', '🇦🇫', 'SA', 'A', 42, 368, 33.9, 67.7, 1, 25, 18, 3, 2, 3, 150, 0, 3],
  ['bt', 'ブータン', 'Bhutan', '🇧🇹', 'SA', 'D', 0.78, 3560, 27.5, 90.4, 0, 20, 5, 2, 1, 12, 8, 0, 0],
  ['mv', 'モルディブ', 'Maldives', '🇲🇻', 'SA', 'D', 0.52, 17100, 3.2, 73.2, 0, 5, 0, 2, 2, 1, 2, 0, 0],
  // ── 中央アジア ──
  ['kz', 'カザフスタン', 'Kazakhstan', '🇰🇿', 'CA', 'A', 20, 12119, 48.0, 68.0, 62, 28, 55, 18, 10, 35, 45, 0, 12],
  ['uz', 'ウズベキスタン', 'Uzbekistan', '🇺🇿', 'CA', 'A', 36, 2255, 41.3, 69.3, 5, 42, 28, 10, 5, 15, 50, 0, 17],
  ['tm', 'トルクメニスタン', 'Turkmenistan', '🇹🇲', 'CA', 'A', 6.3, 8550, 38.0, 58.4, 42, 18, 8, 5, 3, 42, 37, 0, 5],
  ['kg', 'キルギス', 'Kyrgyzstan', '🇰🇬', 'CA', 'D', 7, 1455, 42.9, 74.6, 1, 22, 22, 3, 2, 8, 11, 0, 3],
  ['tj', 'タジキスタン', 'Tajikistan', '🇹🇯', 'CA', 'A', 10, 1100, 38.6, 68.8, 1, 18, 15, 3, 2, 8, 9, 0, 2],
  ['az', 'アゼルバイジャン', 'Azerbaijan', '🇦🇿', 'CA', 'A', 10, 6790, 40.4, 49.9, 48, 22, 8, 12, 5, 22, 67, 2, 12],
  ['ge', 'ジョージア', 'Georgia', '🇬🇪', 'CA', 'D', 3.7, 6670, 42.3, 43.4, 1, 28, 12, 5, 3, 5, 37, 1, 3],
  ['am', 'アルメニア', 'Armenia', '🇦🇲', 'CA', 'D', 3, 7085, 40.2, 44.5, 0, 18, 15, 5, 3, 5, 45, 0, 7],
  // ── 中東 ──
  ['sa', 'サウジアラビア', 'Saudi Arabia', '🇸🇦', 'ME', 'A', 37, 30436, 24.7, 46.7, 95, 12, 15, 22, 15, 42, 227, 14, 20],
  ['ir', 'イラン', 'Iran', '🇮🇷', 'ME', 'A', 88, 4041, 32.4, 53.7, 58, 42, 28, 28, 18, 35, 610, 18, 52],
  ['iq', 'イラク', 'Iraq', '🇮🇶', 'ME', 'D', 44, 5608, 33.3, 44.4, 65, 22, 8, 8, 5, 15, 193, 0, 5],
  ['tr', 'トルコ', 'Turkey', '🇹🇷', 'ME', 'D', 85, 10674, 39.9, 32.9, 3, 62, 18, 42, 38, 28, 425, 50, 60],
  ['il', 'イスラエル', 'Israel', '🇮🇱', 'ME', 'D', 9.8, 52170, 31.8, 35.2, 2, 12, 8, 55, 48, 22, 170, 10, 34],
  ['ae', 'UAE', 'UAE', '🇦🇪', 'ME', 'A', 10, 49451, 24.5, 54.4, 58, 5, 3, 25, 18, 25, 63, 3, 5],
  ['kw', 'クウェート', 'Kuwait', '🇰🇼', 'ME', 'A', 4.3, 38839, 29.4, 47.5, 55, 3, 1, 8, 5, 15, 17, 2, 3],
  ['qa', 'カタール', 'Qatar', '🇶🇦', 'ME', 'A', 2.7, 81968, 25.3, 51.2, 52, 2, 2, 12, 8, 55, 12, 2, 2],
  ['om', 'オマーン', 'Oman', '🇴🇲', 'ME', 'A', 5, 20912, 23.6, 58.5, 35, 5, 5, 8, 5, 12, 43, 4, 5],
  ['jo', 'ヨルダン', 'Jordan', '🇯🇴', 'ME', 'A', 11, 4200, 31.9, 35.9, 0, 12, 8, 8, 5, 3, 101, 1, 12],
  ['lb', 'レバノン', 'Lebanon', '🇱🇧', 'ME', 'D', 5.5, 4137, 33.9, 35.5, 0, 12, 2, 5, 5, 3, 72, 1, 1],
  ['sy', 'シリア', 'Syria', '🇸🇾', 'ME', 'A', 23, 533, 35.0, 38.5, 8, 22, 5, 5, 3, 5, 170, 3, 15],
  ['ye', 'イエメン', 'Yemen', '🇾🇪', 'ME', 'A', 34, 594, 15.4, 44.2, 8, 12, 2, 3, 2, 3, 66, 2, 5],
  ['bh', 'バーレーン', 'Bahrain', '🇧🇭', 'ME', 'A', 1.5, 28567, 26.1, 50.5, 15, 1, 1, 5, 3, 8, 8, 1, 2],
  ['cy', 'キプロス', 'Cyprus', '🇨🇾', 'ME', 'D', 1.26, 31551, 35.2, 33.4, 0, 8, 3, 5, 3, 2, 12, 0, 1],
  // ── 西欧・南欧 ──
  ['de', 'ドイツ', 'Germany', '🇩🇪', 'EU', 'D', 84, 48718, 51.2, 10.5, 3, 55, 12, 82, 78, 52, 184, 16, 28],
  ['fr', 'フランス', 'France', '🇫🇷', 'EU', 'D', 68, 44408, 46.2, 2.2, 3, 62, 8, 65, 62, 65, 270, 43, 41],
  ['gb', 'イギリス', 'United Kingdom', '🇬🇧', 'EU', 'D', 67, 46125, 51.5, -0.1, 18, 42, 5, 58, 55, 48, 149, 33, 33],
  ['it', 'イタリア', 'Italy', '🇮🇹', 'EU', 'D', 59, 36812, 41.9, 12.5, 3, 58, 5, 62, 58, 32, 174, 31, 19],
  ['es', 'スペイン', 'Spain', '🇪🇸', 'EU', 'D', 48, 31223, 40.4, -3.7, 2, 58, 8, 42, 38, 35, 122, 21, 20],
  ['nl', 'オランダ', 'Netherlands', '🇳🇱', 'EU', 'D', 18, 60461, 52.4, 4.9, 5, 52, 2, 48, 42, 42, 36, 8, 8],
  ['be', 'ベルギー', 'Belgium', '🇧🇪', 'EU', 'D', 12, 51770, 50.8, 4.4, 0, 28, 2, 38, 35, 22, 26, 2, 5],
  ['ch', 'スイス', 'Switzerland', '🇨🇭', 'EU', 'D', 9, 99994, 46.9, 8.2, 0, 15, 1, 55, 52, 22, 21, 0, 3],
  ['at', 'オーストリア', 'Austria', '🇦🇹', 'EU', 'D', 9, 56802, 48.2, 16.4, 2, 22, 5, 38, 35, 18, 26, 0, 3],
  ['ie', 'アイルランド', 'Ireland', '🇮🇪', 'EU', 'D', 5, 100172, 53.3, -6.3, 0, 32, 3, 22, 45, 8, 9, 1, 1],
  ['pt', 'ポルトガル', 'Portugal', '🇵🇹', 'EU', 'D', 10, 26826, 38.7, -9.1, 0, 32, 8, 22, 20, 15, 27, 7, 7],
  ['lu', 'ルクセンブルク', 'Luxembourg', '🇱🇺', 'EU', 'D', 0.66, 128259, 49.6, 6.1, 0, 3, 1, 12, 8, 2, 1, 0, 0],
  ['mt', 'マルタ', 'Malta', '🇲🇹', 'EU', 'D', 0.53, 34834, 35.9, 14.4, 0, 3, 1, 5, 3, 1, 2, 0, 0],
  // ── 北欧 ──
  ['se', 'スウェーデン', 'Sweden', '🇸🇪', 'EU', 'D', 10, 55873, 59.3, 18.1, 0, 22, 28, 48, 42, 38, 50, 7, 7],
  ['dk', 'デンマーク', 'Denmark', '🇩🇰', 'EU', 'D', 6, 67803, 55.7, 12.6, 5, 42, 1, 28, 25, 22, 17, 4, 4],
  ['no', 'ノルウェー', 'Norway', '🇳🇴', 'EU', 'D', 5.5, 87925, 59.9, 10.8, 55, 18, 5, 18, 15, 65, 25, 4, 4],
  ['fi', 'フィンランド', 'Finland', '🇫🇮', 'EU', 'D', 5.5, 53654, 60.2, 25.0, 0, 18, 15, 32, 25, 22, 35, 5, 3],
  ['is', 'アイスランド', 'Iceland', '🇮🇸', 'EU', 'D', 0.38, 73466, 64.1, -21.9, 0, 8, 1, 5, 3, 58, 0, 0, 0],
  // ── 東欧 ──
  ['ru', 'ロシア', 'Russia', '🇷🇺', 'EE', 'A', 144, 12172, 55.8, 37.6, 85, 52, 68, 42, 32, 78, 900, 150, 165],
  ['pl', 'ポーランド', 'Poland', '🇵🇱', 'EE', 'D', 38, 18321, 52.2, 21.0, 1, 52, 18, 38, 32, 28, 114, 7, 17],
  ['ua', 'ウクライナ', 'Ukraine', '🇺🇦', 'EE', 'D', 37, 4534, 50.5, 30.5, 2, 62, 22, 28, 18, 22, 900, 15, 45],
  ['ro', 'ルーマニア', 'Romania', '🇷🇴', 'EE', 'D', 19, 15792, 44.4, 26.1, 3, 42, 8, 22, 15, 15, 72, 7, 10],
  ['cz', 'チェコ', 'Czech Republic', '🇨🇿', 'EE', 'D', 11, 26379, 50.1, 14.4, 0, 28, 5, 42, 35, 18, 28, 0, 6],
  ['hu', 'ハンガリー', 'Hungary', '🇭🇺', 'EE', 'D', 10, 18390, 47.5, 19.0, 1, 35, 3, 35, 28, 8, 29, 0, 6],
  ['by', 'ベラルーシ', 'Belarus', '🇧🇾', 'EE', 'A', 9.4, 7302, 53.9, 27.6, 2, 38, 8, 22, 15, 5, 48, 0, 16],
  ['bg', 'ブルガリア', 'Bulgaria', '🇧🇬', 'EE', 'D', 6.5, 13772, 42.7, 23.3, 1, 28, 8, 15, 12, 10, 37, 3, 7],
  ['sk', 'スロバキア', 'Slovakia', '🇸🇰', 'EE', 'D', 5.4, 21384, 48.1, 17.1, 0, 22, 5, 28, 22, 10, 16, 0, 4],
  ['hr', 'クロアチア', 'Croatia', '🇭🇷', 'EE', 'D', 3.9, 20169, 45.8, 16.0, 1, 22, 3, 15, 12, 5, 15, 2, 2],
  ['rs', 'セルビア', 'Serbia', '🇷🇸', 'EE', 'D', 6.6, 9538, 44.8, 20.4, 1, 28, 8, 15, 10, 8, 28, 0, 5],
  ['ba', 'ボスニア', 'Bosnia', '🇧🇦', 'EE', 'D', 3.2, 7558, 43.9, 17.7, 0, 18, 5, 8, 5, 5, 10, 0, 1],
  ['mk', '北マケドニア', 'N. Macedonia', '🇲🇰', 'EE', 'D', 1.8, 6599, 41.0, 21.4, 0, 18, 5, 5, 3, 3, 8, 0, 1],
  ['al', 'アルバニア', 'Albania', '🇦🇱', 'EE', 'D', 2.8, 6768, 41.3, 19.8, 2, 22, 8, 5, 3, 8, 8, 1, 1],
  ['xk', 'コソボ', 'Kosovo', '🇽🇰', 'EE', 'D', 1.9, 5572, 42.7, 20.9, 0, 12, 8, 3, 2, 3, 5, 0, 0],
  ['md', 'モルドバ', 'Moldova', '🇲🇩', 'EE', 'D', 2.6, 5560, 47.0, 28.8, 0, 32, 3, 5, 3, 2, 5, 0, 1],
  ['lt', 'リトアニア', 'Lithuania', '🇱🇹', 'EE', 'D', 2.8, 24030, 54.7, 25.3, 0, 18, 2, 12, 8, 3, 18, 1, 1],
  ['lv', 'ラトビア', 'Latvia', '🇱🇻', 'EE', 'D', 1.8, 20634, 56.9, 24.1, 0, 15, 2, 8, 5, 3, 6, 0, 1],
  ['ee', 'エストニア', 'Estonia', '🇪🇪', 'EE', 'D', 1.4, 27284, 59.4, 24.7, 0, 12, 5, 12, 8, 8, 7, 0, 1],
  ['si', 'スロベニア', 'Slovenia', '🇸🇮', 'EE', 'D', 2.1, 31155, 46.1, 14.5, 0, 15, 3, 22, 15, 8, 7, 0, 1],
  ['me', 'モンテネグロ', 'Montenegro', '🇲🇪', 'EE', 'D', 0.62, 10654, 42.4, 19.3, 0, 8, 5, 3, 2, 3, 2, 0, 0],
  ['gr', 'ギリシャ', 'Greece', '🇬🇷', 'EU', 'D', 10.4, 22227, 37.98, 23.7, 2, 28, 5, 15, 12, 8, 106, 18, 21],
  // ── 北米 ──
  ['us', 'アメリカ', 'United States', '🇺🇸', 'NA', 'D', 335, 80034, 38.9, -77.0, 78, 88, 52, 85, 88, 82, 480, 347, 328],
  ['ca', 'カナダ', 'Canada', '🇨🇦', 'NA', 'D', 39, 52722, 45.4, -75.7, 58, 62, 48, 42, 38, 62, 68, 12, 13],
  ['mx', 'メキシコ', 'Mexico', '🇲🇽', 'NA', 'D', 130, 13405, 19.4, -99.1, 32, 55, 28, 38, 32, 28, 277, 58, 8],
  // ── 中米・カリブ ──
  ['gt', 'グアテマラ', 'Guatemala', '🇬🇹', 'LA', 'D', 18, 5526, 14.6, -90.5, 1, 38, 8, 8, 5, 5, 22, 2, 1],
  ['hn', 'ホンジュラス', 'Honduras', '🇭🇳', 'LA', 'D', 10, 3085, 14.1, -87.2, 0, 28, 5, 5, 3, 3, 15, 1, 3],
  ['sv', 'エルサルバドル', 'El Salvador', '🇸🇻', 'LA', 'D', 6.3, 5124, 13.7, -89.2, 0, 22, 2, 5, 3, 3, 25, 1, 1],
  ['ni', 'ニカラグア', 'Nicaragua', '🇳🇮', 'LA', 'A', 7, 2241, 12.1, -86.3, 0, 28, 5, 3, 2, 3, 12, 1, 1],
  ['cr', 'コスタリカ', 'Costa Rica', '🇨🇷', 'LA', 'D', 5, 13067, 9.9, -84.1, 0, 28, 1, 8, 5, 5, 0, 0, 0],
  ['pa', 'パナマ', 'Panama', '🇵🇦', 'LA', 'D', 4.4, 16920, 9.0, -79.5, 0, 12, 3, 5, 3, 3, 0, 0, 0],
  ['bz', 'ベリーズ', 'Belize', '🇧🇿', 'LA', 'D', 0.42, 6490, 17.3, -88.8, 0, 15, 1, 2, 1, 1, 2, 0, 0],
  ['cu', 'キューバ', 'Cuba', '🇨🇺', 'LA', 'C', 11, 10300, 23.1, -82.4, 3, 35, 5, 8, 5, 5, 49, 3, 8],
  ['jm', 'ジャマイカ', 'Jamaica', '🇯🇲', 'LA', 'D', 3, 6047, 18.1, -77.3, 0, 12, 5, 3, 2, 1, 4, 1, 0],
  ['ht', 'ハイチ', 'Haiti', '🇭🇹', 'LA', 'D', 12, 1748, 18.5, -72.3, 0, 22, 1, 2, 1, 1, 0, 0, 0],
  ['do', 'ドミニカ共和国', 'Dominican Rep.', '🇩🇴', 'LA', 'D', 11, 10121, 18.5, -69.9, 0, 22, 5, 8, 5, 3, 56, 4, 7],
  ['tt', 'トリニダード・トバゴ', 'Trinidad', '🇹🇹', 'LA', 'D', 1.5, 18640, 10.7, -61.5, 18, 5, 1, 8, 5, 12, 4, 1, 0],
  ['bs', 'バハマ', 'Bahamas', '🇧🇸', 'LA', 'D', 0.41, 34864, 25.0, -77.0, 0, 3, 0, 2, 1, 1, 2, 1, 0],
  ['gy', 'ガイアナ', 'Guyana', '🇬🇾', 'LA', 'D', 0.8, 17930, 6.8, -58.2, 35, 8, 15, 2, 1, 2, 3, 0, 0],
  ['sr', 'スリナム', 'Suriname', '🇸🇷', 'LA', 'D', 0.62, 5900, 5.8, -55.2, 5, 8, 15, 2, 1, 2, 2, 0, 0],
  // ── 南米 ──
  ['br', 'ブラジル', 'Brazil', '🇧🇷', 'LA', 'D', 216, 9673, -15.8, -47.9, 42, 82, 52, 42, 38, 62, 367, 81, 71],
  ['ar', 'アルゼンチン', 'Argentina', '🇦🇷', 'LA', 'D', 46, 13297, -34.6, -58.4, 18, 72, 28, 22, 18, 18, 79, 19, 12],
  ['co', 'コロンビア', 'Colombia', '🇨🇴', 'LA', 'D', 52, 6104, 4.7, -74.1, 22, 48, 18, 15, 12, 12, 295, 35, 14],
  ['pe', 'ペルー', 'Peru', '🇵🇪', 'LA', 'D', 34, 7002, -12.0, -77.0, 3, 38, 42, 12, 8, 12, 90, 25, 15],
  ['cl', 'チリ', 'Chile', '🇨🇱', 'LA', 'D', 20, 16265, -33.4, -70.7, 2, 28, 62, 15, 12, 12, 53, 25, 11],
  ['ve', 'ベネズエラ', 'Venezuela', '🇻🇪', 'LA', 'A', 29, 3740, 10.5, -66.9, 65, 18, 15, 8, 5, 8, 123, 13, 6],
  ['ec', 'エクアドル', 'Ecuador', '🇪🇨', 'LA', 'D', 18, 6361, -0.2, -78.5, 22, 38, 8, 8, 5, 8, 40, 8, 4],
  ['bo', 'ボリビア', 'Bolivia', '🇧🇴', 'LA', 'D', 12, 3600, -16.5, -68.1, 3, 22, 35, 5, 3, 12, 35, 5, 3],
  ['py', 'パラグアイ', 'Paraguay', '🇵🇾', 'LA', 'D', 7, 5892, -25.3, -57.6, 0, 38, 2, 5, 3, 32, 11, 3, 1],
  ['uy', 'ウルグアイ', 'Uruguay', '🇺🇾', 'LA', 'D', 3.4, 20795, -34.9, -56.2, 0, 42, 2, 8, 5, 8, 22, 5, 3],
  // ── 北アフリカ ──
  ['eg', 'エジプト', 'Egypt', '🇪🇬', 'AF', 'A', 109, 3922, 30.0, 31.2, 18, 42, 8, 18, 12, 15, 450, 19, 30],
  ['dz', 'アルジェリア', 'Algeria', '🇩🇿', 'AF', 'A', 46, 4953, 36.8, 3.0, 42, 22, 12, 8, 5, 15, 130, 6, 14],
  ['ma', 'モロッコ', 'Morocco', '🇲🇦', 'AF', 'A', 37, 3706, 34.0, -6.8, 1, 42, 32, 12, 10, 8, 196, 8, 13],
  ['tn', 'チュニジア', 'Tunisia', '🇹🇳', 'AF', 'D', 12, 3744, 36.8, 10.2, 2, 28, 8, 8, 5, 3, 36, 5, 4],
  ['ly', 'リビア', 'Libya', '🇱🇾', 'AF', 'A', 7, 6500, 32.9, 13.2, 35, 5, 2, 3, 2, 5, 30, 2, 4],
  // ── 西アフリカ ──
  ['ng', 'ナイジェリア', 'Nigeria', '🇳🇬', 'AF', 'D', 224, 1621, 9.1, 7.5, 42, 42, 12, 8, 5, 12, 143, 8, 12],
  ['gh', 'ガーナ', 'Ghana', '🇬🇭', 'AF', 'D', 34, 2363, 5.6, -0.2, 8, 38, 18, 5, 3, 5, 16, 2, 4],
  ['ci', 'コートジボワール', 'Ivory Coast', '🇨🇮', 'AF', 'D', 28, 2486, 6.9, -5.3, 1, 52, 5, 5, 3, 3, 25, 1, 1],
  ['sn', 'セネガル', 'Senegal', '🇸🇳', 'AF', 'D', 18, 1662, 14.7, -17.4, 2, 32, 8, 3, 2, 2, 17, 1, 1],
  ['ml', 'マリ', 'Mali', '🇲🇱', 'AF', 'A', 23, 900, 12.6, -8.0, 0, 28, 18, 2, 1, 2, 18, 0, 1],
  ['bf', 'ブルキナファソ', 'Burkina Faso', '🇧🇫', 'AF', 'A', 22, 893, 12.4, -1.5, 0, 28, 15, 2, 1, 1, 12, 0, 0],
  ['gn', 'ギニア', 'Guinea', '🇬🇳', 'AF', 'A', 14, 1250, 9.6, -13.6, 0, 22, 42, 2, 1, 3, 12, 0, 1],
  ['ne', 'ニジェール', 'Niger', '🇳🇪', 'AF', 'A', 27, 590, 13.5, 2.1, 3, 18, 15, 1, 1, 1, 10, 0, 0],
  ['sl', 'シエラレオネ', 'Sierra Leone', '🇸🇱', 'AF', 'D', 8.6, 480, 8.5, -13.3, 0, 18, 18, 1, 1, 1, 9, 0, 1],
  ['lr', 'リベリア', 'Liberia', '🇱🇷', 'AF', 'D', 5.4, 665, 6.3, -10.8, 0, 15, 8, 1, 1, 1, 2, 0, 0],
  ['tg', 'トーゴ', 'Togo', '🇹🇬', 'AF', 'A', 9, 940, 6.1, 1.2, 0, 25, 8, 1, 1, 1, 9, 0, 0],
  ['bj', 'ベナン', 'Benin', '🇧🇯', 'AF', 'D', 13, 1302, 6.5, 2.6, 1, 28, 1, 2, 1, 1, 8, 0, 0],
  ['gm', 'ガンビア', 'Gambia', '🇬🇲', 'AF', 'D', 2.7, 805, 13.5, -16.6, 0, 12, 1, 1, 1, 1, 1, 0, 0],
  ['gw', 'ギニアビサウ', 'Guinea-Bissau', '🇬🇼', 'AF', 'D', 2.1, 783, 12.0, -15.2, 0, 15, 3, 1, 1, 1, 5, 0, 0],
  ['cv', 'カーボベルデ', 'Cape Verde', '🇨🇻', 'AF', 'D', 0.6, 4033, 15.0, -23.6, 0, 5, 1, 1, 1, 1, 1, 0, 0],
  ['mr', 'モーリタニア', 'Mauritania', '🇲🇷', 'AF', 'A', 4.9, 2123, 18.1, -15.9, 1, 12, 22, 1, 1, 1, 16, 1, 0],
  // ── 東アフリカ ──
  ['et', 'エチオピア', 'Ethiopia', '🇪🇹', 'AF', 'A', 126, 1027, 9.0, 38.7, 0, 48, 8, 5, 3, 5, 138, 0, 3],
  ['ke', 'ケニア', 'Kenya', '🇰🇪', 'AF', 'D', 55, 2099, -1.3, 36.8, 0, 42, 8, 5, 3, 5, 24, 2, 3],
  ['tz', 'タンザニア', 'Tanzania', '🇹🇿', 'AF', 'D', 65, 1187, -6.8, 39.3, 1, 38, 15, 3, 2, 3, 27, 1, 3],
  ['ug', 'ウガンダ', 'Uganda', '🇺🇬', 'AF', 'A', 48, 964, 0.3, 32.6, 3, 35, 5, 3, 2, 3, 45, 0, 1],
  ['rw', 'ルワンダ', 'Rwanda', '🇷🇼', 'AF', 'D', 14, 966, -1.9, 29.9, 0, 22, 12, 2, 1, 1, 33, 0, 0],
  ['bi', 'ブルンジ', 'Burundi', '🇧🇮', 'AF', 'A', 13, 221, -3.4, 29.4, 0, 22, 5, 1, 1, 1, 30, 0, 0],
  ['so', 'ソマリア', 'Somalia', '🇸🇴', 'AF', 'A', 18, 447, 2.0, 45.3, 1, 12, 2, 1, 1, 1, 20, 0, 0],
  ['ss', '南スーダン', 'South Sudan', '🇸🇸', 'AF', 'A', 11, 420, 4.8, 31.6, 22, 8, 2, 1, 1, 1, 185, 0, 0],
  ['sd', 'スーダン', 'Sudan', '🇸🇩', 'AF', 'A', 48, 510, 15.6, 32.5, 12, 22, 8, 3, 2, 3, 104, 2, 3],
  ['er', 'エリトリア', 'Eritrea', '🇪🇷', 'AF', 'A', 3.6, 638, 15.3, 38.9, 0, 8, 8, 1, 1, 1, 202, 1, 1],
  ['dj', 'ジブチ', 'Djibouti', '🇩🇯', 'AF', 'A', 1.1, 3567, 11.6, 43.1, 0, 2, 1, 1, 1, 1, 11, 0, 0],
  // ── 中部アフリカ ──
  ['cd', 'コンゴ民主共和国', 'DR Congo', '🇨🇩', 'AF', 'A', 102, 584, -4.3, 15.3, 3, 22, 65, 3, 2, 5, 134, 7, 2],
  ['cm', 'カメルーン', 'Cameroon', '🇨🇲', 'AF', 'A', 28, 1668, 3.9, 11.5, 8, 35, 5, 3, 2, 3, 14, 2, 1],
  ['cg', 'コンゴ共和国', 'Congo', '🇨🇬', 'AF', 'A', 6, 2360, -4.3, 15.2, 18, 12, 5, 2, 1, 2, 10, 1, 1],
  ['cf', '中央アフリカ', 'Central African Rep.', '🇨🇫', 'AF', 'A', 5.5, 413, 4.4, 18.6, 0, 15, 12, 1, 1, 1, 7, 0, 0],
  ['td', 'チャド', 'Chad', '🇹🇩', 'AF', 'A', 18, 696, 12.1, 15.0, 12, 18, 5, 1, 1, 1, 25, 0, 0],
  ['ga', 'ガボン', 'Gabon', '🇬🇦', 'AF', 'A', 2.4, 9023, -0.4, 9.5, 22, 8, 12, 3, 2, 5, 5, 1, 1],
  ['gq', '赤道ギニア', 'Equatorial Guinea', '🇬🇶', 'AF', 'A', 1.7, 8462, 1.6, 10.3, 22, 3, 1, 2, 1, 2, 1, 0, 0],
  ['st', 'サントメ・プリンシペ', 'São Tomé', '🇸🇹', 'AF', 'D', 0.23, 2280, 0.3, 6.6, 0, 5, 1, 1, 1, 1, 0, 0, 0],
  ['km', 'コモロ', 'Comoros', '🇰🇲', 'AF', 'A', 0.9, 1505, -11.7, 43.3, 0, 8, 1, 1, 1, 1, 0, 0, 0],
  // ── 南部アフリカ ──
  ['za', '南アフリカ', 'South Africa', '🇿🇦', 'AF', 'D', 60, 6001, -25.7, 28.2, 2, 32, 55, 28, 22, 32, 73, 7, 10],
  ['ao', 'アンゴラ', 'Angola', '🇦🇴', 'AF', 'A', 36, 2505, -8.8, 13.2, 38, 15, 22, 5, 3, 5, 107, 2, 6],
  ['mz', 'モザンビーク', 'Mozambique', '🇲🇿', 'AF', 'D', 33, 543, -25.9, 32.6, 1, 18, 8, 2, 1, 12, 11, 1, 1],
  ['zw', 'ジンバブエ', 'Zimbabwe', '🇿🇼', 'AF', 'A', 16, 1544, -17.8, 31.1, 0, 22, 18, 3, 2, 3, 30, 0, 4],
  ['zm', 'ザンビア', 'Zambia', '🇿🇲', 'AF', 'D', 20, 1145, -15.4, 28.3, 0, 18, 35, 3, 2, 3, 17, 0, 2],
  ['mw', 'マラウイ', 'Malawi', '🇲🇼', 'AF', 'D', 20, 580, -13.9, 33.8, 0, 28, 3, 1, 1, 1, 5, 0, 1],
  ['mg', 'マダガスカル', 'Madagascar', '🇲🇬', 'AF', 'D', 30, 530, -18.9, 47.5, 0, 22, 8, 2, 1, 1, 13, 1, 1],
  ['bw', 'ボツワナ', 'Botswana', '🇧🇼', 'AF', 'D', 2.6, 7739, -24.6, 25.9, 0, 8, 38, 3, 2, 2, 9, 0, 1],
  ['na', 'ナミビア', 'Namibia', '🇳🇦', 'AF', 'D', 2.6, 4825, -22.6, 17.1, 0, 8, 28, 2, 1, 2, 10, 1, 0],
  ['ls', 'レソト', 'Lesotho', '🇱🇸', 'AF', 'D', 2.3, 1137, -29.3, 28.6, 0, 12, 5, 1, 1, 1, 2, 0, 0],
  ['sz', 'エスワティニ', 'Eswatini', '🇸🇿', 'AF', 'A', 1.2, 3987, -26.3, 31.1, 0, 15, 5, 2, 1, 1, 3, 0, 0],
  ['mu', 'モーリシャス', 'Mauritius', '🇲🇺', 'AF', 'D', 1.3, 11247, -20.2, 57.5, 0, 12, 1, 5, 3, 1, 0, 0, 0],
  ['sc', 'セーシェル', 'Seychelles', '🇸🇨', 'AF', 'D', 0.1, 18200, -4.7, 55.5, 0, 3, 0, 1, 1, 1, 0, 0, 0],
  // ── オセアニア ──
  ['au', 'オーストラリア', 'Australia', '🇦🇺', 'OC', 'D', 26, 64491, -35.3, 149.1, 18, 58, 72, 35, 32, 52, 59, 14, 14],
  ['nz', 'ニュージーランド', 'New Zealand', '🇳🇿', 'OC', 'D', 5.2, 48781, -41.3, 174.8, 2, 52, 5, 15, 12, 18, 10, 2, 3],
  ['pg', 'パプアニューギニア', 'Papua New Guinea', '🇵🇬', 'OC', 'D', 10, 2860, -6.3, 147.2, 5, 18, 28, 2, 1, 3, 4, 0, 0],
  ['fj', 'フィジー', 'Fiji', '🇫🇯', 'OC', 'D', 0.93, 5316, -18.1, 178.4, 0, 12, 3, 2, 1, 1, 4, 0, 0],
  ['sb', 'ソロモン諸島', 'Solomon Islands', '🇸🇧', 'OC', 'D', 0.74, 2280, -9.4, 160.0, 0, 8, 3, 1, 1, 1, 0, 0, 0],
  ['vu', 'バヌアツ', 'Vanuatu', '🇻🇺', 'OC', 'D', 0.33, 3090, -17.7, 168.3, 0, 8, 1, 1, 1, 1, 0, 0, 0],
  ['ws', 'サモア', 'Samoa', '🇼🇸', 'OC', 'D', 0.22, 3900, -13.8, -172.0, 0, 8, 0, 1, 1, 1, 0, 0, 0],
  ['to', 'トンガ', 'Tonga', '🇹🇴', 'OC', 'D', 0.1, 4880, -21.2, -175.2, 0, 5, 0, 1, 1, 1, 0, 0, 0],
  ['ki', 'キリバス', 'Kiribati', '🇰🇮', 'OC', 'D', 0.13, 1670, 1.5, 173.0, 0, 3, 0, 0, 0, 0, 0, 0, 0],
  ['fm', 'ミクロネシア', 'Micronesia', '🇫🇲', 'OC', 'D', 0.11, 3640, 6.9, 158.2, 0, 3, 0, 0, 0, 0, 0, 0, 0],
  ['mh', 'マーシャル諸島', 'Marshall Islands', '🇲🇭', 'OC', 'D', 0.04, 5980, 7.1, 171.4, 0, 2, 0, 0, 0, 0, 0, 0, 0],
  ['pw', 'パラオ', 'Palau', '🇵🇼', 'OC', 'D', 0.02, 14580, 7.5, 134.6, 0, 2, 0, 0, 0, 0, 0, 0, 0],
  ['nr', 'ナウル', 'Nauru', '🇳🇷', 'OC', 'D', 0.01, 12090, -0.5, 166.9, 0, 1, 8, 0, 0, 0, 0, 0, 0],
  ['tv', 'ツバル', 'Tuvalu', '🇹🇻', 'OC', 'D', 0.01, 5220, -8.5, 179.2, 0, 1, 0, 0, 0, 0, 0, 0, 0],
];

// ============================================================
// ビルダー関数: コンパクトデータ → 完全国家オブジェクト
// ============================================================

const REGION_COLORS = {
  EA: '#e84057', SEA: '#f97316', SA: '#eab308', CA: '#a3e635',
  ME: '#d97706', EU: '#3b82f6', EE: '#8b5cf6', AF: '#22c55e',
  NA: '#0ea5e9', LA: '#10b981', OC: '#06b6d4',
};

const GOV_MAP = { D: 'democracy', A: 'authoritarian', C: 'communist' };

function buildCountry(raw) {
  const [id, nameJP, nameEN, flag, region, gov, popM, gdpPC, lat, lng,
    oilP, foodP, minP, indP, conP, eneP, armyK, navyK, airK] = raw;

  const government = GOV_MAP[gov] || 'democracy';
  const population = Math.round(popM * 1e6);
  const gdpTotal = popM * gdpPC; // millions of USD

  // 技術レベル: GDP/人から導出 (対数スケール)
  const techLevel = Math.min(95, Math.max(10,
    Math.round(15 * Math.log10(Math.max(gdpPC, 500)) - 20)
  ));

  // 税率: 国のタイプに基づく
  const taxRate = government === 'communist' ? 0.35 :
    government === 'authoritarian' ? 0.28 :
      gdpPC > 30000 ? 0.32 : 0.25;

  // 社会支出
  const socialSpending = government === 'communist' ? 0.40 :
    gdpPC > 40000 ? 0.55 :
      gdpPC > 15000 ? 0.45 :
        gdpPC > 5000 ? 0.35 : 0.25;

  // 軍事費（GDP比から推定）
  const totalMilK = (armyK || 0) + (navyK || 0) + (airK || 0);
  const militarySpending = totalMilK > 0
    ? Math.min(0.35, Math.max(0.03, totalMilK / (popM * 3)))
    : 0.05;

  // 資源: スコア(0-100)を生産/消費値に変換
  // 生産 = スコア * 人口係数 * GDP係数
  const popFactor = Math.max(0.3, Math.min(3, Math.log10(popM + 0.1) + 0.5));
  const gdpFactor = Math.max(0.3, Math.min(2, Math.log10(gdpPC) / 4));

  const production = {
    oil: Math.round(oilP * popFactor * 0.8),
    food: Math.round(foodP * popFactor * 0.9),
    minerals: Math.round(minP * popFactor * 0.7),
    industrialGoods: Math.round(indP * gdpFactor * popFactor * 0.6),
    consumerGoods: Math.round(conP * gdpFactor * popFactor * 0.6),
    energy: Math.round(eneP * popFactor * 0.7),
  };

  // 消費 = 人口ベース + GDP/人ベース
  const consFactor = popM * gdpPC / 50000;
  const consumption = {
    oil: Math.round(Math.max(1, consFactor * 0.15 + popM * 0.08)),
    food: Math.round(Math.max(1, popM * 0.4 + consFactor * 0.02)),
    minerals: Math.round(Math.max(1, consFactor * 0.08 + popM * 0.02)),
    industrialGoods: Math.round(Math.max(1, consFactor * 0.12 + popM * 0.05)),
    consumerGoods: Math.round(Math.max(1, consFactor * 0.10 + popM * 0.04)),
    energy: Math.round(Math.max(1, consFactor * 0.10 + popM * 0.06)),
  };

  // 備蓄: 生産の3ヶ月分
  const stockpile = {};
  RESOURCE_KEYS.forEach(k => {
    stockpile[k] = Math.round(Math.max(production[k], consumption[k]) * 3);
  });

  // DAR/MAR 初期値
  const dar = government === 'democracy' ? Math.min(75, 45 + gdpPC / 2000) :
    government === 'communist' ? 40 : 35;
  const mar = government === 'democracy' ? 50 :
    government === 'communist' ? 65 : 60;

  // 国庫: GDP総額の0.5-2%
  const treasury = Math.round(gdpTotal * 0.01);

  return {
    id, name: nameJP, nameEn: nameEN, flag,
    color: REGION_COLORS[region] || '#888',
    region,
    government, population, gdpPerCapita: gdpPC,
    treasury,
    lat, lng,
    production, consumption, stockpile,
    dar: Math.round(dar * 10) / 10,
    mar: Math.round(mar * 10) / 10,
    taxRate, socialSpending, militarySpending: Math.round(militarySpending * 100) / 100,
    military: {
      army: Math.round((armyK || 0)),
      navy: Math.round((navyK || 0)),
      airforce: Math.round((airK || 0)),
      morale: 70 + Math.min(15, techLevel / 5),
      supplyRate: Math.min(0.98, 0.60 + gdpPC / 100000),
    },
    techLevel,
    researchPoints: 0,
    researchedTechs: [],
    currentResearch: null,
    researchProgress: 0,
    relations: {},

    // runtime tracking
    _lastTaxRevenue: 0,
    _lastExpenses: 0,
    _lastTradeBalance: 0,
    _lastBudgetBalance: 0,
  };
}

// ============================================================
// 初期関係値の生成
// ============================================================
function generateRelations(countries) {
  const ids = Object.keys(countries);

  // 全ペアをデフォルト 0 に
  ids.forEach(a => {
    countries[a].relations = {};
    ids.forEach(b => {
      if (a !== b) countries[a].relations[b] = 0;
    });
  });

  // 同盟グループ → 正の関係
  Object.values(ALLIANCE_GROUPS).forEach(members => {
    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        const a = members[i], b = members[j];
        if (countries[a] && countries[b]) {
          countries[a].relations[b] = Math.min(80, (countries[a].relations[b] || 0) + 25);
          countries[b].relations[a] = countries[a].relations[b];
        }
      }
    }
  });

  // 同一地域 → 軽い正の関係
  ids.forEach(a => {
    ids.forEach(b => {
      if (a !== b && countries[a].region === countries[b].region) {
        countries[a].relations[b] = Math.min(80, (countries[a].relations[b] || 0) + 10);
      }
    });
  });

  // 敵対関係
  RIVALRY_PAIRS.forEach(([a, b]) => {
    if (countries[a] && countries[b]) {
      countries[a].relations[b] = Math.max(-80, (countries[a].relations[b] || 0) - 45);
      countries[b].relations[a] = countries[a].relations[b];
    }
  });
}

// ============================================================
// エクスポート
// ============================================================
export function getInitialCountries() {
  const countries = {};
  C.forEach(raw => {
    const country = buildCountry(raw);
    countries[country.id] = country;
  });
  generateRelations(countries);
  return countries;
}

export function getCountryList() {
  return C.map(raw => ({
    id: raw[0], name: raw[1], nameEn: raw[2], flag: raw[3],
    region: raw[4], regionName: REGIONS[raw[4]]?.name || raw[4],
  }));
}

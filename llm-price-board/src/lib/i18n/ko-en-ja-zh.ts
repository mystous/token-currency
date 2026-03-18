import { Dict } from './types';

export const ko: Dict = {
  title: 'LLM 토큰 환율 보드', fxLoading: '환율 로딩…', fxLive: '실시간 환율', fxFallback: '기준 환율',
  tabBoard: '토큰 가격판', tabCloud: '가격 리스트', tabTrend: '가격 트렌드', tabCompare: '모델 비교',
  sortBlend: '블렌디드 순', sortInput: '입력가 순', sortOutput: '출력가 순', sortEff: '효율 순',
  input: '입력', output: '출력', blended: '블렌디드', perfCost: '성능/비용', perMonth: '/월',
  frontier: '프론티어', reasoning: '추론', value: '가성비', fast: '빠른', open: '오픈소스',
  costCalc: '비용 계산기', inputTokens: '입력 토큰', outputTokens: '출력 토큰', callsMonth: '호출/월',
  advanced: '고급 옵션 (캐싱 · 추론 · 장문)', cacheHit: '캐시 적중률', reasonMul: '추론 배수', longCtxAuto: '장문 할증 자동 적용',
  allModels: '전체 모델', model: '모델', provider: '프로바이더', tier: '티어',
  m3: '3개월', m6: '6개월', m12: '12개월', trendReal: '실제 가격 히스토리', trendSim: '시뮬레이션 기반 추정치 (히스토리 축적 중)', unit1M: '1M 토큰',
  cachedInput: '캐시 입력가', benchmark: '벤치마크', costBench: '$/벤치1점', speedTok: '속도 tok/s', ctxK: '컨텍스트 K', efficiency: '효율', winsIn: '개 항목 우세',
  rBench: '벤치마크', rSpeed: '속도', rCtx: '컨텍스트', rEff: '효율', rLowIn: '저비용(입력)', rLowOut: '저비용(출력)',
};

export const en: Dict = {
  title: 'LLM Token Price Board', fxLoading: 'Loading FX…', fxLive: 'Live FX', fxFallback: 'Fallback FX',
  tabBoard: 'Price Board', tabCloud: 'Price List', tabTrend: 'Price Trends', tabCompare: 'Model Compare',
  sortBlend: 'Blended', sortInput: 'Input Price', sortOutput: 'Output Price', sortEff: 'Efficiency',
  input: 'Input', output: 'Output', blended: 'Blended', perfCost: 'Perf/Cost', perMonth: '/mo',
  frontier: 'Frontier', reasoning: 'Reasoning', value: 'Value', fast: 'Fast', open: 'Open Source',
  costCalc: 'Cost Calculator', inputTokens: 'Input Tokens', outputTokens: 'Output Tokens', callsMonth: 'Calls/mo',
  advanced: 'Advanced (Caching · Reasoning · Long ctx)', cacheHit: 'Cache Hit Rate', reasonMul: 'Reasoning Mul', longCtxAuto: 'Auto long-context surcharge',
  allModels: 'All Models', model: 'Model', provider: 'Provider', tier: 'Tier',
  m3: '3 months', m6: '6 months', m12: '12 months', trendReal: 'Actual price history', trendSim: 'Simulated (accumulating history)', unit1M: '1M tokens',
  cachedInput: 'Cached Input', benchmark: 'Benchmark', costBench: '$/Bench pt', speedTok: 'Speed tok/s', ctxK: 'Context K', efficiency: 'Efficiency', winsIn: ' items ahead',
  rBench: 'Benchmark', rSpeed: 'Speed', rCtx: 'Context', rEff: 'Efficiency', rLowIn: 'Low Cost(In)', rLowOut: 'Low Cost(Out)',
};

export const ja: Dict = {
  title: 'LLMトークン為替ボード', fxLoading: '為替読込中…', fxLive: 'リアルタイム為替', fxFallback: '基準為替',
  tabBoard: 'トークン価格', tabCloud: '価格リスト', tabTrend: '価格トレンド', tabCompare: 'モデル比較',
  sortBlend: 'ブレンド順', sortInput: '入力価格順', sortOutput: '出力価格順', sortEff: '効率順',
  input: '入力', output: '出力', blended: 'ブレンド', perfCost: '性能/コスト', perMonth: '/月',
  frontier: 'フロンティア', reasoning: '推論', value: 'コスパ', fast: '高速', open: 'オープン',
  costCalc: 'コスト計算機', inputTokens: '入力トークン', outputTokens: '出力トークン', callsMonth: '呼出/月',
  advanced: '詳細設定（キャッシュ・推論・長文）', cacheHit: 'キャッシュ率', reasonMul: '推論倍率', longCtxAuto: '長文割増自動適用',
  allModels: '全モデル', model: 'モデル', provider: 'プロバイダ', tier: 'ティア',
  m3: '3ヶ月', m6: '6ヶ月', m12: '12ヶ月', trendReal: '実際の価格履歴', trendSim: 'シミュレーション（履歴蓄積中）', unit1M: '1Mトークン',
  cachedInput: 'キャッシュ入力', benchmark: 'ベンチマーク', costBench: '$/ベンチ1点', speedTok: '速度 tok/s', ctxK: 'コンテキスト K', efficiency: '効率', winsIn: '項目で優勢',
  rBench: 'ベンチマーク', rSpeed: '速度', rCtx: 'コンテキスト', rEff: '効率', rLowIn: '低コスト(入力)', rLowOut: '低コスト(出力)',
};

export const zh: Dict = {
  title: 'LLM代币汇率板', fxLoading: '汇率加载中…', fxLive: '实时汇率', fxFallback: '基准汇率',
  tabBoard: '代币价格', tabCloud: '价格列表', tabTrend: '价格趋势', tabCompare: '模型比较',
  sortBlend: '混合排序', sortInput: '输入价排序', sortOutput: '输出价排序', sortEff: '效率排序',
  input: '输入', output: '输出', blended: '混合', perfCost: '性能/成本', perMonth: '/月',
  frontier: '前沿', reasoning: '推理', value: '性价比', fast: '快速', open: '开源',
  costCalc: '成本计算器', inputTokens: '输入代币', outputTokens: '输出代币', callsMonth: '调用/月',
  advanced: '高级选项（缓存·推理·长文）', cacheHit: '缓存命中率', reasonMul: '推理倍数', longCtxAuto: '长文加价自动应用',
  allModels: '全部模型', model: '模型', provider: '提供商', tier: '层级',
  m3: '3个月', m6: '6个月', m12: '12个月', trendReal: '实际价格历史', trendSim: '模拟数据（积累历史中）', unit1M: '1M代币',
  cachedInput: '缓存输入价', benchmark: '基准测试', costBench: '$/基准分', speedTok: '速度 tok/s', ctxK: '上下文 K', efficiency: '效率', winsIn: '项领先',
  rBench: '基准', rSpeed: '速度', rCtx: '上下文', rEff: '效率', rLowIn: '低成本(输入)', rLowOut: '低成本(输出)',
};

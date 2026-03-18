import { Dict } from './types';

export const it: Dict = {
  title: 'Pannello Prezzi LLM', fxLoading: 'Caricamento tassi…', fxLive: 'Tassi live', fxFallback: 'Tassi di riserva',
  tabBoard: 'Prezzi Token', tabCloud: 'Confronto Cloud', tabTrend: 'Tendenze', tabCompare: 'Confronta Modelli',
  sortBlend: 'Combinato', sortInput: 'Prezzo input', sortOutput: 'Prezzo output', sortEff: 'Efficienza',
  input: 'Input', output: 'Output', blended: 'Combinato', perfCost: 'Prest./Costo', perMonth: '/mese',
  frontier: 'Frontier', reasoning: 'Ragionam.', value: 'Rapporto Q/P', fast: 'Veloce', open: 'Open Source',
  costCalc: 'Calcolatore costi', inputTokens: 'Token input', outputTokens: 'Token output', callsMonth: 'Chiamate/mese',
  advanced: 'Avanzato (Cache · Ragionamento · Ctx lungo)', cacheHit: 'Tasso cache', reasonMul: 'Molt. ragionam.', longCtxAuto: 'Sovrapp. ctx lungo auto',
  allModels: 'Tutti i modelli', model: 'Modello', provider: 'Fornitore', tier: 'Livello',
  m3: '3 mesi', m6: '6 mesi', m12: '12 mesi', trendReal: 'Storico prezzi reale', trendSim: 'Simulazione (accumulo storico)', unit1M: '1M token',
  cachedInput: 'Input cache', benchmark: 'Benchmark', costBench: '$/pt Bench', speedTok: 'Velocità tok/s', ctxK: 'Contesto K', efficiency: 'Efficienza', winsIn: ' criteri in vantaggio',
  rBench: 'Benchmark', rSpeed: 'Velocità', rCtx: 'Contesto', rEff: 'Efficienza', rLowIn: 'Basso costo(In)', rLowOut: 'Basso costo(Out)',
};

export const nl: Dict = {
  title: 'LLM Token Prijsbord', fxLoading: 'Wisselkoers laden…', fxLive: 'Live koers', fxFallback: 'Standaard koers',
  tabBoard: 'Prijzen', tabCloud: 'Cloud Vergelijking', tabTrend: 'Prijstrends', tabCompare: 'Model Vergelijking',
  sortBlend: 'Gemengd', sortInput: 'Invoerprijs', sortOutput: 'Uitvoerprijs', sortEff: 'Efficiëntie',
  input: 'Invoer', output: 'Uitvoer', blended: 'Gemengd', perfCost: 'Prest./Kosten', perMonth: '/mnd',
  frontier: 'Frontier', reasoning: 'Redenering', value: 'Prijs-kwaliteit', fast: 'Snel', open: 'Open Source',
  costCalc: 'Kostenberekening', inputTokens: 'Invoer tokens', outputTokens: 'Uitvoer tokens', callsMonth: 'Aanroepen/mnd',
  advanced: 'Geavanceerd (Cache · Redenering · Lang ctx)', cacheHit: 'Cache hit rate', reasonMul: 'Redenering mult.', longCtxAuto: 'Lang context toeslag auto',
  allModels: 'Alle modellen', model: 'Model', provider: 'Aanbieder', tier: 'Niveau',
  m3: '3 maanden', m6: '6 maanden', m12: '12 maanden', trendReal: 'Echte prijsgeschiedenis', trendSim: 'Simulatie (historie opbouwen)', unit1M: '1M tokens',
  cachedInput: 'Cache invoer', benchmark: 'Benchmark', costBench: '$/Bench pt', speedTok: 'Snelheid tok/s', ctxK: 'Context K', efficiency: 'Efficiëntie', winsIn: ' punten voor',
  rBench: 'Benchmark', rSpeed: 'Snelheid', rCtx: 'Context', rEff: 'Efficiëntie', rLowIn: 'Lage kosten(In)', rLowOut: 'Lage kosten(Uit)',
};

export const pl: Dict = {
  title: 'Panel Cen LLM', fxLoading: 'Ładowanie kursów…', fxLive: 'Kurs na żywo', fxFallback: 'Kurs domyślny',
  tabBoard: 'Ceny Tokenów', tabCloud: 'Porównanie Cloud', tabTrend: 'Trendy Cen', tabCompare: 'Porównanie Modeli',
  sortBlend: 'Mieszany', sortInput: 'Cena wejścia', sortOutput: 'Cena wyjścia', sortEff: 'Wydajność',
  input: 'Wejście', output: 'Wyjście', blended: 'Mieszany', perfCost: 'Wyd./Koszt', perMonth: '/mies.',
  frontier: 'Frontier', reasoning: 'Rozumow.', value: 'Opłacalny', fast: 'Szybki', open: 'Open Source',
  costCalc: 'Kalkulator kosztów', inputTokens: 'Tokeny wejścia', outputTokens: 'Tokeny wyjścia', callsMonth: 'Wywołania/mies.',
  advanced: 'Zaawansowane (Cache · Rozumowanie · Długi ctx)', cacheHit: 'Trafienie cache', reasonMul: 'Mnożnik rozum.', longCtxAuto: 'Dopłata długi kontekst auto',
  allModels: 'Wszystkie modele', model: 'Model', provider: 'Dostawca', tier: 'Poziom',
  m3: '3 miesiące', m6: '6 miesięcy', m12: '12 miesięcy', trendReal: 'Rzeczywista historia cen', trendSim: 'Symulacja (gromadzenie historii)', unit1M: '1M tokenów',
  cachedInput: 'Cache wejście', benchmark: 'Benchmark', costBench: '$/pkt Bench', speedTok: 'Prędkość tok/s', ctxK: 'Kontekst K', efficiency: 'Wydajność', winsIn: ' pkt. z przodu',
  rBench: 'Benchmark', rSpeed: 'Prędkość', rCtx: 'Kontekst', rEff: 'Wydajność', rLowIn: 'Niski koszt(We)', rLowOut: 'Niski koszt(Wy)',
};

export const sv: Dict = {
  title: 'LLM Token Pristavla', fxLoading: 'Laddar växelkurs…', fxLive: 'Realtidskurs', fxFallback: 'Standardkurs',
  tabBoard: 'Priser', tabCloud: 'Molnjämförelse', tabTrend: 'Pristrender', tabCompare: 'Jämför Modeller',
  sortBlend: 'Blandat', sortInput: 'Ingångspris', sortOutput: 'Utgångspris', sortEff: 'Effektivitet',
  input: 'Ingång', output: 'Utgång', blended: 'Blandat', perfCost: 'Prest./Kostnad', perMonth: '/mån',
  frontier: 'Frontier', reasoning: 'Resonemang', value: 'Prisvärd', fast: 'Snabb', open: 'Öppen källkod',
  costCalc: 'Kostnadskalkylator', inputTokens: 'Ingångstoken', outputTokens: 'Utgångstoken', callsMonth: 'Anrop/mån',
  advanced: 'Avancerat (Cache · Resonemang · Lång ctx)', cacheHit: 'Cache-träfffrekvens', reasonMul: 'Resonemangsmult.', longCtxAuto: 'Lång kontext tillägg auto',
  allModels: 'Alla modeller', model: 'Modell', provider: 'Leverantör', tier: 'Nivå',
  m3: '3 månader', m6: '6 månader', m12: '12 månader', trendReal: 'Verklig prishistorik', trendSim: 'Simulering (bygger historik)', unit1M: '1M token',
  cachedInput: 'Cache-ingång', benchmark: 'Benchmark', costBench: '$/Bench-pkt', speedTok: 'Hastighet tok/s', ctxK: 'Kontext K', efficiency: 'Effektivitet', winsIn: ' punkter före',
  rBench: 'Benchmark', rSpeed: 'Hastighet', rCtx: 'Kontext', rEff: 'Effektivitet', rLowIn: 'Låg kostnad(In)', rLowOut: 'Låg kostnad(Ut)',
};

export const ru: Dict = {
  title: 'Панель цен LLM', fxLoading: 'Загрузка курса…', fxLive: 'Курс онлайн', fxFallback: 'Базовый курс',
  tabBoard: 'Цены токенов', tabCloud: 'Сравнение облаков', tabTrend: 'Тренды цен', tabCompare: 'Сравнение моделей',
  sortBlend: 'Смешанный', sortInput: 'Цена ввода', sortOutput: 'Цена вывода', sortEff: 'Эффективность',
  input: 'Ввод', output: 'Вывод', blended: 'Смешанный', perfCost: 'Произв./Стоим.', perMonth: '/мес.',
  frontier: 'Флагман', reasoning: 'Рассужд.', value: 'Выгодный', fast: 'Быстрый', open: 'Открытый',
  costCalc: 'Калькулятор стоимости', inputTokens: 'Токены ввода', outputTokens: 'Токены вывода', callsMonth: 'Вызовы/мес.',
  advanced: 'Расширенные (Кэш · Рассуждение · Длинный ctx)', cacheHit: 'Попадание в кэш', reasonMul: 'Множ. рассужд.', longCtxAuto: 'Наценка длинного контекста авто',
  allModels: 'Все модели', model: 'Модель', provider: 'Провайдер', tier: 'Уровень',
  m3: '3 месяца', m6: '6 месяцев', m12: '12 месяцев', trendReal: 'Реальная история цен', trendSim: 'Симуляция (накопление истории)', unit1M: '1M токенов',
  cachedInput: 'Кэш ввод', benchmark: 'Бенчмарк', costBench: '$/Бенч. балл', speedTok: 'Скорость ток/с', ctxK: 'Контекст K', efficiency: 'Эффективность', winsIn: ' пунктов впереди',
  rBench: 'Бенчмарк', rSpeed: 'Скорость', rCtx: 'Контекст', rEff: 'Эффективность', rLowIn: 'Низк. стоим.(Вв)', rLowOut: 'Низк. стоим.(Выв)',
};

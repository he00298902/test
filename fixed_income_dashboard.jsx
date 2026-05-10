/**
 * ════════════════════════════════════════════════════════════════════
 *  美債殖利率儀表板  ·  固定收益研究台
 *  ────────────────────────────────────────────────────────────────────
 *  版本 v2.0  ·  數據快照 2026-05-08
 *
 *  ◆ 編輯說明 ◆
 *  所有可變動的數據集中在下方 DATA 物件，UI 自動同步。
 *
 *  ◆ 七大模塊 ◆
 *  1 殖利率（曲線、利差、五年歷史）
 *  2 通膨數據與通膨預期（CPI/PCE + Sticky/Flexible + TIPS Breakeven）
 *  3 PMI（ISM + S&P Global + Prices Paid）
 *  4 聯準會（利率走廊、FOMC、點陣圖 vs 期貨）
 *  5 風險與信用利差（MOVE + IG/HY OAS + Term Premium）  ← 新增
 *  6 經濟日曆（未來重要數據）  ← 新增
 *  7 最新新聞（Anthropic API 即時抓取）
 * ════════════════════════════════════════════════════════════════════
 */

import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine, BarChart, Bar } from 'recharts';
import { RefreshCw, AlertTriangle, Calendar, FileText, Activity, Clock } from 'lucide-react';

// ╔══════════ 數據配置區 ══════════╗
const DATA = {
  meta: {
    title: '美債殖利率儀表板',
    subtitle: '固定收益研究',
    snapshotDate: '2026-05-08',
    version: 'v2.0',
    todayISO: '2026-05-10',
  },

  // === MODULE 1 殖利率 ===
  yields: {
    snapshot: [
      { tenor: '3M', yield: 4.30, change: 0.01 },
      { tenor: '2Y', yield: 3.90, change: -0.01 },
      { tenor: '5Y', yield: 4.05, change: 0.02 },
      { tenor: '10Y', yield: 4.38, change: 0.00 },
      { tenor: '30Y', yield: 4.90, change: -0.07 },
    ],
    history: [
      { date: '2021-05', '2Y': 0.15, '5Y': 0.84, '10Y': 1.58, '30Y': 2.27 },
      { date: '2021-08', '2Y': 0.21, '5Y': 0.78, '10Y': 1.30, '30Y': 1.92 },
      { date: '2021-11', '2Y': 0.50, '5Y': 1.22, '10Y': 1.55, '30Y': 1.89 },
      { date: '2022-02', '2Y': 1.43, '5Y': 1.71, '10Y': 1.83, '30Y': 2.17 },
      { date: '2022-05', '2Y': 2.62, '5Y': 2.94, '10Y': 2.92, '30Y': 3.05 },
      { date: '2022-08', '2Y': 3.45, '5Y': 3.30, '10Y': 3.15, '30Y': 3.27 },
      { date: '2022-11', '2Y': 4.48, '5Y': 4.06, '10Y': 3.87, '30Y': 3.97 },
      { date: '2023-02', '2Y': 4.81, '5Y': 4.18, '10Y': 3.92, '30Y': 3.93 },
      { date: '2023-05', '2Y': 4.40, '5Y': 3.74, '10Y': 3.60, '30Y': 3.85 },
      { date: '2023-08', '2Y': 4.87, '5Y': 4.32, '10Y': 4.10, '30Y': 4.21 },
      { date: '2023-10', '2Y': 5.07, '5Y': 4.85, '10Y': 4.88, '30Y': 5.05 },
      { date: '2023-12', '2Y': 4.30, '5Y': 3.92, '10Y': 3.88, '30Y': 4.04 },
      { date: '2024-03', '2Y': 4.62, '5Y': 4.21, '10Y': 4.20, '30Y': 4.34 },
      { date: '2024-06', '2Y': 4.74, '5Y': 4.33, '10Y': 4.36, '30Y': 4.55 },
      { date: '2024-09', '2Y': 3.65, '5Y': 3.55, '10Y': 3.81, '30Y': 4.13 },
      { date: '2024-12', '2Y': 4.25, '5Y': 4.38, '10Y': 4.57, '30Y': 4.78 },
      { date: '2025-03', '2Y': 4.05, '5Y': 4.10, '10Y': 4.25, '30Y': 4.62 },
      { date: '2025-06', '2Y': 3.95, '5Y': 4.00, '10Y': 4.30, '30Y': 4.75 },
      { date: '2025-09', '2Y': 3.85, '5Y': 3.92, '10Y': 4.18, '30Y': 4.58 },
      { date: '2025-12', '2Y': 3.78, '5Y': 3.85, '10Y': 4.10, '30Y': 4.50 },
      { date: '2026-02', '2Y': 3.72, '5Y': 3.80, '10Y': 4.05, '30Y': 4.45 },
      { date: '2026-03', '2Y': 3.85, '5Y': 3.95, '10Y': 4.31, '30Y': 4.88 },
      { date: '2026-04', '2Y': 3.95, '5Y': 4.05, '10Y': 4.41, '30Y': 5.02 },
      { date: '2026-05', '2Y': 3.90, '5Y': 4.05, '10Y': 4.38, '30Y': 4.90 },
    ],
  },

  // === MODULE 2 通膨 ===
  inflation: {
    indicators: [
      { key: 'cpi',     label: 'Headline CPI 整體', yoy: 3.3, mom: 0.9, threeMa: 5.4 },
      { key: 'coreCpi', label: 'Core CPI 核心',     yoy: 2.6, mom: 0.2, threeMa: 2.5 },
      { key: 'pce',     label: 'Headline PCE 整體', yoy: 3.5, mom: 0.7, threeMa: 5.0 },
      { key: 'corePce', label: 'Core PCE 核心',     yoy: 3.2, mom: 0.3, threeMa: 3.4 },
    ],
    stickyFlexible: [
      { date: '2025-05', sticky: 3.8, flexible: 0.2 },
      { date: '2025-07', sticky: 3.6, flexible: 0.5 },
      { date: '2025-09', sticky: 3.5, flexible: 0.8 },
      { date: '2025-11', sticky: 3.4, flexible: 1.2 },
      { date: '2026-01', sticky: 3.3, flexible: 1.8 },
      { date: '2026-03', sticky: 3.4, flexible: 6.8 },
    ],
    breakeven: { '5Y': 2.85, '10Y': 2.65, '5Y5Y': 2.45 },
    realYields: [
      { tenor: '5Y', yield: 1.20 },
      { tenor: '10Y', yield: 1.73 },
      { tenor: '30Y', yield: 2.25 },
    ],
  },

  // === MODULE 3 PMI ===
  pmi: {
    history: [
      { date: '2025-08', mfg: 47.2, services: 51.5, mfgPrices: 54.0, servicesPrices: 64.2 },
      { date: '2025-10', mfg: 48.5, services: 52.0, mfgPrices: 56.5, servicesPrices: 65.5 },
      { date: '2025-12', mfg: 50.1, services: 52.8, mfgPrices: 58.2, servicesPrices: 66.0 },
      { date: '2026-01', mfg: 52.6, services: 53.0, mfgPrices: 59.0, servicesPrices: 65.5 },
      { date: '2026-02', mfg: 52.4, services: 52.5, mfgPrices: 70.5, servicesPrices: 67.0 },
      { date: '2026-03', mfg: 52.7, services: 53.8, mfgPrices: 78.3, servicesPrices: 68.5 },
      { date: '2026-04', mfg: 52.7, services: 53.6, mfgPrices: 84.6, servicesPrices: 70.7 },
    ],
    spGlobal: { mfg: 51.8, services: 53.2 },
    mfgExpansionMonths: 4,
    servicesExpansionMonths: 22,
    pricesAboveSixtyMonths: 17,
  },

  // === MODULE 4 聯準會 ===
  fed: {
    corridor: { upperBound: 3.75, primaryCredit: 3.75, iorb: 3.65, sofr: 3.65, effectiveFFR: 3.62, onRrp: 3.50, lowerBound: 3.50 },
    qt: { balanceSheet: 6.51, monthlyCap: 25 },
    cycle: { startDate: '2024-09', cutsExecuted: 5, currentPhase: '暫停降息' },
    lastDecision: { date: '2026-04-29', voteSplit: '8-4', note: '1992 來最大分歧' },
    chairTransition: { from: 'Powell', to: 'Warsh', date: '2026-05-15' },
    nextFOMC: { date: '2026-06-17', label: '6/16-17', holdProb: 95.9, cutProb: 4.1, hikeProbDec: 9.1 },
    statement: [
      { tone: 'hawkish', text: '8-4 票決議維持利率不變，為 1992 年 10 月以來最大分歧' },
      { tone: 'hawkish', text: 'Miran 主張降息 25bp；Hammack/Kashkari/Logan 反對聲明中的「寬鬆偏向」' },
      { tone: 'hawkish', text: '「中東情勢對經濟前景帶來高度不確定性」' },
      { tone: 'neutral', text: '就業增長持續低迷，失業率穩定（4.3-4.5% 區間）' },
      { tone: 'hawkish', text: '通膨因全球能源價格上升而走升' },
      { tone: 'neutral', text: 'Powell 暗示將以理事身份留任至調查結束（任期至 2028/01）' },
      { tone: 'hawkish', text: 'Warsh 5/15 接任主席；CME FedWatch 12 月升息機率攀升至 9.1%' },
    ],
    dotPlot: [
      { period: '2026 Q4', dotMedian: 3.375, marketImplied: 3.625 },
      { period: '2027 Q4', dotMedian: 3.125, marketImplied: 3.500 },
      { period: '2028 Q4', dotMedian: 3.000, marketImplied: 3.450 },
      { period: '長期中性', dotMedian: 3.000, marketImplied: 3.400 },
    ],
  },

  // === MODULE 5 風險與信用 ===
  riskCredit: {
    snapshot: { moveIndex: 118, moveAvg5Y: 95, vix: 18.5, igOas: 105, hyOas: 335, termPremium10Y: 48, tedSpread: 28 },
    history: [
      { date: '2025-08', moveIndex: 88,  igOas: 82,  hyOas: 295, termPremium: 22 },
      { date: '2025-10', moveIndex: 95,  igOas: 85,  hyOas: 302, termPremium: 28 },
      { date: '2025-12', moveIndex: 92,  igOas: 80,  hyOas: 285, termPremium: 25 },
      { date: '2026-01', moveIndex: 90,  igOas: 78,  hyOas: 280, termPremium: 30 },
      { date: '2026-02', moveIndex: 105, igOas: 88,  hyOas: 310, termPremium: 38 },
      { date: '2026-03', moveIndex: 122, igOas: 102, hyOas: 345, termPremium: 52 },
      { date: '2026-04', moveIndex: 125, igOas: 108, hyOas: 342, termPremium: 50 },
      { date: '2026-05', moveIndex: 118, igOas: 105, hyOas: 335, termPremium: 48 },
    ],
    signals: [
      { metric: 'MOVE 指數 118',     status: 'caution', text: '高於五年均值 95（+24%），反映債市波動加劇但尚未恐慌' },
      { metric: 'IG OAS 105bp',      status: 'caution', text: '從 1 月底 78bp 擴張，但仍低於長期均值 150bp' },
      { metric: 'HY OAS 335bp',      status: 'caution', text: '較戰前擴 50bp，未觸及 450bp 警戒線' },
      { metric: 'Term Premium +48bp', status: 'caution', text: '長端期限溢價回正，反映通膨/赤字風險定價' },
    ],
  },

  // === MODULE 6 經濟日曆 ===
  calendar: [
    { date: '2026-05-12', time: '08:30', event: '4 月 CPI', importance: 'high', consensus: '+0.3% MoM / +3.1% YoY', prior: '+0.9% MoM / +3.3% YoY', note: '能源回落後首次測試底層通膨黏性' },
    { date: '2026-05-13', time: '08:30', event: '4 月 PPI', importance: 'medium', consensus: '+0.4% MoM', prior: '+0.7% MoM', note: '反映批發層通膨壓力' },
    { date: '2026-05-15', time: '08:30', event: '4 月零售銷售', importance: 'medium', consensus: '+0.2% MoM', prior: '+0.5% MoM', note: '高油價對消費影響的關鍵讀數' },
    { date: '2026-05-15', time: '14:00', event: 'Warsh 主席宣誓就任', importance: 'high', consensus: '—', prior: '—', note: 'Fed 領導交接' },
    { date: '2026-05-22', time: '14:00', event: '4/29 FOMC 會議紀要', importance: 'high', consensus: '—', prior: '—', note: '8-4 分裂投票細節' },
    { date: '2026-05-30', time: '08:30', event: '4 月 PCE', importance: 'high', consensus: '+0.3% MoM / +3.3% YoY', prior: '+0.7% MoM / +3.5% YoY', note: 'Fed 偏好通膨指標' },
    { date: '2026-06-02', time: '10:00', event: '5 月 ISM 製造業 PMI', importance: 'high', consensus: '52.5 / 價格 80.0', prior: '52.7 / 價格 84.6', note: '價格指數能否回落為市場關注焦點' },
    { date: '2026-06-06', time: '08:30', event: '5 月非農就業', importance: 'high', consensus: '+95K / 失業率 4.3%', prior: '+115K / 4.3%', note: 'Warsh 上任後首份就業報告' },
    { date: '2026-06-11', time: '08:30', event: '5 月 CPI', importance: 'high', consensus: '—', prior: '—', note: 'FOMC 前一週發布' },
    { date: '2026-06-17', time: '14:00', event: 'FOMC 利率決議 + SEP', importance: 'critical', consensus: '維持 3.50-3.75%', prior: '3.50-3.75%', note: 'Warsh 首次主持，含更新點陣圖' },
  ],

  // === MODULE 7 新聞種子 ===
  newsSeed: [
    { category: 'fed', title: 'Fed 8-4 票決議維持利率，為 1992 年來最大分歧', summary: '4 名委員反對，市場對 12 月升息機率上修至 9.1%', source: 'CNBC', date: '2026-04-29' },
    { category: 'fed', title: 'Warsh 提名通過參議院銀行委員會，5/15 接任主席', summary: 'Powell 表示將以理事身份留任至調查完成', source: 'Reuters', date: '2026-04-29' },
    { category: 'fed', title: 'Kashkari：若通膨頑強，下一步可能是升息', summary: '與 Hammack、Logan 同列鷹派陣營', source: 'CBS', date: '2026-05-04' },
    { category: 'economy', title: 'PCE 三月年增 3.5%，能源驅動為兩年最高', summary: 'Core PCE 3.2%，與 Core CPI 2.6% 出現顯著楔形差', source: 'CNBC', date: '2026-04-30' },
    { category: 'economy', title: 'ISM 製造業價格指數飆至 84.6，逼近四年高點', summary: '伊朗戰爭與關稅雙重推升輸入成本', source: 'Bloomberg', date: '2026-05-01' },
    { category: 'economy', title: 'ISM 服務業 PMI 53.6 守穩，但價格指數卡在 70.7', summary: '雙線停滯性通膨確認，ISM 主席稱即使戰爭結束價格仍將維持數月', source: 'Reuters', date: '2026-05-05' },
    { category: 'bonds', title: '30 年期殖利率盤中突破 5%，油價走揚為主因', summary: '長端持續對通膨溢價反應，殖利率曲線陡化', source: 'CNBC', date: '2026-05-04' },
    { category: 'bonds', title: 'TBAC 報告：G10 十年期殖利率多達多年高點', summary: '一年期通膨交換利率歐洲跳升 100bp，美國 75bp', source: 'US Treasury', date: '2026-05-05' },
    { category: 'bonds', title: 'TIPS 因油價衝擊未能跑贏，長天期通膨連結債走弱', summary: '存續期風險壓過通膨補償，短天期 linkers 表現較佳', source: 'Reuters', date: '2026-05-08' },
    { category: 'economy', title: '四月非農 +115K 大幅優於預期 62K，失業率持平 4.3%', summary: '工資年增放緩，市場降息預期不變', source: 'WSJ', date: '2026-05-08' },
  ],
};

// ╔══════════ 視覺主題 ══════════╗
const C = {
  primary: '#b45309', secondary: '#0891b2', hawkish: '#dc2626', dovish: '#059669', muted: '#57534e',
  yields: { '2Y': '#0891b2', '5Y': '#0e7490', '10Y': '#b45309', '30Y': '#9a3412' },
};
const tooltipStyle = { backgroundColor: '#ffffff', border: '1px solid #d6d3d1', borderRadius: '4px', fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', color: '#1c1917' };

// ╔══════════ 共用元件 ══════════╗
const FontLoader = () => {
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Instrument+Serif&family=Geist:wght@300;400;500;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => { if (link.parentNode) document.head.removeChild(link); };
  }, []);
  return null;
};

const Card = ({ children, className = '', accent = false }) => (
  <div className={`bg-white border ${accent ? 'border-amber-300' : 'border-stone-200'} rounded ${className}`} style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>{children}</div>
);

const SectionHeader = ({ num, title, subtitle, id, badge }) => (
  <div id={id} className="flex items-end gap-4 mb-6 pb-3 border-b border-stone-200 scroll-mt-24">
    <span className="text-amber-600 text-xs tracking-[0.3em] font-mono">模塊 / 0{num}</span>
    <div className="flex-1">
      <div className="flex items-center gap-2 flex-wrap">
        <h2 className="text-2xl text-stone-900" style={{ fontFamily: "'Instrument Serif', serif" }}>{title}</h2>
        {badge && <span className="text-[9px] font-mono px-1.5 py-0.5 border border-amber-300 text-amber-700 bg-amber-50">{badge}</span>}
      </div>
      {subtitle && <div className="text-stone-500 text-xs mt-0.5">{subtitle}</div>}
    </div>
  </div>
);

const Stat = ({ label, value, change, unit = '%' }) => {
  const cls = change == null ? 'text-stone-900' : change > 0 ? 'text-red-600' : change < 0 ? 'text-emerald-600' : 'text-stone-500';
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">{label}</div>
      <div className={`text-2xl font-mono ${cls} font-medium tabular-nums`}>{value}{unit}</div>
      {change != null && <div className={`text-[11px] font-mono ${cls} mt-0.5`}>{change > 0 ? '▲' : change < 0 ? '▼' : '◆'} {Math.abs(change).toFixed(2)} bp</div>}
    </div>
  );
};

const calcDays = (target, from) => Math.floor((new Date(target) - new Date(from)) / 86400000);

// ╔══════════ 摘要列 + 導航 ══════════╗
const QuickStats = ({ liveYields, liveRisk }) => {
  const yields = liveYields || DATA.yields.snapshot;
  const risk = liveRisk || DATA.riskCredit.snapshot;
  const t10 = yields.find(y => y.tenor === '10Y');
  const t2 = yields.find(y => y.tenor === '2Y');
  const corePce = DATA.inflation.indicators.find(i => i.key === 'corePce');
  const days = calcDays(DATA.fed.nextFOMC.date, DATA.meta.todayISO);
  const items = [
    { l: '10Y', v: `${t10.yield.toFixed(2)}%`, c: 'text-amber-700' },
    { l: '2s10s', v: `+${((t10.yield - t2.yield) * 100).toFixed(0)}bp`, c: 'text-emerald-600' },
    { l: 'Core PCE', v: `${corePce.yoy}%`, c: 'text-red-600' },
    { l: 'Fed Funds', v: `${DATA.fed.corridor.lowerBound}-${DATA.fed.corridor.upperBound}%`, c: 'text-stone-900' },
    { l: 'IG OAS', v: `${risk.igOas}bp`, c: 'text-amber-700' },
    { l: 'HY OAS', v: `${risk.hyOas}bp`, c: 'text-amber-700' },
    { l: 'MOVE', v: risk.moveIndex, c: 'text-red-600' },
    { l: '下次 FOMC', v: `${days}天`, c: 'text-amber-700' },
  ];
  return (
    <div className="border-b border-stone-200 bg-stone-100/80 backdrop-blur-sm">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-2.5 overflow-x-auto">
        <div className="flex items-center gap-6 whitespace-nowrap text-xs font-mono">
          {items.map((it, i) => (
            <div key={i} className="flex items-baseline gap-2">
              <span className="text-[10px] uppercase tracking-widest text-stone-500">{it.l}</span>
              <span className={`${it.c} tabular-nums`}>{it.v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const NavBar = () => {
  const links = [
    { id: 'm1', label: '殖利率' }, { id: 'm2', label: '通膨' }, { id: 'm3', label: 'PMI' },
    { id: 'm4', label: '聯準會' }, { id: 'm5', label: '風險信用' }, { id: 'm6', label: '經濟日曆' }, { id: 'm7', label: '新聞' },
  ];
  return (
    <nav className="border-b border-stone-200 bg-stone-50/95 backdrop-blur-sm sticky top-[60px] z-10">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 overflow-x-auto">
        <div className="flex gap-1 whitespace-nowrap">
          {links.map(l => (
            <a key={l.id} href={`#${l.id}`} className="px-3 py-2.5 text-xs font-mono text-stone-600 hover:text-amber-700 hover:bg-amber-50/60 transition border-b-2 border-transparent hover:border-amber-600">
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
};

// ╔══════════ MODULE 1 殖利率 ══════════╗
const Module1 = ({ liveYields }) => {
  const [active, setActive] = useState(['2Y', '5Y', '10Y', '30Y']);
  const toggle = (t) => setActive(p => p.includes(t) ? p.filter(x => x !== t) : [...p, t]);
  const snap = liveYields || DATA.yields.snapshot;
  const get = (t) => snap.find(y => y.tenor === t);
  const s2_10 = ((get('10Y').yield - get('2Y').yield) * 100).toFixed(0);
  const s3m_10 = ((get('10Y').yield - get('3M').yield) * 100).toFixed(0);

  return (
    <section className="mb-16">
      <SectionHeader num="1" id="m1" title="美國公債殖利率" subtitle="2Y / 5Y / 10Y / 30Y · 2s10s + 3M10Y 利差 · 五年歷史" />
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-px bg-stone-200 mb-6">
        {snap.map(y => (
          <div key={y.tenor} className="bg-white p-4">
            <Stat label={`${y.tenor} 公債`} value={y.yield.toFixed(2)} change={y.change * 100} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-widest text-stone-500">2s10s 利差</span>
            <span className={`text-[10px] font-mono ${s2_10 > 0 ? 'text-emerald-600' : 'text-red-600'}`}>{s2_10 > 0 ? '正常' : '倒掛'}</span>
          </div>
          <div className="text-3xl font-mono text-amber-700 tabular-nums">+{s2_10}<span className="text-sm text-stone-500 ml-1">bp</span></div>
          <div className="text-[11px] text-stone-500 mt-1">10Y - 2Y · 2024/12 解除倒掛</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-widest text-stone-500">3M10Y 利差</span>
            <span className={`text-[10px] font-mono ${s3m_10 > 0 ? 'text-emerald-600' : 'text-red-600'}`}>{s3m_10 > 0 ? '正常' : '倒掛'}</span>
          </div>
          <div className="text-3xl font-mono text-amber-700 tabular-nums">+{s3m_10}<span className="text-sm text-stone-500 ml-1">bp</span></div>
          <div className="text-[11px] text-stone-500 mt-1">10Y - 3M · 衰退領先指標</div>
        </Card>
        <Card className="p-4 bg-amber-50/60 border-amber-300">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={12} className="text-amber-700" />
            <span className="text-[10px] uppercase tracking-widest text-amber-700">訊號解讀</span>
          </div>
          <div className="text-sm text-stone-900 leading-relaxed">
            曲線從倒掛轉正後通常領先衰退 <span className="font-mono text-amber-700">10-13 個月</span>。當前處於「解除倒掛 + 長端因通膨溢價陡化」階段。
          </div>
        </Card>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <Card className="lg:col-span-1 p-4">
          <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-3">當前殖利率曲線</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={snap} margin={{ top: 5, right: 25, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="#e7e5e4" />
              <XAxis dataKey="tenor" tick={{ fontSize: 10, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" />
              <YAxis tick={{ fontSize: 10, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" domain={[3.5, 5.2]} tickCount={6} tickFormatter={(v) => v.toFixed(1) + '%'} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v.toFixed(2)}%`} cursor={{ stroke: '#b45309', strokeWidth: 1, strokeDasharray: '3 3' }} />
              <Line type="monotone" dataKey="yield" stroke={C.primary} strokeWidth={2.5} dot={{ fill: C.primary, r: 5, stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card className="lg:col-span-2 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-[10px] uppercase tracking-widest text-stone-500">五年歷史 · 月度</div>
            <div className="flex gap-1">
              {['2Y', '5Y', '10Y', '30Y'].map(t => (
                <button key={t} onClick={() => toggle(t)} className={`px-2 py-0.5 text-[10px] font-mono border transition ${active.includes(t) ? 'border-amber-600 text-amber-700 bg-amber-50' : 'border-stone-300 text-stone-500'}`}>{t}</button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={DATA.yields.history} syncId="yieldHist" margin={{ top: 5, right: 25, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="#e7e5e4" />
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" interval={2} />
              <YAxis tick={{ fontSize: 10, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" tickFormatter={(v) => v.toFixed(1) + '%'} domain={[0, 'auto']} tickCount={7} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v.toFixed(2)}%`} cursor={{ stroke: '#b45309', strokeWidth: 1, strokeDasharray: '3 3' }} />
              {active.map(t => <Line key={t} type="monotone" dataKey={t} stroke={C.yields[t]} strokeWidth={1.8} dot={false} activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2 }} />)}
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </section>
  );
};

// ╔══════════ MODULE 2 通膨 ══════════╗
const Module2 = () => {
  const ind = DATA.inflation.indicators;
  const be = DATA.inflation.breakeven;
  const real = DATA.inflation.realYields;
  return (
    <section className="mb-16">
      <SectionHeader num="2" id="m2" title="通膨數據與通膨預期" subtitle="CPI/PCE · Sticky vs Flexible · TIPS 通膨補償率 · Fed 2% 目標" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-stone-200 mb-6">
        {ind.map((m, i) => (
          <div key={i} className="bg-white p-4">
            <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">{m.label}</div>
            <div className="text-3xl font-mono text-amber-700 tabular-nums">{m.yoy.toFixed(1)}<span className="text-sm text-stone-500 ml-0.5">%</span></div>
            <div className="text-[10px] text-stone-500 mt-0.5">年增 · 2026 年 3 月</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
        <Card className="p-4">
          <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-3">變化率 · 2026 年 3 月</div>
          <table className="w-full text-xs font-mono tabular-nums">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500">
                <th className="text-left py-2 font-normal">指標</th>
                <th className="text-right font-normal">年增</th>
                <th className="text-right font-normal">月增</th>
                <th className="text-right font-normal">三月年化</th>
                <th className="text-right font-normal">對 2%</th>
              </tr>
            </thead>
            <tbody>
              {ind.map((m, i) => (
                <tr key={i} className="border-b border-stone-200/50">
                  <td className="py-2.5 text-stone-800">{m.label}</td>
                  <td className="text-right text-amber-700">{m.yoy.toFixed(1)}</td>
                  <td className="text-right text-stone-800">{m.mom.toFixed(1)}</td>
                  <td className="text-right text-stone-800">{m.threeMa.toFixed(1)}</td>
                  <td className={`text-right ${m.yoy > 2 ? 'text-red-600' : 'text-emerald-600'}`}>{m.yoy > 2 ? '+' : ''}{(m.yoy - 2).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-[10px] text-stone-500 mt-3 leading-relaxed">* Core PCE 3.2% vs Core CPI 2.6% 出現顯著楔形差，反映方法論差異與服務權重不同</div>
        </Card>
        <Card className="p-4">
          <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-3">Sticky 與 Flexible CPI · 年增率</div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={DATA.inflation.stickyFlexible} syncId="macro" margin={{ top: 5, right: 25, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="#e7e5e4" />
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" />
              <YAxis tick={{ fontSize: 10, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" tickFormatter={(v) => v.toFixed(0) + '%'} domain={[0, 'auto']} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v.toFixed(1)}%`} cursor={{ stroke: '#b45309', strokeWidth: 1, strokeDasharray: '3 3' }} />
              <ReferenceLine y={2} stroke="#dc2626" strokeDasharray="4 4" label={{ value: 'Fed 2%', fill: '#dc2626', fontSize: 9, position: 'right' }} />
              <Line type="monotone" dataKey="sticky" stroke={C.primary} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} name="Sticky 黏性 CPI" />
              <Line type="monotone" dataKey="flexible" stroke={C.secondary} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} name="Flexible 彈性 CPI" />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
            </LineChart>
          </ResponsiveContainer>
          <div className="text-[10px] text-stone-500 mt-2 leading-relaxed">Sticky 反映服務業（房租、醫療、教育）；Flexible 反映能源/食品。Flexible 三月跳升至 6.8% 為伊朗戰爭所致</div>
        </Card>
      </div>
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Activity size={12} className="text-amber-700" />
          <span className="text-[10px] uppercase tracking-widest text-amber-700">市場通膨預期 · TIPS 通膨補償 + 實質殖利率</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-px bg-stone-200">
          <div className="bg-white p-3">
            <div className="text-[9px] uppercase tracking-widest text-stone-500">5Y 通膨補償</div>
            <div className="text-xl font-mono text-amber-700 tabular-nums">{be['5Y'].toFixed(2)}%</div>
            <div className="text-[9px] text-stone-500 mt-0.5">短期預期</div>
          </div>
          <div className="bg-white p-3">
            <div className="text-[9px] uppercase tracking-widest text-stone-500">10Y 通膨補償</div>
            <div className="text-xl font-mono text-amber-700 tabular-nums">{be['10Y'].toFixed(2)}%</div>
            <div className="text-[9px] text-stone-500 mt-0.5">中期預期</div>
          </div>
          <div className="bg-amber-50 p-3 border-l border-amber-300">
            <div className="text-[9px] uppercase tracking-widest text-amber-700">5Y5Y Forward</div>
            <div className="text-xl font-mono text-amber-700 tabular-nums">{be['5Y5Y'].toFixed(2)}%</div>
            <div className="text-[9px] text-amber-600 mt-0.5">Fed 重視 · 長期錨定</div>
          </div>
          {real.map(r => (
            <div key={r.tenor} className="bg-white p-3">
              <div className="text-[9px] uppercase tracking-widest text-stone-500">{r.tenor} TIPS 實質</div>
              <div className="text-xl font-mono text-stone-900 tabular-nums">{r.yield.toFixed(2)}%</div>
              <div className="text-[9px] text-stone-500 mt-0.5">名目 - 通膨補償</div>
            </div>
          ))}
        </div>
        <div className="text-[10px] text-stone-500 mt-3 leading-relaxed">5Y5Y Forward Inflation 為「未來五年起算的五年通膨預期」，是 Fed 評估通膨是否錨定的核心指標。當前 2.45% 仍接近 2% 目標，顯示市場相信長期通膨可控；但 5Y 補償率 2.85% 反映短期戰爭衝擊定價</div>
      </Card>
    </section>
  );
};

// ╔══════════ MODULE 3 PMI ══════════╗
const Module3 = () => {
  const hist = DATA.pmi.history;
  const latest = hist[hist.length - 1];
  const prev = hist[hist.length - 2];
  return (
    <section className="mb-16">
      <SectionHeader num="3" id="m3" title="採購經理人指數 PMI" subtitle="ISM + S&P Global 雙來源 · 聚焦 Prices Paid 支付價格 · 50 榮枯線" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-stone-200 mb-6">
        <div className="bg-white p-4">
          <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">ISM 製造業 PMI</div>
          <div className={`text-3xl font-mono tabular-nums ${latest.mfg > 50 ? 'text-emerald-600' : 'text-red-600'}`}>{latest.mfg.toFixed(1)}</div>
          <div className="text-[10px] text-stone-500 mt-0.5">擴張第 {DATA.pmi.mfgExpansionMonths} 月 · S&P: {DATA.pmi.spGlobal.mfg}</div>
        </div>
        <div className="bg-white p-4">
          <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">ISM 服務業 PMI</div>
          <div className={`text-3xl font-mono tabular-nums ${latest.services > 50 ? 'text-emerald-600' : 'text-red-600'}`}>{latest.services.toFixed(1)}</div>
          <div className="text-[10px] text-stone-500 mt-0.5">擴張第 {DATA.pmi.servicesExpansionMonths} 月 · S&P: {DATA.pmi.spGlobal.services}</div>
        </div>
        <div className="bg-amber-50 p-4 border-l border-amber-300">
          <div className="text-[10px] uppercase tracking-widest text-amber-700 mb-1">製造業支付價格</div>
          <div className="text-3xl font-mono text-amber-700 tabular-nums">{latest.mfgPrices.toFixed(1)}</div>
          <div className="text-[10px] text-amber-600 mt-0.5">▲ {(latest.mfgPrices - prev.mfgPrices).toFixed(1)} · 自 2022/04 來新高</div>
        </div>
        <div className="bg-amber-50 p-4 border-l border-amber-300">
          <div className="text-[10px] uppercase tracking-widest text-amber-700 mb-1">服務業支付價格</div>
          <div className="text-3xl font-mono text-amber-700 tabular-nums">{latest.servicesPrices.toFixed(1)}</div>
          <div className="text-[10px] text-amber-600 mt-0.5">四年高點 · {DATA.pmi.pricesAboveSixtyMonths} 月連續 &gt; 60</div>
        </div>
      </div>
      <Card className="p-4 mb-3">
        <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-3">支付價格走勢 · 通膨領先指標</div>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={hist} syncId="macro" margin={{ top: 5, right: 25, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="2 4" stroke="#e7e5e4" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" />
            <YAxis tick={{ fontSize: 10, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" domain={[40, 90]} ticks={[40, 50, 60, 70, 80, 90]} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: '#b45309', strokeWidth: 1, strokeDasharray: '3 3' }} />
            <ReferenceLine y={50} stroke="#78716c" strokeDasharray="4 4" label={{ value: '榮枯線 50', fill: '#78716c', fontSize: 10, position: 'right' }} />
            <Line type="monotone" dataKey="mfgPrices" stroke={C.primary} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} name="製造業支付價格" />
            <Line type="monotone" dataKey="servicesPrices" stroke={C.secondary} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} name="服務業支付價格" />
            <Line type="monotone" dataKey="mfg" stroke="#71717a" strokeWidth={1} dot={false} strokeDasharray="3 3" name="製造業 PMI" />
            <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
          </LineChart>
        </ResponsiveContainer>
      </Card>
      <Card className="p-4 bg-amber-50/40 border-amber-200">
        <div className="flex gap-3">
          <Activity size={14} className="text-amber-700 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-stone-800 leading-relaxed">
            <span className="text-amber-700">殖利率反向關係解讀：</span>
            ISM Prices Paid 領先 10Y 殖利率約 3-6 個月（相關係數 ~0.6）。
            當前 Mfg Prices {latest.mfgPrices} + Services Prices {latest.servicesPrices} 雙雙處於四年高點，為長端殖利率提供持續上行壓力，亦為 Fed 暫緩降息的核心理由。
          </div>
        </div>
      </Card>
    </section>
  );
};

// ╔══════════ MODULE 4 聯準會 ══════════╗
const Module4 = () => {
  const f = DATA.fed;
  const days = calcDays(f.nextFOMC.date, DATA.meta.todayISO);
  const rates = [
    { l: '上緣', v: f.corridor.upperBound, h: false },
    { l: '主要信貸', v: f.corridor.primaryCredit, h: false },
    { l: '準備金 IORB', v: f.corridor.iorb, h: true },
    { l: '隔夜擔保 SOFR', v: f.corridor.sofr, h: true },
    { l: '有效聯邦基金', v: f.corridor.effectiveFFR, h: true },
    { l: '隔夜逆回購（下緣）', v: f.corridor.lowerBound, h: false },
  ];
  return (
    <section className="mb-16">
      <SectionHeader num="4" id="m4" title="聯準會貨幣政策" subtitle="利率走廊 + 縮表 + FOMC + 點陣圖 vs 期貨 + 聲明" />
      <Card className="p-5 mb-3">
        <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-4">利率走廊 · 目標區間 {f.corridor.lowerBound.toFixed(2)}% - {f.corridor.upperBound.toFixed(2)}%</div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-px bg-stone-200">
          {rates.map((it, i) => (
            <div key={i} className="bg-white p-3">
              <div className="text-[9px] text-stone-500">{it.l}</div>
              <div className={`text-xl font-mono tabular-nums ${it.h ? 'text-amber-700' : 'text-stone-800'}`}>{it.v.toFixed(2)}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4 pt-4 border-t border-stone-200">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">縮表規模 QT</div>
            <div className="text-2xl font-mono text-stone-900 tabular-nums">${f.qt.balanceSheet}T</div>
            <div className="text-[10px] text-stone-500 mt-0.5">月度上限 ${f.qt.monthlyCap}B</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">週期狀態</div>
            <div className="text-base text-stone-900">已降息 {f.cycle.cutsExecuted} 次</div>
            <div className="text-[10px] text-stone-500 mt-0.5">自 {f.cycle.startDate} 啟動 · {f.cycle.currentPhase}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">上次決議</div>
            <div className="text-base text-stone-900">{f.lastDecision.date}</div>
            <div className="text-[10px] text-red-600 mt-0.5">{f.lastDecision.voteSplit} 分裂 · {f.lastDecision.note}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">主席交接</div>
            <div className="text-base text-stone-900">{f.chairTransition.from} → {f.chairTransition.to}</div>
            <div className="text-[10px] text-amber-700 mt-0.5">{f.chairTransition.date} 接任</div>
          </div>
        </div>
      </Card>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-3">
        <Card className="p-5 bg-amber-50/60 border-amber-300">
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={12} className="text-amber-700" />
            <span className="text-[10px] uppercase tracking-widest text-amber-700">下次 FOMC 會議</span>
          </div>
          <div className="text-5xl font-mono text-amber-700 tabular-nums leading-none">{days}</div>
          <div className="text-xs text-stone-600 mt-1">天 · {f.nextFOMC.label} · Warsh 首次主持</div>
          <div className="mt-4 pt-4 border-t border-amber-200 space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-stone-600">維持不變</span>
              <span className="text-emerald-600">{f.nextFOMC.holdProb.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-stone-600">降息 25bp</span>
              <span className="text-stone-800">{f.nextFOMC.cutProb.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-stone-600">12 月升息機率</span>
              <span className="text-red-600">{f.nextFOMC.hikeProbDec.toFixed(1)}%</span>
            </div>
          </div>
        </Card>
        <Card className="lg:col-span-2 p-4">
          <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-3">點陣圖 vs 市場期貨隱含 · 鷹鴿錯位</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={f.dotPlot} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="#e7e5e4" />
              <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" />
              <YAxis tick={{ fontSize: 10, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" domain={[2.5, 4]} tickFormatter={(v) => v.toFixed(1) + '%'} ticks={[2.5, 3.0, 3.5, 4.0]} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v.toFixed(2)}%`} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
              <Bar dataKey="dotMedian" fill={C.primary} name="Fed 點陣圖中位數" />
              <Bar dataKey="marketImplied" fill={C.secondary} name="市場期貨隱含" />
            </BarChart>
          </ResponsiveContainer>
          <div className="text-[10px] text-stone-500 mt-2 leading-relaxed">市場隱含利率高於 Fed 點陣圖中位數 25-50bp，反映市場對通膨持續性的擔憂高於 Fed 內部官方預期</div>
        </Card>
      </div>
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <FileText size={12} className="text-stone-500" />
          <span className="text-[10px] uppercase tracking-widest text-stone-500">FOMC 聲明重點 · {f.lastDecision.date}</span>
        </div>
        <div className="space-y-2">
          {f.statement.map((h, i) => (
            <div key={i} className="flex gap-3 text-xs">
              <span className={`mt-1.5 w-1 h-1 rounded-full flex-shrink-0 ${h.tone === 'hawkish' ? 'bg-red-600' : h.tone === 'dovish' ? 'bg-emerald-600' : 'bg-stone-400'}`}></span>
              <span className={`flex-shrink-0 font-mono text-[10px] uppercase tracking-wider ${h.tone === 'hawkish' ? 'text-red-600' : h.tone === 'dovish' ? 'text-emerald-600' : 'text-stone-500'}`}>
                {h.tone === 'hawkish' ? '鷹' : h.tone === 'dovish' ? '鴿' : '中性'}
              </span>
              <span className="text-stone-800 leading-relaxed">{h.text}</span>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
};

// ╔══════════ MODULE 5 風險與信用利差（新增）══════════╗
const Module5 = ({ liveRisk }) => {
  const r = liveRisk || DATA.riskCredit.snapshot;
  const moveRatio = ((r.moveIndex / r.moveAvg5Y - 1) * 100).toFixed(0);
  return (
    <section className="mb-16">
      <SectionHeader num="5" id="m5" title="風險與信用利差" badge="新增" subtitle="MOVE 指數（債市波動率）· IG/HY 公司債利差 · 期限溢價 Term Premium" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-stone-200 mb-6">
        <div className="bg-white p-4">
          <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">MOVE 指數（債市 VIX）</div>
          <div className="text-3xl font-mono text-red-600 tabular-nums">{r.moveIndex}</div>
          <div className="text-[10px] text-stone-500 mt-0.5">五年均值 {r.moveAvg5Y} · {moveRatio > 0 ? '+' : ''}{moveRatio}%</div>
        </div>
        <div className="bg-white p-4">
          <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">IG OAS 投資級利差</div>
          <div className="text-3xl font-mono text-amber-700 tabular-nums">{r.igOas}<span className="text-sm text-stone-500 ml-0.5">bp</span></div>
          <div className="text-[10px] text-stone-500 mt-0.5">長期均值 ~150bp</div>
        </div>
        <div className="bg-white p-4">
          <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">HY OAS 高收益利差</div>
          <div className="text-3xl font-mono text-amber-700 tabular-nums">{r.hyOas}<span className="text-sm text-stone-500 ml-0.5">bp</span></div>
          <div className="text-[10px] text-stone-500 mt-0.5">警戒線 450bp</div>
        </div>
        <div className="bg-white p-4">
          <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">10Y 期限溢價</div>
          <div className="text-3xl font-mono text-amber-700 tabular-nums">+{r.termPremium10Y}<span className="text-sm text-stone-500 ml-0.5">bp</span></div>
          <div className="text-[10px] text-stone-500 mt-0.5">ACM 模型 · 已轉正</div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-3">
        <Card className="lg:col-span-2 p-4">
          <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-3">信用利差與波動率走勢</div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={DATA.riskCredit.history} syncId="macro" margin={{ top: 5, right: 25, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="#e7e5e4" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" />
              <YAxis yAxisId="left" tick={{ fontSize: 10, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" tickFormatter={(v) => v + 'bp'} domain={[0, 400]} ticks={[0, 100, 200, 300, 400]} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: '#57534e', fontFamily: 'JetBrains Mono' }} stroke="#d6d3d1" domain={[80, 140]} ticks={[80, 100, 120, 140]} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: '#b45309', strokeWidth: 1, strokeDasharray: '3 3' }} />
              <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
              <Line yAxisId="left" type="monotone" dataKey="hyOas" stroke={C.hawkish} strokeWidth={2} dot={{ r: 3 }} name="HY OAS (bp)" />
              <Line yAxisId="left" type="monotone" dataKey="igOas" stroke={C.primary} strokeWidth={2} dot={{ r: 3 }} name="IG OAS (bp)" />
              <Line yAxisId="left" type="monotone" dataKey="termPremium" stroke="#a78bfa" strokeWidth={1.5} dot={{ r: 3 }} name="Term Premium (bp)" />
              <Line yAxisId="right" type="monotone" dataKey="moveIndex" stroke={C.secondary} strokeWidth={2} dot={{ r: 3 }} name="MOVE 指數（右軸）" />
            </LineChart>
          </ResponsiveContainer>
          <div className="text-[10px] text-stone-500 mt-2 leading-relaxed">2026/02 伊朗戰爭爆發後，所有風險指標同步走升。MOVE 與 OAS 同步擴張為典型「Risk Off」訊號，但目前仍未達 2020/2022 危機水位</div>
        </Card>
        <Card className="p-4">
          <div className="text-[10px] uppercase tracking-widest text-stone-500 mb-3">風險訊號評估</div>
          <div className="space-y-3">
            {DATA.riskCredit.signals.map((s, i) => (
              <div key={i} className="border-l-2 border-amber-300 pl-3">
                <div className="text-xs font-mono text-amber-700 mb-1">{s.metric}</div>
                <div className="text-[11px] text-stone-600 leading-relaxed">{s.text}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Card className="p-4 bg-amber-50/40 border-amber-200">
        <div className="flex gap-3">
          <AlertTriangle size={14} className="text-amber-700 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-stone-800 leading-relaxed">
            <span className="text-amber-700">利差解讀：</span>
            HY-IG 差距 {r.hyOas - r.igOas}bp（歷史均值 ~200bp），目前處於「risk-aware 但未恐慌」區間。Term Premium 從 2024 年的 -20bp 反轉至 +48bp，意味市場開始為長期持有債券要求補償，這是長端殖利率走升的結構性原因（非短期事件驅動）。對固定收益部位而言，建議偏好中天期（5-10Y），避免長端的存續期風險。
          </div>
        </div>
      </Card>
    </section>
  );
};

// ╔══════════ MODULE 6 經濟日曆（新增）══════════╗
const Module6 = () => {
  const cal = DATA.calendar;
  const today = new Date(DATA.meta.todayISO);
  const upcoming = cal.filter(e => new Date(e.date) >= today);
  const importanceColor = { critical: 'border-red-500 bg-red-50 text-red-600', high: 'border-amber-600 bg-amber-50/60 text-amber-700', medium: 'border-stone-300 bg-white text-stone-600' };
  const importanceLabel = { critical: '★★★', high: '★★', medium: '★' };

  return (
    <section className="mb-16">
      <SectionHeader num="6" id="m6" title="經濟日曆" badge="新增" subtitle="未來四週重要數據與事件 · 預期值對照" />
      <div className="space-y-2">
        {upcoming.map((e, i) => {
          const days = calcDays(e.date, DATA.meta.todayISO);
          return (
            <Card key={i} className="p-4">
              <div className="grid grid-cols-12 gap-3 items-start">
                <div className="col-span-3 sm:col-span-2">
                  <div className="text-xs font-mono text-stone-800">{e.date}</div>
                  <div className="text-[10px] font-mono text-stone-500">{e.time} ET · {days === 0 ? '今日' : `${days} 天後`}</div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className={`text-[10px] font-mono px-2 py-0.5 border ${importanceColor[e.importance]}`}>{importanceLabel[e.importance]}</span>
                </div>
                <div className="col-span-7 sm:col-span-5">
                  <div className="text-sm text-stone-900 font-medium">{e.event}</div>
                  <div className="text-[11px] text-stone-500 mt-0.5">{e.note}</div>
                </div>
                <div className="col-span-12 sm:col-span-4 flex flex-col sm:items-end text-[11px] font-mono mt-2 sm:mt-0">
                  <div className="text-amber-700">預期：{e.consensus}</div>
                  <div className="text-stone-500 mt-0.5">前值：{e.prior}</div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <Card className="p-4 bg-amber-50/40 border-amber-200 mt-4">
        <div className="flex gap-3">
          <Calendar size={14} className="text-amber-700 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-stone-800 leading-relaxed">
            <span className="text-amber-700">關鍵交易日：</span>
            5/12 CPI 為近期最重要事件，市場預期能源回落後年增從 3.3% 降至 3.1%，但若意外走升將觸發殖利率跳升。5/15 Warsh 上任 + 6/17 FOMC 含 SEP 點陣圖更新，是政策路徑重新定價的核心節點。
          </div>
        </div>
      </Card>
    </section>
  );
};

// ╔══════════ MODULE 7 新聞 ══════════╗
const Module7 = ({ news, loading, error, lastFetch, onRefresh, onClearError }) => {
  const [tab, setTab] = useState('all');

  const labels = { all: '全部', fed: '聯準會', economy: '經濟', bonds: '債券市場' };
  const colors = { fed: 'text-amber-700 border-amber-300 bg-amber-50/60', economy: 'text-cyan-700 border-cyan-300 bg-cyan-50', bonds: 'text-red-600 border-red-300 bg-red-50' };
  const filtered = tab === 'all' ? news : news.filter(n => n.category === tab);

  return (
    <section className="mb-12">
      <SectionHeader num="7" id="m7" title="最新新聞" subtitle="Reuters / Bloomberg / WSJ · 分類顯示 · 即時抓取" />
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex gap-1">
          {Object.entries(labels).map(([k, v]) => {
            const cnt = k === 'all' ? news.length : news.filter(n => n.category === k).length;
            return (
              <button key={k} onClick={() => setTab(k)} className={`px-3 py-1.5 text-xs font-mono border transition ${tab === k ? 'border-amber-600 text-amber-700 bg-amber-50' : 'border-stone-200 text-stone-500 hover:text-stone-800'}`}>
                {v} <span className="text-stone-400">({cnt})</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3">
          {loading && (
            <span className="text-[10px] font-mono text-amber-700 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-amber-600 rounded-full animate-pulse"></span>
              背景更新中（不影響閱讀）
            </span>
          )}
          <span className="text-[10px] font-mono text-stone-500">最後更新：{lastFetch}</span>
          <button onClick={onRefresh} disabled={loading} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-amber-300 text-amber-700 hover:bg-amber-50 transition disabled:opacity-50">
            <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
            {loading ? '抓取中' : '手動刷新'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 border border-red-300 bg-red-50 rounded flex items-start gap-3 text-xs">
          <AlertTriangle size={14} className="text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="text-red-700 font-medium">刷新失敗：{error}</div>
            <div className="text-stone-600 mt-1">下方顯示的仍是上次成功取得的資料。可稍後重試或檢查網路。</div>
          </div>
          <button onClick={onClearError} className="text-stone-500 hover:text-stone-800 text-[10px] font-mono">關閉</button>
        </div>
      )}

      <div className={`grid grid-cols-1 md:grid-cols-2 gap-3 transition-opacity ${loading ? 'opacity-60' : 'opacity-100'}`}>
        {filtered.map((n, i) => (
          <Card key={i} className="p-4 hover:border-amber-400 transition">
            <div className="flex items-start justify-between gap-3 mb-2">
              <span className={`text-[9px] font-mono px-2 py-0.5 border ${colors[n.category] || 'text-stone-600 border-stone-300'}`}>
                {{ fed: '聯準會', economy: '經濟', bonds: '債券' }[n.category] || '新聞'}
              </span>
              <span className="text-[10px] font-mono text-stone-500 flex-shrink-0">{n.date}</span>
            </div>
            <h3 className="text-sm text-stone-900 leading-snug mb-2 font-medium">{n.title}</h3>
            <p className="text-xs text-stone-600 leading-relaxed mb-2">{n.summary}</p>
            <div className="text-[10px] font-mono text-stone-500 uppercase tracking-wider">{n.source}</div>
          </Card>
        ))}
      </div>
      {filtered.length === 0 && <div className="text-center py-12 text-stone-500 text-sm">此類別目前無新聞</div>}
    </section>
  );
};

// ╔══════════ 主元件 ══════════╗
// ╔══════════ 自動刷新核心邏輯 ══════════╗
const REFRESH_INTERVAL_SEC = 600; // 10 分鐘 = 600 秒

// 抓取市場數據快照（殖利率 + 信用利差）
async function fetchMarketSnapshot() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 800,
        messages: [{
          role: 'user',
          content: `搜尋當前最新（real-time）的數據：
1. 美國公債殖利率：3個月、2年、5年、10年、30年（單位 %，數字精確到小數第2位）
2. 信用利差：MOVE 指數、ICE BofA IG OAS（基點）、ICE BofA HY OAS（基點）、10年期 Term Premium（基點）

只回傳 JSON 物件，不要 markdown：
{"yields":[{"tenor":"3M","yield":4.30,"change":0.01},{"tenor":"2Y","yield":3.90,"change":-0.01},{"tenor":"5Y","yield":4.05,"change":0.02},{"tenor":"10Y","yield":4.38,"change":0.00},{"tenor":"30Y","yield":4.90,"change":-0.07}],"riskCredit":{"moveIndex":118,"igOas":105,"hyOas":335,"termPremium10Y":48}}

change 是與前一交易日的變化（百分比點）。`
        }],
        tools: [{ type: 'web_search_20250305', name: 'web_search' }]
      })
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const text = data.content.map(b => b.text || '').filter(Boolean).join('');
    const match = text.replace(/```json|```/g, '').trim().match(/\{[\s\S]*\}/);
    if (!match) throw new Error('未取得有效格式');
    const parsed = JSON.parse(match[0]);
    if (!parsed.yields || !Array.isArray(parsed.yields)) throw new Error('殖利率資料異常');
    return parsed;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

async function fetchNews() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  try {
    const today = new Date().toISOString().split('T')[0];
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: `今天是 ${today}。搜尋過去 3 天美國固定收益、聯準會、經濟相關新聞。從 Reuters/Bloomberg/WSJ/CNBC 找最重要 9-12 則。

只回傳 JSON 陣列：
[{"category":"fed|economy|bonds","title":"中文標題25字內","summary":"中文重點35字內","source":"媒體","date":"YYYY-MM-DD"}]

不要 markdown、不要說明，只回傳 JSON 陣列本身。`
        }],
        tools: [{ type: 'web_search_20250305', name: 'web_search' }]
      })
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const text = data.content.map(b => b.text || '').filter(Boolean).join('');
    const match = text.replace(/```json|```/g, '').trim().match(/\[[\s\S]*\]/);
    if (!match) throw new Error('未取得有效資料格式');
    const parsed = JSON.parse(match[0]);
    if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('回傳資料為空');
    return parsed;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

// ╔══════════ 自動刷新控制面板 ══════════╗
const RefreshControl = ({ autoRefresh, setAutoRefresh, countdown, status, onManualRefresh, lastRefresh }) => {
  const mm = String(Math.floor(countdown / 60)).padStart(2, '0');
  const ss = String(countdown % 60).padStart(2, '0');
  const lastTime = lastRefresh ? lastRefresh.toLocaleTimeString('zh-TW', { hour12: false }) : '尚未刷新';

  const statusColor = status === 'refreshing' ? 'text-amber-700 bg-amber-100' : status === 'error' ? 'text-red-700 bg-red-100' : status === 'success' ? 'text-emerald-700 bg-emerald-100' : 'text-stone-600 bg-stone-100';
  const statusLabel = status === 'refreshing' ? '更新中' : status === 'error' ? '更新失敗' : status === 'success' ? '已更新' : '待命';
  const statusDot = status === 'refreshing' ? 'bg-amber-600 animate-pulse' : status === 'error' ? 'bg-red-600' : status === 'success' ? 'bg-emerald-600' : 'bg-stone-400';

  return (
    <div className="flex items-center gap-3 px-3 py-1.5 border border-stone-200 bg-white rounded">
      {/* 狀態 */}
      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono ${statusColor}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`}></span>
        {statusLabel}
      </div>

      {/* 倒數 */}
      {autoRefresh && (
        <div className="text-[10px] font-mono text-stone-600">
          下次更新 <span className="text-amber-700 tabular-nums">{mm}:{ss}</span>
        </div>
      )}

      {/* 自動切換 */}
      <button onClick={() => setAutoRefresh(!autoRefresh)} className={`text-[10px] font-mono px-2 py-1 border transition ${autoRefresh ? 'border-amber-600 text-amber-700 bg-amber-50' : 'border-stone-300 text-stone-500 hover:text-stone-800'}`}>
        {autoRefresh ? '自動 10 分' : '已暫停'}
      </button>

      {/* 手動刷新 */}
      <button onClick={onManualRefresh} disabled={status === 'refreshing'} className="flex items-center gap-1 text-[10px] font-mono px-2 py-1 border border-amber-300 text-amber-700 hover:bg-amber-50 transition disabled:opacity-50" title={`最後更新：${lastTime}`}>
        <RefreshCw size={10} className={status === 'refreshing' ? 'animate-spin' : ''} />
        立即
      </button>
    </div>
  );
};

// ╔══════════ 主元件 ══════════╗
export default function Dashboard() {
  const [now, setNow] = useState(new Date());

  // 即時數據 state（dynamic 數據覆蓋 DATA 中的 snapshot）
  const [liveYields, setLiveYields] = useState(null);
  const [liveRisk, setLiveRisk] = useState(null);
  const [news, setNews] = useState(DATA.newsSeed);
  const [lastRefresh, setLastRefresh] = useState(null);

  // 刷新控制 state
  const [autoRefresh, setAutoRefresh] = useState(true); // 預設開啟
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL_SEC);
  const [status, setStatus] = useState('idle'); // idle | refreshing | success | error
  const [error, setError] = useState(null);

  // 即時時鐘
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // 主刷新函式
  const doRefresh = async () => {
    setStatus('refreshing');
    setError(null);
    let yieldsOk = false, newsOk = false;
    let errMsgs = [];

    // 並行抓取兩組數據
    const [marketResult, newsResult] = await Promise.allSettled([fetchMarketSnapshot(), fetchNews()]);

    if (marketResult.status === 'fulfilled') {
      setLiveYields(marketResult.value.yields);
      setLiveRisk({
        ...DATA.riskCredit.snapshot, // 保留靜態欄位（moveAvg5Y、vix、tedSpread）
        ...marketResult.value.riskCredit,
      });
      yieldsOk = true;
    } else {
      const e = marketResult.reason;
      errMsgs.push(`市場數據：${e.name === 'AbortError' ? '超時' : e.message}`);
    }

    if (newsResult.status === 'fulfilled') {
      setNews(newsResult.value);
      newsOk = true;
    } else {
      const e = newsResult.reason;
      errMsgs.push(`新聞：${e.name === 'AbortError' ? '超時' : e.message}`);
    }

    if (yieldsOk || newsOk) {
      setLastRefresh(new Date());
    }

    if (errMsgs.length > 0) {
      setError(errMsgs.join(' · '));
      setStatus('error');
      // 3 秒後切回 idle，讓使用者看到錯誤
      setTimeout(() => setStatus('idle'), 3000);
    } else {
      setStatus('success');
      setTimeout(() => setStatus('idle'), 2000);
    }

    setCountdown(REFRESH_INTERVAL_SEC);
  };

  // 自動刷新 + 倒數
  useEffect(() => {
    if (!autoRefresh) return;
    const tick = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          doRefresh();
          return REFRESH_INTERVAL_SEC;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh]);

  // 頁面切回前景時，若距離上次刷新超過 10 分鐘則重新刷新（節省 API 用量）
  useEffect(() => {
    const handler = () => {
      if (document.visibilityState === 'visible' && autoRefresh && lastRefresh) {
        const elapsed = (Date.now() - lastRefresh.getTime()) / 1000;
        if (elapsed > REFRESH_INTERVAL_SEC) doRefresh();
      }
    };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh, lastRefresh]);

  // 首次載入時自動刷新一次（若啟用）
  useEffect(() => {
    if (autoRefresh) doRefresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lastTime = lastRefresh ? lastRefresh.toLocaleTimeString('zh-TW', { hour12: false }) : '種子數據';

  return (
    <>
      <FontLoader />
      <div className="min-h-screen bg-stone-50 text-stone-900" style={{ fontFamily: "'Geist', system-ui, sans-serif" }}>
        <div className="fixed inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, #b45309 0%, transparent 40%), radial-gradient(circle at 80% 70%, #0891b2 0%, transparent 40%)' }} />

        {/* 頂部欄 */}
        <header className="sticky top-0 z-20 bg-stone-50/95 backdrop-blur-sm border-b border-stone-200">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="w-2 h-2 bg-amber-600 rounded-full animate-pulse"></div>
              <div>
                <div className="text-[10px] font-mono text-amber-700 tracking-widest">{DATA.meta.subtitle}</div>
                <h1 className="text-base sm:text-lg leading-tight" style={{ fontFamily: "'Instrument Serif', serif" }}>{DATA.meta.title}</h1>
              </div>
            </div>
            <div className="flex items-center gap-3 text-right flex-wrap">
              <RefreshControl autoRefresh={autoRefresh} setAutoRefresh={setAutoRefresh} countdown={countdown} status={status} onManualRefresh={doRefresh} lastRefresh={lastRefresh} />
              <div>
                <div className="text-[10px] font-mono text-stone-500 tracking-widest flex items-center gap-1 justify-end">
                  <Clock size={9} /> 即時
                </div>
                <div className="text-xs font-mono text-amber-700 tabular-nums">{now.toLocaleTimeString('zh-TW', { hour12: false })}</div>
              </div>
            </div>
          </div>
          {error && (
            <div className="bg-red-50 border-t border-red-200 px-4 sm:px-8 py-2 text-[11px] font-mono text-red-700 flex items-center gap-2">
              <AlertTriangle size={12} className="flex-shrink-0" />
              <span className="flex-1">部分刷新失敗：{error}（顯示中為上次成功取得的資料）</span>
              <button onClick={() => setError(null)} className="text-stone-500 hover:text-stone-800">關閉</button>
            </div>
          )}
        </header>

        <QuickStats liveYields={liveYields} liveRisk={liveRisk} />
        <NavBar />

        <main className="max-w-[1400px] mx-auto px-4 sm:px-8 py-8 relative">
          <div className="mb-12 max-w-3xl">
            <div className="text-[10px] tracking-[0.3em] text-amber-700 font-mono mb-3">研究紀要 · 2026 年 5 月</div>
            <p className="text-2xl sm:text-3xl text-stone-900 leading-relaxed" style={{ fontFamily: "'Instrument Serif', serif" }}>
              停滯性通膨輪廓正在成型 — 製造業與服務業價格指數同步攀至四年高點，曲線從倒掛轉正進入第 17 個月，
              市場期貨已開始定價 <span className="italic text-amber-700">非降息</span> 路徑。
            </p>
          </div>

          <Module1 liveYields={liveYields} />
          <Module2 />
          <Module3 />
          <Module4 />
          <Module5 liveRisk={liveRisk} />
          <Module6 />
          <Module7 news={news} loading={status === 'refreshing'} error={null} lastFetch={lastTime} onRefresh={doRefresh} onClearError={() => setError(null)} />

          <footer className="border-t border-stone-200 pt-6 mt-12 text-[10px] font-mono text-stone-400 leading-relaxed">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="text-stone-500 uppercase tracking-widest mb-2">數據來源</div>
                <div>FRED · 美國財政部 · BLS · BEA · ISM · S&P Global · CME FedWatch · ICE BofA · 聯邦準備理事會</div>
              </div>
              <div>
                <div className="text-stone-500 uppercase tracking-widest mb-2">即時更新</div>
                <div>殖利率 / 信用利差 / 新聞透過 Anthropic API 每 10 分鐘自動刷新。其他數據（CPI、PCE、PMI、Fed）為月度公布，無需頻繁更新。頁面切到背景時自動暫停以節省 API。</div>
              </div>
              <div>
                <div className="text-stone-500 uppercase tracking-widest mb-2">編輯說明</div>
                <div>所有可變數據集中在檔案頂部 DATA 物件，UI 自動同步。模塊架構：殖利率 / 通膨 / PMI / 聯準會 / 風險信用 / 經濟日曆 / 新聞</div>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-stone-200 flex items-center justify-between">
              <span>固定收益研究台</span>
              <span>{DATA.meta.version} · 2026.05</span>
            </div>
          </footer>
        </main>
      </div>
    </>
  );
}

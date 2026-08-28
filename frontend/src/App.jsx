import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Search, 
  Layers, 
  Building2, 
  AlertTriangle, 
  FileText, 
  FileSpreadsheet, 
  RefreshCw, 
  CheckCircle2, 
  Sliders, 
  ArrowUpRight,
  ArrowDownLeft,
  Flame,
  Award,
  Globe,
  Sun,
  Moon,
  Send,
  Lock,
  Clock,
  Briefcase,
  Zap,
  Activity,
  Check,
  Sparkles,
  Radio,
  FileCheck
} from 'lucide-react';

import InteractiveGraph from './components/InteractiveGraph';
import NoticeModal from './components/NoticeModal';
import BatchTriageView from './components/BatchTriageView';
import VaspDirectoryView from './components/VaspDirectoryView';
import {
  DEFAULT_SCENARIOS,
  INITIAL_SAHYOG_LEDGER,
  RAW_SCENARIOS_GRAPH,
  analyzeGraphLocally,
  generateDynamicGraphLocally,
  generateLegalNoticeLocally
} from './forensicData';

const API_BASE = 'http://127.0.0.1:8000';

export default function App() {
  // Theme State: 'dark' | 'light'
  const [theme, setTheme] = useState('dark');

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState('canvas');

  // Live Clock State
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  // Case Stack Details
  const [caseDetails, setCaseDetails] = useState({
    fir_number: "Crime No. 402/2026",
    police_station: "Cyber Crime Police Station, CID",
    io_name: "Inspector Rajesh Kumar",
    acts_sections: "Sec 66D IT Act & Sec 318(4) BNS 2023"
  });

  // Presets & Query State
  const [scenarios, setScenarios] = useState([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState('LAUNDERING_TYPOLOGY');
  const [addressInput, setAddressInput] = useState('TJ9ScamTaskDeposit8829104820194820');
  const [chain, setChain] = useState('TRON');
  const [direction, setDirection] = useState('forward');
  const [maxDepth, setMaxDepth] = useState(3);

  // Analysis Result State
  const [graphData, setGraphData] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sahyogLedger, setSahyogLedger] = useState([]);

  // Notice Modal State
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  const [noticeData, setNoticeData] = useState(null);

  const isDark = theme === 'dark';

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchScenarios();
    fetchSahyogQueue();
    runTrace('LAUNDERING_TYPOLOGY');
  }, []);

  const fetchScenarios = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/scenarios`, { signal: AbortSignal.timeout(4000) });
      const data = await res.json();
      setScenarios(data);
    } catch (err) {
      console.warn('Backend unavailable – using offline scenario presets:', err.message);
      setScenarios(DEFAULT_SCENARIOS);
    }
  };

  const fetchSahyogQueue = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/sahyog/ledger`, { signal: AbortSignal.timeout(4000) });
      const data = await res.json();
      setSahyogLedger(data);
    } catch (err) {
      console.warn('Backend unavailable – using offline SAHYOG ledger:', err.message);
      setSahyogLedger(INITIAL_SAHYOG_LEDGER);
    }
  };

  const handleSelectScenario = (sc) => {
    setSelectedScenarioId(sc.id);
    setAddressInput(sc.suspect_address);
    setChain(sc.chain);
    runTrace(sc.id, sc.suspect_address, sc.chain);
  };

  const runTrace = async (scenarioId = null, overrideAddr = null, overrideChain = null) => {
    const targetAddr = overrideAddr || addressInput;
    const targetChain = overrideChain || chain;

    if (!targetAddr.trim()) return;

    setLoading(true);
    try {
      const payload = {
        address: targetAddr.trim(),
        chain: targetChain,
        direction: direction,
        max_depth: parseInt(maxDepth),
        scenario_id: scenarioId || (selectedScenarioId !== 'CUSTOM' ? selectedScenarioId : null)
      };

      const res = await fetch(`${API_BASE}/api/trace`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(5000)
      });

      const data = await res.json();
      setGraphData(data.graph);
      setAnalysisResult(data.analysis);
    } catch (err) {
      console.warn('Backend unavailable – running offline forensic analysis:', err.message);
      // Offline fallback: use local graph data + local analysis engine
      const effectiveScenarioId = scenarioId || (selectedScenarioId !== 'CUSTOM' ? selectedScenarioId : null);
      let graphDataLocal;
      if (effectiveScenarioId && RAW_SCENARIOS_GRAPH[effectiveScenarioId]) {
        graphDataLocal = RAW_SCENARIOS_GRAPH[effectiveScenarioId];
      } else {
        graphDataLocal = generateDynamicGraphLocally(targetAddr.trim(), targetChain, parseInt(maxDepth), direction);
      }
      const analysisLocal = analyzeGraphLocally(graphDataLocal, graphDataLocal.suspect_address || targetAddr.trim(), direction);
      setGraphData(graphDataLocal);
      setAnalysisResult(analysisLocal);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateNotice = async (vaspAttribution) => {
    if (!vaspAttribution) return;

    try {
      const payload = {
        fir_number: caseDetails.fir_number,
        police_station: caseDetails.police_station,
        io_name: caseDetails.io_name,
        io_rank: "Cyber Investigation Division",
        district_state: "New Delhi, India",
        acts_sections: caseDetails.acts_sections,
        suspect_address: addressInput,
        vasp_attribution: vaspAttribution,
        chain: chain
      };

      const res = await fetch(`${API_BASE}/api/notice/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(5000)
      });

      const data = await res.json();
      setNoticeData(data);
      setIsNoticeOpen(true);
      fetchSahyogQueue();
    } catch (err) {
      console.warn('Backend unavailable – generating notice offline:', err.message);
      // Offline fallback: generate notice client-side
      const localNotice = generateLegalNoticeLocally(caseDetails, addressInput, vaspAttribution, chain);
      setNoticeData(localNotice);
      setIsNoticeOpen(true);
    }
  };

  const nearestVasp = analysisResult?.nearest_vasp;
  const typologies = analysisResult?.typologies_detected || [];

  return (
    <div className={`min-h-screen relative overflow-x-hidden font-sans transition-colors duration-300 flex flex-col ${
      isDark ? 'bg-[#050912] text-slate-100' : 'bg-slate-100 text-slate-900'
    }`}>
      
      {/* Dynamic Animated Ambient Background Orbs & Cyber Grid */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Floating Gradient Orbs */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-cyan-500/15 blur-3xl animate-float"></div>
        <div className="absolute top-1/3 -right-32 w-[30rem] h-[30rem] rounded-full bg-purple-600/15 blur-3xl animate-float-rev"></div>
        <div className="absolute bottom-10 left-1/3 w-96 h-96 rounded-full bg-blue-600/15 blur-3xl animate-float-slow"></div>
        <div className="absolute top-2/3 right-1/4 w-80 h-80 rounded-full bg-rose-600/10 blur-3xl animate-float"></div>
        
        {/* Cyber Grid Lines */}
        <div className="absolute inset-0 opacity-[0.04] cyber-grid"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050912]/50 to-[#050912]"></div>
      </div>

      {/* Content Container */}
      <div className="relative z-10 flex-1 flex flex-col">

        {/* Live Forensic Ticker Bar */}
        <div className={`no-print py-1.5 px-6 border-b text-[11px] font-mono flex items-center justify-between overflow-hidden shadow-inner ${
          isDark ? 'bg-slate-950/90 border-slate-800/80 text-slate-400' : 'bg-slate-900 text-slate-300'
        }`}>
          <div className="flex items-center gap-6 overflow-x-auto whitespace-nowrap scrollbar-none py-0.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
              <strong className="text-cyan-400 font-cyber">SIH-26182 PLATFORM ACTIVE</strong>
            </div>
            <span className="opacity-30">|</span>
            <div className="flex items-center gap-1.5 text-emerald-400">
              <Shield className="w-3 h-3" />
              <span>MINISTRY OF HOME AFFAIRS / I4C CIS DIVISION</span>
            </div>
            <span className="opacity-30">|</span>
            <div className="flex items-center gap-1.5 text-sky-400">
              <Globe className="w-3 h-3" />
              <span>SUPPORTED CHAINS: TRON, ETH, BTC, SOL, MATIC, BSC</span>
            </div>
            <span className="opacity-30">|</span>
            <div className="flex items-center gap-1.5 text-amber-400">
              <Building2 className="w-3 h-3" />
              <span>VERIFIED VASP CLUSTERS: 847</span>
            </div>
            <span className="opacity-30">|</span>
            <div className="flex items-center gap-1.5 text-purple-400">
              <Zap className="w-3 h-3" />
              <span>SAHYOG FREEZE SLA: &lt; 4 HOURS</span>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-3 shrink-0 pl-4 border-l border-slate-800">
            <span className="text-[10px] text-cyan-400/80 uppercase font-bold">Autonomous Engine Active</span>
            <span className="text-slate-500">{currentTime}</span>
          </div>
        </div>

        {/* Top LEA Command Navigation Bar */}
        <header className={`sticky top-0 z-40 border-b px-6 py-3.5 flex items-center justify-between shadow-2xl backdrop-blur-2xl transition-colors ${
          isDark ? 'bg-slate-950/85 border-slate-800/80' : 'bg-white/95 border-slate-200'
        }`}>
          <div className="flex items-center gap-4">
            <div className="relative group cursor-pointer">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300 animate-pulse"></div>
              <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-700 flex items-center justify-center shadow-xl">
                <Shield className="w-6 h-6 text-white" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-black tracking-wider font-cyber text-shimmer">
                  TRACEX
                </h1>
                <span className="text-[10px] font-mono font-extrabold px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 tracking-widest uppercase shadow-sm">
                  SIH 2026 • PS 26182
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30">
                  <Radio className="w-2.5 h-2.5 animate-pulse text-rose-400" /> LIVE FORENSIC CORE
                </span>
              </div>
              <p className={`text-xs font-medium mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Automated Unknown Crypto Wallet Attribution to Nearest Exchange (VASP)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono">
            <div className={`hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-2xl border glass-card ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="font-semibold">SAHYOG Gateway:</span>
              <strong className="text-cyan-400 font-bold">2.0 Live Active</strong>
            </div>

            <div className={`hidden md:flex items-center gap-2 px-3.5 py-2 rounded-2xl border ${
              isDark ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400' : 'bg-emerald-50 border-emerald-300 text-emerald-800'
            }`}>
              <Award className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-bold">FIU-IND Requisition Ready</span>
            </div>

            <button
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className={`p-2.5 rounded-2xl border transition-all duration-200 flex items-center gap-2 text-xs font-semibold shadow-md cursor-pointer ${
                isDark 
                  ? 'bg-slate-900 border-slate-700 text-amber-400 hover:bg-slate-800 hover:border-amber-400/50' 
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
              title="Toggle Dark / Light Theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
              <span className="hidden sm:inline font-mono">{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Area */}
        <main className="flex-1 max-w-[1650px] w-full mx-auto p-6 md:p-8 space-y-7">
          
          {/* Active Police Investigation Case Dossier Banner */}
          <div className={`p-5 rounded-3xl border shadow-2xl relative overflow-hidden transition-all ${
            isDark ? 'bg-slate-900/80 border-slate-800/80 backdrop-blur-xl' : 'bg-white border-slate-200'
          }`}>
            <div className="absolute right-0 top-0 w-96 h-full bg-gradient-to-l from-cyan-500/10 to-transparent pointer-events-none"></div>
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-600/20 to-cyan-600/20 text-cyan-400 border border-cyan-500/30 shadow-lg">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-extrabold tracking-widest block">Active Police Case Dossier</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">CLASSIFIED / LEA USE ONLY</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold mt-1">
                    <span className="text-cyan-400 text-sm font-cyber">{caseDetails.fir_number}</span>
                    <span className="opacity-40">•</span>
                    <span className={isDark ? 'text-slate-200' : 'text-slate-800'}>{caseDetails.police_station}</span>
                    <span className="opacity-40">•</span>
                    <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>IO: {caseDetails.io_name}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="px-3 py-1.5 rounded-xl bg-cyan-500/15 text-cyan-400 font-bold border border-cyan-500/30 flex items-center gap-1.5 shadow-sm">
                  <FileCheck className="w-4 h-4 text-cyan-400" />
                  Sec 91 CrPC / Sec 94 BNSS Notice Ready
                </span>
              </div>
            </div>
          </div>

        {/* 4 Core SIH 2026 Demonstration Scenarios */}
        <div className={`p-6 rounded-3xl border shadow-md space-y-4 ${
          isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <h3 className={`text-xs font-mono font-bold uppercase flex items-center gap-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              <Flame className="w-4 h-4 text-rose-500" />
              Verified Investigation Scenarios (SIH 26182 Demo):
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Click any scenario to auto-trace the blockchain trail
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {scenarios.map((sc) => {
              const isSelected = selectedScenarioId === sc.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => handleSelectScenario(sc)}
                  className={`text-left p-4 rounded-2xl border transition-all duration-200 shadow-sm flex flex-col justify-between ${
                    isSelected
                      ? isDark 
                        ? 'bg-cyan-950/40 border-cyan-500 shadow-cyan-500/20' 
                        : 'bg-cyan-50 border-cyan-500 ring-2 ring-cyan-400'
                      : isDark 
                        ? 'bg-slate-950/60 border-slate-800 hover:border-slate-700' 
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                        isDark ? 'bg-slate-800 text-cyan-400' : 'bg-slate-200 text-slate-800'
                      }`}>
                        {sc.chain}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-rose-500">
                        {sc.severity}
                      </span>
                    </div>
                    <h4 className={`text-xs font-bold leading-snug mb-1.5 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                      {sc.title}
                    </h4>
                    <p className={`text-[11px] line-clamp-2 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {sc.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-700/20 text-[10px] font-mono text-cyan-600 dark:text-cyan-400 font-semibold">
                    Target: {sc.target_vasps.join(', ')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Forensic Configuration Bar */}
        <div className={`p-6 rounded-3xl border shadow-xl space-y-5 ${
          isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            
            {/* Target Address Input */}
            <div className="lg:col-span-6 relative">
              <label className={`block text-[11px] font-mono uppercase font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Suspect Cryptocurrency Wallet Address
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-cyan-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={addressInput}
                  onChange={(e) => {
                    setAddressInput(e.target.value);
                    setSelectedScenarioId('CUSTOM');
                  }}
                  placeholder="Enter suspect wallet address (e.g. TJ9Scam..., bc1q..., 0x71a9...)"
                  className={`w-full rounded-2xl pl-10 pr-4 py-3 text-xs font-mono outline-none border transition shadow-inner ${
                    isDark ? 'bg-slate-950 border-slate-700 text-cyan-300 focus:border-cyan-500' : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                  }`}
                />
              </div>
            </div>

            {/* Blockchain Network */}
            <div className="lg:col-span-2">
              <label className={`block text-[11px] font-mono uppercase font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Blockchain Network
              </label>
              <select
                value={chain}
                onChange={(e) => {
                  setChain(e.target.value);
                  setSelectedScenarioId('CUSTOM');
                }}
                className={`w-full rounded-2xl px-3.5 py-3 text-xs font-mono outline-none border transition ${
                  isDark ? 'bg-slate-950 border-slate-700 text-slate-200 focus:border-cyan-500' : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                }`}
              >
                <option value="TRON">TRON (TRC-20 USDT)</option>
                <option value="BTC">Bitcoin (BTC)</option>
                <option value="ETH">Ethereum (ETH)</option>
                <option value="SOL">Solana (SOL)</option>
                <option value="MATIC">Polygon (MATIC)</option>
                <option value="BSC">BNB Chain</option>
              </select>
            </div>

            {/* Direction: Forward vs Backward */}
            <div className="lg:col-span-2">
              <label className={`block text-[11px] font-mono uppercase font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Analysis Vector
              </label>
              <div className={`grid grid-cols-2 gap-1 p-1 rounded-2xl border ${
                isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'
              }`}>
                <button
                  type="button"
                  onClick={() => setDirection('forward')}
                  className={`py-2 text-[11px] font-mono font-bold rounded-xl flex items-center justify-center gap-1 transition ${
                    direction === 'forward'
                      ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                  }`}
                  title="Forward: Trace stolen funds downstream to off-ramp exchange"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  Forward
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('backward')}
                  className={`py-2 text-[11px] font-mono font-bold rounded-xl flex items-center justify-center gap-1 transition ${
                    direction === 'backward'
                      ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                  }`}
                  title="Backward: Trace fund origin and initial gas funding"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  Origin
                </button>
              </div>
            </div>

            {/* Run Button */}
            <div className="lg:col-span-2 flex items-end pt-5">
              <button
                onClick={() => runTrace()}
                disabled={loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-cyan-600 via-sky-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/30 transition disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Attributing...' : 'Attribute VASP'}
              </button>
            </div>
          </div>

          {/* Depth / Hops Configuration */}
          <div className="pt-3 border-t border-slate-700/20 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
            <div className="flex items-center gap-4">
              <span className={`flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                <Sliders className="w-3.5 h-3.5 text-cyan-500" />
                Traversal Depth:
              </span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((d) => (
                  <button
                    key={d}
                    onClick={() => {
                      setMaxDepth(d);
                      runTrace(null, null, null);
                    }}
                    className={`w-7 h-7 rounded-xl text-xs font-bold transition ${
                      maxDepth === d
                        ? 'bg-cyan-500 text-black shadow-md'
                        : isDark ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {d}
                  </button>
                ))}
                <span className="text-[11px] opacity-60">Hops Bounded</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Dijkstra Shortest Path & Mixer Stop Heuristics Active</span>
            </div>
          </div>
        </div>

        {/* TOP HERO: Nearest VASP Attribution Card */}
        {nearestVasp && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            
            {/* Nearest Attributed VASP Banner */}
            <div className={`lg:col-span-8 rounded-3xl p-6 border shadow-2xl relative overflow-hidden flex flex-col justify-between ${
              isDark 
                ? 'bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border-cyan-500/60' 
                : 'bg-gradient-to-r from-white via-cyan-50/40 to-blue-50/60 border-cyan-300'
            }`}>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-500" />
                    NEAREST ATTRIBUTED VASP IDENTIFIED
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
                    {nearestVasp.hop_distance} Hop Distance
                  </span>
                  {nearestVasp.is_obfuscated && (
                    <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-500/30">
                      Obfuscated Path (Mixer / Bridge)
                    </span>
                  )}
                </div>

                <h3 className={`text-2xl font-extrabold flex items-center gap-2.5 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                  <Building2 className="w-7 h-7 text-cyan-500" />
                  {nearestVasp.vasp_name}
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4 text-xs font-mono">
                  <div>
                    <span className="text-[10px] opacity-60 block">Attribution Confidence</span>
                    <strong className="text-emerald-600 dark:text-emerald-400 text-base">{nearestVasp.confidence_score}% Match</strong>
                  </div>
                  <div>
                    <span className="text-[10px] opacity-60 block">SAHYOG Gateway Code</span>
                    <strong className="text-cyan-600 dark:text-cyan-300 text-sm">{nearestVasp.sahyog_code}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] opacity-60 block">FIU-IND Status</span>
                    <strong className={`text-xs truncate block ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{nearestVasp.fiu_ind_status}</strong>
                  </div>
                </div>

                <div className="mt-4 text-xs font-mono opacity-80 flex items-center gap-2 truncate max-w-xl">
                  <span className="opacity-60">Terminal TxHash:</span>
                  <span className="text-cyan-600 dark:text-cyan-300 select-all">{nearestVasp.linking_tx_hash}</span>
                </div>
              </div>

              {/* 1-Click SAHYOG Notice Action */}
              <div className="mt-5 pt-4 border-t border-slate-700/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <button
                  onClick={() => handleGenerateNotice(nearestVasp)}
                  className="py-3 px-6 bg-gradient-to-r from-cyan-600 via-sky-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/30 transition transform hover:-translate-y-0.5"
                >
                  <FileText className="w-4 h-4" />
                  Generate SAHYOG Sec 91 Notice & Asset Freeze
                </button>
                <span className="text-[11px] font-mono opacity-70">
                  Court Admissible • SLA: {nearestVasp.avg_response_hours} Hours Response
                </span>
              </div>
            </div>

            {/* Threat & Typology Metrics Card */}
            <div className={`lg:col-span-4 rounded-3xl p-6 border shadow-2xl flex flex-col justify-between ${
              isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold uppercase opacity-75">
                    Laundering Threat Score
                  </span>
                  <span className={`text-xs font-mono font-extrabold px-2.5 py-1 rounded-lg ${
                    analysisResult.threat_level === 'CRITICAL'
                      ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                      : 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                  }`}>
                    {analysisResult.threat_level}
                  </span>
                </div>

                <div className="flex items-baseline gap-2 mb-3">
                  <span className="text-4xl font-extrabold font-mono text-rose-500">
                    {analysisResult.threat_score}
                  </span>
                  <span className="text-xs font-mono opacity-60">/ 100 Risk Index</span>
                </div>

                <div className="space-y-2 mt-4">
                  {typologies.slice(0, 2).map((t, idx) => (
                    <div key={idx} className={`flex items-center gap-2 text-xs font-mono p-2.5 rounded-xl border ${
                      isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}>
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                      <span className="truncate font-semibold">{t.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-700/20 flex items-center justify-between text-[11px] font-mono opacity-70">
                <span>Total Nodes: {analysisResult.total_nodes}</span>
                <span>Transactions: {analysisResult.total_edges}</span>
              </div>
            </div>

          </div>
        )}

        {/* Forensic Workspace Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-700/30 text-xs font-mono pb-3">
          <button
            onClick={() => setActiveTab('canvas')}
            className={`px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 transition ${
              activeTab === 'canvas'
                ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            Interactive Flow Canvas
          </button>

          <button
            onClick={() => setActiveTab('attributions')}
            className={`px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 transition ${
              activeTab === 'attributions'
                ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            <Building2 className="w-4 h-4" />
            All Reachable VASPs ({analysisResult?.all_attributed_vasps?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab('typologies')}
            className={`px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 transition ${
              activeTab === 'typologies'
                ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            Laundering Typologies ({typologies.length})
          </button>

          <button
            onClick={() => setActiveTab('sahyog_queue')}
            className={`px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 transition ${
              activeTab === 'sahyog_queue'
                ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            <Send className="w-4 h-4" />
            SAHYOG 2.0 Dispatch Queue ({sahyogLedger.length})
          </button>

          <button
            onClick={() => setActiveTab('batch')}
            className={`px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 transition ${
              activeTab === 'batch'
                ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            Batch Complaint Triage
          </button>

          <button
            onClick={() => setActiveTab('directory')}
            className={`px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 transition ${
              activeTab === 'directory'
                ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            <Globe className="w-4 h-4" />
            VASP Directory
          </button>
        </div>

        {/* Tab 1: Interactive Forensic Graph Canvas */}
        {activeTab === 'canvas' && (
          <div className="space-y-4">
            <InteractiveGraph
              graphData={graphData}
              onGenerateNotice={handleGenerateNotice}
              nearestVasp={nearestVasp}
              theme={theme}
            />
          </div>
        )}

        {/* Tab 2: Reachable VASPs Table */}
        {activeTab === 'attributions' && analysisResult && (
          <div className={`rounded-3xl border overflow-hidden shadow-2xl ${
            isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className={`px-6 py-4 border-b flex items-center justify-between ${
              isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <h3 className={`text-sm font-mono font-bold uppercase flex items-center gap-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                <Building2 className="w-4 h-4 text-cyan-500" />
                All Reachable Exchanges (Ranked by Shortest Distance)
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className={`uppercase text-[10px] tracking-wider border-b ${
                  isDark ? 'bg-slate-950 text-slate-400 border-slate-800' : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}>
                  <tr>
                    <th className="px-6 py-4">VASP / Exchange</th>
                    <th className="px-6 py-4">SAHYOG Code</th>
                    <th className="px-6 py-4 text-center">Hops Distance</th>
                    <th className="px-6 py-4 text-center">Confidence Score</th>
                    <th className="px-6 py-4">Inflow Amount</th>
                    <th className="px-6 py-4">FIU-IND Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-slate-800 text-slate-300' : 'divide-slate-200 text-slate-800'}`}>
                  {analysisResult.all_attributed_vasps.map((vasp, idx) => (
                    <tr key={idx} className={`transition ${isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                      <td className="px-6 py-4 font-bold flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-cyan-500" />
                        {vasp.vasp_name}
                      </td>
                      <td className="px-6 py-4 text-cyan-600 dark:text-cyan-300 font-semibold">{vasp.sahyog_code}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2.5 py-1 rounded-lg font-bold border ${
                          isDark ? 'bg-slate-800 text-amber-300 border-slate-700' : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}>
                          {vasp.hop_distance} Hop{vasp.hop_distance > 1 ? 's' : ''}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold">
                          {vasp.confidence_score}%
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold">{vasp.last_hop_amount} {vasp.token}</div>
                        <div className="text-[10px] opacity-60">{vasp.usd_value}</div>
                      </td>
                      <td className="px-6 py-4 opacity-75">{vasp.fiu_ind_status}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleGenerateNotice(vasp)}
                          className="px-3 py-1.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-700 dark:text-cyan-300 text-xs font-semibold transition border border-cyan-500/30 flex items-center gap-1.5 ml-auto"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Draft Notice
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Laundering Typologies */}
        {activeTab === 'typologies' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {typologies.map((t, idx) => (
              <div key={idx} className={`p-6 rounded-3xl border shadow-lg space-y-3 ${
                isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <h3 className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{t.name}</h3>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg ${
                    t.severity === 'CRITICAL'
                      ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                      : 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                  }`}>
                    {t.severity}
                  </span>
                </div>

                <p className={`text-xs font-mono p-3.5 rounded-xl border leading-relaxed ${
                  isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}>
                  {t.description}
                </p>

                <div className="text-xs font-mono bg-cyan-500/10 p-3.5 rounded-xl border border-cyan-500/20 text-cyan-700 dark:text-cyan-300">
                  <strong className="text-cyan-600 dark:text-cyan-400 block mb-1">Investigative Recommendation:</strong>
                  {t.recommendation}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: SAHYOG 2.0 Dispatch Queue */}
        {activeTab === 'sahyog_queue' && (
          <div className={`rounded-3xl border overflow-hidden shadow-2xl ${
            isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className={`px-6 py-4 border-b flex items-center justify-between ${
              isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <h3 className={`text-sm font-mono font-bold uppercase flex items-center gap-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                <Send className="w-4 h-4 text-emerald-500" />
                Live SAHYOG Portal 2.0 Requisition & Asset Freeze Ledger
              </h3>
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                I4C Gateway Router Active
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className={`uppercase text-[10px] tracking-wider border-b ${
                  isDark ? 'bg-slate-950 text-slate-400 border-slate-800' : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}>
                  <tr>
                    <th className="px-6 py-4">SAHYOG Ref No.</th>
                    <th className="px-6 py-4">Target VASP</th>
                    <th className="px-6 py-4">Suspect Wallet</th>
                    <th className="px-6 py-4">Amount to Freeze</th>
                    <th className="px-6 py-4">FIU Ack No.</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">SLA Deadline</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-slate-800 text-slate-300' : 'divide-slate-200 text-slate-800'}`}>
                  {sahyogLedger.map((item, idx) => (
                    <tr key={idx} className={`transition ${isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                      <td className="px-6 py-4 font-bold text-cyan-600 dark:text-cyan-400">
                        {item.sahyog_ref}
                      </td>
                      <td className="px-6 py-4 font-semibold">{item.target_vasp_name}</td>
                      <td className="px-6 py-4 truncate max-w-[120px]" title={item.suspect_address}>
                        {item.suspect_address.slice(0, 8)}...{item.suspect_address.slice(-4)}
                      </td>
                      <td className="px-6 py-4 font-bold text-amber-500">{item.amount}</td>
                      <td className="px-6 py-4 opacity-75">{item.fiu_ack_no}</td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30">
                          {item.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 opacity-75 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {item.sla_deadline}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: Batch Complaint Triage */}
        {activeTab === 'batch' && (
          <BatchTriageView
            theme={theme}
            onSelectAddress={(addr) => {
              setAddressInput(addr);
              setSelectedScenarioId('CUSTOM');
              setActiveTab('canvas');
              runTrace(null, addr, null);
            }}
          />
        )}

        {/* Tab 6: VASP Intelligence Directory */}
        {activeTab === 'directory' && (
          <VaspDirectoryView
            theme={theme}
            onSelectVaspForNotice={(v) => handleGenerateNotice(v)}
          />
        )}

      </main>

      {/* SAHYOG & Sec 91 Notice Modal */}
      <NoticeModal
        isOpen={isNoticeOpen}
        onClose={() => setIsNoticeOpen(false)}
        noticeData={noticeData}
        suspectAddress={addressInput}
        chain={chain}
        theme={theme}
        onDispatchSuccess={(newEntry) => {
          setSahyogLedger(prev => [newEntry, ...prev]);
        }}
      />

      </div>
    </div>
  );
}

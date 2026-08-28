import React, { useState, useRef } from 'react';
import { 
  Shield, 
  Building2, 
  ArrowRight, 
  Zap, 
  Copy, 
  Check, 
  AlertTriangle, 
  FileText, 
  Layers,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Info
} from 'lucide-react';

export default function InteractiveGraph({ graphData, onSelectNode, onGenerateNotice, nearestVasp, theme = 'dark' }) {
  const [selectedNode, setSelectedNode] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 40, y: 30 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [copiedId, setCopiedId] = useState(null);
  const containerRef = useRef(null);

  const isDark = theme === 'dark';

  if (!graphData || !graphData.nodes || graphData.nodes.length === 0) {
    return (
      <div className={`h-[540px] flex flex-col items-center justify-center rounded-2xl border ${
        isDark ? 'bg-slate-900/40 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
      }`}>
        <Layers className="w-12 h-12 mb-3 text-cyan-500/40 animate-pulse" />
        <p className="font-mono text-sm font-semibold">Select a Case Scenario or Enter a Wallet Address</p>
        <span className="text-xs text-slate-400 mt-1">The system will trace and draw the money flow graph here automatically.</span>
      </div>
    );
  }

  const nodes = graphData.nodes;
  const edges = graphData.edges || [];

  // Calculate layout coordinates by layer/hops
  const nodePositions = {};
  const columns = { 0: [], 1: [], 2: [], 3: [], 4: [] };

  nodes.forEach(node => {
    if (node.type === 'suspect') {
      columns[0].push(node);
    } else if (node.type === 'vasp') {
      const inEdge = edges.find(e => e.to === node.id);
      const hop = inEdge ? inEdge.hop : 3;
      if (!columns[hop]) columns[hop] = [];
      columns[hop].push(node);
    } else {
      const inEdge = edges.find(e => e.to === node.id);
      const hop = inEdge ? inEdge.hop : 1;
      if (!columns[hop]) columns[hop] = [];
      columns[hop].push(node);
    }
  });

  const colWidth = 330;
  const rowHeight = 170;

  Object.keys(columns).forEach(colKey => {
    const colIdx = parseInt(colKey);
    const colNodes = columns[colIdx];
    const totalInCol = colNodes.length;

    colNodes.forEach((node, rowIdx) => {
      const x = 70 + colIdx * colWidth;
      const y = 80 + (rowIdx - (totalInCol - 1) / 2) * rowHeight + 130;
      nodePositions[node.id] = { x, y };
    });
  });

  const handleMouseDown = (e) => {
    if (e.target.closest('.node-card') || e.target.closest('.control-button')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className={`relative w-full h-[580px] rounded-2xl border overflow-hidden select-none shadow-xl flex transition-colors duration-300 ${
      isDark ? 'bg-[#090d16] border-slate-800' : 'bg-slate-50 border-slate-300'
    }`}>
      {/* Background Dot Pattern */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, ${isDark ? '#38bdf8' : '#0284c7'} 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      />

      {/* Floating Canvas Controls */}
      <div className={`absolute top-4 right-4 z-20 flex items-center gap-1.5 p-1.5 rounded-xl border shadow-md backdrop-blur-md ${
        isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-300'
      }`}>
        <button 
          onClick={() => setZoom(z => Math.min(z + 0.15, 1.8))} 
          className={`control-button p-2 rounded-lg transition ${
            isDark ? 'text-slate-300 hover:text-cyan-400 hover:bg-slate-800' : 'text-slate-600 hover:text-cyan-600 hover:bg-slate-100'
          }`}
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button 
          onClick={() => setZoom(z => Math.max(z - 0.15, 0.5))} 
          className={`control-button p-2 rounded-lg transition ${
            isDark ? 'text-slate-300 hover:text-cyan-400 hover:bg-slate-800' : 'text-slate-600 hover:text-cyan-600 hover:bg-slate-100'
          }`}
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button 
          onClick={() => { setZoom(1); setPan({ x: 40, y: 30 }); }} 
          className={`control-button p-2 rounded-lg transition ${
            isDark ? 'text-slate-300 hover:text-cyan-400 hover:bg-slate-800' : 'text-slate-600 hover:text-cyan-600 hover:bg-slate-100'
          }`}
          title="Reset View"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Legend Badge */}
      <div className={`absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-xl border text-xs shadow-md backdrop-blur-md ${
        isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-300'
      }`}>
        <span className={`font-mono font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>WALLETS:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
          <span className={isDark ? 'text-slate-200' : 'text-slate-700'}>Suspect Wallet</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
          <span className={isDark ? 'text-slate-200' : 'text-slate-700'}>Transit Mule</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
          <span className={isDark ? 'text-slate-200' : 'text-slate-700'}>Mixer / Bridge</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span>
          <span className={`font-semibold ${isDark ? 'text-cyan-300' : 'text-cyan-700'}`}>Identified Exchange (VASP)</span>
        </div>
      </div>

      {/* SVG Canvas for Edges & Nodes */}
      <div 
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <svg 
          className="w-full h-full"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            transition: isDragging ? 'none' : 'transform 0.1s ease-out'
          }}
        >
          <defs>
            <linearGradient id="edgeGradCyan" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.9" />
            </linearGradient>

            <marker id="arrow" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
            </marker>
          </defs>

          {/* Render Edges */}
          {edges.map((edge) => {
            const src = nodePositions[edge.from];
            const dst = nodePositions[edge.to];
            if (!src || !dst) return null;

            const dx = dst.x - src.x;
            const dy = dst.y - src.y;
            const cx1 = src.x + dx * 0.45;
            const cy1 = src.y;
            const cx2 = src.x + dx * 0.55;
            const cy2 = dst.y;
            const pathD = `M ${src.x} ${src.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${dst.x} ${dst.y}`;

            const midX = (src.x + dst.x) / 2;
            const midY = (src.y + dst.y) / 2 - 14;

            return (
              <g key={edge.id} className="transition-all duration-300">
                <path
                  d={pathD}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3.5"
                  strokeOpacity={isDark ? "0.2" : "0.3"}
                />
                <path
                  d={pathD}
                  fill="none"
                  stroke="url(#edgeGradCyan)"
                  strokeWidth="2"
                  strokeDasharray="6,6"
                  markerEnd="url(#arrow)"
                />

                {/* Edge Amount Tag */}
                <g transform={`translate(${midX}, ${midY})`}>
                  <rect
                    x="-65"
                    y="-12"
                    width="130"
                    height="24"
                    rx="12"
                    fill={isDark ? "#0f172a" : "#ffffff"}
                    stroke={isDark ? "#334155" : "#cbd5e1"}
                    strokeWidth="1"
                    className="shadow-sm"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill={isDark ? "#38bdf8" : "#0284c7"}
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="Fira Code"
                  >
                    {edge.amount} {edge.token}
                  </text>
                  <text
                    x="0"
                    y="22"
                    textAnchor="middle"
                    fill={isDark ? "#94a3b8" : "#64748b"}
                    fontSize="9"
                    fontFamily="Fira Code"
                  >
                    Hop {edge.hop} • {edge.usd_value}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Render Nodes */}
          {nodes.map((node) => {
            const pos = nodePositions[node.id];
            if (!pos) return null;

            const isSuspect = node.type === 'suspect';
            const isVasp = node.type === 'vasp';
            const isMixer = node.type === 'mixer';
            const isBridge = node.type === 'bridge';
            const isSelected = selectedNode?.id === node.id;

            let cardBg = isDark ? 'bg-slate-900/95 border-amber-500/50' : 'bg-white border-amber-400';
            let badgeBg = isDark ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-800';

            if (isSuspect) {
              cardBg = isDark ? 'bg-slate-900/95 border-rose-500/80' : 'bg-white border-rose-400';
              badgeBg = isDark ? 'bg-rose-500/20 text-rose-300' : 'bg-rose-100 text-rose-800';
            } else if (isVasp) {
              cardBg = isDark ? 'bg-slate-900/95 border-cyan-500/80' : 'bg-white border-cyan-400';
              badgeBg = isDark ? 'bg-cyan-500/20 text-cyan-300' : 'bg-cyan-100 text-cyan-800';
            } else if (isMixer || isBridge) {
              cardBg = isDark ? 'bg-slate-900/95 border-purple-500/80' : 'bg-white border-purple-400';
              badgeBg = isDark ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-100 text-purple-800';
            }

            return (
              <foreignObject
                key={node.id}
                x={pos.x - 110}
                y={pos.y - 45}
                width="220"
                height="95"
                className="overflow-visible"
              >
                <div
                  onClick={() => {
                    setSelectedNode(node);
                    if (onSelectNode) onSelectNode(node);
                  }}
                  className={`node-card cursor-pointer p-3 rounded-2xl border backdrop-blur-md transition-all duration-200 transform hover:-translate-y-1 shadow-md ${cardBg} ${
                    isSelected ? 'ring-2 ring-cyan-500 scale-105 shadow-xl' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 mb-1.5">
                    <div className="flex items-center gap-1.5">
                      {isSuspect && <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />}
                      {isVasp && <Building2 className="w-3.5 h-3.5 text-cyan-500" />}
                      {(isMixer || isBridge) && <Zap className="w-3.5 h-3.5 text-purple-500" />}
                      {!isSuspect && !isVasp && !isMixer && !isBridge && <Shield className="w-3.5 h-3.5 text-amber-500" />}
                      <span className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded font-bold ${badgeBg}`}>
                        {isSuspect ? 'SUSPECT' : isVasp ? 'VASP' : isMixer ? 'MIXER' : isBridge ? 'BRIDGE' : 'MULE'}
                      </span>
                    </div>
                    {node.risk_score && (
                      <span className={`text-[10px] font-mono font-bold ${
                        node.risk_score >= 80 ? 'text-rose-500' : 'text-emerald-500'
                      }`}>
                        RS: {node.risk_score}
                      </span>
                    )}
                  </div>

                  <div className={`text-xs font-bold truncate mb-1 ${isDark ? 'text-slate-100' : 'text-slate-900'}`} title={node.label}>
                    {node.label}
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className={`truncate max-w-[110px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`} title={node.id}>
                      {node.id.slice(0, 6)}...{node.id.slice(-4)}
                    </span>
                    <span className={`font-bold ${isDark ? 'text-cyan-300' : 'text-cyan-600'}`}>{node.balance}</span>
                  </div>
                </div>
              </foreignObject>
            );
          })}
        </svg>
      </div>

      {/* Side Inspector Drawer */}
      {selectedNode && (
        <div className={`absolute top-0 right-0 w-80 h-full border-l p-5 z-30 shadow-2xl overflow-y-auto flex flex-col justify-between backdrop-blur-xl animate-in slide-in-from-right duration-200 ${
          isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-700/50">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan-500" />
                <span className={`font-mono text-xs font-bold uppercase ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                  Wallet Details
                </span>
              </div>
              <button 
                onClick={() => setSelectedNode(null)} 
                className={`text-xs px-2 py-1 rounded ${
                  isDark ? 'bg-slate-800 text-slate-300 hover:text-white' : 'bg-slate-100 text-slate-600 hover:text-black'
                }`}
              >
                ✕ Close
              </button>
            </div>

            <div className="mb-4">
              <span className="text-[10px] text-slate-400 font-mono uppercase">Label / Role</span>
              <h3 className={`text-sm font-bold leading-tight mt-0.5 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                {selectedNode.label}
              </h3>
              <div className={`flex items-center justify-between p-2.5 rounded-xl border font-mono text-xs mt-2 break-all ${
                isDark ? 'bg-slate-950 border-slate-800 text-cyan-400' : 'bg-slate-50 border-slate-200 text-cyan-700'
              }`}>
                <span>{selectedNode.id}</span>
                <button 
                  onClick={() => copyToClipboard(selectedNode.id, 'node_addr')}
                  className="p-1 hover:opacity-75 transition shrink-0 ml-2"
                  title="Copy Address"
                >
                  {copiedId === 'node_addr' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <span className="text-[10px] text-slate-400 font-mono block">Blockchain</span>
                <p className={`text-xs font-bold mt-0.5 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{selectedNode.chain}</p>
              </div>
              <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <span className="text-[10px] text-slate-400 font-mono block">Wallet Balance</span>
                <p className={`text-xs font-bold mt-0.5 ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>{selectedNode.balance}</p>
              </div>
              <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <span className="text-[10px] text-slate-400 font-mono block">Threat Level</span>
                <p className={`text-xs font-bold mt-0.5 ${
                  selectedNode.risk_level === 'CRITICAL' ? 'text-rose-500' : 'text-emerald-500'
                }`}>
                  {selectedNode.risk_level || 'ANALYZED'} ({selectedNode.risk_score || 85}/100)
                </p>
              </div>
              <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <span className="text-[10px] text-slate-400 font-mono block">Cluster Type</span>
                <p className="text-xs font-bold text-amber-500 mt-0.5 capitalize">{selectedNode.type}</p>
              </div>
            </div>

            {selectedNode.tags && (
              <div className="mb-4">
                <span className="text-[10px] text-slate-400 font-mono uppercase block mb-1.5">Intelligence Tags</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.tags.map((t, idx) => (
                    <span key={idx} className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
                      isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-700/50">
            {selectedNode.type === 'vasp' ? (
              <button
                onClick={() => onGenerateNotice && onGenerateNotice(selectedNode)}
                className="w-full py-2.5 px-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg transition"
              >
                <FileText className="w-4 h-4" />
                Generate SAHYOG Sec 91 Notice
              </button>
            ) : (
              <button
                onClick={() => onGenerateNotice && onGenerateNotice(nearestVasp)}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                  isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                }`}
              >
                <FileText className="w-4 h-4 text-cyan-500" />
                Draft Notice for Nearest VASP
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

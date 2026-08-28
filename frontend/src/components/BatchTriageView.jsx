import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Building2, 
  Download, 
  Play, 
  ArrowRight,
  Upload
} from 'lucide-react';

const DEFAULT_BATCH_WALLETS = [
  "TJ9ScamTaskDeposit8829104820194820",
  "TDirectScamOfframp8829104820194820",
  "0x71a9SuspectDrainerPhishing8829102938",
  "0xDeFiLaunderSuspectVault883920192",
  "TTransitMuleLayer1_991823901928374",
  "0x28c6c06298d514db089934071355e5743bf21d60"
];

export default function BatchTriageView({ onSelectAddress, theme = 'dark' }) {
  const [inputText, setInputText] = useState(DEFAULT_BATCH_WALLETS.join('\n'));
  const [chain, setChain] = useState('TRON');
  const [loading, setLoading] = useState(false);
  const [batchResults, setBatchResults] = useState(null);

  const isDark = theme === 'dark';

  const handleRunBatch = async () => {
    const rawList = inputText.split('\n').map(s => s.trim()).filter(Boolean);
    if (rawList.length === 0) return;

    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/batch/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addresses: rawList,
          chain: chain,
          direction: 'forward'
        })
      });
      const data = await res.json();
      setBatchResults(data);
    } catch (err) {
      console.error("Batch triage error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!batchResults || !batchResults.records) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Suspect Address,Identified Nearest VASP,Hop Distance,Confidence (%),Risk Level,Threat Score,Linking TxHash\n";

    batchResults.records.forEach(r => {
      const vasp = r.nearest_vasp ? r.nearest_vasp.vasp_name : "Unattributed";
      csvContent += `"${r.address}","${vasp}","${r.hop_distance}","${r.confidence}%","${r.threat_level}","${r.threat_score}","${r.linking_tx}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `TRACEX_BATCH_TRIAGE_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className={`p-6 rounded-2xl border shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 ${
        isDark ? 'bg-slate-900/70 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <div>
          <h2 className={`text-base font-bold flex items-center gap-2 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
            <FileSpreadsheet className="w-5 h-5 text-cyan-500" />
            Batch Multi-Address Triage (Bulk Complaint Analysis)
          </h2>
          <p className={`text-xs mt-1 max-w-2xl leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Upload or paste multiple suspect wallet addresses from bulk cybercrime complaints (e.g. 50+ victim complaints).
            TRACEX automatically groups them by destination exchange to generate consolidated Section 91 freezing notices.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={chain}
            onChange={(e) => setChain(e.target.value)}
            className={`text-xs font-mono rounded-xl px-3 py-2.5 outline-none border transition ${
              isDark ? 'bg-slate-950 border-slate-700 text-cyan-400' : 'bg-slate-50 border-slate-300 text-slate-800'
            }`}
          >
            <option value="TRON">TRON (USDT TRC20)</option>
            <option value="ETH">Ethereum (ETH / ERC20)</option>
            <option value="BTC">Bitcoin (BTC)</option>
            <option value="SOL">Solana (SOL)</option>
          </select>

          <button
            onClick={handleRunBatch}
            disabled={loading}
            className="px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-md transition disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            {loading ? "Analyzing Batch..." : "Run Batch Triage"}
          </button>
        </div>
      </div>

      {/* Input Area */}
      <div className={`p-5 rounded-2xl border shadow-lg ${
        isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <label className={`block text-xs font-mono font-bold mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          Paste Target Addresses (One per line):
        </label>
        <textarea
          rows={4}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter one cryptocurrency address per line..."
          className={`w-full rounded-xl p-3 text-xs font-mono outline-none border transition ${
            isDark ? 'bg-slate-950 border-slate-800 text-cyan-300 focus:border-cyan-500' : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
          }`}
        />
      </div>

      {/* Results Section */}
      {batchResults && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className={`p-5 rounded-2xl border shadow-md ${isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'}`}>
              <span className="text-xs text-slate-400 font-mono">Total Wallets Triaged</span>
              <p className="text-2xl font-bold font-mono text-cyan-500 mt-1">{batchResults.total_analyzed}</p>
            </div>
            <div className={`p-5 rounded-2xl border shadow-md ${isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'}`}>
              <span className="text-xs text-slate-400 font-mono">Unique Destination VASPs</span>
              <p className="text-2xl font-bold font-mono text-emerald-500 mt-1">
                {Object.keys(batchResults.vasp_distribution).length}
              </p>
            </div>
            <div className={`p-5 rounded-2xl border shadow-md md:col-span-2 ${isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'}`}>
              <span className="text-xs text-slate-400 font-mono block mb-2">VASP Destination Concentration</span>
              <div className="flex flex-wrap gap-2">
                {Object.entries(batchResults.vasp_distribution).map(([vName, count]) => (
                  <span key={vName} className={`text-xs font-mono px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                    isDark ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-100 border-slate-300 text-slate-800'
                  }`}>
                    <Building2 className="w-3.5 h-3.5 text-cyan-500" />
                    <strong>{vName}:</strong> {count} wallets
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className={`rounded-2xl border overflow-hidden shadow-xl ${
            isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className={`flex items-center justify-between px-6 py-4 border-b ${
              isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <h3 className={`text-xs font-mono font-bold uppercase ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Batch Attribution Matrix ({batchResults.records.length} Addresses)
              </h3>
              <button
                onClick={handleExportCSV}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition border ${
                  isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className={`uppercase text-[10px] tracking-wider border-b ${
                  isDark ? 'bg-slate-950 text-slate-400 border-slate-800' : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}>
                  <tr>
                    <th className="px-5 py-3.5">Suspect Address</th>
                    <th className="px-5 py-3.5">Nearest Attributed VASP</th>
                    <th className="px-5 py-3.5 text-center">Hops</th>
                    <th className="px-5 py-3.5 text-center">Confidence</th>
                    <th className="px-5 py-3.5 text-center">Threat Level</th>
                    <th className="px-5 py-3.5">Linking TxHash</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-slate-800 text-slate-300' : 'divide-slate-200 text-slate-800'}`}>
                  {batchResults.records.map((rec, idx) => (
                    <tr key={idx} className={`transition ${isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                      <td className="px-5 py-4 font-bold">
                        {rec.address.slice(0, 10)}...{rec.address.slice(-6)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 text-cyan-600 dark:text-cyan-400 font-bold">
                          <Building2 className="w-4 h-4" />
                          {rec.nearest_vasp ? rec.nearest_vasp.vasp_name : "Unattributed"}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`px-2.5 py-1 rounded-lg font-bold border ${
                          isDark ? 'bg-slate-800 text-amber-300 border-slate-700' : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}>
                          {rec.hop_distance} Hop{rec.hop_distance > 1 ? 's' : ''}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold">
                          {rec.confidence}%
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                          rec.threat_level === 'CRITICAL' 
                            ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                        }`}>
                          {rec.threat_level} ({rec.threat_score})
                        </span>
                      </td>
                      <td className="px-5 py-4 opacity-75 truncate max-w-[140px]" title={rec.linking_tx}>
                        {rec.linking_tx.slice(0, 12)}...
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => onSelectAddress && onSelectAddress(rec.address)}
                          className="px-3 py-1.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-700 dark:text-cyan-300 text-xs font-semibold transition border border-cyan-500/30 flex items-center gap-1 ml-auto"
                        >
                          Deep Trace <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

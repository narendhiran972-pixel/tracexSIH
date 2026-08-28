import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Search, 
  ShieldCheck, 
  ExternalLink, 
  Mail, 
  Clock, 
  Globe, 
  CheckCircle2
} from 'lucide-react';
import { VASP_DIRECTORY_DATA } from '../forensicData';

export default function VaspDirectoryView({ onSelectVaspForNotice, theme = 'dark' }) {
  const [vasps, setVasps] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const isDark = theme === 'dark';

  useEffect(() => {
    fetchVasps();
  }, []);

  const fetchVasps = async (q = '') => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/vasp/directory?q=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(4000) });
      const data = await res.json();
      setVasps(data);
    } catch (err) {
      console.warn('Backend unavailable – using offline VASP directory:', err.message);
      // Filter locally
      const lower = q.toLowerCase();
      const filtered = lower
        ? VASP_DIRECTORY_DATA.filter(v =>
            v.name.toLowerCase().includes(lower) ||
            v.sahyog_code.toLowerCase().includes(lower) ||
            v.supported_chains.some(c => c.toLowerCase().includes(lower))
          )
        : VASP_DIRECTORY_DATA;
      setVasps(filtered);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    fetchVasps(val);
  };

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className={`p-6 rounded-2xl border shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 ${
        isDark ? 'bg-slate-900/70 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <div>
          <h2 className={`text-base font-bold flex items-center gap-2 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
            <Building2 className="w-5 h-5 text-cyan-500" />
            VASP Intelligence & Exchange Directory
          </h2>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Verified exchange hot/cold wallet endpoints, FIU-IND compliance statuses, designated legal nodal officers, and SAHYOG gateway codes.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearch}
            placeholder="Search VASP, SAHYOG code, chain..."
            className={`w-full rounded-xl pl-9 pr-3 py-2.5 text-xs font-mono outline-none border transition ${
              isDark ? 'bg-slate-950 border-slate-700 text-cyan-300 focus:border-cyan-500' : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
            }`}
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {vasps.map((vasp) => {
          const isFiu = vasp.fiu_ind_status && vasp.fiu_ind_status.includes('FIU-IND');
          const isMixer = vasp.category && vasp.category.includes('Mixer');

          return (
            <div
              key={vasp.id}
              className={`p-6 rounded-2xl border shadow-lg transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between ${
                isDark 
                  ? isMixer 
                    ? 'bg-purple-950/20 border-purple-500/40 hover:border-purple-500'
                    : isFiu 
                      ? 'bg-emerald-950/10 border-emerald-500/40 hover:border-emerald-400'
                      : 'bg-slate-900/80 border-slate-800 hover:border-cyan-500/60'
                  : isMixer
                    ? 'bg-purple-50/60 border-purple-200 hover:border-purple-400'
                    : isFiu
                      ? 'bg-emerald-50/60 border-emerald-200 hover:border-emerald-400'
                      : 'bg-white border-slate-200 hover:border-cyan-400'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg border ${
                    isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}>
                    {vasp.sahyog_code}
                  </span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 border ${
                    isMixer
                      ? isDark ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' : 'bg-purple-100 text-purple-800 border-purple-200'
                      : isFiu
                        ? isDark ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : isDark ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-amber-100 text-amber-800 border-amber-200'
                  }`}>
                    {isFiu && <CheckCircle2 className="w-3 h-3" />}
                    {vasp.category}
                  </span>
                </div>

                <h3 className={`text-base font-bold mb-1 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                  {vasp.name}
                </h3>
                <p className={`text-xs flex items-center gap-1 mb-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  <Globe className="w-3.5 h-3.5 opacity-60" />
                  {vasp.jurisdiction}
                </p>

                <div className={`space-y-2.5 text-xs font-mono p-3.5 rounded-xl border mb-4 ${
                  isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}>
                  <div className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] opacity-60 block">FIU-IND Registration</span>
                      <span className={`text-[11px] font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{vasp.fiu_ind_status}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Mail className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] opacity-60 block">LEA Nodal Officer</span>
                      <span className={`text-[11px] select-all font-semibold ${isDark ? 'text-cyan-400' : 'text-cyan-700'}`}>{vasp.compliance_email}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] opacity-60 block">Requisition Turnaround SLA</span>
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                        {vasp.avg_response_hours > 0 ? `${vasp.avg_response_hours} Hours Response Time` : 'N/A (Decentralized)'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <span className="text-[10px] opacity-60 font-mono block mb-1.5">Supported Blockchains:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {vasp.supported_chains.map((ch) => (
                      <span key={ch} className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
                        isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {ch}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {vasp.subpoena_portal !== 'N/A' && (
                <div className="pt-3 border-t border-slate-700/40">
                  <a
                    href={vasp.subpoena_portal}
                    target="_blank"
                    rel="noreferrer"
                    className={`w-full py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition font-semibold ${
                      isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    Official LEA Subpoena Gateway <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

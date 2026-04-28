import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { passService } from '../services/passService';
import { 
  History as HistoryIcon,
  Search,
  Bus,
  ArrowUpRight,
  Loader2,
  Filter,
  Calendar,
  MapPin
} from 'lucide-react';
import { format } from 'date-fns';

export const History: React.FC = () => {
  const [passes, setPasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await passService.getUserPasses();
        setPasses(data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const filteredPasses = passes.filter(pass => 
    pass.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pass.passId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
        <p className="text-slate-500 font-medium">Loading your pass history...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="px-1">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-none uppercase">History</h1>
          <p className="text-zinc-500 mt-2 font-medium">Verify your previous transit authentications.</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-600" />
          <input
            type="text"
            placeholder="Filter by Security ID or Route"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500 transition-all outline-none text-sm text-zinc-100 placeholder-zinc-700"
          />
        </div>
      </div>

      {filteredPasses.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {filteredPasses.map((pass) => {
            const isExpired = pass.status === 'expired';
            return (
              <Link 
                key={pass.id}
                to={`/pass/${pass.passId}`}
                className="group bg-zinc-900/40 border border-zinc-800/50 p-4 sm:p-5 rounded-2xl sm:rounded-[2rem] hover:bg-zinc-800 hover:border-zinc-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 backdrop-blur-sm shadow-xl"
              >
                <div className="flex items-center gap-4 sm:gap-6">
                  <div className={`p-4 rounded-2xl flex items-center justify-center shrink-0 ${isExpired ? 'bg-zinc-950 text-zinc-700' : 'bg-blue-600/10 text-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.1)]'}`}>
                    <Bus className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>
                  <div className="space-y-1 sm:space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                       <span className="font-black text-base sm:text-lg text-zinc-100 group-hover:text-white transition-colors truncate">{pass.route}</span>
                       <span className={`text-[9px] font-black tracking-[0.2em] px-3 py-1 rounded-full uppercase border ${
                         isExpired ? 'bg-zinc-800/50 text-zinc-500 border-zinc-800' : 'bg-blue-600/10 text-blue-400 border-blue-500/20'
                       }`}>
                         {pass.status}
                       </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-x-6 gap-y-1 text-[10px] sm:text-[11px] text-zinc-500 font-bold uppercase tracking-widest">
                      <span className="flex items-center gap-1.5"><Calendar className="w-3 h-3 text-blue-500/50" /> {format(new Date(pass.validFrom), 'MMM dd')} — {format(new Date(pass.validTo), 'MMM dd, y')}</span>
                      <span className="flex items-center gap-1.5 font-mono tracking-tight text-zinc-600">ID: {pass.passId}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-4 md:pt-0 border-zinc-800/50">
                  <div className="text-left md:text-right">
                    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest leading-none mb-1">Tier</p>
                    <p className="text-[10px] font-black text-zinc-400 capitalize bg-zinc-950/50 px-3 py-1.5 rounded-lg border border-zinc-800/50">{pass.category}</p>
                  </div>
                  <div className="p-3 bg-zinc-950 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all shadow-inner border border-zinc-800/50">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="bg-zinc-900 border-2 border-dashed border-zinc-800 rounded-[2.5rem] p-10 sm:p-24 text-center flex flex-col items-center justify-center gap-4">
          <div className="bg-zinc-950 p-6 rounded-full border border-zinc-800 mb-2">
            <Filter className="w-10 h-10 sm:w-12 sm:h-12 text-zinc-700" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase">Null Reference</h3>
          <p className="text-zinc-500 max-w-xs mx-auto text-xs sm:text-sm font-medium italic">
            No transit credentials matching your current query were found in the historical database.
          </p>
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="mt-6 px-6 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-blue-500 font-black text-[10px] uppercase tracking-[0.2em] hover:bg-zinc-800 transition-all"
            >
              Reset Terminal
            </button>
          )}
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { passService } from '../services/passService';
import { 
  Bus, 
  MapPin, 
  Calendar, 
  ArrowRight, 
  QrCode, 
  Loader2,
  AlertCircle,
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { format } from 'date-fns';

export const Home: React.FC = () => {
  const { profile } = useAuth();
  const [activePass, setActivePass] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPasses = async () => {
      try {
        const passes = await passService.getUserPasses();
        const active = passes.find(p => p.status === 'active');
        setActivePass(active);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchPasses();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
        <p className="text-slate-500 font-medium">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-white leading-none">Dashboard</h1>
          <p className="text-zinc-500 mt-2 font-medium">Welcome back, {profile?.displayName?.split(' ')[0]}. Manage your active transit passes.</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-xl text-[10px] font-bold flex items-center gap-2 uppercase tracking-widest text-zinc-400">
            <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"></span>
            System: Active
          </div>
        </div>
      </header>

      <div className="flex flex-col xl:flex-row gap-6 md:gap-8 items-start">
        {/* Active Pass Section */}
        <div className="flex-1 w-full space-y-6 md:space-y-8">
          {activePass ? (
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] sm:rounded-[3rem] p-6 sm:p-10 text-white relative overflow-hidden shadow-[0_20px_50px_rgba(37,99,235,0.2)] group transition-all hover:scale-[1.005]">
              <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                <div className="absolute rotate-45 bg-white h-[200%] w-8 -top-[50%] left-[20%]"></div>
                <div className="absolute rotate-45 bg-white h-[200%] w-8 -top-[50%] left-[40%]"></div>
              </div>
              
              <div className="relative z-10 flex flex-col md:flex-row xl:flex-col 2xl:flex-row justify-between items-center sm:items-start xl:items-center 2xl:items-start gap-8 md:gap-10">
                <div className="flex-1 w-full space-y-8 md:space-y-10">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-white/20 backdrop-blur-md p-2 rounded-xl">
                        <Bus className="w-5 h-5 md:w-6 md:h-6" />
                      </div>
                      <span className="font-black text-[10px] md:text-[11px] uppercase tracking-[0.2em]">Priority Transit</span>
                    </div>
                    <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-white/10 shrink-0">
                      Active Pass
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-2 2xl:grid-cols-2 gap-y-10 gap-x-4 md:gap-x-8">
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-white/60 text-[9px] font-black uppercase tracking-[0.3em]">Network Route</p>
                      <p className="text-base md:text-lg font-bold flex items-center gap-2 truncate leading-none">
                        {activePass.route}
                      </p>
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-white/60 text-[9px] font-black uppercase tracking-[0.3em]">Temporal Range</p>
                      <p className="text-base md:text-lg font-bold flex items-center gap-2 leading-none italic truncate">
                        {format(new Date(activePass.validTo), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-white/60 text-[9px] font-black uppercase tracking-[0.3em]">Global Secret</p>
                      <p className="text-xl md:text-2xl font-mono font-black tracking-[0.2em] leading-none uppercase truncate">{activePass.passId}</p>
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-white/60 text-[9px] font-black uppercase tracking-[0.3em]">Tier Level</p>
                      <p className="text-base md:text-lg font-black uppercase tracking-tighter leading-none truncate">{activePass.category}</p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/10 flex">
                    <Link 
                      to={`/pass/${activePass.passId}`}
                      className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-white text-blue-600 font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-white/95 transition-all shadow-2xl text-[10px] w-full"
                    >
                      <QrCode className="w-4 h-4" />
                      Verify Link
                    </Link>
                  </div>
                </div>

                <div className="flex items-center justify-center p-6 md:p-8 bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl shrink-0 group-hover:scale-105 transition-transform duration-500 scale-90 sm:scale-100">
                  <QRCodeSVG value={activePass.qrData || activePass.passId} size={160} md-size={180} level="H" includeMargin={true} className="w-40 h-40 md:w-44 md:h-44" />
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-zinc-900 border-2 border-dashed border-zinc-800 rounded-[3rem] p-10 sm:p-20 text-center flex flex-col items-center justify-center gap-8 group">
              <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800 shadow-xl transition-transform group-hover:scale-110 group-hover:rotate-6">
                <AlertCircle className="w-10 h-10 md:w-12 md:h-12 text-zinc-600" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl md:text-2xl font-bold text-white tracking-tight">System Notification</h3>
                <p className="text-zinc-500 max-w-xs mx-auto text-sm leading-relaxed">
                  No active digital transit credentials detected. Apply below to generate your authentication pass.
                </p>
              </div>
              <Link 
                to="/apply"
                className="bg-blue-600 text-white px-10 py-4 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-500 transition-all flex items-center gap-3 shadow-[0_4px_25px_rgba(37,99,235,0.3)] active:scale-95"
              >
                Apply for Priority Pass
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* Messages / Secondary Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl group hover:border-zinc-700 transition-colors">
               <h2 className="text-[10px] font-black text-zinc-500 mb-4 uppercase tracking-widest flex items-center gap-2">
                 <ShieldCheck className="w-3 h-3 text-blue-500" />
                 Network Status
               </h2>
               <p className="text-[11px] leading-relaxed text-zinc-300 italic font-medium">Your account profile was successfully verified against the regional database cluster.</p>
             </div>
             <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl group hover:border-zinc-700 transition-colors">
               <h2 className="text-[10px] font-black text-zinc-500 mb-4 uppercase tracking-widest flex items-center gap-2 text-zinc-500">
                 <Bus className="w-3 h-3" />
                 Connectivity
               </h2>
               <p className="text-[11px] leading-relaxed text-zinc-500 font-medium">SmartPass offline mode is active. Download your terminal credentials for use without high-speed network access.</p>
             </div>
          </div>
        </div>

        {/* Right Sidebar - Desktop */}
        <div className="w-full xl:w-96 space-y-6 sticky top-6 md:top-8 xl:top-12">
          <div className="bg-zinc-900/80 border border-zinc-800 p-6 rounded-3xl backdrop-blur-md">
            <h4 className="text-[10px] font-black text-zinc-500 mb-6 uppercase tracking-widest">Interface Navigation</h4>
            <div className="space-y-2">
              <Link to="/apply" className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950/50 border border-zinc-800/50 hover:bg-zinc-800 hover:border-zinc-700 transition-all font-bold text-zinc-300 text-xs">
                Apply for New Pass
                <ArrowRight className="w-4 h-4 text-zinc-600" />
              </Link>
              <Link to="/history" className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950/50 border border-zinc-800/50 hover:bg-zinc-800 hover:border-zinc-700 transition-all font-bold text-zinc-300 text-xs">
                View Transaction History
                <ArrowRight className="w-4 h-4 text-zinc-600" />
              </Link>
            </div>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 p-6 rounded-3xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
            <h4 className="text-[10px] font-black text-blue-500 mb-4 uppercase tracking-widest">Operational Support</h4>
            <p className="text-zinc-400 text-xs leading-relaxed mb-6 font-medium">
              Verify your QR code with the on-board transit conductor. Each pass is digitally signed to prevent duplication.
            </p>
            <button className="text-blue-500 text-xs font-bold hover:text-blue-400 flex items-center gap-1.5">
              Access Support Protocols
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

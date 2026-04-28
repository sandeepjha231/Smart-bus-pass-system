import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { passService, type BusPassData } from '../services/passService';
import { 
  Bus, 
  MapPin, 
  Clock, 
  CreditCard, 
  Loader2, 
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  QrCode
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ApplyPass: React.FC = () => {
  const [formData, setFormData] = useState<BusPassData>({
    name: '',
    category: 'general',
    route: '',
    duration: 'weekly',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const passId = await passService.applyForPass(formData);
      setSuccess(passId!);
    } catch (error) {
      console.error(error);
      alert('Failed to process application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-4 max-w-lg mx-auto">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-emerald-500/10 p-6 rounded-full mb-8 text-emerald-500 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
        >
          <CheckCircle2 className="w-12 h-12 sm:w-16 sm:h-16" />
        </motion.div>
        <h2 className="text-3xl sm:text-4xl font-black text-white mb-4 uppercase tracking-tight">Access Granted</h2>
        <p className="text-zinc-500 mb-10 font-medium leading-relaxed italic">
          Your digital transit credential has been cryptographically signed and injected into the regional database. Immediate network entry authorized.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <button 
            onClick={() => navigate(`/pass/${success}`)}
            className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-500 transition-all flex items-center justify-center gap-3 shadow-[0_4px_25px_rgba(37,99,235,0.3)]"
          >
            <QrCode className="w-4 h-4" />
            Open Portal
          </button>
          <button 
            onClick={() => navigate('/')}
            className="bg-zinc-900 text-zinc-400 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-zinc-800 border border-zinc-800 transition-all flex items-center justify-center"
          >
            Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-2 sm:py-8">
      <header className="mb-10 px-1">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-none uppercase">Security Permit</h1>
        <p className="text-zinc-500 mt-2 font-medium">Initialize your prioritized digital transit terminal.</p>
      </header>

      <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none -mr-32 -mt-32"></div>
        
        <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-8 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <CreditCard className="w-3.5 h-3.5 text-blue-500" />
                Legal Identifier Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3.5 bg-zinc-950 border border-zinc-800 rounded-xl focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-zinc-100 placeholder-zinc-700 outline-none"
                placeholder="Ex: Alexander J. Johnson"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                User Classification
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full px-4 py-3.5 bg-zinc-950 border border-zinc-800 rounded-xl focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500 transition-all appearance-none text-zinc-100 cursor-pointer outline-none"
              >
                <option value="general">General Transit (Standard)</option>
                <option value="student">Educational Tier (Restricted)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-blue-500" />
              Operational Network Node (Route)
            </label>
            <select
              required
              value={formData.route}
              onChange={(e) => setFormData({ ...formData, route: e.target.value })}
              className="w-full px-4 py-3.5 bg-zinc-950 border border-zinc-800 rounded-xl focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500 transition-all appearance-none text-zinc-100 cursor-pointer outline-none"
            >
              <option value="">Select an active route...</option>
              <option value="Downtown - Airport Express">Downtown - Airport Express</option>
              <option value="North Station - City Mall">North Station - City Mall</option>
              <option value="University Campus - Library">University Campus - Library</option>
              <option value="Industrial Hub - Residential Area">Industrial Hub - Residential Area</option>
            </select>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-blue-500" />
              Temporal Accessibility (Duration)
            </label>
            <div className="grid grid-cols-2 gap-6">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, duration: 'weekly' })}
                className={`p-5 rounded-2xl border transition-all flex flex-col items-center justify-center gap-2 ${
                  formData.duration === 'weekly' 
                    ? 'border-blue-600 bg-blue-600/10 text-white shadow-[0_0_15px_rgba(37,99,235,0.1)]' 
                    : 'border-zinc-800 bg-zinc-950 text-zinc-500 hover:border-zinc-700'
                }`}
              >
                <span className="font-bold text-sm uppercase">Weekly Tier</span>
                <span className="text-[10px] font-black opacity-60">07 Cycles</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, duration: 'monthly' })}
                className={`p-5 rounded-2xl border transition-all flex flex-col items-center justify-center gap-2 ${
                  formData.duration === 'monthly' 
                    ? 'border-blue-600 bg-blue-600/10 text-white shadow-[0_0_15px_rgba(37,99,235,0.1)]' 
                    : 'border-zinc-800 bg-zinc-950 text-zinc-500 hover:border-zinc-700'
                }`}
              >
                <span className="font-bold text-sm uppercase">Monthly Tier</span>
                <span className="text-[10px] font-black opacity-60">30 Cycles</span>
              </button>
            </div>
          </div>

          <div className="pt-8 border-t border-zinc-800">
            <div className="flex items-start bg-zinc-950 border border-zinc-800 p-5 rounded-2xl mb-8">
              <div className="bg-blue-600/20 p-2.5 rounded-xl mr-5 shrink-0">
                <Bus className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs font-black text-white uppercase tracking-widest mb-1">Instant Credentialing</p>
                <p className="text-[10px] text-zinc-500 leading-relaxed font-medium">
                  Your pass will be digitally signed and issued immediately. System synchronization happens in real-time. Unauthorized usage will result in permanent biometric flagging.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900 text-white font-bold rounded-2xl transition-all shadow-[0_4px_25px_rgba(37,99,235,0.3)] flex items-center justify-center gap-3 disabled:cursor-not-allowed group"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {loading ? 'Issuing Credentials...' : 'Authenticate & Issue Pass'}
              {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

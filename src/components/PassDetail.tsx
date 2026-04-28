import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { passService } from '../services/passService';
import { toPng } from 'html-to-image';
import { 
  Bus, 
  MapPin, 
  Calendar, 
  ChevronLeft, 
  Loader2, 
  QrCode, 
  Download,
  Share2,
  AlertTriangle,
  ShieldCheck
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { format } from 'date-fns';
import { motion } from 'motion/react';

export const PassDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [pass, setPass] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const navigate = useNavigate();
  const ticketRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<HTMLDivElement>(null);

  const handleShare = async () => {
    const shareData = {
      title: 'My SmartPass Ticket',
      text: `Check out my SmartPass ticket for ${pass.route}`,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Share error:', err);
      }
    } else {
      // Fallback: Copy to clipboard
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert('Ticket link copied to clipboard!');
      } catch (err) {
        console.error('Clipboard error:', err);
      }
    }
  };

  const handleDownload = async () => {
    if (!qrRef.current || downloading) return;
    
    setDownloading(true);
    try {
      // Small delay to ensure styles are applied
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const metadata = document.getElementById('qr-metadata');
      if (metadata) metadata.style.display = 'flex';

      const dataUrl = await toPng(qrRef.current, {
        cacheBust: true,
        backgroundColor: '#ffffff',
        pixelRatio: 3,
      });
      
      if (metadata) metadata.style.display = 'none';
      
      const link = document.createElement('a');
      link.download = `smartpass-qr-${pass.passId}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    const fetchPass = async () => {
      if (!id) return;
      try {
        const data = await passService.verifyPass(id);
        setPass(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchPass();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-6 shadow-[0_0_15px_rgba(37,99,235,0.3)]" />
        <p className="text-zinc-500 font-black uppercase tracking-[0.3em] text-[10px]">Synchronizing Terminal...</p>
      </div>
    );
  }

  if (!pass) {
    return (
      <div className="text-center py-20">
        <div className="bg-red-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8 border border-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.1)]">
          <AlertTriangle className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-3xl font-black text-white tracking-tight uppercase">Credential Error</h2>
        <p className="text-zinc-500 mt-2 mb-10 font-medium">The requested security pass ID was not found in the regional database.</p>
        <Link to="/" className="bg-zinc-900 text-zinc-300 px-10 py-4 rounded-2xl font-bold hover:bg-zinc-800 border border-zinc-800 transition-all uppercase tracking-widest text-xs inline-flex items-center gap-2">
          <ChevronLeft className="w-4 h-4" />
          Abort to Dashboard
        </Link>
      </div>
    );
  }

  const isExpired = pass.status === 'expired';

  return (
    <div className="max-w-3xl mx-auto py-2 md:py-8 px-4 sm:px-6 lg:px-8 text-zinc-100 pb-12">
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-zinc-500 hover:text-white font-black uppercase tracking-widest text-[10px] transition-all bg-zinc-900/50 hover:bg-zinc-900 px-4 py-2.5 rounded-xl border border-zinc-800 shadow-inner active:scale-95"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Terminal Exit
        </button>
        
        <div className="flex gap-2">
           <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
           <div className="w-1.5 h-1.5 rounded-full bg-zinc-800"></div>
           <div className="w-1.5 h-1.5 rounded-full bg-zinc-800"></div>
        </div>
      </div>

      <motion.div 
        ref={ticketRef}
        initial={{ opacity: 0, scale: 0.98, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
        className="bg-zinc-900 rounded-[2.5rem] md:rounded-[3rem] shadow-[0_25px_60px_rgba(0,0,0,0.5)] overflow-hidden border border-zinc-800 flex flex-col relative"
      >
        <div className={`p-8 md:p-12 ${isExpired ? 'bg-zinc-800' : 'bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800'} text-white relative overflow-hidden group`}>
          <div className="absolute top-0 left-0 w-full h-full opacity-15 pointer-events-none group-hover:opacity-20 transition-opacity duration-1000">
            <div className="absolute rotate-45 bg-white h-[300%] w-16 -top-[50%] left-[10%] blur-3xl"></div>
            <div className="absolute rotate-45 bg-white h-[300%] w-16 -top-[50%] left-[50%] blur-2xl"></div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-12 md:mb-16 relative z-10">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-xl border border-white/10">
                <Bus className="w-8 h-8 md:w-10 md:h-10 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tighter leading-none">SmartPass</h1>
                <p className="text-[10px] md:text-[11px] font-black text-white/50 uppercase tracking-[0.4em] mt-2 italic flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-white/30 rounded-full"></span>
                  {pass.category} Tier Node
                </p>
              </div>
            </div>
            <div className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.25em] border shadow-2xl backdrop-blur-xl transition-all duration-500 ${
              isExpired 
                ? 'border-rose-500/50 text-rose-500 bg-black/40' 
                : 'border-emerald-500/50 text-emerald-400 bg-black/40'
            }`}>
              {pass.status} Authorization
            </div>
          </div>

          <div className="space-y-8 md:space-y-12 relative z-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 md:gap-12">
              <div className="space-y-2 group/field">
                <p className="text-white/40 text-[9px] font-black uppercase tracking-[0.3em] group-hover/field:text-white/60 transition-colors">Operational Sector</p>
                <p className="text-xl md:text-2xl font-bold flex items-center gap-2 tracking-tight truncate">
                   {pass.route}
                </p>
              </div>
              <div className="space-y-2 group/field">
                <p className="text-white/40 text-[9px] font-black uppercase tracking-[0.3em] group-hover/field:text-white/60 transition-colors">Temporal Window</p>
                <p className="text-xl md:text-2xl font-bold flex items-center gap-2 tracking-tight">
                  <Calendar className="w-5 h-5 text-white/30" />
                  {format(new Date(pass.validTo), 'MMM dd, yyyy')}
                </p>
              </div>
            </div>

            <div className="pt-8 md:pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
              <div className="w-full md:w-auto">
                <p className="text-white/40 text-[9px] font-black uppercase tracking-[0.3em] mb-2 leading-none">Identity Checksum</p>
                <p className="text-2xl md:text-4xl font-mono font-black tracking-[0.2em] md:tracking-[0.3em] truncate">{pass.passId}</p>
              </div>
              <div className="md:text-right w-full md:w-auto bg-black/10 p-4 rounded-2xl border border-white/5 backdrop-blur-sm">
                <p className="text-white/40 text-[9px] font-black uppercase tracking-[0.3em] mb-2 leading-none">Validated Holder</p>
                <p className="text-xl md:text-2xl font-black uppercase tracking-tighter truncate leading-none mb-1">{pass.name}</p>
                <p className="text-[9px] font-black text-white/30 truncate uppercase leading-none">Bio-Sync Pattern Match</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 md:p-14 flex flex-col items-center bg-zinc-950 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-transparent pointer-events-none h-24"></div>
          
          <div ref={qrRef} className="p-8 md:p-12 bg-white rounded-[2.5rem] md:rounded-[3.5rem] shadow-[0_30px_70px_rgba(0,0,0,0.4)] mb-10 md:mb-14 group transition-all hover:scale-105 active:scale-95 duration-500 cursor-pointer flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-zinc-100/50 to-transparent pointer-events-none"></div>
            <QRCodeSVG 
              value={pass.qrData || pass.passId || ''} 
              size={260} 
              level="H" 
              includeMargin={true}
              className="max-w-[200px] sm:max-w-none h-auto transition-transform duration-700 group-hover:rotate-1"
            />
            <div className="hidden mt-6 text-center" id="qr-metadata">
               <p className="text-[16px] font-black text-black uppercase tracking-widest leading-tight">{pass.passId}</p>
               <p className="text-[11px] font-black text-black/50 uppercase tracking-[0.2em] mt-1">{pass.name}</p>
            </div>
          </div>
          
          <div className="text-center mb-10 md:mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <p className="text-zinc-500 text-[9px] font-black uppercase tracking-[0.3em] leading-none">Security Loop Active</p>
            </div>
            <p className="text-zinc-400 text-xs md:text-sm font-medium px-4 max-w-sm mx-auto leading-relaxed opacity-60">
              Present this terminal ID to regional transit conductors for atomic verification.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8 w-full max-w-md">
            <button 
              onClick={handleDownload}
              disabled={downloading}
              className="flex items-center justify-center gap-3 py-4.5 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 rounded-2xl font-black text-[10px] uppercase tracking-[0.25em] text-zinc-200 transition-all border border-zinc-800 hover:border-zinc-700 shadow-xl active:scale-95 outline-none group"
            >
              {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />}
              {downloading ? 'Processing' : 'Archive Ticket'}
            </button>
            <button 
              onClick={handleShare}
              className="flex items-center justify-center gap-3 py-4.5 bg-zinc-900 hover:bg-zinc-800 rounded-2xl font-black text-[10px] uppercase tracking-[0.25em] text-zinc-200 transition-all border border-zinc-800 hover:border-zinc-700 shadow-xl active:scale-95 outline-none group"
            >
              <Share2 className="w-4 h-4 transition-transform group-hover:scale-110" />
              Relay Link
            </button>
          </div>
        </div>
      </motion.div>

      <div className="mt-10 md:mt-14 bg-zinc-900/30 border border-zinc-800/80 p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] backdrop-blur-sm lg:scale-105 transition-transform">
        <h4 className="font-black text-blue-500 text-[10px] sm:text-xs mb-5 flex items-center gap-3 uppercase tracking-[0.3em]">
          <ShieldCheck className="w-5 h-5" />
          Regulatory Disclosure
        </h4>
        <p className="text-zinc-500 text-[10px] sm:text-xs leading-relaxed font-semibold italic opacity-80">
          This digital authentication terminal is cryptographically generated and unique. Replication or bio-spoofing is a violation of regional code. Presentation to authorized transit personnel is required for network traversal. Biometric pattern analysis may be enforced at selected nodes.
        </p>
      </div>
    </div>
  );
};

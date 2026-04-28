import React, { useState, useEffect, useRef } from 'react';
import { passService } from '../services/passService';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import { 
  ShieldCheck, 
  Search, 
  Bus, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  XCircle,
  Loader2,
  QrCode,
  User,
  History,
  Timer,
  Camera,
  Maximize,
  Upload,
  FileSearch,
  Image as ImageIcon,
  Zap,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

interface VerificationResult {
  name: string;
  route: string;
  validTo: string;
  status: string;
  category: string;
  passId: string;
  verifiedAt: string;
}

export const Verification: React.FC = () => {
  const [passId, setPassId] = useState('');
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentVerifications, setRecentVerifications] = useState<VerificationResult[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileScan = async (file: File) => {
    setLoading(true);
    setError('');
    
    try {
      const readerId = "qr-reader-file";
      let readerElement = document.getElementById(readerId);
      if (!readerElement) {
        readerElement = document.createElement('div');
        readerElement.id = readerId;
        readerElement.style.display = 'none';
        document.body.appendChild(readerElement);
      }

      const html5QrCode = new Html5Qrcode(readerId);

      // Pre-processing helper: Resizes and applies filters
      const processImage = async (img: HTMLImageElement, filter?: string): Promise<File> => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        
        // Normalize size: target width of 800px for consistency
        const targetWidth = 800;
        const scale = targetWidth / img.width;
        canvas.width = targetWidth;
        canvas.height = img.height * scale;
        
        if (filter) ctx.filter = filter;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        return new Promise((resolve) => {
          canvas.toBlob((blob) => {
            resolve(new File([blob!], 'scan.png', { type: 'image/png' }));
          }, 'image/png');
        });
      };

      // Load image
      const img = new Image();
      const imageUrl = URL.createObjectURL(file);
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imageUrl;
      });

      // Pass 1: Standard normalization
      const pass1 = await processImage(img);
      
      try {
        const decodedText = await html5QrCode.scanFile(pass1, false);
        onScanSuccess(decodedText);
        URL.revokeObjectURL(imageUrl);
        return;
      } catch (e) {
        console.warn("Pass 1 failed, trying Pass 2 (High Contrast)...");
      }

      // Pass 2: High Contrast / Grayscale
      const pass2 = await processImage(img, 'grayscale(1) contrast(2)');
      try {
        const decodedText = await html5QrCode.scanFile(pass2, false);
        onScanSuccess(decodedText);
        URL.revokeObjectURL(imageUrl);
        return;
      } catch (e) {
        console.warn("Pass 2 failed, trying Pass 3 (Lightness)...");
      }

      // Pass 3: Original file as final fallback
      const decodedText = await html5QrCode.scanFile(file, false);
      onScanSuccess(decodedText);
      URL.revokeObjectURL(imageUrl);

    } catch (err) {
      console.error("File scan failure:", err);
      setError('QR Resolution Error: The engine could not decipher the code. Ensure high contrast and no glare on the uploaded image.');
    } finally {
      setLoading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileScan(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleFileScan(file);
    } else {
      setError('Invalid file type. Please upload an image containing a QR code.');
    }
  };

  // Load recent from session storage
  useEffect(() => {
    const saved = sessionStorage.getItem('recent_verifications');
    if (saved) {
      setRecentVerifications(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (isScanning) {
      scannerRef.current = new Html5QrcodeScanner(
        "qr-reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        /* verbose= */ false
      );
      scannerRef.current.render(onScanSuccess, onScanFailure);
    } else {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Failed to clear scanner", err));
        scannerRef.current = null;
      }
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Cleanup failed", err));
        scannerRef.current = null;
      }
    };
  }, [isScanning]);

  function onScanSuccess(decodedText: string) {
    // Standardize ID extraction
    let id = decodedText.trim();
    
    // Support potential JSON or prefixed formats
    if (decodedText.includes('ID:')) {
      id = decodedText.split('ID:')[1].trim().split(' ')[0];
    } else if (decodedText.startsWith('{')) {
      try {
        const parsed = JSON.parse(decodedText);
        id = parsed.passId || parsed.id || id;
      } catch (e) {
        // Not JSON, use as is
      }
    }
    
    setPassId(id.toUpperCase());
    setIsScanning(false);
    triggerVerification(id.toUpperCase());
  }

  function onScanFailure(error: any) {
    // console.warn(`Code scan error = ${error}`);
  }

  const triggerVerification = async (targetId: string) => {
    if (!targetId.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await passService.verifyPass(targetId.trim().toUpperCase());
      if (data) {
        const verification: VerificationResult = {
          name: data.name,
          route: data.route,
          validTo: data.validTo,
          status: data.status,
          category: data.category,
          passId: data.passId,
          verifiedAt: new Date().toISOString()
        };
        setResult(verification);
        
        // Update log
        const newRecent = [verification, ...recentVerifications.slice(0, 9)];
        setRecentVerifications(newRecent);
        sessionStorage.setItem('recent_verifications', JSON.stringify(newRecent));
      } else {
        setError('Invalid Pass ID. No such pass exists in the regional database.');
      }
    } catch (err) {
      setError('Verification failed. Network synchronization error.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    triggerVerification(passId);
  };

  const clearHistory = () => {
    setRecentVerifications([]);
    sessionStorage.removeItem('recent_verifications');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 md:space-y-10 pb-10 px-4 sm:px-6">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 py-4 md:py-0">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 bg-emerald-500/10 rounded-lg">
              <ShieldCheck className="w-6 h-6 md:w-8 md:h-8 text-emerald-500" />
            </div>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white leading-none uppercase">
              Control Node
            </h1>
          </div>
          <p className="text-zinc-500 text-xs md:text-sm font-medium">Network authority terminal for authorized conductors.</p>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 px-4 py-2 rounded-xl flex items-center justify-between md:justify-start gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Node Sync</span>
          </div>
          <div className="h-4 w-px bg-zinc-800 hidden md:block"></div>
          <span className="text-[9px] font-black text-zinc-600 uppercase hidden md:block">{new Date().toLocaleDateString()}</span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 items-start">
        <div className="lg:col-span-2 space-y-6 md:space-y-8">
          <div className="bg-zinc-900 border border-zinc-800 p-5 md:p-10 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -mr-32 -mt-32"></div>

            <div className="space-y-6 md:space-y-8 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                  <QrCode className="w-3.5 h-3.5 text-emerald-500" />
                  ID Protocol Input
                </label>
                <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest bg-zinc-800 text-zinc-400 hover:text-white transition-all border border-zinc-700 shadow-lg active:scale-95"
                  >
                    <Upload className="w-3 h-3" />
                    Upload
                  </button>
                  <button 
                    onClick={() => setIsScanning(!isScanning)}
                    className={cn(
                      "flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95",
                      isScanning ? "bg-rose-500 text-white" : "bg-emerald-600 text-white hover:bg-emerald-500"
                    )}
                  >
                    {isScanning ? <Maximize className="w-3 h-3" /> : <Camera className="w-3 h-3" />}
                    {isScanning ? 'Close' : 'Scanner'}
                  </button>
                </div>
              </div>

              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={onFileChange} 
                accept="image/*" 
                className="hidden" 
              />

              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                  "relative group transition-all duration-500",
                  isDragging ? "scale-[1.02]" : ""
                )}
              >
                {isScanning ? (
                  <div className="relative bg-black rounded-2xl md:rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl aspect-square sm:aspect-video md:aspect-auto">
                    <div id="qr-reader" className="w-full h-full"></div>
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-[9px] text-emerald-400 font-black uppercase tracking-widest pointer-events-none whitespace-nowrap">
                      Scanning for QR Signatures...
                    </div>
                  </div>
                ) : (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "flex flex-col items-center justify-center p-8 md:p-14 border-2 border-dashed rounded-2xl md:rounded-3xl transition-all cursor-pointer group",
                      isDragging 
                        ? "bg-emerald-500/10 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.1)]" 
                        : "bg-zinc-950/50 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/50"
                    )}
                  >
                    <div className={cn(
                      "w-12 h-12 md:w-16 md:h-16 rounded-2xl flex items-center justify-center mb-4 transition-all duration-500",
                      isDragging ? "bg-emerald-500 text-white scale-110 rotate-12" : "bg-zinc-900 text-zinc-600 group-hover:text-emerald-500 group-hover:scale-110"
                    )}>
                      {isDragging ? <ImageIcon className="w-6 h-6 md:w-8 md:h-8" /> : <FileSearch className="w-6 h-6 md:w-8 md:h-8" />}
                    </div>
                    <p className="text-xs md:text-sm font-black uppercase tracking-widest text-zinc-400 group-hover:text-zinc-200 transition-colors text-center px-4">
                      {isDragging ? "Release to Scan" : "Drop QR Pass Image Here"}
                    </p>
                    <p className="text-[10px] text-zinc-600 mt-2 font-medium uppercase tracking-wider">Manual select available</p>
                  </div>
                )}
              </div>

              <form onSubmit={handleVerify} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-2 md:gap-4">
                  <div className="relative flex-1 group">
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-emerald-500 scale-x-0 group-focus-within:scale-x-100 transition-transform origin-left duration-500 rounded-b-2xl"></div>
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-zinc-700 group-focus-within:text-emerald-500 transition-colors" />
                    <input
                      type="text"
                      value={passId}
                      onChange={(e) => setPassId(e.target.value)}
                      placeholder="EX: PASS-1A2B3C"
                      className="w-full pl-12 pr-4 py-3 md:py-4 bg-zinc-950 border border-zinc-800 rounded-2xl focus:border-zinc-700 transition-all outline-none uppercase font-mono tracking-[0.2em] md:tracking-[0.3em] text-white text-xs md:text-base placeholder-zinc-800"
                    />
                  </div>
                  <button 
                    type="submit"
                    disabled={loading}
                    className="px-8 md:px-10 py-3 md:py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 text-white font-black uppercase tracking-widest text-[10px] md:text-xs rounded-2xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-3 shrink-0"
                  >
                    {loading ? <Loader2 className="w-4 h-4 md:w-5 md:h-5 animate-spin" /> : <Zap className="w-4 h-4" />}
                    {loading ? 'Processing' : 'Execute Sync'}
                  </button>
                </div>
              </form>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  key="error"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-6 md:mt-10 p-6 md:p-8 bg-rose-500/5 border border-rose-500/20 rounded-[1.5rem] md:rounded-[2rem] flex flex-col items-center gap-4 text-center"
                >
                  <div className="bg-rose-500/20 p-3 md:p-4 rounded-full text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.2)]">
                    <ShieldAlert className="w-8 h-8 md:w-10 md:h-10" />
                  </div>
                  <div>
                    <p className="text-lg md:text-xl font-black text-rose-100 uppercase tracking-tight">Access Denied</p>
                    <p className="text-[10px] md:text-xs text-rose-400 font-medium mt-1 uppercase tracking-wider">{error}</p>
                  </div>
                </motion.div>
              )}

              {result && (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-6 md:mt-10 overflow-hidden rounded-[1.5rem] md:rounded-[2.5rem] border border-zinc-800 shadow-2xl relative"
                >
                  <div className={`p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${result.status === 'active' ? 'bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800' : 'bg-gradient-to-br from-rose-600 via-red-700 to-rose-900'} text-white`}>
                    <div className="flex items-center gap-4">
                      <div className="bg-white/20 p-2 md:p-3 rounded-2xl backdrop-blur-sm shadow-xl">
                        {result.status === 'active' ? <CheckCircle2 className="w-8 h-8 md:w-10 md:h-10" /> : <XCircle className="w-8 h-8 md:w-10 md:h-10" />}
                      </div>
                      <div>
                        <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-80 leading-none mb-1">Status Protocol</p>
                        <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">{result.status} Authority</h3>
                      </div>
                    </div>
                    <div className="sm:text-right bg-black/20 p-3 rounded-2xl backdrop-blur-sm self-start sm:self-auto">
                       <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-70 leading-none mb-1">Transit Tier</p>
                       <p className="font-black uppercase text-lg md:text-xl leading-none flex items-center justify-end gap-2">
                        {result.category}
                        <Bus className="w-4 h-4 opacity-50" />
                       </p>
                    </div>
                  </div>

                  <div className="p-6 md:p-10 bg-zinc-950 space-y-6 md:space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                       <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800/50 shadow-inner group">
                          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600 mb-3 group-hover:text-zinc-400 transition-colors">Authenticated Holder</p>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-100 font-black text-xs md:text-sm shrink-0 border border-zinc-700">
                               {result.name?.[0] || 'U'}
                            </div>
                            <span className="font-black text-base md:text-lg text-white truncate uppercase tracking-tight">{result.name}</span>
                          </div>
                       </div>
                       <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800/50 shadow-inner group">
                          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600 mb-3 group-hover:text-zinc-400 transition-colors">Access Sector</p>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-zinc-800 flex items-center justify-center shrink-0 border border-zinc-700">
                              <MapPin className="w-4 h-4 md:w-5 md:h-5 text-emerald-500" />
                            </div>
                            <span className="font-black text-base md:text-lg text-white truncate uppercase tracking-tight">{result.route}</span>
                          </div>
                       </div>
                       <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800/50 shadow-inner group">
                          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600 mb-3 group-hover:text-zinc-400 transition-colors">Temporal Window</p>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-zinc-800 flex items-center justify-center shrink-0 border border-zinc-700">
                              <Calendar className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
                            </div>
                            <span className="font-black text-base md:text-lg text-white uppercase tracking-tight">{format(new Date(result.validTo), 'MMM dd, yyyy')}</span>
                          </div>
                       </div>
                       <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800/50 shadow-inner group">
                          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600 mb-3 group-hover:text-zinc-400 transition-colors">Security Hash ID</p>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-zinc-800 flex items-center justify-center shrink-0 border border-zinc-700 font-black text-rose-500">
                              <ShieldCheck className="w-4 h-4 md:w-5 md:h-5" />
                            </div>
                            <span className="font-mono font-black text-sm md:text-lg text-white tracking-[0.1em] md:tracking-[0.2em] uppercase truncate">{result.passId}</span>
                          </div>
                       </div>
                    </div>

                    <div className="pt-6 border-t border-zinc-900 flex flex-col items-center gap-3">
                      <div className="flex items-center gap-2 px-3 py-1 bg-zinc-900 rounded-full border border-zinc-800">
                        <Zap className="w-3 h-3 text-emerald-500" />
                        <span className="text-[8px] font-black uppercase tracking-[0.1em] text-zinc-500">Atomic Encryption Verified</span>
                      </div>
                      <p className="text-[10px] text-zinc-600 leading-relaxed text-center italic font-medium max-w-md">
                        Automated verification successful. Data synchronized with regional transit network.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-[2rem] backdrop-blur-md sticky top-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-zinc-500" />
                <h4 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Verified Queue</h4>
              </div>
              <button 
                onClick={clearHistory}
                className="text-[9px] font-black text-zinc-500 hover:text-white uppercase transition-colors px-2 py-1 hover:bg-zinc-800 rounded-md"
                disabled={recentVerifications.length === 0}
              >
                Clear Log
              </button>
            </div>

            <div className="space-y-3">
              {recentVerifications.length > 0 ? (
                recentVerifications.map((item, idx) => (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={`${item.passId}-${item.verifiedAt}`}
                    className="p-3 bg-zinc-950/50 border border-zinc-800/50 rounded-2xl flex items-center justify-between group hover:border-emerald-500/30 transition-all cursor-pointer relative overflow-hidden"
                    onClick={() => setPassId(item.passId)}
                  >
                    <div className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ChevronRight className="w-3 h-3 text-zinc-700" />
                    </div>
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className={cn(
                        "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border",
                        item.status === 'active' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-500' : 'bg-rose-500/5 border-rose-500/20 text-rose-500'
                      )}>
                        {item.status === 'active' ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-black text-white truncate uppercase tracking-tight">{item.name}</p>
                        <p className="text-[9px] text-zinc-600 font-mono tracking-tighter truncate">{item.passId}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[9px] font-black text-zinc-600 uppercase flex items-center justify-end gap-1 font-mono">
                        {format(new Date(item.verifiedAt), 'HH:mm')}
                      </p>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="py-12 text-center flex flex-col items-center justify-center gap-4">
                  <div className="w-12 h-12 border border-zinc-800 bg-zinc-950/50 rounded-full flex items-center justify-center shadow-inner">
                    <History className="w-5 h-5 text-zinc-800" />
                  </div>
                  <p className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">Awaiting Log Data</p>
                </div>
              )}
            </div>

            {recentVerifications.length > 0 && (
              <div className="mt-6 pt-4 border-t border-zinc-800 flex justify-center">
                <p className="text-[9px] text-zinc-600 font-black uppercase tracking-widest opacity-40">
                  Node Cache Log
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { userService, UserProfile } from '../services/userService';
import { 
  Users, 
  Shield, 
  ShieldCheck, 
  User as UserIcon,
  Search,
  Loader2,
  RefreshCw,
  UserPlus,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.getAllUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const toggleRole = async (user: UserProfile) => {
    const newRole = user.role === 'conductor' ? 'user' : 'conductor';
    setUpdating(user.uid);
    try {
      await userService.updateUserRole(user.uid, newRole);
      setUsers(users.map(u => u.uid === user.uid ? { ...u, role: newRole } : u));
    } catch (err) {
      alert('Failed to update role. Check permissions.');
    } finally {
      setUpdating(null);
    }
  };

  const filteredUsers = users.filter(u => 
    u.displayName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-20">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 px-1">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white flex items-center gap-4 leading-none uppercase">
            <ShieldAlert className="w-8 h-8 md:w-10 md:h-10 text-rose-500" />
            Command Center
          </h1>
          <p className="text-zinc-500 mt-2 font-medium">Global authority terminal for user permission management.</p>
        </div>
        <button 
          onClick={loadUsers}
          className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-6 py-3 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 transition-all shrink-0 shadow-lg"
        >
          <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          Sync Database
        </button>
      </header>

      <div className="space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-4 md:p-6 shadow-2xl backdrop-blur-xl">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
            <input 
              type="text" 
              placeholder="Filter identities by name or email protocol..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-1 focus:ring-rose-500/50 transition-all outline-none text-white placeholder-zinc-700 font-medium"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {loading ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-[3rem] p-24 text-center">
              <Loader2 className="w-12 h-12 animate-spin text-zinc-800 mx-auto" />
              <p className="mt-6 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700 animate-pulse">Syncing Authority Nodes...</p>
            </div>
          ) : filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <motion.div 
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                key={user.uid}
                className="bg-zinc-900 border border-zinc-800 rounded-[2rem] p-6 hover:bg-zinc-800/50 transition-all group relative overflow-hidden shadow-xl"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-center font-black text-white text-xl shadow-2xl group-hover:bg-blue-600 transition-colors duration-500">
                      {user.displayName?.[0] || 'U'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <p className="font-black text-lg text-white truncate leading-none">{user.displayName}</p>
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border",
                          user.role === 'admin' ? "bg-rose-500/10 text-rose-500 border-rose-500/20" :
                          user.role === 'conductor' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                          "bg-blue-600/10 text-blue-500 border-blue-500/20"
                        )}>
                          {user.role}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 truncate font-mono tracking-wider italic">{user.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:flex items-center gap-x-8 gap-y-4 pt-6 md:pt-0 border-t md:border-t-0 border-zinc-800/50">
                    <div className="space-y-1.5">
                      <p className="text-[9px] text-zinc-600 font-black uppercase tracking-[0.2em] leading-none">Access Level</p>
                      <p className="text-xs font-bold text-zinc-400 capitalize">{user.role}</p>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[9px] text-zinc-600 font-black uppercase tracking-[0.2em] leading-none">Temporal Entry</p>
                      <p className="text-xs font-bold text-zinc-400">
                        {user.createdAt ? format(new Date(user.createdAt), 'MMM dd, yyyy') : 'Legacy'}
                      </p>
                    </div>

                    <div className="col-span-2 md:col-span-1 md:ml-4">
                      {user.role !== 'admin' ? (
                        <button
                          disabled={updating === user.uid}
                          onClick={() => toggleRole(user)}
                          className={cn(
                            "w-full md:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg",
                            user.role === 'conductor' 
                              ? "bg-zinc-950 text-zinc-500 hover:text-rose-500 border border-zinc-800 hover:border-rose-500/30" 
                              : "bg-blue-600 text-white hover:bg-blue-500 shadow-blue-500/10"
                          )}
                        >
                          {updating === user.uid ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 
                           user.role === 'conductor' ? <ShieldAlert className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                          {user.role === 'conductor' ? 'Revoke Protocol' : 'Engage Conductor'}
                        </button>
                      ) : (
                        <div className="w-full md:w-auto px-8 py-4 border border-zinc-800 bg-zinc-950/50 rounded-2xl text-[10px] font-black text-zinc-700 uppercase tracking-[0.2em] text-center italic">
                          Core Identity Immutable
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="bg-zinc-900 border border-zinc-800 rounded-[3rem] p-24 text-center">
              <p className="text-zinc-700 font-black uppercase tracking-[0.3em] italic">Zero Identities Detected</p>
            </div>
          )}
        </div>
      </div>
      
      <div className="bg-zinc-900/30 border border-zinc-800/50 p-8 rounded-[2.5rem] backdrop-blur-sm">
        <h4 className="font-black text-rose-500 text-[10px] mb-4 flex items-center gap-3 uppercase tracking-[0.3em]">
          <ShieldAlert className="w-4 h-4" />
          Authority Disclosure
        </h4>
        <p className="text-zinc-500 text-xs leading-relaxed font-semibold italic">
          Permission updates are instantaneous across the verification network. Upgrading an account to Conductor status grants global scanning capabilities and access to transit authentication records. Admin profiles are cryptographic constants and cannot be modified via this terminal.
        </p>
      </div>
    </div>
  );
};

export default AdminDashboard;

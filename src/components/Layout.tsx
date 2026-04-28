import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { 
  Bus, 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  ShieldCheck, 
  LogOut,
  User as UserIcon,
  Menu,
  X,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, isConductor, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const closeMenu = () => setIsMenuOpen(false);

  if (!user) return <>{children}</>;

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Apply Pass', path: '/apply', icon: PlusCircle },
    { name: 'Pass History', path: '/history', icon: History },
  ];

  if (isConductor) {
    navItems.push({ name: 'Verify Pass', path: '/verify', icon: ShieldCheck });
  }

  if (isAdmin) {
    navItems.push({ name: 'Admin Control', path: '/admin', icon: ShieldAlert });
  }

  const SidebarContent = ({ className }: { className?: string }) => (
    <div className={cn("flex flex-col h-full bg-zinc-950/50 backdrop-blur-xl", className)}>
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.4)]">
            <Bus className="w-5 h-5 text-white" />
          </div>
          <div className="w-24 h-4 bg-zinc-800 rounded animate-pulse" /> {/* Placeholder for the blurred app name in screenshot */}
        </div>
        <button onClick={closeMenu} className="md:hidden text-zinc-500 hover:text-white p-1">
          <X className="w-6 h-6" />
        </button>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={closeMenu}
              className={cn(
                "flex items-center gap-4 px-4 py-3.5 text-sm font-bold transition-all duration-200 rounded-xl group",
                isActive 
                  ? "bg-blue-600/15 text-blue-400 shadow-[inset_0_0_20px_rgba(37,99,235,0.05)] border border-blue-500/10" 
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50"
              )}
            >
              <Icon className={cn("w-5 h-5 transition-colors", isActive ? "text-blue-500" : "text-zinc-500 group-hover:text-zinc-400")} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 flex flex-col gap-4 mb-2">
        <div className="bg-zinc-900/50 p-5 rounded-[1.5rem] border border-zinc-800/50 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-blue-600 flex items-center justify-center font-black text-white text-xs shrink-0 shadow-lg shadow-blue-500/20">
              {profile?.displayName?.[0] || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-black truncate text-white leading-none mb-1.5">{profile?.displayName || 'User'}</p>
              <p className="text-[9px] text-zinc-500 uppercase tracking-[0.2em] font-black truncate">
                {profile?.role === 'user' ? 'PASS HOLDER' : profile?.role === 'conductor' ? 'NETWORK CONDUCTOR' : 'SYSTEM ADMIN'}
              </p>
            </div>
          </div>
        </div>
        
        <button
          onClick={() => { handleLogout(); closeMenu(); }}
          className="flex items-center gap-3 px-6 py-3 text-[11px] font-black uppercase tracking-widest text-zinc-600 hover:text-rose-500 transition-colors group"
        >
          <LogOut className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row">
      {/* Mobile Navbar */}
      <header className="md:hidden sticky top-0 z-50 bg-zinc-900/80 backdrop-blur-xl border-b border-zinc-800/50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.4)]">
            <Bus className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">SmartPass</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white text-[10px]">
             {profile?.displayName?.[0] || 'U'}
          </div>
          <button onClick={() => setIsMenuOpen(true)} className="text-zinc-400 hover:text-white p-1">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 lg:w-80 bg-zinc-900/40 border-r border-zinc-800/50 flex-col sticky top-0 h-screen shrink-0 backdrop-blur-xl transition-all duration-300">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMenu}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] md:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-[300px] max-w-[85vw] bg-zinc-900 border-r border-zinc-800 z-[70] md:hidden h-full flex flex-col shadow-2xl shadow-blue-500/10"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 lg:p-12 overflow-x-hidden min-h-screen">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="max-w-7xl mx-auto h-full flex flex-col"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
};

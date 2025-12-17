import React from 'react';
import { Globe, ShieldCheck, Menu } from 'lucide-react';
import { Theme } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  theme: Theme;
  onOpenSettings: () => void;
  username: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, theme, onOpenSettings, username }) => {
  return (
    // We apply the 'dark' class conditionally to the outer div or ensure App handles it on the body
    <div className={`min-h-screen flex flex-col font-sans selection:bg-indigo-100 dark:selection:bg-indigo-900 transition-colors duration-300 ${theme === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-none">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 dark:text-white tracking-tight leading-none">Nexus</h1>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Search Agent</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-800 text-xs font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{username}</span>
             </div>
             
             <button 
               onClick={onOpenSettings}
               className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
               aria-label="Settings"
             >
               <Menu className="w-5 h-5" />
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {children}
      </main>

    </div>
  );
};

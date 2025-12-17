import React from 'react';
import { X, Moon, Sun, Trash2, Bot, Sparkles, Brain, Zap, Gauge } from 'lucide-react';
import { Theme, BotIcon } from '../types';

interface SettingsMenuProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  botIcon: BotIcon;
  setBotIcon: (i: BotIcon) => void;
  onClearChat: () => void;
  username: string;
  fastMode: boolean;
  setFastMode: (enabled: boolean) => void;
}

export const SettingsMenu: React.FC<SettingsMenuProps> = ({
  isOpen,
  onClose,
  theme,
  setTheme,
  botIcon,
  setBotIcon,
  onClearChat,
  username,
  fastMode,
  setFastMode
}) => {
  if (!isOpen) return null;

  const icons: { id: BotIcon; icon: React.ReactNode; label: string }[] = [
    { id: 'bot', icon: <Bot className="w-5 h-5" />, label: 'Classic' },
    { id: 'brain', icon: <Brain className="w-5 h-5" />, label: 'Neural' },
    { id: 'sparkles', icon: <Sparkles className="w-5 h-5" />, label: 'Magic' },
    { id: 'zap', icon: <Zap className="w-5 h-5" />, label: 'Fast' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className="relative w-80 bg-white dark:bg-slate-900 h-full shadow-2xl p-6 flex flex-col border-l border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Settings</h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-8 flex-1">
          
          {/* User Profile */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
             <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1 block">Current Alias</span>
             <div className="font-mono text-indigo-600 dark:text-indigo-400 font-medium truncate">
                {username || 'Anonymous'}
             </div>
          </div>

          {/* Model Config */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Model Mode</h3>
            <button
               onClick={() => setFastMode(!fastMode)}
               className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                 fastMode 
                   ? 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800' 
                   : 'bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700'
               }`}
            >
               <div className="flex items-center gap-3">
                 <div className={`p-2 rounded-lg ${fastMode ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'}`}>
                   <Gauge className="w-4 h-4" />
                 </div>
                 <div className="text-left">
                   <div className={`text-sm font-medium ${fastMode ? 'text-amber-900 dark:text-amber-100' : 'text-slate-700 dark:text-slate-200'}`}>Fast Response</div>
                   <div className="text-[10px] text-slate-400">Low latency (Lite Model)</div>
                 </div>
               </div>
               <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${fastMode ? 'border-amber-500 bg-amber-500' : 'border-slate-300'}`}>
                  {fastMode && <div className="w-2 h-2 rounded-full bg-white" />}
               </div>
            </button>
          </div>

          {/* Theme Toggle */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Appearance</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setTheme('light')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                  theme === 'light'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-900/20 dark:border-indigo-800 dark:text-indigo-400'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span className="text-sm font-medium">Light</span>
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                  theme === 'dark'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-900/20 dark:border-indigo-800 dark:text-indigo-400'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span className="text-sm font-medium">Dark</span>
              </button>
            </div>
          </div>

          {/* Icon Selector */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Agent Avatar</h3>
            <div className="grid grid-cols-4 gap-2">
              {icons.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setBotIcon(item.id)}
                  className={`flex flex-col items-center gap-2 p-2 rounded-xl border transition-all ${
                    botIcon === item.id
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400'
                      : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300 dark:bg-slate-800 dark:border-slate-700 dark:hover:border-slate-600'
                  }`}
                >
                  {item.icon}
                  <span className="text-[10px] font-medium">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Danger Zone */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Session</h3>
            <button
              onClick={() => {
                if (window.confirm("Are you sure you want to clear the chat history?")) {
                    onClearChat();
                    onClose();
                }
              }}
              className="w-full flex items-center justify-start gap-3 p-3 text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/10 dark:hover:bg-red-900/20 rounded-xl transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span className="text-sm font-medium">Clear Chat History</span>
            </button>
          </div>
        </div>
        
        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
             <p className="text-[10px] text-slate-400">Nexus Agent v2.5.0</p>
        </div>
      </div>
    </div>
  );
};

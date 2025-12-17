import React, { useState } from 'react';
import { Globe, Fingerprint, ChevronRight, Loader2, Shield } from 'lucide-react';

interface AuthScreenProps {
  onLogin: (username: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [checked, setChecked] = useState(false);

  const handleVerify = () => {
    if (!username.trim() || !checked) return;
    
    setVerifying(true);
    // Simulate verification delay
    setTimeout(() => {
      onLogin(username);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 dark:bg-slate-950 font-sans transition-colors duration-500">
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-slate-800 relative overflow-hidden">
        
        {/* Ambient Glow */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-emerald-500 to-indigo-500"></div>
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-6 shadow-inner border border-slate-100 dark:border-slate-700">
            <Globe className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">
            Nexus Access
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-center mb-8 text-sm">
            Anonymous secure research environment. <br/> Verify identity to proceed.
          </p>

          <div className="w-full space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2 ml-1">
                Alias / Codename
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter anonymous ID..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              />
            </div>

            <div 
              onClick={() => setChecked(!checked)}
              className={`cursor-pointer rounded-xl border p-4 flex items-center gap-4 transition-all duration-200 ${
                checked 
                  ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800' 
                  : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:border-slate-700 dark:hover:border-slate-600'
              }`}
            >
               <div className={`w-6 h-6 rounded border flex items-center justify-center transition-colors ${
                 checked 
                   ? 'bg-emerald-500 border-emerald-500' 
                   : 'bg-white border-slate-300 dark:bg-slate-800 dark:border-slate-600'
               }`}>
                 {checked && <Shield className="w-3.5 h-3.5 text-white" />}
               </div>
               <div className="flex-1">
                 <p className={`text-sm font-medium ${checked ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>
                   System Integrity Check
                 </p>
                 <p className="text-[10px] text-slate-400">Verify you are not a robot</p>
               </div>
               <Fingerprint className={`w-5 h-5 ${checked ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'}`} />
            </div>

            <button
              onClick={handleVerify}
              disabled={!username.trim() || !checked || verifying}
              className={`w-full py-3.5 rounded-xl font-medium flex items-center justify-center gap-2 transition-all shadow-lg ${
                !username.trim() || !checked || verifying
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600 shadow-none'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:scale-[1.02] shadow-indigo-500/25'
              }`}
            >
              {verifying ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Verifying Encrypted Session...</span>
                </>
              ) : (
                <>
                  <span>Establish Connection</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
          
          <div className="mt-8 text-center">
            <p className="text-[10px] text-slate-400 dark:text-slate-600 uppercase tracking-widest font-semibold">
              Powered by Nexus Team
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { useAppStore } from '../state/Store';
import { AlertTriangle, Bell, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeSnoozeIntent } from '../services/geminiService';

export function MedLoop() {
  const { medLoopActive, dismissMedLoop, logAction } = useAppStore();
  const [stage, setStage] = useState(0);
  const [snoozeReason, setSnoozeReason] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiFeedback, setAiFeedback] = useState('');
  const [startTime, setStartTime] = useState<number>(0);

  useEffect(() => {
    let interval: any;
    if (medLoopActive) {
      setStage(0);
      setStartTime(Date.now());
      interval = setInterval(() => {
        setStage((s) => Math.min(s + 1, 3));
      }, 5000); // 5 seconds mapped to "5 minutes" for demo
    }
    return () => clearInterval(interval);
  }, [medLoopActive]);

  const handleIntentSnooze = async () => {
    if (!snoozeReason.trim()) return;
    setIsAnalyzing(true);
    
    try {
      const suggestion = await analyzeSnoozeIntent(snoozeReason);
      setAiFeedback(suggestion);
      const rt = Math.round((Date.now() - startTime) / 1000);
      logAction('med-loop', 'Snooze', `Intent: ${snoozeReason} | AI Response: ${suggestion}`, rt);
      
      setTimeout(() => {
          setIsAnalyzing(false);
          setAiFeedback('');
          setSnoozeReason('');
          dismissMedLoop();
      }, 3500); // Give user 3.5 seconds to read feedback before dismissing
    } catch (e) {
      logAction('med-loop', 'Snooze', `Intent: ${snoozeReason} | AI Fallback`);
      setIsAnalyzing(false);
      dismissMedLoop();
    }
  };

  if (!medLoopActive) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/90 backdrop-blur-md p-4 transition-all"
      >
        <motion.div 
          initial={{ scale: 0.95, y: 10 }}
          animate={{ scale: 1, y: 0 }}
          className="w-full max-w-sm rounded-[32px] bg-white dark:bg-slate-900 p-6 shadow-2xl relative overflow-hidden"
        >
          {/* Faux System Overlay Header */}
          <div className="absolute top-0 left-0 w-full bg-rose-500 dark:bg-rose-600 py-1.5 flex items-center justify-center gap-1.5 shadow-sm">
            <ShieldAlert className="w-3.5 h-3.5 text-white" />
            <span className="text-[10px] font-bold text-white tracking-widest uppercase">System_Alert_Window (Native)</span>
          </div>

          <div className="mt-8 text-center flex flex-col items-center">
            <div className="h-20 w-20 mb-5 flex items-center justify-center rounded-full bg-rose-50 dark:bg-rose-500/10 border-[6px] border-rose-100/50 dark:border-rose-500/20">
              {stage === 0 ? <Bell className="h-8 w-8 text-rose-500 animate-[bounce_2s_infinite]" /> : <AlertTriangle className="h-8 w-8 text-rose-600 dark:text-rose-500 animate-pulse" />}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 tracking-tight leading-tight">
              {stage === 0 ? 'Did you have dinner?' : 'Take Your Medicine!'}
            </h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-slate-400 font-medium">
              {stage === 0 
                ? 'Phase 1: Pending Confirmation'
                : `Continuous alarm bypassing Silent Mode active!`}
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3">
            {stage > 0 ? (
              <button
                onClick={() => {
                  const rt = Math.round((Date.now() - startTime) / 1000);
                  logAction('med-loop', 'Done', 'Acknowledged escalating alarm', rt);
                  dismissMedLoop();
                }}
                className="flex items-center justify-center gap-2 rounded-2xl bg-gray-900 dark:bg-slate-100 py-4 font-semibold text-white dark:text-gray-900 transition-transform active:scale-[0.98] hover:bg-gray-800 dark:hover:bg-slate-200"
              >
                <CheckCircle2 className="h-5 w-5" />
                Medication Taken
              </button>
            ) : (
              <button
                onClick={() => setStage(1)}
                className="flex items-center justify-center gap-2 rounded-2xl bg-gray-900 dark:bg-slate-100 py-4 font-semibold text-white dark:text-gray-900 transition-transform active:scale-[0.98] hover:bg-gray-800 dark:hover:bg-slate-200"
              >
                <CheckCircle2 className="h-5 w-5" />
                Yes, I ate
              </button>
            )}

            <div className="mt-2 p-4 bg-gray-50 dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 flex flex-col gap-2">
               <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Intention-Based Snooze</span>
               
               {aiFeedback ? (
                 <motion.div 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-1 p-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 text-sm font-medium rounded-xl border border-emerald-100 dark:border-emerald-500/20 flex items-start gap-2 shadow-sm"
                 >
                   <Sparkles className="w-4 h-4 mt-0.5 shrink-0 text-emerald-500 dark:text-emerald-400" />
                   {aiFeedback}
                 </motion.div>
               ) : (
                 <>
                   <input 
                     autoFocus
                     type="text" 
                     value={snoozeReason}
                     onChange={e => setSnoozeReason(e.target.value)}
                     disabled={isAnalyzing}
                     placeholder="e.g. 'I'm in a meeting til 10'"
                     className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                   />
                   <button
                      onClick={handleIntentSnooze}
                      disabled={!snoozeReason.trim() || isAnalyzing}
                      className="w-full mt-1 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-200 font-medium py-2 rounded-xl text-sm hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-50"
                   >
                     {isAnalyzing ? 'Gemini Analyzing Context...' : 'Snooze'}
                   </button>
                 </>
               )}
            </div>
            
            {stage === 0 && (
                <button
                  onClick={() => {
                    dismissMedLoop();
                  }}
                  className="mt-2 text-[10px] text-gray-400 dark:text-slate-500 font-medium hover:text-gray-600 dark:hover:text-slate-400 underline underline-offset-2"
                >
                  Bypass (Debug)
                </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

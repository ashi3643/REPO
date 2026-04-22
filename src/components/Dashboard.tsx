import React, { useEffect, useState, useMemo } from 'react';
import { useAppStore } from '../state/Store';
import { ChatInput } from './ChatInput';
import { getLearningLoopSuggestion } from '../services/geminiService';
import { Brain, CheckCircle2, Circle, Clock, Moon, Settings, Zap, ChevronDown, ListFilter, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Footer } from './Footer';

export function Dashboard() {
  const { tasks, logs, sleepMetrics, simulateMedLoop, dismissMedLoop, toggleSleepTracking, isTrackingSleep, logAction } = useAppStore();
  const [learningSuggestion, setLearningSuggestion] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('All');
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');
  const [actionToConfirm, setActionToConfirm] = useState<{ taskId: string, action: 'Done' | 'Snooze', taskTitle: string } | null>(null);

  const confirmPendingAction = () => {
    if (actionToConfirm) {
      logAction(actionToConfirm.taskId, actionToConfirm.action);
      setActionToConfirm(null);
    }
  };

  // Call the learning loop to analyze patterns
  useEffect(() => {
    if (tasks.length > 0 || logs.length > 0) {
      getLearningLoopSuggestion(logs, tasks).then(setLearningSuggestion);
    }
  }, [tasks, logs]);

  const priorityWeight = (p?: string) => {
    if (p === 'High') return 3;
    if (p === 'Medium') return 2;
    if (p === 'Low') return 1;
    return 2; // Default
  };

  const processedTasks = useMemo(() => {
    return tasks
      .filter(t => filterPriority === 'All' || t.priority === filterPriority || (!t.priority && filterPriority === 'Medium'))
      .sort((a, b) => {
        const weightA = priorityWeight(a.priority);
        const weightB = priorityWeight(b.priority);
        if (weightA !== weightB) {
          return sortDirection === 'desc' ? weightB - weightA : weightA - weightB;
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [tasks, filterPriority, sortDirection]);

  const analyticsData = useMemo(() => {
    const counts = { Done: 0, Snooze: 0, Skip: 0 };
    logs.forEach(l => {
      if (l.action === 'Done') counts.Done++;
      if (l.action === 'Snooze') counts.Snooze++;
      if (l.action === 'Skip') counts.Skip++;
    });
    
    // Fallback data if perfectly 0 across the board just so the chart isn't empty on first load.
    const hasData = counts.Done > 0 || counts.Snooze > 0 || counts.Skip > 0;
    if (!hasData) {
      return [
        { name: 'Completed', count: 12, color: '#10b981' }, 
        { name: 'Snoozed', count: 4, color: '#f59e0b' },    
        { name: 'Skipped', count: 2, color: '#f43f5e' }    
      ];
    }
    
    return [
      { name: 'Completed', count: counts.Done, color: '#10b981' }, 
      { name: 'Snoozed', count: counts.Snooze, color: '#f59e0b' },    
      { name: 'Skipped', count: counts.Skip, color: '#f43f5e' }    
    ];
  }, [logs]);

  // Calculate dynamic widget data
  const widgetStats = useMemo(() => {
    const morningTasks = tasks.filter(t => t.task.toLowerCase().includes('morning'));
    const eveningTasks = tasks.filter(t => t.task.toLowerCase().includes('evening'));
    const examTask = tasks.find(t => t.task.toLowerCase().includes('exam'));
    
    let daysToExam = 12; // Static fallback
    if (examTask && examTask.date) {
      const examDate = new Date(examTask.date);
      const today = new Date();
      const diffTime = examDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > 0) daysToExam = diffDays;
    }

    const morningDone = morningTasks.length > 0 && morningTasks.every(t => t.status === 'Done');
    const eveningDone = eveningTasks.length > 0 && eveningTasks.every(t => t.status === 'Done');

    return {
      daysToExam,
      morningDone,
      eveningDone
    };
  }, [tasks]);

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-slate-900 px-6 py-4 pb-28 font-[-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Helvetica,Arial,sans-serif] transition-colors">

      {/* Flutter Home Widget (Mock) */}
      <div className="mb-6 flex flex-col items-center">
        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-2">Flutter Home Widget (Live Mock)</span>
        <div className="bg-gray-900 rounded-[32px] w-full max-w-[260px] aspect-square p-6 text-left flex flex-col justify-between shadow-2xl relative overflow-hidden ring-1 ring-white/10">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-white/5 rounded-full blur-3xl"></div>
          <div>
            <div className="flex items-center gap-2 mb-2 opacity-90">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
              <span className="text-white text-xs font-semibold uppercase tracking-wider">LifeOS</span>
            </div>
            <p className="text-white font-medium text-base leading-tight">Exam in {widgetStats.daysToExam} days.</p>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-400 font-medium">Morning</span>
              <span className="text-xs">{widgetStats.morningDone ? '✅' : '⏳'}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-400 font-medium">Evening</span>
              <span className="text-xs">{widgetStats.eveningDone ? '✅' : '⏳'}</span>
            </div>
            <button 
              onClick={() => logAction('widget-action', 'Done', 'Marked Taken directly from Home Widget', 1)}
              className="w-full bg-white/10 hover:bg-white/20 active:bg-white/30 text-white text-sm font-semibold py-3 rounded-2xl mt-2 transition-colors backdrop-blur-md border border-white/5"
            >
              Mark Taken
            </button>
          </div>
        </div>
      </div>

      {/* Sleep Quality Widget */}
      <div className="mb-6 overflow-hidden bg-white dark:bg-slate-800 rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-slate-700 p-6 transition-colors">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-2">
            <Moon className="h-5 w-5 text-gray-900 dark:text-slate-100" />
            <h3 className="font-semibold text-gray-900 dark:text-slate-100 mt-0.5 tracking-tight">Sleep Tracking</h3>
          </div>
          <button 
            onClick={toggleSleepTracking}
            className={`rounded-full text-[11px] font-medium tracking-wide px-4 py-1.5 transition-colors ${
              isTrackingSleep 
                ? 'bg-gray-900 dark:bg-slate-100 text-white dark:text-gray-900 animate-pulse'
                : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-600'
            }`}
          >
            {isTrackingSleep ? 'Stop Tracking' : 'Start'}
          </button>
        </div>
        
        {isTrackingSleep ? (
          <div className="text-center py-6">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full border-2 border-gray-100 dark:border-slate-700 border-t-gray-900 dark:border-t-slate-100 animate-spin"></div>
            <p className="text-sm font-medium text-gray-600 dark:text-slate-400 tracking-tight">Monitoring Sensors...</p>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">Leave device face down.</p>
          </div>
        ) : (
          <div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-4xl font-light text-gray-900 dark:text-slate-100 tracking-tight">
                  {sleepMetrics ? sleepMetrics.score : '--'}
                  <span className="text-sm font-normal text-gray-400 dark:text-slate-500 ml-1">/100</span>
                </div>
                <div className="mt-1 text-xs text-gray-500 dark:text-slate-400 font-medium tracking-tight">Derived from motion & proximity</div>
              </div>
            </div>

            {sleepMetrics && (
              <div className="mt-6 space-y-4 pt-6 border-t border-gray-100 dark:border-slate-700">
                <div>
                  <div className="flex justify-between text-xs mb-1 font-medium text-gray-600 dark:text-slate-400">
                    <span>Restlessness</span>
                    <span className="text-gray-900 dark:text-slate-100">{sleepMetrics.restlessness}%</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-1 overflow-hidden">
                    <div className="bg-gray-400 dark:bg-slate-400 h-1 rounded-full" style={{ width: `${sleepMetrics.restlessness}%` }}></div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-sm py-1">
                  <span className="font-medium text-gray-500 dark:text-slate-400">Wake Events</span>
                  <span className="font-semibold text-gray-900 dark:text-slate-100">{sleepMetrics.interruptions}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-500 dark:text-slate-400">Duration Sampled</span>
                  <span className="font-semibold text-gray-900 dark:text-slate-100">{sleepMetrics.durationMinutes.toFixed(1)}m</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Interventions */}
      <div className="mb-6 bg-white dark:bg-slate-800 rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-slate-700 p-6 flex flex-col items-center text-center transition-colors">
        <Zap className="h-6 w-6 text-orange-500 mb-3" />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100 tracking-tight">Force Escalating Alarm</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1 mb-5">Triggers active native overlay intervention.</p>
        <button
          onClick={simulateMedLoop}
          className="w-full bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border border-gray-200 dark:border-slate-600 font-medium py-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors shadow-sm"
        >
          Demo Alarm (Simulation)
        </button>
      </div>

      {/* Daily Log Analytics UI */}
      <div className="mb-6 bg-white dark:bg-slate-800 rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-slate-700 p-6 transition-colors">
        <div className="flex items-center gap-2 mb-6">
          <Activity className="h-5 w-5 text-gray-900 dark:text-slate-100" />
          <h3 className="font-semibold text-gray-900 dark:text-slate-100 mt-0.5 tracking-tight">Daily Log Analytics</h3>
        </div>
        <div className="h-[200px] w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analyticsData} margin={{ top: 0, right: 0, left: 10, bottom: 0 }}>
              <Tooltip 
                cursor={{ fill: 'rgba(0,0,0,0.05)' }} 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
              <Bar dataKey="count" radius={[6, 6, 6, 6]} barSize={40}>
                {analyticsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-center text-gray-500 dark:text-slate-400 mt-4 font-medium tracking-tight">
          {logs.length === 0 ? "Showing sample data. Start completing tasks!" : `Based on ${logs.length} logged actions.`}
        </p>
      </div>

      {/* AI Memory & Data Query Assistant */}

      {/* Structured Tasks */}
      <ChatInput />

      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-slate-700 flex-1 p-6 flex flex-col mb-6 mt-4 transition-colors">
        <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-4 tracking-tight">Structured Queue</h3>
        
        {/* Filtering & Sorting Header */}
        <div className="flex items-center justify-between mb-5 border-b border-gray-100 dark:border-slate-700 pb-4">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {['All', 'High', 'Medium', 'Low'].map((p) => (
              <button
                key={p}
                onClick={() => setFilterPriority(p)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filterPriority === p ? 'bg-gray-900 dark:bg-slate-100 text-white dark:text-gray-900' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'}`}
              >
                {p}
              </button>
            ))}
          </div>
          <button 
            onClick={() => setSortDirection(s => s === 'desc' ? 'asc' : 'desc')}
            className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 shrink-0 ml-4 py-1.5 px-2 bg-gray-50 dark:bg-slate-700/50 rounded-full cursor-pointer transition-colors"
          >
            <ListFilter className="w-3.5 h-3.5" />
            Sort {sortDirection === 'desc' ? '▼' : '▲'}
          </button>
        </div>

        <div className="space-y-3">
          {processedTasks.length === 0 ? (
            <p className="text-sm text-gray-400">No tasks match this filter.</p>
          ) : (
            <AnimatePresence mode="popLayout">
              {processedTasks.map((task) => {
                const priorityColors: Record<string, string> = {
                  'High': 'bg-rose-50 text-rose-600',
                  'Medium': 'bg-orange-50 text-orange-600',
                  'Low': 'bg-emerald-50 text-emerald-600',
                };
                const pBadge = task.priority ? priorityColors[task.priority] : priorityColors['Medium'];

                return (
                <motion.div 
                  layout
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: task.status === 'Completed' ? 0.4 : 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  key={task.id} 
                  className={`flex gap-3 items-start p-4 rounded-2xl transition-colors ${task.status === 'Completed' ? 'bg-gray-50 dark:bg-slate-800/50' : 'bg-white dark:bg-slate-700 border border-gray-100 dark:border-slate-600 shadow-[0_1px_3px_rgba(0,0,0,0.02)]'}`}
                >
                  <div onClick={() => task.status === 'Pending' && setActionToConfirm({ taskId: task.id!.toString(), action: 'Done', taskTitle: task.task })} className={`mt-0.5 cursor-pointer`}>
                    {task.status === 'Completed' ? (
                      <motion.div
                        initial={{ scale: 0, rotate: -45 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      >
                        <CheckCircle2 className="w-5 h-5 text-gray-400 dark:text-slate-500" />
                      </motion.div>
                    ) : (
                      <Circle className="w-5 h-5 text-gray-300 dark:text-slate-500 hover:text-gray-400 dark:hover:text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start gap-2">
                      <p className={`text-sm font-medium leading-tight ${task.status === 'Completed' ? 'text-gray-500 dark:text-slate-400 line-through' : 'text-gray-900 dark:text-slate-100'}`}>
                        {task.task}
                      </p>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                         {task.priority && (
                           <span className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${pBadge}`}>
                             <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70"></span>
                             {task.priority}
                           </span>
                         )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <p className="text-xs text-gray-500 dark:text-slate-400 font-medium">
                        {task.time} {task.date && `• ${task.date}`}
                      </p>
                    </div>
                    
                    {task.status === 'Pending' && (
                      <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50 dark:border-slate-600/50">
                        <button 
                          onClick={() => setActionToConfirm({ taskId: task.id!.toString(), action: 'Snooze', taskTitle: task.task })}
                          className="rounded-lg bg-gray-50 dark:bg-slate-600 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-500 transition-colors">
                          Snooze
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )})}
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Pattern Learning Widget */}
      {learningSuggestion && !learningSuggestion.includes('Error') && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-slate-700 flex flex-col p-6 mt-6 transition-colors">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="w-5 h-5 text-gray-900 dark:text-slate-100" />
            <h3 className="font-semibold text-gray-900 dark:text-slate-100 tracking-tight">Adaptive Learning</h3>
          </div>
          <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed font-medium">"{learningSuggestion}"</p>
        </div>
      )}

      {learningSuggestion.includes('429') && (
        <div className="bg-orange-50 dark:bg-orange-900/20 rounded-3xl border border-orange-100 dark:border-orange-900/50 p-6 mt-6 transition-colors">
          <p className="text-xs text-orange-600 dark:text-orange-400 font-medium">AI Quota Exceeded. Please try again later for smart insights.</p>
        </div>
      )}

      {/* Confirmation Dialog Overlay */}
      <Footer />
      <AnimatePresence>
        {actionToConfirm && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 10, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 10, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 overflow-hidden"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-2 tracking-tight">
                {actionToConfirm.action === 'Done' ? 'Mark Task Completed?' : 'Snooze Task?'}
              </h3>
              <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                Are you sure you want to {actionToConfirm.action === 'Done' ? 'complete' : 'snooze'} "<span className="font-medium text-gray-700">{actionToConfirm.taskTitle}</span>"?
              </p>
              
              <div className="flex gap-3 mt-2">
                <button 
                  onClick={() => setActionToConfirm(null)}
                  className="flex-1 px-4 py-2.5 rounded-2xl bg-gray-50 text-gray-600 font-medium text-sm hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmPendingAction}
                  className="flex-1 px-4 py-2.5 rounded-2xl bg-gray-900 text-white font-medium text-sm hover:bg-gray-800 transition-colors shadow-sm"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

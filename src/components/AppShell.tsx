import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Settings } from 'lucide-react';
import { Dashboard } from './Dashboard';
import { SettingsScreen } from './SettingsScreen';
import { MedLoop } from './MedLoop';
import { AppProvider, useAppStore } from '../state/Store';

function ShellContent() {
  const [tab, setTab] = useState<'dashboard' | 'setup'>('dashboard');
  const { error, warning, isDarkMode, toggleDarkMode } = useAppStore();

  return (
    <div className={`flex h-screen w-full flex-col bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-slate-100 font-[-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Helvetica,Arial,sans-serif] sm:mx-auto sm:max-w-md sm:border-x sm:border-gray-200 dark:sm:border-slate-800 overflow-hidden`}>
      {/* Top Navigation Bar */}
      <nav className="bg-white dark:bg-slate-900 px-6 py-4 flex justify-between items-center z-10 shrink-0 border-b border-gray-100 dark:border-slate-800 transition-colors">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl flex items-center justify-center font-bold text-lg">L</div>
          <h1 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-slate-100">LifeOS</h1>
        </div>
        <button onClick={toggleDarkMode} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
          <span className="text-xl">{isDarkMode ? '🌞' : '🌙'}</span>
        </button>
      </nav>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 p-2 text-center text-xs font-semibold text-red-600 dark:text-red-400 border-b border-red-100 dark:border-red-900/50">
          {error}
        </div>
      )}

      {warning && !error && (
        <div className="bg-orange-50 dark:bg-orange-900/30 p-2 text-center text-xs font-semibold text-orange-600 dark:text-orange-400 border-b border-orange-100 dark:border-orange-900/50">
          {warning}
        </div>
      )}

      {tab === 'dashboard' ? <Dashboard /> : <SettingsScreen />}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-100 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl pb-safe pt-2 sm:relative sm:pb-2 shrink-0 transition-colors">
        <div className="mx-auto flex max-w-md justify-around px-6">
          <button
            onClick={() => setTab('dashboard')}
            className={`flex flex-col items-center gap-1 px-4 py-2 transition-colors ${tab === 'dashboard' ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300'}`}
          >
            <LayoutDashboard className="h-6 w-6 stroke-[1.5]" />
            <span className="text-[10px] font-medium tracking-wide">Dashboard</span>
          </button>
          <button
            onClick={() => setTab('setup')}
            className={`flex flex-col items-center gap-1 px-4 py-2 transition-colors ${tab === 'setup' ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300'}`}
          >
            <Settings className="h-6 w-6 stroke-[1.5]" />
            <span className="text-[10px] font-medium tracking-wide">Settings</span>
          </button>
        </div>
      </div>

      {/* Global Med Loop Simulation Overlay */}
      <MedLoop />
    </div>
  );
}

export function AppShell() {
  return (
    <AppProvider>
      <ShellContent />
    </AppProvider>
  );
}

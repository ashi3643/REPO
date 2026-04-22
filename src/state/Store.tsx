import React, { createContext, useContext, useEffect, useState } from 'react';
import { getTasks, getLogs, addTask as dbAddTask, addLog as dbAddLog, Task, ActionLog } from '../db';
import { extractTaskFromText } from '../services/geminiService';
import { sendLocalNotification } from '../services/notificationService';
import { sleepTracker, SleepMetrics } from '../services/sleepTrackingService';

interface AppState {
  tasks: Task[];
  logs: ActionLog[];
  sleepMetrics: SleepMetrics | null;
  medLoopActive: boolean;
  addChatTask: (text: string) => Promise<void>;
  logAction: (taskId: string, action: 'Skip' | 'Done' | 'Snooze', details?: string, responseTime?: number) => Promise<void>;
  simulateMedLoop: () => void;
  dismissMedLoop: () => void;
  toggleSleepTracking: () => Promise<void>;
  isTrackingSleep: boolean;
  error: string | null;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<ActionLog[]>([]);
  const [sleepMetrics, setSleepMetrics] = useState<SleepMetrics | null>(null);
  const [isTrackingSleep, setIsTrackingSleep] = useState(false);
  const [medLoopActive, setMedLoopActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    // Check localStorage or system preference on load
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('lifeos-theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    // Sync to html class and local storage
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#0f172a';
      localStorage.setItem('lifeos-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#f9fafb';
      localStorage.setItem('lifeos-theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  const refreshData = async () => {
    try {
      const _tasks = await getTasks();
      const _logs = await getLogs();
      setTasks(_tasks);
      setLogs(_logs);
    } catch (e: any) {
      setError(e.message);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const addChatTask = async (text: string) => {
    try {
      setError(null);
      const extracted = await extractTaskFromText(text);
      for (const t of extracted) {
        await dbAddTask(t);
      }
      await refreshData();
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to extract tasks");
    }
  };

  const logAction = async (taskId: string, action: 'Skip' | 'Done' | 'Snooze', details?: string, responseTime?: number) => {
    await dbAddLog({ taskId, action, timestamp: new Date().toISOString(), details, responseTime });
    await refreshData();
  };

  const simulateMedLoop = () => {
    setMedLoopActive(true);
    sendLocalNotification('Medication Alert', 'Phase 1: Did you have dinner? Tap to complete your routine.');
  };

  const dismissMedLoop = () => {
    setMedLoopActive(false);
    logAction('med-loop', 'Done', 'Acknowledged escalating alarm');
  };

  const toggleSleepTracking = async () => {
    if (isTrackingSleep) {
      // Stop Tracking
      const metrics = sleepTracker.stop();
      setSleepMetrics(metrics);
      setIsTrackingSleep(false);
      logAction('sleep-track', 'Done', `Advanced Sleep Logged: Score ${metrics.score}`);
    } else {
      // Start Tracking
      setIsTrackingSleep(true);
      await sleepTracker.start();
    }
  };

  return (
    <AppContext.Provider
      value={{
        tasks,
        logs,
        sleepMetrics,
        medLoopActive,
        addChatTask,
        logAction,
        simulateMedLoop,
        dismissMedLoop,
        toggleSleepTracking,
        isTrackingSleep,
        error,
        isDarkMode,
        toggleDarkMode
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppStore must be used within AppProvider');
  return context;
}

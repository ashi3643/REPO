import React, { createContext, useContext, useEffect, useState } from 'react';
import { getTasks, getLogs, addTask as dbAddTask, addLog as dbAddLog, Task, ActionLog } from '../db';
import { extractTaskFromText, processUnifiedCommand } from '../services/geminiService';
import { sendLocalNotification } from '../services/notificationService';
import { sleepTracker, SleepMetrics } from '../services/sleepTrackingService';

interface AppState {
  tasks: Task[];
  logs: ActionLog[];
  sleepMetrics: SleepMetrics | null;
  medLoopActive: boolean;
  executeCommand: (text: string) => Promise<{ type: 'task' | 'query'; response?: string }>;
  logAction: (taskId: string, action: 'Skip' | 'Done' | 'Snooze', details?: string, responseTime?: number) => Promise<void>;
  simulateMedLoop: () => void;
  dismissMedLoop: () => void;
  toggleSleepTracking: () => Promise<void>;
  isTrackingSleep: boolean;
  error: string | null;
  warning: string | null;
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
  const [warning, setWarning] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('lifeos-theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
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
      setError(null);
    } catch (e: any) {
      console.warn("Backend unavailable, using stale or local data:", e.message);
      setError("Backend connection lost. Data may not persist.");
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const executeCommand = async (text: string): Promise<{ type: 'task' | 'query'; response?: string }> => {
    try {
      setError(null);
      setWarning(null);
      const result = await processUnifiedCommand(text, logs, tasks);
      
      if (result.type === 'task' && result.taskData) {
        if (result.taskData.warning) setWarning(result.taskData.warning);
        for (const t of result.taskData.tasks) {
          await dbAddTask(t);
        }
        await refreshData();
        return { type: 'task' };
      } else {
        return { type: 'query', response: result.queryResponse };
      }
    } catch (e: any) {
      console.error(e);
      if (e.message?.indexOf('Quota') !== -1) {
        setWarning("Gemini AI is currently throttled. Added as a basic task.");
        const extraction = await extractTaskFromText(text);
        for (const t of extraction.tasks) await dbAddTask(t);
        await refreshData();
        return { type: 'task' };
      } else {
        setError(e.message || "Failed to process command");
        throw e;
      }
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
      const metrics = sleepTracker.stop();
      setSleepMetrics(metrics);
      setIsTrackingSleep(false);
      logAction('sleep-track', 'Done', `Advanced Sleep Logged: Score ${metrics.score}`);
    } else {
      setIsTrackingSleep(true);
      await sleepTracker.start();
    }
  };

  useEffect(() => {
    if (warning) {
      const timer = setTimeout(() => setWarning(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [warning]);

  return (
    <AppContext.Provider
      value={{
        tasks,
        logs,
        sleepMetrics,
        medLoopActive,
        executeCommand,
        logAction,
        simulateMedLoop,
        dismissMedLoop,
        toggleSleepTracking,
        isTrackingSleep,
        error,
        warning,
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

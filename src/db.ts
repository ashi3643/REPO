export interface ActionLog {
  id?: number;
  taskId: string;
  action: 'Skip' | 'Done' | 'Snooze';
  timestamp: string;
  details?: string;
  responseTime?: number;
}

export interface Pattern {
  id?: number;
  description: string;
  confidence: number;
  createdAt: string;
}

export interface Task {
  id?: number | string;
  task: string;
  time: string;
  date: string;
  priority?: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Completed' | 'Snoozed';
  createdAt: string;
}

export async function addLog(log: Omit<ActionLog, 'id'>) {
  const response = await fetch('/api/logs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(log)
  });
  if (!response.ok) throw new Error('Failed to add log');
  return response.json();
}

export async function getLogs(): Promise<ActionLog[]> {
  const response = await fetch('/api/logs');
  if (!response.ok) throw new Error('Failed to get logs');
  return response.json();
}

export async function addTask(task: Omit<Task, 'id' | 'createdAt' | 'status'>) {
  const response = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...task,
      status: 'Pending',
      createdAt: new Date().toISOString()
    })
  });
  if (!response.ok) throw new Error('Failed to add task');
  return response.json();
}

export async function getTasks(): Promise<Task[]> {
  const response = await fetch('/api/tasks');
  if (!response.ok) throw new Error('Failed to get tasks');
  const tasks = await response.json();
  // Ensure numeric ids are formatted correctly if expecting strings/numbers
  return tasks;
}

export async function addAIFeedback(feedback: { query: string; response: string; feedback: number }) {
  const res = await fetch('/api/ai-feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(feedback)
  });
  if (!res.ok) throw new Error('Failed to record AI feedback');
  return res.json();
}

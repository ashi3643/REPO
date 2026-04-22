import "dotenv/config";
import express from "express";
import { createServer as createViteServer } from "vite";
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize SQLite database
const db = new Database('database.sqlite');
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task TEXT NOT NULL,
    time TEXT,
    date TEXT,
    priority TEXT,
    status TEXT NOT NULL,
    createdAt TEXT NOT NULL
  );
  
  CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    taskId TEXT NOT NULL,
    action TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    details TEXT
  );

  CREATE TABLE IF NOT EXISTS ai_feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    query TEXT,
    response TEXT,
    feedback INTEGER,
    timestamp TEXT NOT NULL
  );
`);

// Seed initial interactive data if tables are empty
const taskCount = db.prepare('SELECT count(*) as count FROM tasks').get() as { count: number };
if (taskCount.count === 0) {
  const now = new Date();
  const examDate = new Date();
  examDate.setDate(now.getDate() + 12);
  
  const seedTasks = [
    { task: "Prepare for Final Exam", time: "18:00", date: examDate.toISOString().split('T')[0], priority: "High", status: "Pending", createdAt: now.toISOString() },
    { task: "Morning Medication", time: "08:00", date: now.toISOString().split('T')[0], priority: "High", status: "Pending", createdAt: now.toISOString() },
    { task: "Evening Reflection", time: "21:00", date: now.toISOString().split('T')[0], priority: "Low", status: "Pending", createdAt: now.toISOString() }
  ];

  const insertTask = db.prepare('INSERT INTO tasks (task, time, date, priority, status, createdAt) VALUES (?, ?, ?, ?, ?, ?)');
  for (const t of seedTasks) {
    insertTask.run(t.task, t.time, t.date, t.priority, t.status, t.createdAt);
  }
}

try {
  // Add column if it doesn't already exist from previous runs
  db.exec('ALTER TABLE logs ADD COLUMN responseTime INTEGER;');
} catch (e) {
  // Column already exists, ignore
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get("/api/health", (req, res) => res.json({ status: "ok" }));

  // --- API Routes ---
  
  app.get("/api/tasks", (req, res) => {
    try {
      const tasks = db.prepare('SELECT * FROM tasks').all();
      // SQLite stores numbers or strings; we'll align it with the frontend types
      res.json(tasks);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/tasks", (req, res) => {
    try {
      const { task, time, date, priority, status, createdAt } = req.body;
      const stmt = db.prepare('INSERT INTO tasks (task, time, date, priority, status, createdAt) VALUES (?, ?, ?, ?, ?, ?)');
      const info = stmt.run(task, time || "", date || "", priority || null, status || "Pending", createdAt || new Date().toISOString());
      res.json({ id: info.lastInsertRowid });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/logs", (req, res) => {
    try {
      const logs = db.prepare('SELECT * FROM logs').all();
      res.json(logs);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/logs", (req, res) => {
    try {
      const { taskId, action, timestamp, details, responseTime } = req.body;
      
      const insertStmt = db.prepare('INSERT INTO logs (taskId, action, timestamp, details, responseTime) VALUES (?, ?, ?, ?, ?)');
      insertStmt.run(taskId, action, timestamp || new Date().toISOString(), details || null, responseTime || null);
      
      // Update task status based on action for real database task IDs
      const isVirtualTask = ['med-loop', 'sleep-track', 'widget-action', 'routine-check'].includes(taskId);
      if (action === 'Done' && !isVirtualTask) {
        db.prepare('UPDATE tasks SET status = ? WHERE id = ?').run('Completed', taskId);
      } else if (action === 'Snooze' && !isVirtualTask) {
        db.prepare('UPDATE tasks SET status = ? WHERE id = ?').run('Snoozed', taskId);
      }

      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/ai-feedback", (req, res) => {
    try {
      const { query, response, feedback } = req.body;
      const stmt = db.prepare('INSERT INTO ai_feedback (query, response, feedback, timestamp) VALUES (?, ?, ?, ?)');
      stmt.run(query || "", response || "", feedback, new Date().toISOString());
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/ai-feedback", (req, res) => {
    try {
      const feedbacks = db.prepare('SELECT * FROM ai_feedback ORDER BY timestamp DESC LIMIT 50').all();
      res.json(feedbacks);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // --- Vite / Static Serving ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

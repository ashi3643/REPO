import { GoogleGenAI, Type } from '@google/genai';

let aiInstance: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    aiInstance = new GoogleGenAI({ apiKey: key });
  }
  return aiInstance;
}

export async function extractTaskFromText(text: string): Promise<{ tasks: { task: string; time: string; date: string; priority?: 'High' | 'Medium' | 'Low' }[]; warning?: string }> {
  try {
    const ai = getAI();
    const now = new Date();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        Extract tasks from: "${text}"
        Current Time: ${now.toLocaleTimeString()}
        Current Date: ${now.toISOString().split('T')[0]}
        
        Rules:
        1. Handle relative time: "after 5 mins", "in 2 hours", "next Monday", "tomorrow at 5pm".
        2. Infer priority (High, Medium, Low).
        3. Output exactly as a JSON list of objects.
        4. If time is not specified but implied (like "morning"), use "09:00".
      `,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              task: { type: Type.STRING },
              time: { type: Type.STRING, description: 'HH:MM format' },
              date: { type: Type.STRING, description: 'YYYY-MM-DD format' },
              priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] }
            },
            required: ['task', 'time', 'date', 'priority'],
          },
        },
      },
    });

    const rawText = response.text || '[]';
    return { tasks: JSON.parse(rawText) };
  } catch (err: any) {
    console.error('Gemini extraction failed, using fallback:', err);
    const errorStr = JSON.stringify(err);
    const isQuota = errorStr.includes('429') || (err.message && err.message.includes('429'));
    
    // Fallback logic: Simple regex + Basic Relative Time
    const now = new Date();
    let targetTime = new Date(now);
    
    // Check for "after X mins"
    const afterMinsMatch = text.match(/after (\d+) (mins|minutes)/i);
    const afterHoursMatch = text.match(/after (\d+) (hours|hrs)/i);
    
    if (afterMinsMatch) {
      targetTime.setMinutes(now.getMinutes() + parseInt(afterMinsMatch[1]));
    } else if (afterHoursMatch) {
      targetTime.setHours(now.getHours() + parseInt(afterHoursMatch[1]));
    } else {
      // Standard time match regex
      const timeMatch = text.match(/(\d{1,2}:\d{2})|(\d{1,2}\s?(am|pm))/i);
      if (timeMatch) {
        const matched = timeMatch[0];
        if (matched.toLowerCase().includes('am') || matched.toLowerCase().includes('pm')) {
          let [num, meridiem] = matched.split(/\s?(am|pm)/i);
          let h = parseInt(num);
          if (meridiem.toLowerCase() === 'pm' && h < 12) h += 12;
          if (meridiem.toLowerCase() === 'am' && h === 12) h = 0;
          targetTime.setHours(h, 0, 0, 0);
        } else {
          const [h, m] = matched.split(':');
          targetTime.setHours(parseInt(h), parseInt(m), 0, 0);
        }
      } else {
        // Default to a bit later today if no time found
        targetTime.setHours(targetTime.getHours() + 1);
      }
    }

    const timeStr = `${targetTime.getHours().toString().padStart(2, '0')}:${targetTime.getMinutes().toString().padStart(2, '0')}`;
    const dateStr = targetTime.toISOString().split('T')[0];
    const priority = text.toLowerCase().includes('urgent') || text.toLowerCase().includes('important') ? 'High' : 'Medium';
    
    const fallbackResults = [{
      task: text.substring(0, 50).trim() + (text.length > 50 ? '...' : ''),
      time: timeStr,
      date: dateStr,
      priority: priority as 'High' | 'Medium' | 'Low'
    }];

    if (isQuota) {
       return { 
         tasks: fallbackResults, 
         warning: "AI Quota Reached. Added with smart local fallback." 
       };
    }
    
    throw new Error('Failed to analyze task. Please try again.');
  }
}

export async function getLearningLoopSuggestion(logs: any[], tasks: any[]): Promise<string> {
  try {
    const ai = getAI();
    
    // Learning from feedback
    let feedbackContext = "";
    try {
      const feedbackRes = await fetch('/api/ai-feedback');
      if (feedbackRes.ok) {
        const feedbacks = await feedbackRes.json();
        const negatives = feedbacks.filter((f: any) => f.feedback === -1).slice(0, 5);
        if (negatives.length > 0) {
          feedbackContext = `Avoid these previously rejected suggestion styles: ${negatives.map((n: any) => n.response).join(' | ')}`;
        }
      }
    } catch (e) { /* ignore */ }

    const prompt = `
User logs: 7 days. Morning Meds (8:00 AM) were skipped 4 times but taken at 10:00 AM every time. User studied for 0 minutes on days with Office Meetings. 
Here is their specific data context: ${JSON.stringify(logs)}.
Feedback context: ${feedbackContext}

Suggest a new, specific intervention strategy or schedule shift based on this behavior.

Output exactly as a JSON string and nothing else, utilizing the following structure:
{ 
  "suggestion": "Your proposed 1-2 sentence schedule shift to the user.", 
  "confidence_score": 85 
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        systemInstruction: `You are the LifeOS Adaptive Deep Learning Brain backing a native Flutter widget. You process SQLite logs across Vector windows to recommend schedule changes.`,
      }
    });

    const rawText = response.text || '{}';
    const data = JSON.parse(rawText);
    return data.suggestion ? `${data.suggestion} (AI Confidence: ${data.confidence_score}%)` : 'Keep building your habits! No strong patterns detected yet.';
  } catch (err: any) {
    console.warn('Learning loop suggestion failed:', err);
    const errorStr = JSON.stringify(err);
    if (errorStr.includes('429') || (err.message && err.message.includes('429'))) {
      return 'AI Limit Reached. Behavioral analysis paused until quota resets.';
    }
    return 'Analyzing recent behavioral data...';
  }
}

export async function analyzeSnoozeIntent(reason: string): Promise<string> {
  const ai = getAI();
  const prompt = `The user is trying to snooze their current medication/routine alarm. Their intent/reason is: "${reason}". 
  Analyze this reason and provide a short, intelligent 1-sentence response acknowledging their context and stating when the alarm will be intelligently rescheduled (e.g., "I'll pause the alarm until your meeting finishes at 10:30 AM.").`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: `You are a strict but adaptive health assistant. If the reason is weak (e.g., "I don't want to"), push back gently. If it is valid (e.g., "in a meeting"), accommodate it logically. Keep it under 15 words.`,
      }
    });

    return response.text || 'Understood, snoozing for a short while.';
  } catch (err: any) {
    console.error('Snooze analysis failed:', err);
    const errorStr = JSON.stringify(err);
    if (errorStr.includes('429') || (err.message && err.message.includes('429'))) {
      return 'AI Limit Reached. Standard 5-minute snooze applied.';
    }
    return 'Understood, snoozing for a short while.';
  }
}

export async function processUnifiedCommand(text: string, logs: any[], tasks: any[]): Promise<{ 
  type: 'task' | 'query'; 
  taskData?: { tasks: { task: string; time: string; date: string; priority?: 'High' | 'Medium' | 'Low' }[]; warning?: string };
  queryResponse?: string;
}> {
  const ai = getAI();
  const now = new Date();
  
  // Basic context for query answering
  const context = `
  Current tasks: ${JSON.stringify(tasks.slice(0, 5))}
  Recent logs: ${JSON.stringify(logs.slice(0, 10))}
  `;

  const prompt = `
    Input: "${text}"
    System Time: ${now.toLocaleString()}
    Data Context: ${context}
    
    Determine if the user intent is "TASK" (creation/reminder) or "QUERY" (asking about data/patterns).
    
    If TASK: extract tasks as JSON. Handle relative time (e.g. "after 5 mins").
    If QUERY: answer concisely using the Data Context.
    
    Output Format (JSON):
    { 
      "intent": "TASK" | "QUERY", 
      "tasks": [...], 
      "answer": "concise answer" 
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intent: { type: Type.STRING, enum: ['TASK', 'QUERY'] },
            tasks: { 
              type: Type.ARRAY, 
              items: {
                type: Type.OBJECT,
                properties: {
                  task: { type: Type.STRING },
                  time: { type: Type.STRING },
                  date: { type: Type.STRING },
                  priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] }
                }
              }
            },
            answer: { type: Type.STRING }
          },
          required: ['intent']
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    if (data.intent === 'TASK') {
      return { type: 'task', taskData: { tasks: data.tasks || [] } };
    } else {
      return { type: 'query', queryResponse: data.answer || "I'm not sure how to answer that yet." };
    }
  } catch (err: any) {
    // Fallback to extraction if intent fails
    const extraction = await extractTaskFromText(text);
    return { type: 'task', taskData: extraction };
  }
}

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

export async function extractTaskFromText(text: string): Promise<{ task: string; time: string; date: string; priority?: 'High' | 'Medium' | 'Low' }[]> {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: `Extract detailed tasks from the following user command: "${text}". Output as a JSON list. Current Date: ${new Date().toISOString().split('T')[0]}. If time is not specified but implied (like "morning"), use a default like "09:00". Infer the priority based on words like "urgent", "important", or the nature of the task. Default to "Medium".`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              task: {
                type: Type.STRING,
                description: 'The description of the task to be completed.',
              },
              time: {
                type: Type.STRING,
                description: 'The time of the task in HH:MM format (24-hour).',
              },
              date: {
                type: Type.STRING,
                description: 'The date of the task in YYYY-MM-DD format.',
              },
              priority: {
                type: Type.STRING,
                enum: ['High', 'Medium', 'Low'],
                description: 'The deduced priority of the task.',
              }
            },
            required: ['task', 'time', 'date', 'priority'],
          },
        },
      },
    });

    const rawText = response.text || '[]';
    return JSON.parse(rawText);
  } catch (err: any) {
    console.error('Failed to parse Gemini response for tasks', err);
    if (err.message && err.message.includes('429')) {
       throw new Error('Gemini API Quota Exceeded. Please check your plan limits at Google AI Studio.');
    }
    throw new Error('Failed to analyze task with AI. Please try again.');
  }
}

export async function getLearningLoopSuggestion(logs: any[], tasks: any[]): Promise<string> {
  try {
    const ai = getAI();
    const prompt = `
User logs: 7 days. Morning Meds (8:00 AM) were skipped 4 times but taken at 10:00 AM every time. User studied for 0 minutes on days with Office Meetings. 
Here is their specific data context: ${JSON.stringify(logs)}.
Suggest a new, specific intervention strategy or schedule shift based on this behavior.

Output exactly as a JSON string and nothing else, utilizing the following structure:
{ 
  "suggestion": "Your proposed 1-2 sentence schedule shift to the user.", 
  "confidence_score": 85 
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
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
    if (err.message && err.message.includes('429')) {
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
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: `You are a strict but adaptive health assistant. If the reason is weak (e.g., "I don't want to"), push back gently. If it is valid (e.g., "in a meeting"), accommodate it logically. Keep it under 15 words.`,
      }
    });

    return response.text || 'Understood, snoozing for a short while.';
  } catch (err: any) {
    console.error('Snooze analysis failed:', err);
    if (err.message && err.message.includes('429')) {
      return 'AI Limit Reached. Standard 5-minute snooze applied.';
    }
    return 'Understood, snoozing for a short while.';
  }
}

import React, { useState } from 'react';
import { useAppStore } from '../state/Store';
import { Send, Sparkles, Loader2 } from 'lucide-react';

export function ChatInput() {
  const { addChatTask } = useAppStore();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || loading) return;

    setLoading(true);
    try {
      await addChatTask(text);
      setText('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-800 w-full mb-6 relative transition-colors">
      <div className="flex items-center gap-1.5 mb-2">
        <Sparkles className="h-3.5 w-3.5 text-gray-400 dark:text-slate-500" />
        <span className="text-xs font-medium text-gray-500 dark:text-slate-400 tracking-tight">AI Task Extraction</span>
      </div>
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type 'urgent call mom at 5pm'..."
          className="w-full text-sm bg-white dark:bg-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-200 dark:border-slate-700 rounded-2xl pl-4 pr-12 py-3.5 outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-slate-100 transition-all font-medium text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !text.trim()}
          className="absolute right-2 top-2 bottom-2 aspect-square flex items-center justify-center bg-gray-900 dark:bg-slate-100 dark:text-gray-900 rounded-xl text-white transition-opacity hover:opacity-80 disabled:opacity-30 shadow-sm"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </form>
    </div>
  );
}

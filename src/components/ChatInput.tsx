import React, { useState } from 'react';
import { useAppStore } from '../state/Store';
import { Send, Sparkles, Loader2, X, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function ChatInput() {
  const { executeCommand } = useAppStore();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [queryResponse, setQueryResponse] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || loading) return;

    setLoading(true);
    setQueryResponse(null);
    try {
      const res = await executeCommand(text);
      if (res.type === 'query' && res.response) {
        setQueryResponse(res.response);
      }
      if (res.type === 'task') {
        setText('');
      }
    } finally {
      setLoading(false);
    }
  };

  const shortcuts = [
    "remind me after 5 mins",
    "how is my meds habit?",
    "tomorrow 9am meds",
  ];

  return (
    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-800 w-full mb-6 relative transition-colors">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 ">
          <Sparkles className="h-3.5 w-3.5 text-gray-400 dark:text-slate-500" />
          <span className="text-xs font-medium text-gray-500 dark:text-slate-400 tracking-tight">AI Task Extraction</span>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar max-w-[200px]">
          {shortcuts.map(s => (
            <button 
              key={s}
              onClick={() => setText(s)}
              className="whitespace-nowrap text-[9px] bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 px-2 py-0.5 rounded-full hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Try 'after 10 mins study'..."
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

      <AnimatePresence>
        {queryResponse && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 p-4 bg-gray-900 rounded-2xl text-white text-sm relative"
          >
            <button 
              onClick={() => setQueryResponse(null)}
              className="absolute top-2 right-2 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 mb-1">
              <Brain className="w-3 h-3 text-indigo-400" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">AI Insight</span>
            </div>
            {queryResponse}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

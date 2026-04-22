import React from 'react';
import { Heart } from 'lucide-react';

export function Footer() {
  return (
    <div className="py-12 pb-20 text-center flex flex-col items-center gap-3 transition-colors opacity-70 hover:opacity-100 group">
      <div className="flex items-center gap-2">
        <div className="h-[1px] w-8 bg-gray-200 dark:bg-slate-800 transition-all group-hover:w-12"></div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
           <span className="text-[10px] font-bold tracking-[0.2em] text-gray-500 dark:text-slate-400 uppercase">LifeOS v1.0.4 Prototype</span>
        </div>
        <div className="h-[1px] w-8 bg-gray-200 dark:bg-slate-800 transition-all group-hover:w-12"></div>
      </div>
      
      <div className="flex flex-col items-center gap-1 mt-1">
        <p className="text-[11px] font-medium text-gray-900 dark:text-slate-100 flex items-center gap-1.5 leading-none">
          Made with <Heart className="w-2.5 h-2.5 text-rose-500 fill-rose-500 animate-pulse" /> in India
        </p>
        <p className="text-[10px] text-gray-400 dark:text-slate-500 font-medium">
          Rights Reserved to Ashish Kumar Thyadi
        </p>
      </div>

      <div className="flex gap-1.5 mt-2">
        <div className="w-1.5 h-0.5 bg-orange-400 rounded-full"></div>
        <div className="w-1.5 h-0.5 bg-white rounded-full"></div>
        <div className="w-1.5 h-0.5 bg-emerald-500 rounded-full"></div>
      </div>
    </div>
  );
}

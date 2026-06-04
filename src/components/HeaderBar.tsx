import React from 'react';
import { ChefHat, Info, Calendar } from 'lucide-react';

interface HeaderBarProps {
  onShowHelp: () => void;
}

export default function HeaderBar({ onShowHelp }: HeaderBarProps) {
  const currentDate = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="sticky top-0 bg-[#fdfaf6]/90 backdrop-blur-md z-40 border-b border-orange-100/40 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="p-1.5 bg-orange-600 rounded-xl text-white shadow-md shadow-orange-100">
          <ChefHat className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-lg font-black text-gray-900 leading-tight tracking-tight flex items-baseline gap-1">
            <span>Dastarkhwan</span>
            <span className="text-orange-600 font-extrabold text-xs">AAM</span>
          </h1>
          <p className="text-[10px] text-gray-400 font-medium tracking-wide">AUTHENTIC DESI PLANNER</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 bg-orange-50/80 px-2.5 py-1 rounded-full border border-orange-100/50">
          <Calendar className="w-3.5 h-3.5 text-orange-600" />
          <span className="text-[10px] font-bold text-orange-850 uppercase tracking-wider">{currentDate}</span>
        </div>
        
        <button
          onClick={onShowHelp}
          className="p-1.5 rounded-full hover:bg-orange-50 text-orange-600 active:scale-95 transition-all"
          title="About & Help"
          id="btn-help-info"
        >
          <Info className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}

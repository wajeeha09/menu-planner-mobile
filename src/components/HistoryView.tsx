import React from 'react';
import { History, Trash2, Calendar, CheckSquare, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MenuEntry } from '../types';

interface HistoryViewProps {
  history: MenuEntry[];
  setHistory: React.Dispatch<React.SetStateAction<MenuEntry[]>>;
  setNotification: (notif: { message: string; type: 'success' | 'error' } | null) => void;
  setConfirmModal: (modal: { title: string; message: string; onConfirm: () => void } | null) => void;
}

export default function HistoryView({
  history,
  setHistory,
  setNotification,
  setConfirmModal,
}: HistoryViewProps) {
  const handleClearHistory = () => {
    setConfirmModal({
      title: 'Clear History',
      message: 'Are you sure you want to delete all saved menu plans? This action cannot be undone.',
      onConfirm: () => {
        setHistory([]);
        localStorage.removeItem('menuHistory');
        setNotification({ message: 'Menu plan histories cleared successfully.', type: 'success' });
      },
    });
  };

  const getDayName = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { weekday: 'long' });
  };

  const getFormattedDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-4 pb-20 p-4">
      {/* Title Section */}
      <div className="bg-white p-5 rounded-3xl border border-orange-50/50 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-100 rounded-2xl text-orange-600">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 leading-tight">My Meal Diary</h2>
            <p className="text-xs text-gray-500">Your planned menus at a glance</p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            onClick={handleClearHistory}
            className="flex items-center gap-1.5 text-xs font-bold text-red-500 hover:text-red-750 p-2 bg-red-50 hover:bg-red-100/50 rounded-xl transition-all"
            id="btn-clear-history-diary"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
        )}
      </div>

      {/* History Timeline List */}
      <div className="space-y-3 relative before:absolute before:left-[17px] before:top-4 before:bottom-4 before:w-0.5 before:bg-orange-100/50">
        <AnimatePresence>
          {history.length > 0 ? (
            history.map((entry, index) => (
              <motion.div
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                key={entry.date + index}
                className="flex gap-4 relative"
              >
                {/* Timeline Dot */}
                <div className="flex-none w-9 h-9 bg-orange-100 text-orange-600 border-2 border-white rounded-full flex items-center justify-center shadow-sm relative z-10 self-start">
                  <Clock className="w-4 h-4" />
                </div>

                {/* Card Container */}
                <div className="flex-1 bg-white p-4 rounded-3xl border border-orange-50/30 hover:border-orange-100 shadow-sm space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-50">
                    <div className="flex items-baseline gap-1.5">
                      <h3 className="font-extrabold text-gray-900 text-sm">{getDayName(entry.date)}</h3>
                      <span className="text-[10px] text-gray-400 font-bold">{getFormattedDate(entry.date)}</span>
                    </div>

                    <span className="text-[10px] bg-orange-55/10 text-orange-700 font-bold px-2 py-0.5 rounded-full border border-orange-100/20">
                      {entry.dishes.length} Dishes
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {entry.dishes.map((dish, dIdx) => (
                      <div key={dIdx} className="flex items-start gap-2.5">
                        <CheckSquare className="w-4 h-4 text-orange-500 mt-0.5 flex-none" />
                        <div>
                          <p className="text-sm font-bold text-gray-800 leading-tight">
                            {dish.name}
                          </p>
                          <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                            {dish.category}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-gray-100">
              <History className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 italic text-sm">No historical logs found yet.</p>
              <p className="text-xs text-gray-400 mt-1">Suggest a plan and save it to begin your culinary diary!</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

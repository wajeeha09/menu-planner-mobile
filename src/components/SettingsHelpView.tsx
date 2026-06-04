import React, { useState } from 'react';
import { Settings, FileText, Info, Trash2, HelpCircle, Utensils, Award, RefreshCw, FileCode } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CATEGORIES, Category } from '../constants';
import { Dish } from '../types';

interface SettingsHelpViewProps {
  availableDishes: Dish[];
  setAvailableDishes: React.Dispatch<React.SetStateAction<Dish[]>>;
  setNotification: (notif: { message: string; type: 'success' | 'error' } | null) => void;
  setConfirmModal: (modal: { title: string; message: string; onConfirm: () => void } | null) => void;
}

export default function SettingsHelpView({
  availableDishes,
  setAvailableDishes,
  setNotification,
  setConfirmModal,
}: SettingsHelpViewProps) {
  const [isBulkTextMode, setIsBulkTextMode] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const processBulkText = () => {
    const lines = bulkText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length === 0) return;

    const newDishes: Dish[] = [];
    let currentCategory: Category | null = null;

    lines.forEach(line => {
      // Check if line is a category name
      const foundCategory = Object.values(CATEGORIES).find(
        cat => cat.toLowerCase() === line.toLowerCase()
      );

      if (foundCategory) {
        currentCategory = foundCategory;
      } else if (currentCategory) {
        // It's a dish name
        const dishName = line;
        
        // Ensure no duplication exists in native list or this import batch
        const exists = availableDishes.find(d => d.name.toLowerCase() === dishName.toLowerCase()) || 
                       newDishes.find(d => d.name.toLowerCase() === dishName.toLowerCase());
        
        if (!exists) {
          newDishes.push({
            name: dishName,
            categories: [currentCategory]
          });
        }
      }
    });

    if (newDishes.length > 0) {
      setAvailableDishes(prev => [...prev, ...newDishes]);
      setNotification({ message: `Successfully loaded ${newDishes.length} custom dishes!`, type: 'success' });
      setBulkText('');
      setIsBulkTextMode(false);
    } else {
      setNotification({ message: "No new dishes loaded. Be sure to label with Category headers (e.g. 'Chicken') first.", type: 'error' });
    }
  };

  const handleResetApp = () => {
    setConfirmModal({
      title: 'Reset Application Data',
      message: 'Are you sure you want to reset all dishes and clear plan histories to defaults? This deletes all your custom-saved items.',
      onConfirm: () => {
        localStorage.clear();
        setNotification({ message: 'App reset! Reloading defaults...', type: 'success' });
        setTimeout(() => window.location.reload(), 1500);
      }
    });
  };

  return (
    <div className="space-y-4 pb-20 p-4">
      {/* Bulk Import Dishes via Text */}
      <div className="bg-white p-5 rounded-3xl border border-orange-50/50 shadow-sm space-y-4">
        <h2 className="text-sm font-black text-gray-900 flex items-center gap-2 uppercase tracking-wide border-b border-gray-50 pb-2">
          <FileText className="w-4 h-4 text-orange-600" />
          Bulk Loading Utility
        </h2>

        <div className="space-y-3">
          <p className="text-xs text-gray-500">
            Rapidly load multiple family recipes using copy-paste format. Use category names first then dish items underneath:
          </p>

          <button 
            onClick={() => setIsBulkTextMode(!isBulkTextMode)}
            className={`w-full flex items-center justify-center gap-2 p-3.5 border-2 border-dashed rounded-2xl transition-all group ${
              isBulkTextMode ? 'bg-orange-50 border-orange-300 text-orange-600 font-bold' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="text-xs font-semibold">Bulk Load Desi Dishes</span>
          </button>

          <AnimatePresence>
            {isBulkTextMode && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="space-y-3 overflow-hidden"
              >
                <div className="relative">
                  <textarea
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    placeholder={`Chicken\nChicken Ginger Handi\nChicken Jalfrezi\n\nDaal\nLobia Masala`}
                    className="w-full h-36 p-4 bg-gray-50 border border-gray-150 rounded-2xl text-xs focus:ring-2 focus:ring-orange-500 outline-none transition-all font-mono leading-relaxed placeholder:text-gray-300"
                  />
                  <div className="absolute top-2 right-2 px-2 py-0.5 bg-orange-100 text-orange-700 text-[9px] font-black rounded uppercase">
                    Header-based CSV
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={processBulkText}
                    disabled={!bulkText.trim()}
                    className="flex-1 bg-orange-600 text-white py-3 rounded-xl font-bold text-xs hover:bg-orange-700 transition-colors disabled:opacity-50"
                  >
                    Sync Bulk Dishes
                  </button>
                  <button
                    onClick={() => {
                      setBulkText('');
                      setIsBulkTextMode(false);
                    }}
                    className="px-4 py-3 bg-gray-100 text-gray-500 rounded-xl font-bold text-xs hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Guide Section */}
      <div className="bg-white p-5 rounded-3xl border border-orange-50/50 shadow-sm space-y-3.5">
        <h2 className="text-sm font-black text-gray-900 flex items-center gap-2 uppercase tracking-wide border-b border-gray-50 pb-2">
          <HelpCircle className="w-4 h-4 text-orange-600" />
          Housewife Help Center
        </h2>

        <div className="space-y-3 text-xs text-gray-500 leading-relaxed font-medium">
          <div className="flex gap-3">
            <div className="p-1.5 bg-orange-50 rounded-lg text-orange-600 h-fit">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-gray-800">Variety Preservation Law</p>
              <p>This planner holds a strict 14-day record buffer of meals cooked. It automatically rotates recipes so your loved ones never eat repetitive dinners!</p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="p-1.5 bg-orange-50 rounded-lg text-orange-600 h-fit">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-gray-800">Yesterday's Leftovers</p>
              <p>Tick leftovers from yesterday first. We prioritize leftovers first and build the rest of today's menu to accompany them beautifully without conflicts.</p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="p-1.5 bg-orange-50 rounded-lg text-orange-600 h-fit">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-gray-800">Authentic Recipes by Gemini AI</p>
              <p>Need cooking directions? Click "Recipe?" inside any suggested plan. Our built-in Master Chef queries the Gemini AI Model to provide customized recipes complete with ingredients, portions, and dynamic video links!</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reset Cache & Clean Local Data */}
      <div className="bg-red-50/50 p-4 rounded-3xl border border-red-100/50 space-y-2">
        <h2 className="text-xs font-bold text-red-900 uppercase tracking-widest flex items-center gap-1.5">
          <Trash2 className="w-4 h-4 text-red-600" />
          Maintenance Controls
        </h2>
        <p className="text-[10px] text-red-700 leading-normal">
          Running low on storage or want to erase your custom dishes? Resetting clears your planner, history logs, and restores default recipes.
        </p>
        <button
          onClick={handleResetApp}
          className="w-full bg-red-600 active:scale-[0.98] text-white py-3 rounded-2xl font-bold text-xs hover:bg-red-700 transition-colors shadow-sm"
          id="btn-app-data-reset"
        >
          Factory Reset App
        </button>
      </div>

      <footer className="pt-2 text-center text-gray-400 text-[10px] leading-relaxed">
        <p>🍽️ Dastarkhwan v1.5.0-android</p>
        <p className="mt-0.5">Offline-First Private local database storage</p>
      </footer>
    </div>
  );
}

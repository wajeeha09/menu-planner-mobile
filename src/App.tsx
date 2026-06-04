/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import HeaderBar from './components/HeaderBar';
import BottomNavBar, { TabId } from './components/BottomNavBar';
import PlannerView from './components/PlannerView';
import LibraryView from './components/LibraryView';
import HistoryView from './components/HistoryView';
import SettingsHelpView from './components/SettingsHelpView';
import RecipeModal from './components/RecipeModal';
import { motion, AnimatePresence } from 'motion/react';
import { CATEGORIES, ALL_DISHES, Category } from './constants';
import { MenuEntry, Dish } from './types';
import { XCircle, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('planner');
  const [history, setHistory] = useState<MenuEntry[]>([]);
  const [leftovers, setLeftovers] = useState<{ name: string; category: Category }[]>([]);
  const [suggestedMenu, setSuggestedMenu] = useState<{ name: string; category: Category; locked?: boolean }[]>([]);
  
  // Recipe states
  const [selectedRecipeDish, setSelectedRecipeDish] = useState<string | null>(null);
  const [recipe, setRecipe] = useState<string | null>(null);
  const [isGeneratingRecipe, setIsGeneratingRecipe] = useState(false);
  
  // Custom dialogs
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [confirmModal, setConfirmModal] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);
  
  // Library lists & filters
  const [availableDishes, setAvailableDishes] = useState<Dish[]>(ALL_DISHES);
  const [recentlySuggested, setRecentlySuggested] = useState<string[]>([]);
  
  // Diet exclusions
  const [includeDesserts, setIncludeDesserts] = useState(false);
  const [includeHiTea, setIncludeHiTea] = useState(false);
  const [includeRice, setIncludeRice] = useState(false);

  // Auto-hide notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Load persistence states
  useEffect(() => {
    const savedHistory = localStorage.getItem('menuHistory');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
    const savedDishes = localStorage.getItem('availableDishes');
    if (savedDishes) {
      try {
        setAvailableDishes(JSON.parse(savedDishes));
      } catch (e) {
        console.error("Error loading dishes:", e);
      }
    }
  }, []);

  // Sync menuHistory to localStorage
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem('menuHistory', JSON.stringify(history));
    }
  }, [history]);

  // Sync availableDishes to localStorage
  useEffect(() => {
    if (availableDishes.length > 0) {
      localStorage.setItem('availableDishes', JSON.stringify(availableDishes));
    }
  }, [availableDishes]);

  // Retrieve indices cooked in last 14 days
  const recentDishes = useMemo(() => {
    const defaultOffset = new Date();
    defaultOffset.setDate(defaultOffset.getDate() - 14);
    
    return history
      .filter(entry => new Date(entry.date) >= defaultOffset)
      .flatMap(entry => entry.dishes.map(d => d.name));
  }, [history]);

  // Confirm and persist generated meal plan to local storage history
  const confirmMenu = () => {
    const today = new Date().toISOString().split('T')[0];
    const finalMenu = [...leftovers, ...suggestedMenu];
    
    const existingIndex = history.findIndex(h => h.date === today);
    if (existingIndex !== -1) {
      const newHistory = [...history];
      newHistory[existingIndex] = { date: today, dishes: finalMenu };
      setHistory(newHistory);
    } else {
      setHistory([{ date: today, dishes: finalMenu }, ...history]);
    }
    
    // Reset selections
    setSuggestedMenu([]);
    setLeftovers([]);
    setRecentlySuggested([]);
    setNotification({ message: "Tonight's dinner confirmed and saved to your diary!", type: 'success' });
    setActiveTab('history');
  };

  // Consult Gemini AI model for instructions
  const fetchRecipe = async (dishName: string) => {
    setIsGeneratingRecipe(true);
    setSelectedRecipeDish(dishName);
    try {
      const response = await fetch("/api/recipe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ dishName }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate recipe");
      }

      const data = await response.json();
      setRecipe(data.text || "Could not fetch recipe guidelines. Please try again.");
    } catch (error: any) {
      console.error("Error generating recipe:", error);
      setRecipe(error.message || "Error consulting recipe details. Please ensure your internet connection or Gemini API Key is configured.");
    } finally {
      setIsGeneratingRecipe(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-0 sm:p-4">
      {/* Device wrapper to make it feel like a fully functional dynamic Android application mockup */}
      <div className="w-full max-w-md sm:h-[880px] sm:rounded-[40px] bg-[#fdfaf6] shadow-2xl relative flex flex-col overflow-hidden sm:border-[8px] sm:border-gray-900">
        
        {/* Mock Native Android Speaker Bezel inside wrapper */}
        <div className="hidden sm:block absolute top-3 left-1/2 -translate-x-1/2 w-28 h-4.5 bg-gray-900 rounded-full z-50">
          <div className="w-12 h-1 bg-gray-800 rounded-full mx-auto mt-1.5" />
        </div>

        {/* Dynamic header simulation bar */}
        <HeaderBar onShowHelp={() => setActiveTab('settings')} />

        {/* View Layout Switcher */}
        <div className="flex-1 overflow-y-auto pb-24 scrollbar-thin">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              {activeTab === 'planner' && (
                <PlannerView
                  leftovers={leftovers}
                  setLeftovers={setLeftovers}
                  suggestedMenu={suggestedMenu}
                  setSuggestedMenu={setSuggestedMenu}
                  availableDishes={availableDishes}
                  setAvailableDishes={setAvailableDishes}
                  recentlySuggested={recentlySuggested}
                  setRecentlySuggested={setRecentlySuggested}
                  recentDishes={recentDishes}
                  includeHiTea={includeHiTea}
                  setIncludeHiTea={setIncludeHiTea}
                  includeDesserts={includeDesserts}
                  setIncludeDesserts={setIncludeDesserts}
                  includeRice={includeRice}
                  setIncludeRice={setIncludeRice}
                  setNotification={setNotification}
                  onFetchRecipe={fetchRecipe}
                  onConfirmMenu={confirmMenu}
                />
              )}

              {activeTab === 'library' && (
                <LibraryView
                  availableDishes={availableDishes}
                  setAvailableDishes={setAvailableDishes}
                  setNotification={setNotification}
                />
              )}

              {activeTab === 'history' && (
                <HistoryView
                  history={history}
                  setHistory={setHistory}
                  setNotification={setNotification}
                  setConfirmModal={setConfirmModal}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsHelpView
                  availableDishes={availableDishes}
                  setAvailableDishes={setAvailableDishes}
                  setNotification={setNotification}
                  setConfirmModal={setConfirmModal}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Floating Bottom Navigator for Android emulation */}
        <BottomNavBar 
          activeTab={activeTab} 
          setActiveTab={(tab) => {
            setActiveTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} 
          dishCount={availableDishes.length}
        />

        {/* Dynamic AI Recipe Bottom Sheet */}
        <RecipeModal
          isOpen={selectedRecipeDish !== null}
          dishName={selectedRecipeDish || ''}
          recipeText={recipe}
          isLoading={isGeneratingRecipe}
          onClose={() => {
            setSelectedRecipeDish(null);
            setRecipe(null);
          }}
        />

        {/* Native alert prompts inside the viewport wrapper */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              className={`absolute bottom-20 left-4 right-4 px-4.5 py-3 rounded-2xl shadow-xl z-50 flex items-center justify-between gap-2.5 font-bold text-xs ${
                notification.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                {notification.type === 'success' ? <CheckCircle2 className="w-4.5 h-4.5" /> : <XCircle className="w-4.5 h-4.5" />}
                <span className="pr-1">{notification.message}</span>
              </div>
              <button onClick={() => setNotification(null)} className="hover:opacity-75 font-black p-0.5">
                <XCircle className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Native Confirmation Dialog Dialogues */}
        <AnimatePresence>
          {confirmModal && (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-6">
              <motion.div
                initial={{ scale: 0.9, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9 }}
                className="bg-white w-full max-w-xs rounded-3xl shadow-2xl p-6 text-center space-y-4 border border-orange-50"
              >
                <div className="space-y-1">
                  <h4 className="text-base font-black text-gray-900">{confirmModal.title}</h4>
                  <p className="text-xs text-gray-500 leading-normal">{confirmModal.message}</p>
                </div>

                <div className="flex gap-2.5 pt-1.5 font-bold text-xs">
                  <button
                    onClick={() => {
                      confirmModal.onConfirm();
                      setConfirmModal(null);
                    }}
                    className="flex-1 bg-red-600 text-white py-2.5 rounded-xl hover:bg-red-700 transition-colors"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setConfirmModal(null)}
                    className="flex-1 bg-gray-100 text-gray-650 py-2.5 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

import React from 'react';
import { ChefHat, BookOpen, History, Settings } from 'lucide-react';
import { motion } from 'motion/react';

export type TabId = 'planner' | 'library' | 'history' | 'settings';

interface BottomNavBarProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  dishCount: number;
}

export default function BottomNavBar({ activeTab, setActiveTab, dishCount }: BottomNavBarProps) {
  const tabs = [
    { id: 'planner' as const, label: 'Planner', icon: ChefHat },
    { id: 'library' as const, label: 'Recipe Library', icon: BookOpen, badge: dishCount },
    { id: 'history' as const, label: 'History', icon: History },
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-gray-100 pb-safe shadow-[0_-4px_24px_rgba(0,0,0,0.04)] z-50">
      <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-around relative">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-center flex-1 h-full py-1 relative text-gray-500 hover:text-orange-600 active:scale-95 transition-transform"
              id={`nav-tab-${tab.id}`}
            >
              <div className="relative p-1">
                {/* Active Pill Indicator behind Icon */}
                {isActive && (
                  <motion.div
                    layoutId="active-nav-pill"
                    className="absolute inset-0 bg-orange-100 rounded-2xl -mx-3 -my-0.5"
                    transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                  />
                )}
                
                <Icon
                  className={`w-5 h-5 relative z-10 transition-colors ${
                    isActive ? 'text-orange-700 stroke-[2.5px]' : 'text-gray-500 stroke-[2px]'
                  }`}
                />

                {/* Optional Badge */}
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-orange-600 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold border border-white z-20">
                    {tab.badge}
                  </span>
                )}
              </div>

              <span
                className={`text-[10px] mt-1 pr-1 font-semibold tracking-wide relative z-10 transition-colors ${
                  isActive ? 'text-orange-800' : 'text-gray-500 font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

import React from 'react';
import { ChefHat, Loader2, X, Info, ExternalLink, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RecipeModalProps {
  isOpen: boolean;
  dishName: string;
  recipeText: string | null;
  isLoading: boolean;
  onClose: () => void;
}

export default function RecipeModal({
  isOpen,
  dishName,
  recipeText,
  isLoading,
  onClose,
}: RecipeModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
        {/* Backdrop Cover */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0"
          onClick={onClose}
        />

        {/* Content Sheet */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 26, stiffness: 260 }}
          className="bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden relative z-10 flex flex-col max-h-[92vh]"
        >
          {/* Bottom mobile drag indicator */}
          <div className="sm:hidden w-12 h-1 bg-gray-250 rounded-full mx-auto my-3" />

          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-orange-50/20">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-orange-100 text-orange-600 rounded-xl">
                <ChefHat className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-base leading-tight">Master Chef Recipe</h3>
                <p className="text-[10px] text-orange-650 font-black tracking-wide uppercase">{dishName}</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-650 hover:bg-gray-100 rounded-full transition-all active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-6 overflow-y-auto max-h-[70vh] space-y-4">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-500 space-y-4">
                <Loader2 className="w-12 h-12 animate-spin text-orange-600 stroke-[2.5px]" />
                <div className="text-center">
                  <p className="font-bold text-gray-850">Consulting Desi Master Chef...</p>
                  <p className="text-xs text-gray-450 mt-1">Measuring proportions and fetching authentic methods for "{dishName}"</p>
                </div>
              </div>
            ) : recipeText ? (
              <div className="space-y-4 font-sans text-sm leading-relaxed text-gray-750">
                {recipeText.split('\n').map((line, i) => {
                  const trimmed = line.trim();
                  if (!trimmed) return <div key={i} className="h-2" />;

                  // Match headings
                  const isHeading = /^[A-Z\s\(\)]{3,}:?$/.test(trimmed);
                  const isIngredientsHeader = trimmed.toUpperCase().includes('INGREDIENTS');
                  const isYouTubeHeader = trimmed.toUpperCase().includes('YOUTUBE');
                  const isListItem = trimmed.startsWith('-') || /^\d+[\.\)]\s/.test(trimmed);

                  // Extract links
                  const urlRegex = /(https?:\/\/[^\s]+)/g;
                  const parts = line.split(urlRegex);

                  return (
                    <React.Fragment key={i}>
                      {/* Inject safe alert / note disclaimer upon ingredients section */}
                      {isIngredientsHeader && (
                        <div className="bg-amber-50/50 border border-amber-100 p-3 rounded-2xl flex items-start gap-2.5 text-amber-900 text-[11px] leading-normal font-semibold my-2">
                          <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                          <p>Verifying ratios: These guidelines are generated via Gemini AI. Standard culinary estimation advised.</p>
                        </div>
                      )}

                      {isYouTubeHeader && (
                        <div className="h-0.5 bg-gray-100 my-4" />
                      )}

                      <p
                        className={`
                          ${isHeading ? 'text-sm font-black text-orange-900 uppercase tracking-widest mt-4 mb-2 pb-1.5 border-b border-orange-100' : 'text-gray-705'}
                          ${isListItem ? 'pl-6 -indent-6 mt-1 font-medium' : ''}
                        `}
                      >
                        {parts.map((p, pIdx) => {
                          if (urlRegex.test(p)) {
                            const isYouTube = p.includes('youtube.com/results');
                            return (
                              <a
                                key={pIdx}
                                href={p}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1.5 px-4 py-2.5 mt-2 rounded-2xl font-bold text-xs shadow-sm border border-orange-100 transition-all active:scale-[0.98] ${
                                  isYouTube 
                                    ? 'bg-red-50 hover:bg-red-105 text-red-650'
                                    : 'bg-orange-50 hover:bg-orange-105 text-orange-700'
                                }`}
                              >
                                {isYouTube ? (
                                  <>
                                    <Play className="w-3.5 h-3.5 stroke-[2.5]" />
                                    <span>Watch Recipe Videos on YouTube</span>
                                  </>
                                ) : (
                                  <>
                                    <span>Visit Recipe Reference</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </>
                                )}
                              </a>
                            );
                          }
                          return p;
                        })}
                      </p>
                    </React.Fragment>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <p>Could not fetch receipt instructions at this time.</p>
              </div>
            )}
          </div>

          {/* Sticky footer close bar */}
          <div className="p-4 border-t border-gray-150/50 bg-gray-50 flex items-center justify-end">
            <button
              onClick={onClose}
              className="bg-orange-600 hover:bg-orange-700 active:scale-95 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-sm transition-all"
            >
              Done, back to planner
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

import React, { useState } from 'react';
import { 
  Plus, 
  X, 
  RotateCcw, 
  Utensils, 
  ArrowRight, 
  CheckCircle2, 
  BookOpen, 
  ChevronRight, 
  ChevronDown,
  History, 
  Trash2,
  ChefHat,
  Search,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CATEGORIES, Category } from '../constants';
import { Dish } from '../types';

interface PlannerViewProps {
  leftovers: { name: string; category: Category }[];
  setLeftovers: React.Dispatch<React.SetStateAction<{ name: string; category: Category }[]>>;
  suggestedMenu: { name: string; category: Category; locked?: boolean }[];
  setSuggestedMenu: React.Dispatch<React.SetStateAction<{ name: string; category: Category; locked?: boolean }[]>>;
  availableDishes: Dish[];
  setAvailableDishes: React.Dispatch<React.SetStateAction<Dish[]>>;
  recentlySuggested: string[];
  setRecentlySuggested: React.Dispatch<React.SetStateAction<string[]>>;
  recentDishes: string[];
  includeHiTea: boolean;
  setIncludeHiTea: (val: boolean) => void;
  includeDesserts: boolean;
  setIncludeDesserts: (val: boolean) => void;
  includeRice: boolean;
  setIncludeRice: (val: boolean) => void;
  setNotification: (notif: { message: string; type: 'success' | 'error' } | null) => void;
  onFetchRecipe: (dishName: string) => void;
  onConfirmMenu: () => void;
}

export default function PlannerView({
  leftovers,
  setLeftovers,
  suggestedMenu,
  setSuggestedMenu,
  availableDishes,
  setAvailableDishes,
  recentlySuggested,
  setRecentlySuggested,
  recentDishes,
  includeHiTea,
  setIncludeHiTea,
  includeDesserts,
  setIncludeDesserts,
  includeRice,
  setIncludeRice,
  setNotification,
  onFetchRecipe,
  onConfirmMenu,
}: PlannerViewProps) {
  const [isPrefsExpanded, setIsPrefsExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ name: string; category: string }[]>([]);
  const [isAddingNewInline, setIsAddingNewInline] = useState(false);
  const [newDishNameInline, setNewDishNameInline] = useState('');
  const [newDishCatsInline, setNewDishCatsInline] = useState<Category[]>([]);

  // Toggle Leftover Inclusion
  const handleToggleLeftover = (dish: { name: string; category: Category }) => {
    if (leftovers.some((l) => l.name === dish.name)) {
      setLeftovers(leftovers.filter((l) => l.name !== dish.name));
    } else {
      setLeftovers([...leftovers, dish]);
    }
  };

  // Generate standard or High tea menu plan
  const handleGenerateMenu = () => {
    // Collect non-locked suggestions to add to rotation history 
    const dishesToRotate = suggestedMenu.filter((s) => !s.locked).map((s) => s.name);
    let updatedRecentlySuggested = [...recentlySuggested, ...dishesToRotate];
    
    // Prune buffer
    if (updatedRecentlySuggested.length > 45) {
      updatedRecentlySuggested = updatedRecentlySuggested.slice(-45);
    }
    setRecentlySuggested(updatedRecentlySuggested);

    const newSuggestions: { name: string; category: Category; locked?: boolean }[] = [];
    const lockedDishes = suggestedMenu.filter((s) => s.locked);
    newSuggestions.push(...lockedDishes);

    if (includeHiTea) {
      // High Tea algorithm: 5 Snacks + 2 Desserts + 2 Drinks
      const getSuggestions = (cat: Category, count: number) => {
        const suggestions: { name: string; category: Category }[] = [];
        const alreadyInMenuCount = lockedDishes.filter((d) => d.category === cat).length;
        const needed = count - alreadyInMenuCount;

        if (needed <= 0) return [];

        let possibleDishes = availableDishes.filter((d) => 
          d.categories.includes(cat) && 
          !recentDishes.includes(d.name) &&
          !updatedRecentlySuggested.includes(d.name) &&
          !newSuggestions.find((s) => s.name === d.name) &&
          (includeRice || !d.categories.includes(CATEGORIES.RICE))
        );

        if (possibleDishes.length < needed) {
          possibleDishes = availableDishes.filter((d) => 
            d.categories.includes(cat) &&
            !newSuggestions.find((s) => s.name === d.name) &&
            (includeRice || !d.categories.includes(CATEGORIES.RICE))
          );
        }

        const shuffled = [...possibleDishes].sort(() => Math.random() - 0.5);
        for (let i = 0; i < Math.min(needed, shuffled.length); i++) {
          suggestions.push({ name: shuffled[i].name, category: cat });
        }
        return suggestions;
      };

      newSuggestions.push(...getSuggestions(CATEGORIES.SNACK, 5));
      newSuggestions.push(...getSuggestions(CATEGORIES.DESSERT, 2));
      newSuggestions.push(...getSuggestions(CATEGORIES.DRINK, 2));
    } else {
      // Standard main course selection
      const currentCovered = new Set<Category>();
      
      // Account for leftovers first 
      leftovers.forEach((l) => {
        const dishData = availableDishes.find((d) => d.name === l.name);
        dishData?.categories.forEach((cat) => currentCovered.add(cat));
      });

      // Account for locked dishes
      lockedDishes.forEach((l) => {
        const dishData = availableDishes.find((d) => d.name === l.name);
        dishData?.categories.forEach((cat) => currentCovered.add(cat));
      });

      const categoriesToCover = [CATEGORIES.CHICKEN, CATEGORIES.DAAL, CATEGORIES.VEGETABLE] as Category[];
      if (includeDesserts) categoriesToCover.push(CATEGORIES.DESSERT);
      if (includeRice) categoriesToCover.push(CATEGORIES.RICE);

      while (true) {
        const missing = categoriesToCover.filter((cat) => !currentCovered.has(cat));
        if (missing.length === 0) break;

        const targetCat = missing[Math.floor(Math.random() * missing.length)];
        
        let possibleDishes = availableDishes.filter((d) => 
          d.categories.includes(targetCat) && 
          !recentDishes.includes(d.name) &&
          !newSuggestions.some((s) => s.name === d.name) &&
          !leftovers.some((l) => l.name === d.name) &&
          !updatedRecentlySuggested.includes(d.name) &&
          (includeRice || !d.categories.includes(CATEGORIES.RICE))
        );

        if (possibleDishes.length === 0) {
          possibleDishes = availableDishes.filter((d) => 
            d.categories.includes(targetCat) &&
            !newSuggestions.some((s) => s.name === d.name) &&
            !leftovers.some((l) => l.name === d.name) &&
            (includeRice || !d.categories.includes(CATEGORIES.RICE))
          );
          if (possibleDishes.length === 0) {
            setRecentlySuggested([]); // Reset session cache to unlock entries
          }
        }

        if (possibleDishes.length === 0) break; 

        // Sort by how many categories the dish satisfies
        possibleDishes.sort((a, b) => {
          const aCover = a.categories.filter((c) => !currentCovered.has(c)).length;
          const bCover = b.categories.filter((c) => !currentCovered.has(c)).length;
          return bCover - aCover;
        });

        const bestCount = possibleDishes[0].categories.filter((c) => !currentCovered.has(c)).length;
        const bestOptions = possibleDishes.filter((d) => d.categories.filter((c) => !currentCovered.has(c)).length === bestCount);
        const selected = bestOptions[Math.floor(Math.random() * bestOptions.length)];

        newSuggestions.push({ name: selected.name, category: selected.categories.join(' + ') as Category });
        selected.categories.forEach((c) => currentCovered.add(c));
      }
    }

    setSuggestedMenu(newSuggestions);
    setNotification({ message: 'Menu regenerated successfully!', type: 'success' });
  };

  const handleToggleLock = (idx: number) => {
    const updated = [...suggestedMenu];
    updated[idx] = { ...updated[idx], locked: !updated[idx].locked };
    setSuggestedMenu(updated);
  };

  const saveInlineDish = () => {
    if (!newDishNameInline.trim() || newDishCatsInline.length === 0) return;
    
    const nd: Dish = {
      name: newDishNameInline.trim(),
      categories: newDishCatsInline
    };

    setAvailableDishes((prev) => [...prev, nd]);
    setLeftovers((prev) => [...prev, { name: nd.name, category: nd.categories.join(' + ') as Category }]);
    setNotification({ message: `"${nd.name}" saved to library and selected as leftover!`, type: 'success' });

    // Reset inline addition state
    setIsAddingNewInline(false);
    setNewDishNameInline('');
    setNewDishCatsInline([]);
    setSearchQuery('');
    setSearchResults([]);
  };

  const hasSuggestionsOrLeftovers = suggestedMenu.length > 0 || leftovers.length > 0;

  return (
    <div className="space-y-5 pb-20 p-4">
      {/* Search leftover segment */}
      <section className="bg-white rounded-3xl border border-orange-55 shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-2">
          <RotateCcw className="w-5 h-5 text-orange-55" />
          <h2 className="text-sm font-black text-gray-900 uppercase tracking-wider">Any leftovers in the fridge?</h2>
        </div>

        <div className="space-y-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search / select leftover dish..."
              className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all placeholder:text-gray-400"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                if (val.length > 1) {
                  const filtered = availableDishes
                    .filter((d) => d.name.toLowerCase().includes(val.toLowerCase()))
                    .map((d) => ({ name: d.name, category: d.categories.join(' + ') }));
                  setSearchResults(filtered.slice(0, 5));
                } else {
                  setSearchResults([]);
                }
              }}
              id="search-leftover-input"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          </div>

          {/* Inline Selection Dropdown */}
          <AnimatePresence>
            {(searchResults.length > 0 || (searchQuery.length > 1 && !availableDishes.some((d) => d.name.toLowerCase() === searchQuery.toLowerCase()))) && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden max-h-56 overflow-y-auto"
              >
                {searchResults.map((sr) => (
                  <button
                    key={sr.name}
                    onClick={() => {
                      if (!leftovers.some((l) => l.name === sr.name)) {
                        setLeftovers([...leftovers, { name: sr.name, category: sr.category as Category }]);
                      }
                      setSearchQuery('');
                      setSearchResults([]);
                    }}
                    className="w-full text-left p-3 hover:bg-orange-55/10 flex justify-between items-center transition-colors"
                  >
                    <div>
                      <p className="text-sm font-bold text-gray-800">{sr.name}</p>
                      <p className="text-[10px] text-gray-400 font-semibold uppercase">{sr.category}</p>
                    </div>
                    <Plus className="w-4 h-4 text-orange-600" />
                  </button>
                ))}

                {/* Inline Addition Link */}
                {searchQuery.length > 1 && !availableDishes.some((d) => d.name.toLowerCase() === searchQuery.toLowerCase()) && (
                  <button
                    onClick={() => {
                      setNewDishNameInline(searchQuery);
                      setIsAddingNewInline(true);
                      setSearchResults([]);
                    }}
                    className="w-full text-left p-3.5 bg-orange-50/50 hover:bg-orange-100/50 flex justify-between items-center border-t border-orange-100"
                  >
                    <div>
                      <span className="text-xs font-bold text-orange-850 block">Register "{searchQuery}"</span>
                      <span className="text-[10px] text-orange-600 font-medium">Create a new recipe and select it as leftover</span>
                    </div>
                    <Plus className="w-5 h-5 text-orange-600" />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Inline Addition Drawer */}
          <AnimatePresence>
            {isAddingNewInline && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-orange-50/30 p-4 rounded-2xl border border-orange-100 overflow-hidden space-y-3"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-orange-850 uppercase tracking-widest">Select Category</span>
                  <button
                    onClick={() => setIsAddingNewInline(false)}
                    className="text-gray-400 hover:text-gray-650"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {Object.values(CATEGORIES).map((cat) => {
                    const isSelected = newDishCatsInline.includes(cat);
                    return (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => {
                          if (isSelected) {
                            setNewDishCatsInline((prev) => prev.filter((c) => c !== cat));
                          } else {
                            setNewDishCatsInline((prev) => [...prev, cat]);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                          isSelected
                            ? 'bg-orange-600 border-orange-600 text-white'
                            : 'bg-white border-orange-200 text-orange-600 hover:bg-orange-100/50'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                <button
                  disabled={newDishCatsInline.length === 0}
                  onClick={saveInlineDish}
                  className="w-full bg-orange-600 text-white font-bold text-xs py-2.5 rounded-xl disabled:opacity-50"
                >
                  Save and Add Selected Leftover
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Leftover tags display */}
          <div className="flex flex-wrap gap-1.5 pt-1.5">
            {leftovers.map((l) => (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                key={l.name}
                className="flex items-center gap-1.5 bg-green-50 text-green-850 px-3.5 py-1.5 rounded-full border border-green-150 text-xs font-bold"
              >
                <span>{l.name}</span>
                <button
                  onClick={() => handleToggleLeftover(l)}
                  className="hover:text-green-950 p-0.5 rounded-inner"
                >
                  <X className="w-3 h-3 stroke-[2.5]" />
                </button>
              </motion.div>
            ))}
            {leftovers.length === 0 && (
              <p className="text-gray-400 text-xs italic py-1 pl-1">No leaks, no leftovers! All fresh ingredients today.</p>
            )}
          </div>
        </div>
      </section>

      {/* Diet & Menu Configurations */}
      <div className="bg-white p-5 rounded-3xl border border-orange-50/50 shadow-sm">
        <button
          onClick={() => setIsPrefsExpanded(!isPrefsExpanded)}
          className="w-full text-left text-sm font-black text-gray-900 flex items-center justify-between uppercase tracking-wide focus:outline-none group cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-orange-600 group-hover:rotate-45 transition-transform duration-300" />
            Meal Inclusion Prefs
          </span>
          <div className="flex items-center gap-2">
            {/* Show an indicator badge of current state when collapsed */}
            {!isPrefsExpanded && (
              <span className="text-[10px] lowercase font-normal text-gray-400 bg-gray-50 px-2.5 py-1 rounded-full border border-gray-100 normal-case">
                {includeHiTea ? "hi-tea" : [includeDesserts && "desserts", includeRice && "rice"].filter(Boolean).join(" + ") || "standard"}
              </span>
            )}
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isPrefsExpanded ? 'rotate-180 text-orange-600' : ''}`} />
          </div>
        </button>

        <AnimatePresence initial={false}>
          {isPrefsExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0, marginTop: 0 }}
              animate={{ height: "auto", opacity: 1, marginTop: 16 }}
              exit={{ height: 0, opacity: 0, marginTop: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden space-y-3"
            >
              <label className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl cursor-pointer group active:scale-[0.99] transition-all">
                <div className="space-y-0.5">
                  <span className="font-bold text-gray-800 text-sm group-hover:text-orange-650 transition-colors">Hi Tea Mode Menu</span>
                  <p className="text-[10px] text-gray-400">Yields 5 Snacks, 2 Desserts & 2 Drinks on Suggestion</p>
                </div>
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="peer sr-only" 
                    checked={includeHiTea}
                    onChange={(e) => {
                      setIncludeHiTea(e.target.checked);
                      if (e.target.checked) setIncludeDesserts(false);
                    }}
                  />
                  <div className="w-10 h-6 bg-gray-200 rounded-full peer peer-checked:bg-orange-600 transition-colors"></div>
                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full peer-checked:translate-x-4 transition-transform font-bold text-xs"></div>
                </div>
              </label>

              {!includeHiTea && (
                <label className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl cursor-pointer group active:scale-[0.99] transition-all">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-800 text-sm group-hover:text-orange-650 transition-colors">Include Desserts</span>
                    <p className="text-[10px] text-gray-400">Suggest authentic desserts in daily dinner rotations</p>
                  </div>
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      className="peer sr-only" 
                      checked={includeDesserts}
                      onChange={(e) => setIncludeDesserts(e.target.checked)}
                    />
                    <div className="w-10 h-6 bg-gray-200 rounded-full peer peer-checked:bg-orange-600 transition-colors"></div>
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full peer-checked:translate-x-4 transition-transform font-bold text-xs"></div>
                  </div>
                </label>
              )}

              {!includeHiTea && (
                <label className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl cursor-pointer group active:scale-[0.99] transition-all">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-850 text-sm group-hover:text-orange-650 transition-colors">Include Rice Main dishes</span>
                    <p className="text-[10px] text-gray-400">Adds authentic Rice Pilaf, Biryani, and fried rice variations</p>
                  </div>
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      className="peer sr-only" 
                      checked={includeRice}
                      onChange={(e) => setIncludeRice(e.target.checked)}
                    />
                    <div className="w-10 h-6 bg-gray-200 rounded-full peer peer-checked:bg-orange-600 transition-colors"></div>
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full peer-checked:translate-x-4 transition-transform font-bold text-xs"></div>
                  </div>
                </label>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Primary Suggest button banner */}
      <div className="flex flex-col items-center">
        <button
          onClick={handleGenerateMenu}
          className="group relative w-full flex items-center justify-center gap-2.5 bg-orange-600 text-white py-4 px-6 rounded-full font-extrabold text-base hover:bg-orange-700 transition-all shadow-xl hover:shadow-orange-200 focus:outline-none active:scale-[0.97]"
          id="btn-suggest-today-plan"
        >
          <Utensils className="w-5 h-5" />
          <span>Suggest Today's Menu</span>
          <ArrowRight className="w-5 h-5 relative group-hover:translate-x-1.5 transition-transform" />
        </button>
      </div>

      {/* Suggested plan grid */}
      <AnimatePresence mode="wait">
        {hasSuggestionsOrLeftovers && (
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-white rounded-3xl border border-orange-50 shadow-md overflow-hidden space-y-4 pb-5"
          >
            {/* Header banner */}
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-5 text-white flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base leading-tight">Authentic Desi Menu plan</h3>
                <p className="text-white/80 text-[10px] font-bold uppercase tracking-wider mt-0.5">Family dinner recommendation</p>
              </div>
              <ChefHat className="w-6 h-6 opacity-90" />
            </div>

            {/* List entries */}
            <div className="px-5 space-y-3">
              {/* Leftovers at top of suggested plan */}
              {leftovers.map((l, lIdx) => (
                <div
                  key={`leftover-card-${lIdx}`}
                  className="flex items-center justify-between p-3.5 bg-green-50/60 border border-green-100 rounded-2xl relative"
                >
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-black uppercase tracking-wider text-green-600">FRIDGE LEFTOVER</span>
                    <h4 className="font-bold text-gray-800 text-sm">{l.name}</h4>
                    <p className="text-[10px] text-gray-400 font-semibold">{l.category}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  </div>
                </div>
              ))}

              {/* Suggestions */}
              {suggestedMenu.map((s, idx) => (
                <div
                  key={`suggestion-card-${idx}`}
                  className="flex items-center justify-between p-3.5 bg-gray-50/90 border border-gray-100 rounded-2xl relative"
                >
                  <div className="flex items-center gap-4">
                    {/* Toggle Lock Pill */}
                    <button
                      onClick={() => handleToggleLock(idx)}
                      className="flex flex-col items-center gap-1 active:scale-95 transition-transform"
                      title={s.locked ? 'Unlock recipe' : 'Lock recipe'}
                    >
                      <div className={`relative w-9 h-4.5 rounded-full transition-colors ${s.locked ? 'bg-orange-650' : 'bg-gray-250'}`}>
                        <div className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 bg-white rounded-full transition-all ${s.locked ? 'translate-x-4.5' : ''}`} />
                      </div>
                      <span className={`text-[8px] font-extrabold uppercase tracking-tight ${s.locked ? 'text-orange-600 font-black' : 'text-gray-400 font-bold'}`}>
                        {s.locked ? 'Locked' : 'Lock'}
                      </span>
                    </button>

                    <div className="space-y-0.5">
                      <span className="text-[9px] font-black uppercase tracking-wider text-orange-600">TODAY'S CHOICE</span>
                      <h4 className="font-bold text-gray-800 text-sm leading-snug">{s.name}</h4>
                      <p className="text-[10px] text-gray-400 font-semibold">{s.category}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => onFetchRecipe(s.name)}
                    className="flex items-center gap-1 text-[10px] font-black text-orange-700 hover:text-orange-850 p-2 border border-orange-100/50 bg-white shadow-xs rounded-xl transition-all active:scale-95 whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-orange-600" />
                    Recipe?
                  </button>
                </div>
              ))}
            </div>

            {/* Complete workflow controls */}
            <div className="pt-2 px-5 flex gap-2">
              <button
                onClick={onConfirmMenu}
                className="flex-1 bg-gray-900 active:scale-95 text-white font-bold text-xs py-3.5 rounded-2xl hover:bg-black transition-all shadow-md"
              >
                Confirm and Save to History
              </button>

              <button
                onClick={handleGenerateMenu}
                className="flex-1 border border-orange-200 text-orange-700 bg-orange-50/50 hover:bg-orange-100/50 active:scale-95 font-bold text-xs py-3.5 rounded-2xl transition-all flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-4 h-4" />
                Regenerate
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

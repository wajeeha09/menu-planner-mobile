import React, { useState } from 'react';
import { Search, Plus, Trash2, BookOpen, ChefHat, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CATEGORIES, Category } from '../constants';
import { Dish } from '../types';

interface LibraryViewProps {
  availableDishes: Dish[];
  setAvailableDishes: React.Dispatch<React.SetStateAction<Dish[]>>;
  setNotification: (notif: { message: string; type: 'success' | 'error' } | null) => void;
}

export default function LibraryView({
  availableDishes,
  setAvailableDishes,
  setNotification,
}: LibraryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newDishName, setNewDishName] = useState('');
  const [newDishCats, setNewDishCats] = useState<Category[]>([]);

  // Filter available dishes
  const filteredDishes = availableDishes.filter((dish) => {
    const matchesSearch = dish.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || dish.categories.includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  const handleDeleteDish = (dishName: string) => {
    setAvailableDishes((prev) => prev.filter((d) => d.name !== dishName));
    setNotification({ message: `"${dishName}" has been removed.`, type: 'success' });
  };

  const handleAddNewDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDishName.trim()) {
      setNotification({ message: 'Please enter a name for the dish.', type: 'error' });
      return;
    }
    if (newDishCats.length === 0) {
      setNotification({ message: 'Please select at least one category.', type: 'error' });
      return;
    }

    const trimmedName = newDishName.trim();
    const alreadyExists = availableDishes.some(
      (d) => d.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (alreadyExists) {
      setNotification({ message: `"${trimmedName}" already exists!`, type: 'error' });
      return;
    }

    const newDish: Dish = {
      name: trimmedName,
      categories: newDishCats,
    };

    setAvailableDishes((prev) => [...prev, newDish]);
    setNotification({ message: `Added "${trimmedName}" to your Recipe Library!`, type: 'success' });
    
    // Reset form
    setNewDishName('');
    setNewDishCats([]);
    setIsAddingNew(false);
  };

  const toggleCategorySelection = (cat: Category) => {
    if (newDishCats.includes(cat)) {
      setNewDishCats((prev) => prev.filter((c) => c !== cat));
    } else {
      setNewDishCats((prev) => [...prev, cat]);
    }
  };

  return (
    <div className="space-y-4 pb-20 p-4">
      {/* Search and Quick Selection Chips */}
      <div className="bg-white p-4 rounded-3xl border border-orange-50 shadow-sm space-y-3">
        <div className="relative">
          <input
            type="text"
            className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:bg-white focus:border-orange-600 focus:ring-4 focus:ring-orange-100/60 peer outline-none transition-all placeholder:text-gray-400 font-medium text-gray-800"
            placeholder="Search all recipes / dishes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="library-search-input"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-orange-600 w-4 h-4 transition-colors" />
        </div>

        {/* Categories Horizontal scrolling chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4 mask-right">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all active:scale-95 ${
              selectedCategory === 'all'
                ? 'bg-orange-600 border-orange-600 text-white'
                : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
            }`}
          >
            All Recipes ({availableDishes.length})
          </button>
          {Object.values(CATEGORIES).map((cat) => {
            const count = availableDishes.filter((d) => d.categories.includes(cat)).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all active:scale-95 ${
                  isSelected
                    ? 'bg-orange-600 border-orange-600 text-white shadow-sm shadow-orange-100'
                    : 'bg-gray-55 border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid List representation */}
      <div className="grid grid-cols-2 gap-3">
        <AnimatePresence>
          {filteredDishes.map((dish, index) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              key={dish.name}
              className="bg-white p-3 rounded-2xl border border-orange-50/50 shadow-sm flex flex-col justify-between hover:border-orange-200 transition-colors group relative"
            >
              <div className="space-y-1">
                <h3 className="font-bold text-gray-850 text-sm leading-snug line-clamp-2 pr-6">
                  {dish.name}
                </h3>
                <div className="flex flex-wrap gap-1">
                  {dish.categories.map((c) => (
                    <span
                      key={c}
                      className="text-[9px] px-1.5 py-0.5 bg-orange-55/10 text-orange-700 font-bold rounded"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50">
                <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                  Authentic Desi
                </span>
                
                <button
                  onClick={() => handleDeleteDish(dish.name)}
                  className="p-1 px-2 text-red-400 hover:text-red-650 hover:bg-red-50 rounded-lg transition-colors active:scale-90"
                  title="Remove dish"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredDishes.length === 0 && (
          <div className="col-span-2 text-center py-16 bg-white rounded-3xl border border-dashed border-gray-100">
            <BookOpen className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 italic text-sm">No recipes found matching your filters.</p>
          </div>
        )}
      </div>

      {/* Floating Action Button for Android */}
      <button
        onClick={() => setIsAddingNew(true)}
        className="fixed bottom-20 right-5 bg-orange-600 hover:bg-orange-700 active:scale-95 text-white p-4 rounded-full shadow-xl hover:shadow-orange-200 transition-all z-20 flex items-center justify-center border-2 border-white"
        title="Add Custom Recipe"
        id="btn-fab-add"
      >
        <Plus className="w-6 h-6 stroke-[2.5]" />
      </button>

      {/* Modern Dialog/Bottom Sheet for adding new dish */}
      <AnimatePresence>
        {isAddingNew && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            {/* Backdrop cover */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
              onClick={() => setIsAddingNew(false)}
            />

            {/* Container */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 280 }}
              className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden relative z-10 flex flex-col max-h-[90vh]"
            >
              {/* Sheet Header indicator for mobile */}
              <div className="sm:hidden w-12 h-1.5 bg-gray-250 rounded-full mx-auto my-3" />

              <div className="p-6 overflow-y-auto space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-orange-600" />
                    Add Custom Recipe
                  </h3>
                  <button
                    onClick={() => setIsAddingNew(false)}
                    className="p-1.5 text-gray-400 hover:text-gray-650 hover:bg-gray-50 rounded-full transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleAddNewDish} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                      Recipe Dish Name
                    </label>
                    <input
                      type="text"
                      className="w-full p-3.5 bg-gray-50 border border-gray-150 rounded-xl text-sm focus:ring-2 focus:ring-orange-55 focus:border-transparent outline-none transition-all placeholder:text-gray-400 font-medium"
                      placeholder="e.g. Chicken Ginger Handi..."
                      value={newDishName}
                      onChange={(e) => setNewDishName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                      Recipe Categories (Select all that apply)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {Object.values(CATEGORIES).map((cat) => {
                        const isSelected = newDishCats.includes(cat);
                        return (
                          <button
                            type="button"
                            key={cat}
                            onClick={() => toggleCategorySelection(cat)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-black border transition-all shadow-sm ${
                              isSelected
                                ? 'bg-orange-600 border-orange-600 text-white'
                                : 'bg-gray-55 border-gray-200 text-gray-600 hover:bg-gray-100'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-orange-600 hover:bg-orange-700 active:scale-95 text-white py-4 rounded-xl font-bold transition-all shadow-lg hover:shadow-orange-100 flex items-center justify-center gap-2 text-sm"
                    >
                      <Plus className="w-4 h-4" />
                      Save to Library
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

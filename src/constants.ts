
export const CATEGORIES = {
  CHICKEN: "Chicken",
  DAAL: "Daal",
  VEGETABLE: "Vegetable",
  RICE: "Rice",
  SNACK: "Snack",
  DESSERT: "Dessert",
  DRINK: "Drink"
} as const;

export type Category = typeof CATEGORIES[keyof typeof CATEGORIES];

export interface Dish {
  name: string;
  categories: Category[];
}

export const ALL_DISHES: Dish[] = [
  // Chicken
  { name: "Chicken Karahi", categories: [CATEGORIES.CHICKEN] },
  { name: "Chicken Qorma", categories: [CATEGORIES.CHICKEN] },
  { name: "Chicken Biryani", categories: [CATEGORIES.CHICKEN, CATEGORIES.RICE] },
  { name: "Chicken Pulao", categories: [CATEGORIES.CHICKEN, CATEGORIES.RICE] },
  { name: "Chicken Handi", categories: [CATEGORIES.CHICKEN] },
  { name: "Chicken Jalfrezi", categories: [CATEGORIES.CHICKEN, CATEGORIES.VEGETABLE] },
  { name: "Chicken White Karahi", categories: [CATEGORIES.CHICKEN] },
  { name: "Chicken Nihari", categories: [CATEGORIES.CHICKEN] },
  { name: "Chicken Haleem", categories: [CATEGORIES.CHICKEN, CATEGORIES.DAAL] },
  { name: "Chicken Tikka Masala", categories: [CATEGORIES.CHICKEN] },
  { name: "Chicken Roast", categories: [CATEGORIES.CHICKEN] },
  { name: "Chicken Ginger", categories: [CATEGORIES.CHICKEN] },
  { name: "Chicken Achari", categories: [CATEGORIES.CHICKEN] },
  { name: "Chicken Stew", categories: [CATEGORIES.CHICKEN, CATEGORIES.VEGETABLE] },
  
  // Daal
  { name: "Daal Mash (Urad)", categories: [CATEGORIES.DAAL] },
  { name: "Daal Chana (Split Chickpeas)", categories: [CATEGORIES.DAAL] },
  { name: "Daal Moong Masoor (Yellow/Red)", categories: [CATEGORIES.DAAL] },
  { name: "Daal Palak (Lentils with Spinach)", categories: [CATEGORIES.DAAL, CATEGORIES.VEGETABLE] },
  { name: "Daal Makhni", categories: [CATEGORIES.DAAL] },
  { name: "Tadka Daal", categories: [CATEGORIES.DAAL] },
  { name: "Lobia (Black-eyed peas)", categories: [CATEGORIES.DAAL] },
  { name: "Mixed Daal", categories: [CATEGORIES.DAAL] },
  { name: "Mongi Masoor ki Daal", categories: [CATEGORIES.DAAL] },
  { name: "Chana Masala", categories: [CATEGORIES.DAAL] },
  
  // Vegetable
  { name: "Aloo Gobi (Potato & Cauliflower)", categories: [CATEGORIES.VEGETABLE] },
  { name: "Bhindi Masala (Okra)", categories: [CATEGORIES.VEGETABLE] },
  { name: "Aloo Palak (Potato & Spinach)", categories: [CATEGORIES.VEGETABLE] },
  { name: "Baingan Bharta (Eggplant)", categories: [CATEGORIES.VEGETABLE] },
  { name: "Mix Sabzi", categories: [CATEGORIES.VEGETABLE] },
  { name: "Aloo Matar (Potato & Peas)", categories: [CATEGORIES.VEGETABLE] },
  { name: "Karela (Bitter Gourd)", categories: [CATEGORIES.VEGETABLE] },
  { name: "Turai (Ridge Gourd)", categories: [CATEGORIES.VEGETABLE] },
  { name: "Kaddu (Pumpkin)", categories: [CATEGORIES.VEGETABLE] },
  { name: "Sarson ka Saag", categories: [CATEGORIES.VEGETABLE] },
  { name: "Shimla Mirch Aloo (Bell Pepper & Potato)", categories: [CATEGORIES.VEGETABLE] },
  { name: "Arvi (Taro Root)", categories: [CATEGORIES.VEGETABLE] },
  { name: "Matar Paneer", categories: [CATEGORIES.VEGETABLE] },
  { name: "Gajar Matar Aloo", categories: [CATEGORIES.VEGETABLE] },

  // Snacks
  { name: "Samosa", categories: [CATEGORIES.SNACK] },
  { name: "Pakora", categories: [CATEGORIES.SNACK] },
  { name: "Dahi Bhalla", categories: [CATEGORIES.SNACK] },
  { name: "Fruit Chaat", categories: [CATEGORIES.SNACK] },
  { name: "Chana Chaat", categories: [CATEGORIES.SNACK] },
  { name: "Chicken Wings", categories: [CATEGORIES.SNACK] },
  { name: "Spring Rolls", categories: [CATEGORIES.SNACK] },
  { name: "Shami Kabab", categories: [CATEGORIES.SNACK] },

  // Desserts
  { name: "Kheer", categories: [CATEGORIES.DESSERT, CATEGORIES.RICE] },
  { name: "Gulab Jamun", categories: [CATEGORIES.DESSERT] },
  { name: "Gajar ka Halwa", categories: [CATEGORIES.DESSERT] },
  { name: "Jalebi", categories: [CATEGORIES.DESSERT] },
  { name: "Ras Malai", categories: [CATEGORIES.DESSERT] },
  { name: "Zarda", categories: [CATEGORIES.DESSERT, CATEGORIES.RICE] },
  { name: "Shahi Tukray", categories: [CATEGORIES.DESSERT] },
  { name: "Kulfi", categories: [CATEGORIES.DESSERT] },

  // Drinks
  { name: "Kashmiri Chai", categories: [CATEGORIES.DRINK] },
  { name: "Doodh Patti", categories: [CATEGORIES.DRINK] },
  { name: "Mint Margarita", categories: [CATEGORIES.DRINK] },
  { name: "Mango Lassi", categories: [CATEGORIES.DRINK] },
  { name: "Peach Iced Tea", categories: [CATEGORIES.DRINK] },
  { name: "Lemonade", categories: [CATEGORIES.DRINK] },
  { name: "Cold Coffee", categories: [CATEGORIES.DRINK] },
  { name: "Pina Colada", categories: [CATEGORIES.DRINK] },
  
  // Rice
  { name: "Plain Rice", categories: [CATEGORIES.RICE] },
  { name: "Egg Fried Rice", categories: [CATEGORIES.RICE, CATEGORIES.VEGETABLE] },
  { name: "Vegetable Pulao", categories: [CATEGORIES.RICE, CATEGORIES.VEGETABLE] },
  { name: "Matar Pulao", categories: [CATEGORIES.RICE, CATEGORIES.VEGETABLE] },
  { name: "Zeera Rice", categories: [CATEGORIES.RICE] },
  { name: "Chicken Fried Rice", categories: [CATEGORIES.RICE, CATEGORIES.CHICKEN] },
  { name: "Kabuli Pulao", categories: [CATEGORIES.RICE, CATEGORIES.CHICKEN] }
];

export const DISH_MAP: Record<Category, string[]> = {
  [CATEGORIES.CHICKEN]: ALL_DISHES.filter(d => d.categories.includes(CATEGORIES.CHICKEN)).map(d => d.name),
  [CATEGORIES.DAAL]: ALL_DISHES.filter(d => d.categories.includes(CATEGORIES.DAAL)).map(d => d.name),
  [CATEGORIES.VEGETABLE]: ALL_DISHES.filter(d => d.categories.includes(CATEGORIES.VEGETABLE)).map(d => d.name),
  [CATEGORIES.SNACK]: ALL_DISHES.filter(d => d.categories.includes(CATEGORIES.SNACK)).map(d => d.name),
  [CATEGORIES.DESSERT]: ALL_DISHES.filter(d => d.categories.includes(CATEGORIES.DESSERT)).map(d => d.name),
  [CATEGORIES.DRINK]: ALL_DISHES.filter(d => d.categories.includes(CATEGORIES.DRINK)).map(d => d.name),
  [CATEGORIES.RICE]: ALL_DISHES.filter(d => d.categories.includes(CATEGORIES.RICE)).map(d => d.name)
};

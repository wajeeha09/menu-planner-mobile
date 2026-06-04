import { Category } from './constants';

export interface MenuEntry {
  date: string;
  dishes: { name: string; category: Category }[];
}

export interface Dish {
  name: string;
  categories: Category[];
}

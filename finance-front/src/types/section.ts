import { Category } from './category';

export type Section = {
  id: number;
  name: string;
  categories: Partial<Category>[];
  createdAt: string;
};

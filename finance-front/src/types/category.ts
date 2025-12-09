export type Category = {
  id: number;
  name: string;
  createdAt: string;
  patterns: Pattern[];
  type: 'ALL' | 'GREATER_THAN' | 'LESS_THAN' | 'EQUAL';
  isNeutral?: boolean;
  value?: number;
};

type Pattern = {
  id: number;
  categoryId: number;
  pattern: string;
};

export type Statement = {
  id: number;
  date: string;
  createdAt: string;
  bankAccount: string;
  value: number;
  description: string;
  categories: { id: number; name: string }[];
  sections: { id: number; name: string }[];
  isDuplicate: boolean;
};

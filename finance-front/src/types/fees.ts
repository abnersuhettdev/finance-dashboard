import { Platform } from './platform';

export type Fee = {
  id: number;
  name: string;
  type: string;
  value: number;
  offer: string;
  platforms: Platform[];
  createdAt: string;
};

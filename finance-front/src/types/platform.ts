export type Platform = {
  id: number;
  label: string;
  key: string;
  retentionActive?: boolean;
  daysAmount?: number;
  onlyBusinessDays?: boolean;

  updatedAt?: Date;
};

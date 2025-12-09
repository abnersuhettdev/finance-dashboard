export const isWeekend = (d: Date) => {
  const day = d.getDay();
  return day === 0 || day === 6;
};

export const addCalendarDays = (date: Date, days: number) => {
  const r = new Date(date);
  r.setDate(r.getDate() + days);
  return r;
};

export const addBusinessDays = (date: Date, businessDays: number) => {
  if (businessDays <= 0) return new Date(date);
  let added = 0;
  let cur = new Date(date);
  while (added < businessDays) {
    cur = addCalendarDays(cur, 1);
    if (!isWeekend(cur)) added++;
  }
  return cur;
};

export const calcReleaseAt = (
  saleCreatedAt: Date,
  retentionActive: boolean,
  days: number,
  onlyBusinessDays: boolean
): Date => {
  if (!retentionActive || days <= 0) return new Date(saleCreatedAt);
  return onlyBusinessDays
    ? addBusinessDays(saleCreatedAt, days)
    : addCalendarDays(saleCreatedAt, days);
};

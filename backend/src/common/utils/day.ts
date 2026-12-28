const DAY_IN_MS = 24 * 60 * 60 * 1000;

const toDay = (date: Date) => date.toISOString().slice(0, 10);

/** Days are `YYYY-MM-DD` and change at midnight UTC. */
export const todayInUtc = () => toDay(new Date());

export const addDays = (day: string, amount: number) =>
  toDay(new Date(new Date(day).getTime() + amount * DAY_IN_MS));

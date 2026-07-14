import {
  addDays,
  differenceInCalendarDays,
  endOfDay,
  format,
  isToday,
  isYesterday,
  parseISO,
  startOfDay,
  subDays,
} from 'date-fns';

export function todayDateOnly(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function toDateOnly(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export interface DateRange {
  startIso: string;
  endIso: string;
}

// Inclusive range covering the last `days` calendar days, ending today.
export function lastNDaysRange(days: number): DateRange {
  const end = endOfDay(new Date());
  const start = startOfDay(subDays(end, days - 1));
  return { startIso: start.toISOString(), endIso: end.toISOString() };
}

export function formatDisplayDate(iso: string): string {
  return format(parseISO(iso), 'MMM d, yyyy');
}

export function formatDisplayTime(iso: string): string {
  return format(parseISO(iso), 'h:mm a');
}

export function formatDisplayDateTime(iso: string): string {
  return format(parseISO(iso), 'MMM d, yyyy · h:mm a');
}

// "Today" / "Yesterday" / "Mar 3" — used in log history lists.
export function formatRelativeDay(iso: string): string {
  const date = parseISO(iso);
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'MMM d');
}

export function daysBetween(startIso: string, endIso: string): number {
  return differenceInCalendarDays(parseISO(endIso), parseISO(startIso));
}

export function addDaysToDateOnly(dateOnly: string, days: number): string {
  return toDateOnly(addDays(parseISO(dateOnly), days));
}

export function currentCycleDay(cycleStartDate: string): number {
  return daysBetween(cycleStartDate, new Date().toISOString()) + 1;
}

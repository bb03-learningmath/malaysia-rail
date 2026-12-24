import { CALENDAR } from '../config/balance';
const DAY = 86400000, EPOCH = Date.UTC(CALENDAR.startYear, CALENDAR.startMonth - 1, 1);
const date = (day: number) => new Date(EPOCH + day * DAY);
/** Day 0 is 1 January 2027. Months count from 0 = January 2027. */
export const yearOf = (day: number) => date(day).getUTCFullYear();
export const monthIndex = (day: number) => (yearOf(day) - CALENDAR.startYear) * 12 + date(day).getUTCMonth() - (CALENDAR.startMonth - 1);
export const calendarMonth = (day: number) => date(day).getUTCMonth();       // 0 = January
export const dayOfMonth = (day: number) => date(day).getUTCDate();
export const weekday = (day: number) => (date(day).getUTCDay() + 6) % 7;     // 0 = Monday
export const isMonthEnd = (day: number) => dayOfMonth(day + 1) === 1;
export const monthStart = (m: number) => (Date.UTC(CALENDAR.startYear, CALENDAR.startMonth - 1 + m, 1) - EPOCH) / DAY;

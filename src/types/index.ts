export interface User {
  id: string;
  email: string;
  name?: string;
  timezone: string;
  createdAt: Date;
}

export interface Entry {
  id: string;
  title?: string;
  content: string;
  mood: number;
  createdAt: Date;
  userId: string;
}

export interface Streak {
  id: string;
  currentStreak: number;
  longestStreak: number;
  lastEntry?: Date;
  userId: string;
}

export interface EntryFormData {
  title?: string;
  content: string;
  mood: number;
}

export interface DashboardStats {
  totalEntries: number;
  currentStreak: number;
  averageMood: number;
  longestStreak: number;
}

export interface MoodData {
  date: string;
  mood: number;
  count: number;
}

export interface Quote {
  text: string;
  author: string;
}

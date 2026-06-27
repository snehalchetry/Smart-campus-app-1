export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  department: string;
  semester: string;
  role: 'student' | 'admin';
  avatar?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  createdAt: string;
  userId: string;
}

export interface TimetableEntry {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string;
  endTime: string;
  subject: string;
  room: string;
  faculty: string;
  userId: string;
}

export interface AttendanceRecord {
  id: string;
  subject: string;
  date: string;
  status: 'present' | 'absent';
  userId: string;
}

export interface AttendanceSubject {
  id: string;
  name: string;
  totalClasses: number;
  attendedClasses: number;
  userId: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
  category: 'general' | 'exam' | 'event' | 'academic';
  pinned: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  color: string;
  userId: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

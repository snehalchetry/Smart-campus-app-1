'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '@/types';
import { getItem, setItem, removeItem, generateId } from '@/lib/storage';
import { getSeedTimetable, getSeedTasks, getSeedAttendanceSubjects } from '@/lib/seedData';
import { ensureDefaultData } from '@/lib/adminSeed';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => { success: boolean; error?: string; user?: User };
  signup: (data: SignupData) => { success: boolean; error?: string };
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  changePassword: (oldPassword: string, newPassword: string) => { success: boolean; error?: string };
}

interface SignupData {
  name: string;
  email: string;
  password: string;
  department: string;
  semester: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      ensureDefaultData();
      const savedUser = getItem<User | null>('sc_current_user', null);
      if (savedUser) {
        setUser(savedUser);
      }
      setIsLoading(false);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const seedDataForUser = useCallback((userId: string) => {
    const existingTimetable = getItem('sc_timetable_' + userId, []);
    if (existingTimetable.length === 0) {
      setItem('sc_timetable_' + userId, getSeedTimetable(userId));
    }
    const existingTasks = getItem('sc_tasks_' + userId, []);
    if (existingTasks.length === 0) {
      setItem('sc_tasks_' + userId, getSeedTasks(userId));
    }
    const existingAttendance = getItem('sc_attendance_' + userId, []);
    if (existingAttendance.length === 0) {
      setItem('sc_attendance_' + userId, getSeedAttendanceSubjects(userId));
    }
  }, []);

  const login = (email: string, password: string) => {
    const users = getItem<User[]>('sc_users', []);
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) {
      return { success: false, error: 'Invalid email or password' };
    }
    setUser(found);
    setItem('sc_current_user', found);
    seedDataForUser(found.id);
    return { success: true, user: found };
  };

  const signup = (data: SignupData) => {
    const users = getItem<User[]>('sc_users', []);
    if (users.find(u => u.email === data.email)) {
      return { success: false, error: 'An account with this email already exists' };
    }
    const newUser: User = {
      id: generateId(),
      name: data.name,
      email: data.email,
      password: data.password,
      phone: '',
      department: data.department,
      semester: data.semester,
      role: 'student',
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    setItem('sc_users', users);
    setUser(newUser);
    setItem('sc_current_user', newUser);
    seedDataForUser(newUser.id);
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    removeItem('sc_current_user');
  };

  const updateProfile = (data: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    setUser(updated);
    setItem('sc_current_user', updated);
    const users = getItem<User[]>('sc_users', []);
    const idx = users.findIndex(u => u.id === user.id);
    if (idx !== -1) {
      users[idx] = updated;
      setItem('sc_users', users);
    }
  };

  const changePassword = (oldPassword: string, newPassword: string) => {
    if (!user) return { success: false, error: 'Not authenticated' };
    if (user.password !== oldPassword) {
      return { success: false, error: 'Current password is incorrect' };
    }
    updateProfile({ password: newPassword });
    return { success: true };
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

import { User } from '@/types';
import { getItem, setItem } from './storage';
import { getSeedNotices } from './seedData';

export const ADMIN_EMAIL = 'admin@smartcampus.com';

export function getDefaultAdmin(): User {
  return {
    id: 'admin-default',
    name: 'Campus Admin',
    email: ADMIN_EMAIL,
    password: 'admin123',
    phone: '',
    department: 'Administration',
    semester: '',
    role: 'admin',
    createdAt: new Date().toISOString(),
  };
}

export function ensureDefaultData() {
  const users = getItem<User[]>('sc_users', []);
  if (!users.some(u => u.email === ADMIN_EMAIL)) {
    users.push(getDefaultAdmin());
    setItem('sc_users', users);
  }

  const existingNotices = getItem('sc_notices', []);
  if (existingNotices.length === 0) {
    setItem('sc_notices', getSeedNotices());
  }
}

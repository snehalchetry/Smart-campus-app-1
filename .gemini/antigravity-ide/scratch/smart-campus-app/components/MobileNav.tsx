'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NavIcon } from './Sidebar';

const mobileNavItems = [
  { href: '/dashboard', label: 'Home', icon: 'dashboard' },
  { href: '/timetable', label: 'Timetable', icon: 'timetable' },
  { href: '/tasks', label: 'Tasks', icon: 'tasks' },
  { href: '/notices', label: 'Notices', icon: 'notices' },
  { href: '/profile', label: 'Profile', icon: 'profile' },
];

export default function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-around px-2 py-2">
        {mobileNavItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`mobile-nav-item flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl min-w-[56px] ${isActive ? 'active text-green-600' : 'text-slate-400'}`}
            >
              <NavIcon name={item.icon} className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
              <span className="text-[10px] font-medium">{item.label}</span>
              {isActive && <div className="w-4 h-0.5 bg-green-500 rounded-full mt-0.5" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

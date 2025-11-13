'use client';

import { useAuth } from '@/context/AuthContext';
import { LogOut, User } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function Header({ title, subtitle }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleProfileClick = () => {
    if (user?.role === 'student') {
      router.push('/student/profile');
    } else if (user?.role === 'teacher') {
      router.push('/teacher/profile');
    }
  };

  return (
    <div className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
          {subtitle && <p className="text-gray-600">{subtitle || `Welcome, ${user?.full_name}`}</p>}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleProfileClick}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition"
          >
            <User size={20} />
            <span className="hidden md:inline">Profile</span>
          </button>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition"
          >
            <LogOut size={20} />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
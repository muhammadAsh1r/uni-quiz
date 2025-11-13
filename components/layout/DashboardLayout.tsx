'use client';

import Sidebar from './Sidebar';
import { useAuth } from '@/context/AuthContext';

export default function DashboardLayout({ children }) {
  const { user } = useAuth();

  if (!user) {
    return children;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 lg:ml-0">
        {children}
      </main>
    </div>
  );
}
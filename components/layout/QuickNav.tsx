'use client';

import { useRouter } from 'next/navigation';
import { Home, User, BookOpen, Award } from 'lucide-react';

export default function QuickNav({ userRole }) {
  const router = useRouter();

  const studentLinks = [
    { icon: Home, label: 'Dashboard', path: '/student/dashboard' },
    { icon: User, label: 'Profile', path: '/student/profile' },
  ];

  const teacherLinks = [
    { icon: Home, label: 'Dashboard', path: '/teacher/dashboard' },
    { icon: BookOpen, label: 'Create Quiz', path: '/teacher/create-quiz' },
    { icon: User, label: 'Profile', path: '/teacher/profile' },
  ];

  const links = userRole === 'teacher' ? teacherLinks : studentLinks;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="bg-white rounded-full shadow-lg p-2 flex gap-2">
        {links.map((link, index) => (
          <button
            key={index}
            onClick={() => router.push(link.path)}
            className="p-3 rounded-full hover:bg-indigo-100 text-gray-600 hover:text-indigo-600 transition"
            title={link.label}
          >
            <link.icon size={20} />
          </button>
        ))}
      </div>
    </div>
  );
}
'use client';

import { useRouter } from 'next/navigation';
import { Eye, Award } from 'lucide-react';

export default function QuizAttemptCard({ attempt }) {
  const router = useRouter();

  return (
    <div className="flex justify-between items-center border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
      <div className="flex-1">
        <h4 className="font-medium text-gray-800 mb-1">{attempt.quizzes?.title}</h4>
        <p className="text-sm text-gray-600">
          Submitted: {new Date(attempt.submitted_at).toLocaleString()}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm text-gray-600">Score</p>
          <span className="text-2xl font-bold text-indigo-600">
            {attempt.score}
          </span>
        </div>
        <button
          onClick={() => router.push(`/student/results/${attempt.id}`)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          <Eye size={18} />
          View Details
        </button>
      </div>
    </div>
  );
}
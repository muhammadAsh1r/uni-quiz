'use client';

import { Clock, BookOpen, Eye, Trash2, FileText, Play, Square, Timer } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function QuizCard({ quiz, onViewResults, onDelete, onActivate, onDeactivate }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleToggleActivation = async () => {
    setLoading(true);
    if (quiz.is_active) {
      await onDeactivate(quiz.id);
    } else {
      await onActivate(quiz.id, quiz.duration_minutes);
    }
    setLoading(false);
  };

  const getTimeRemaining = () => {
    if (!quiz.is_active || !quiz.ends_at) return null;
    
    const now = new Date();
    const endsAt = new Date(quiz.ends_at);
    const diff = endsAt - now;
    
    if (diff <= 0) return 'Expired';
    
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    
    return `${minutes}m ${seconds}s remaining`;
  };

  const timeRemaining = getTimeRemaining();

  return (
    <div className={`border-2 rounded-lg p-4 hover:shadow-md transition ${
      quiz.is_active ? 'border-green-400 bg-green-50' : 'border-gray-200'
    }`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-800">{quiz.title}</h3>
            {quiz.is_active && (
              <span className="flex items-center gap-1 px-2 py-1 bg-green-600 text-white text-xs font-medium rounded-full animate-pulse">
                <Play size={12} />
                ACTIVE
              </span>
            )}
          </div>
          <p className="text-gray-600 text-sm mt-1">{quiz.description}</p>
          <div className="flex gap-4 mt-2 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Clock size={16} />
              {quiz.duration_minutes} mins
            </span>
            <span className="flex items-center gap-1">
              <BookOpen size={16} />
              {quiz.batches?.name || 'N/A'}
            </span>
          </div>
          {quiz.is_active && timeRemaining && (
            <div className="mt-2">
              <span className="flex items-center gap-1 text-sm font-semibold text-green-700">
                <Timer size={16} />
                {timeRemaining}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button
          onClick={handleToggleActivation}
          disabled={loading}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition font-medium ${
            quiz.is_active
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-green-600 text-white hover:bg-green-700'
          } disabled:opacity-50`}
        >
          {quiz.is_active ? (
            <>
              <Square size={18} />
              Deactivate
            </>
          ) : (
            <>
              <Play size={18} />
              Activate
            </>
          )}
        </button>

        <button
          onClick={() => router.push(`/teacher/quiz/${quiz.id}`)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          title="View Details"
        >
          <FileText size={18} />
          Details
        </button>

        <button
          onClick={() => onViewResults(quiz)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          title="View Results"
        >
          <Eye size={18} />
          Results
        </button>

        <button
          onClick={() => onDelete(quiz.id)}
          disabled={quiz.is_active}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          title={quiz.is_active ? "Cannot delete active quiz" : "Delete Quiz"}
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
}
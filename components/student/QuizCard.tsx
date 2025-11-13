'use client';

import { Clock, BookOpen } from 'lucide-react';

export default function QuizCard({ quiz, onStart, attempted }) {
  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{quiz.title}</h3>
      <p className="text-gray-600 text-sm mb-3">{quiz.description}</p>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Clock size={16} />
          {quiz.duration_minutes} mins
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <BookOpen size={16} />
          {quiz.batches?.name || 'N/A'}
        </div>
      </div>
      <button
        onClick={() => onStart(quiz)}
        disabled={attempted}
        className={`w-full mt-4 px-4 py-2 rounded-lg text-sm font-medium transition ${
          attempted 
            ? 'bg-gray-300 text-gray-600 cursor-not-allowed' 
            : 'bg-indigo-600 text-white hover:bg-indigo-700'
        }`}
      >
        {attempted ? 'Already Attempted' : 'Start Quiz'}
      </button>
    </div>
  );
}
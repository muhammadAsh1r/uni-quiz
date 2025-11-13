'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import ResultsTable from '@/components/teacher/ResultsTable';
import { getQuizById } from '@/lib/api/quizzes';
import { getQuestionsByQuizId } from '@/lib/api/questions';
import { getAttemptsByQuizId } from '@/lib/api/attempts';

function ResultsContent() {
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    loadData();
  }, [params.quizId]);

  const loadData = async () => {
    setLoading(true);
    
    const [quizResult, questionsResult, attemptsResult] = await Promise.all([
      getQuizById(params.quizId),
      getQuestionsByQuizId(params.quizId),
      getAttemptsByQuizId(params.quizId)
    ]);

    if (!quizResult.error) setQuiz(quizResult.data);
    if (!questionsResult.error) setQuestions(questionsResult.data || []);
    if (!attemptsResult.error) setAttempts(attemptsResult.data || []);

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Quiz Results: {quiz?.title}</h2>
              <p className="text-gray-600 mt-1">Total Questions: {questions.length}</p>
            </div>
            <button
              onClick={() => router.push('/teacher/dashboard')}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
            >
              Back to Dashboard
            </button>
          </div>

          <ResultsTable attempts={attempts} totalQuestions={questions.length} />
        </div>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <ProtectedRoute requiredRole="teacher">
      <ResultsContent />
    </ProtectedRoute>
  );
}
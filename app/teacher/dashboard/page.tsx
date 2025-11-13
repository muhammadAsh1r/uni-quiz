'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Header from '@/components/layout/Header';
import QuizCard from '@/components/teacher/QuizCard';
import { getQuizzes, deleteQuiz, activateQuiz, deactivateQuiz } from '@/lib/api/quizzes';
import { deleteQuestionsByQuizId } from '@/lib/api/questions';
import { Plus } from 'lucide-react';

function TeacherDashboardContent() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadQuizzes();
    
    // Auto-refresh every 10 seconds to update timer
    const interval = setInterval(() => {
      loadQuizzes();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const loadQuizzes = async () => {
    const { data, error } = await getQuizzes();
    if (!error) {
      setQuizzes(data || []);
    }
    setLoading(false);
  };

  const handleActivateQuiz = async (quizId, durationMinutes) => {
    if (!confirm('Activate this quiz? Students will be able to see and attempt it. The timer will start immediately for all students.')) {
      return;
    }

    const { error } = await activateQuiz(quizId, durationMinutes);
    
    if (error) {
      alert('Failed to activate quiz: ' + error.message);
    } else {
      alert('Quiz activated successfully! Students can now see and attempt it.');
      loadQuizzes();
    }
  };

  const handleDeactivateQuiz = async (quizId) => {
    if (!confirm('Deactivate this quiz? Students will no longer be able to attempt it.')) {
      return;
    }

    const { error } = await deactivateQuiz(quizId);
    
    if (error) {
      alert('Failed to deactivate quiz: ' + error.message);
    } else {
      alert('Quiz deactivated successfully!');
      loadQuizzes();
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    const quiz = quizzes.find(q => q.id === quizId);
    
    if (quiz?.is_active) {
      alert('Cannot delete an active quiz. Please deactivate it first.');
      return;
    }

    if (!confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteQuestionsByQuizId(quizId);
      await deleteQuiz(quizId);
      alert('Quiz deleted successfully!');
      loadQuizzes();
    } catch (err) {
      alert('Failed to delete quiz');
    }
  };

  const handleViewResults = (quiz) => {
    router.push(`/teacher/results/${quiz.id}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Teacher Dashboard" />

      <div className="max-w-7xl mx-auto p-4">
        <div className="mb-6">
          <button
            onClick={() => router.push('/teacher/create-quiz')}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            <Plus size={20} />
            Create New Quiz
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Your Quizzes</h2>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
            </div>
          ) : quizzes.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No quizzes created yet</p>
          ) : (
            <div className="space-y-4">
              {quizzes.map(quiz => (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  onViewResults={handleViewResults}
                  onDelete={handleDeleteQuiz}
                  onActivate={handleActivateQuiz}
                  onDeactivate={handleDeactivateQuiz}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TeacherDashboardPage() {
  return (
    <ProtectedRoute requiredRole="teacher">
      <TeacherDashboardContent />
    </ProtectedRoute>
  );
}
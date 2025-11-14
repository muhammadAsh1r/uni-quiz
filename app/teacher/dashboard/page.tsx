'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import QuizCard from '@/components/teacher/QuizCard';
import { getQuizzes, deleteQuiz, activateQuiz, deactivateQuiz } from '@/lib/api/quizzes';
import { deleteQuestionsByQuizId } from '@/lib/api/questions';
import { checkAndDeactivateExpiredQuizzes } from '@/lib/utils/quizScheduler';
import { useToast } from '@/context/ToastContext';
import { Plus, BookOpen } from 'lucide-react';

function TeacherDashboardContent() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => {
    loadQuizzes();
    
    // Auto-refresh every 10 seconds and check for expired quizzes
    const interval = setInterval(async () => {
      await checkAndDeactivateExpiredQuizzes();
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
    const { error } = await activateQuiz(quizId, durationMinutes);
    
    if (error) {
      showToast('Failed to activate quiz', 'error');
    } else {
      showToast('Quiz activated successfully! Students can now attempt it.', 'success');
      loadQuizzes();
    }
  };

  const handleDeactivateQuiz = async (quizId) => {
    const { error } = await deactivateQuiz(quizId);
    
    if (error) {
      showToast('Failed to deactivate quiz', 'error');
    } else {
      showToast('Quiz deactivated successfully!', 'success');
      loadQuizzes();
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    const quiz = quizzes.find(q => q.id === quizId);
    
    if (quiz?.is_active) {
      showToast('Cannot delete an active quiz. Please deactivate it first.', 'warning');
      return;
    }

    try {
      await deleteQuestionsByQuizId(quizId);
      await deleteQuiz(quizId);
      showToast('Quiz deleted successfully!', 'success');
      loadQuizzes();
    } catch (err) {
      showToast('Failed to delete quiz', 'error');
    }
  };

  const handleViewResults = (quiz) => {
    router.push(`/teacher/results/${quiz.id}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Teacher Dashboard</h1>
          <p className="text-gray-600">Manage your quizzes and track student performance</p>
        </div>

        {/* Create Quiz Button */}
        <div className="mb-6">
          <button
            onClick={() => router.push('/teacher/create-quiz')}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition shadow-md"
          >
            <Plus size={20} />
            Create New Quiz
          </button>
        </div>

        {/* Quizzes List */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-6">
            <BookOpen className="text-indigo-600" size={24} />
            <h2 className="text-xl font-bold text-gray-800">Your Quizzes</h2>
          </div>
          
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading quizzes...</p>
            </div>
          ) : quizzes.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No quizzes created yet</p>
              <button
                onClick={() => router.push('/teacher/create-quiz')}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                Create Your First Quiz
              </button>
            </div>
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
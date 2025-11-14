'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import QuizCard from '@/components/student/QuizCard';
import QuizAttemptCard from '@/components/student/QuizAttemptCard';
import { getQuizzesByBatch } from '@/lib/api/quizzes';
import { getAttemptsByStudentId } from '@/lib/api/attempts';
import { checkAndDeactivateExpiredQuizzes } from '@/lib/utils/quizScheduler';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { User, AlertCircle, BookOpen, Award } from 'lucide-react';

function StudentDashboardContent() {
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    loadData();
    
    // Auto-refresh every 10 seconds and check for expired quizzes
    const interval = setInterval(async () => {
      await checkAndDeactivateExpiredQuizzes();
      loadData();
    }, 10000);

    return () => clearInterval(interval);
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    if (!user.batch_id) {
      setLoading(false);
      return;
    }

    const [quizzesResult, attemptsResult] = await Promise.all([
      getQuizzesByBatch(user.batch_id),
      getAttemptsByStudentId(user.id)
    ]);

    if (!quizzesResult.error) {
      const activeQuizzes = (quizzesResult.data || []).filter(quiz => {
        if (!quiz.ends_at) return true;
        return new Date(quiz.ends_at) > new Date();
      });
      setQuizzes(activeQuizzes);
    }
    
    if (!attemptsResult.error) setAttempts(attemptsResult.data || []);

    setLoading(false);
  };

  const handleStartQuiz = (quiz) => {
    if (quiz.ends_at && new Date(quiz.ends_at) < new Date()) {
      showToast('This quiz has expired and is no longer available.', 'error');
      loadData();
      return;
    }

    const alreadyAttempted = attempts.some(a => a.quiz_id === quiz.id);
    if (alreadyAttempted) {
      showToast('You have already attempted this quiz!', 'warning');
      return;
    }
    
    router.push(`/student/quiz/${quiz.id}`);
  };

  if (!loading && !user.batch_id) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-8 text-center">
            <AlertCircle className="w-20 h-20 text-yellow-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-3">No Batch Assigned</h2>
            <p className="text-gray-600 mb-6">
              You haven't been assigned to a batch yet. Please update your profile to select your batch.
            </p>
            <button
              onClick={() => router.push('/student/profile')}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold"
            >
              Go to Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg p-6 mb-6 text-white">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-1">Welcome back, {user?.full_name}!</h1>
              <p className="opacity-90">Ready to take a quiz today?</p>
            </div>
            <button
              onClick={() => router.push('/student/profile')}
              className="flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-100 transition"
            >
              <User size={20} />
              View Profile
            </button>
          </div>
        </div>

        {/* My Attempts Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Award className="text-indigo-600" size={24} />
            <h2 className="text-xl font-bold text-gray-800">My Quiz History</h2>
          </div>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading...</p>
            </div>
          ) : attempts.length === 0 ? (
            <div className="text-center py-8">
              <Award className="w-12 h-12 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-600">No quiz attempts yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {attempts.map(attempt => (
                <QuizAttemptCard key={attempt.id} attempt={attempt} />
              ))}
            </div>
          )}
        </div>

        {/* Available Quizzes Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="text-indigo-600" size={24} />
            <h2 className="text-xl font-bold text-gray-800">Available Quizzes</h2>
          </div>
          
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading quizzes...</p>
            </div>
          ) : quizzes.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No active quizzes available for your batch</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {quizzes.map(quiz => (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  onStart={handleStartQuiz}
                  attempted={attempts.some(a => a.quiz_id === quiz.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function StudentDashboardPage() {
  return (
    <ProtectedRoute requiredRole="student">
      <StudentDashboardContent />
    </ProtectedRoute>
  );
}
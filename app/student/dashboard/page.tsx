"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Header from "@/components/layout/Header";
import QuizCard from "@/components/student/QuizCard";
import QuizAttemptCard from "@/components/student/QuizAttemptCard";
import { getQuizzesByBatch } from "@/lib/api/quizzes";
import { getAttemptsByStudentId } from "@/lib/api/attempts";
import { useAuth } from "@/context/AuthContext";
import { User, AlertCircle, BookOpen } from "lucide-react";

function StudentDashboardContent() {
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    loadData();

    // Auto-refresh every 10 seconds to update quiz status
    const interval = setInterval(() => {
      loadData();
    }, 10000);

    return () => clearInterval(interval);
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    // Check if user has batch assigned
    if (!user.batch_id) {
      setLoading(false);
      return;
    }

    const [quizzesResult, attemptsResult] = await Promise.all([
      getQuizzesByBatch(user.batch_id),
      getAttemptsByStudentId(user.id),
    ]);

    if (!quizzesResult.error) {
      // Filter out expired quizzes
      const activeQuizzes = (quizzesResult.data || []).filter((quiz) => {
        if (!quiz.ends_at) return true;
        return new Date(quiz.ends_at) > new Date();
      });
      setQuizzes(activeQuizzes);
    }

    if (!attemptsResult.error) setAttempts(attemptsResult.data || []);

    setLoading(false);
  };

  const handleStartQuiz = (quiz) => {
    // Check if quiz has expired
    if (quiz.ends_at && new Date(quiz.ends_at) < new Date()) {
      alert("This quiz has expired and is no longer available.");
      loadData(); // Refresh to remove expired quiz
      return;
    }

    const alreadyAttempted = attempts.some((a) => a.quiz_id === quiz.id);
    if (alreadyAttempted) {
      alert("You have already attempted this quiz!");
      return;
    }

    router.push(`/student/quiz/${quiz.id}`);
  };

  // Show message if no batch assigned
  if (!loading && !user.batch_id) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header title="Student Dashboard" />
        <div className="max-w-7xl mx-auto p-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
            <AlertCircle className="w-16 h-16 text-yellow-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              No Batch Assigned
            </h2>
            <p className="text-gray-600 mb-4">
              You haven't been assigned to a batch yet. Please contact your
              administrator or update your profile.
            </p>
            <button
              onClick={() => router.push("/student/profile")}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Go to Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Student Dashboard" />

      <div className="max-w-7xl mx-auto p-4">
        {/* Quick Stats Banner */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg p-6 mb-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-1">
                Welcome back, {user?.full_name}!
              </h2>
              <p className="opacity-90">Ready to take a quiz today?</p>
            </div>
            <button
              onClick={() => router.push("/student/profile")}
              className="flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-100 transition"
            >
              <User size={20} />
              View Profile
            </button>
          </div>
        </div>

        {/* My Attempts Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            My Quiz History
          </h2>

          {loading ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
            </div>
          ) : attempts.length === 0 ? (
            <p className="text-gray-600 text-center py-4">
              No quiz attempts yet
            </p>
          ) : (
            <div className="space-y-3">
              {attempts.map((attempt) => (
                <QuizAttemptCard key={attempt.id} attempt={attempt} />
              ))}
            </div>
          )}
        </div>

        {/* Available Quizzes Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Available Quizzes
          </h2>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
            </div>
          ) : quizzes.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">
                No active quizzes available for your batch
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {quizzes.map((quiz) => (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  onStart={handleStartQuiz}
                  attempted={attempts.some((a) => a.quiz_id === quiz.id)}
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

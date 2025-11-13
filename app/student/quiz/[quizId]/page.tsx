'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import QuizTaker from '@/components/student/QuizTaker';
import { getQuizById } from '@/lib/api/quizzes';
import { getQuestionsByQuizId } from '@/lib/api/questions';
import { createAttempt } from '@/lib/api/attempts';
import { useAuth } from '@/context/AuthContext';

function TakeQuizContent() {
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();

  useEffect(() => {
    loadQuizData();
  }, [params.quizId]);

  const loadQuizData = async () => {
    setLoading(true);

    const [quizResult, questionsResult] = await Promise.all([
      getQuizById(params.quizId),
      getQuestionsByQuizId(params.quizId)
    ]);

    if (quizResult.error || !quizResult.data) {
      alert('Failed to load quiz');
      router.push('/student/dashboard');
      return;
    }

    const quizData = quizResult.data;

    // Check if quiz is active
    if (!quizData.is_active) {
      alert('This quiz is not currently active');
      router.push('/student/dashboard');
      return;
    }

    // Check if quiz has expired
    if (quizData.ends_at && new Date(quizData.ends_at) < new Date()) {
      alert('This quiz has expired');
      router.push('/student/dashboard');
      return;
    }

    // Check if student's batch matches quiz batch
    if (quizData.batch_id !== user.batch_id) {
      alert('This quiz is not available for your batch');
      router.push('/student/dashboard');
      return;
    }

    if (questionsResult.error || !questionsResult.data || questionsResult.data.length === 0) {
      alert('This quiz has no questions!');
      router.push('/student/dashboard');
      return;
    }

    setQuiz(quizData);
    setQuestions(questionsResult.data);
    setLoading(false);
  };

  const handleSubmit = async (answers, questions) => {
    if (submitting) return;
    
    setSubmitting(true);

    try {
      let score = 0;
      questions.forEach(q => {
        if (answers[q.id] === q.correct_option) {
          score++;
        }
      });

      const { data, error } = await createAttempt(user.id, quiz.id, score, answers);

      if (error) {
        throw new Error(error.message || 'Failed to submit quiz');
      }

      // Redirect to detailed results page
      router.push(`/student/results/${data.id}`);
    } catch (err) {
      alert(err.message || 'Failed to submit quiz. Please try again.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading quiz...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <QuizTaker
        quiz={quiz}
        questions={questions}
        onSubmit={handleSubmit}
        loading={submitting}
      />
    </div>
  );
}

export default function TakeQuizPage() {
  return (
    <ProtectedRoute requiredRole="student">
      <TakeQuizContent />
    </ProtectedRoute>
  );
}
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import QuizForm from '@/components/teacher/QuizForm';
import { createQuiz } from '@/lib/api/quizzes';
import { createQuestions } from '@/lib/api/questions';
import { useAuth } from '@/context/AuthContext';

function CreateQuizContent() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  const handleSubmit = async (quizData, questions) => {
    setLoading(true);

    try {
      // Create quiz
      const { data: quiz, error: quizError } = await createQuiz(quizData, user.id);
      
      if (quizError) {
        throw new Error(quizError.message || 'Failed to create quiz');
      }

      // Create questions
      const questionsToInsert = questions.map(q => ({
        quiz_id: quiz.id,
        question_text: q.question_text,
        option_a: q.option_a,
        option_b: q.option_b,
        option_c: q.option_c,
        option_d: q.option_d,
        correct_option: q.correct_option
      }));

      const { error: questionsError } = await createQuestions(questionsToInsert);

      if (questionsError) {
        throw new Error(questionsError.message || 'Failed to create questions');
      }

      alert('Quiz created successfully!');
      router.push('/teacher/dashboard');
    } catch (err) {
      alert(err.message || 'Failed to create quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.push('/teacher/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <QuizForm onSubmit={handleSubmit} onCancel={handleCancel} loading={loading} />
    </div>
  );
}

export default function CreateQuizPage() {
  return (
    <ProtectedRoute requiredRole="teacher">
      <CreateQuizContent />
    </ProtectedRoute>
  );
}
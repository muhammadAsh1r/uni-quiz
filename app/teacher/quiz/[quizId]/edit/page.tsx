'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import EditQuizForm from '@/components/teacher/EditQuizForm';
import { getQuizById, deleteQuiz } from '@/lib/api/quizzes';
import { getQuestionsByQuizId, deleteQuestionsByQuizId, createQuestions } from '@/lib/api/questions';
import { updateQuiz } from '@/lib/api/quizzes';

function EditQuizContent() {
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    loadQuizData();
  }, [params.quizId]);

  const loadQuizData = async () => {
    setLoading(true);

    const [quizResult, questionsResult] = await Promise.all([
      getQuizById(params.quizId),
      getQuestionsByQuizId(params.quizId)
    ]);

    if (!quizResult.error) setQuiz(quizResult.data);
    if (!questionsResult.error) setQuestions(questionsResult.data || []);

    setLoading(false);
  };

  const handleSubmit = async (quizData, updatedQuestions) => {
    setSubmitting(true);

    try {
      // Update quiz details
      const { error: quizError } = await updateQuiz(params.quizId, quizData);
      
      if (quizError) {
        throw new Error(quizError.message || 'Failed to update quiz');
      }

      // Delete old questions
      await deleteQuestionsByQuizId(params.quizId);

      // Create new questions
      const questionsToInsert = updatedQuestions.map(q => ({
        quiz_id: params.quizId,
        question_text: q.question_text,
        option_a: q.option_a,
        option_b: q.option_b,
        option_c: q.option_c,
        option_d: q.option_d,
        correct_option: q.correct_option
      }));

      const { error: questionsError } = await createQuestions(questionsToInsert);

      if (questionsError) {
        throw new Error(questionsError.message || 'Failed to update questions');
      }

      alert('Quiz updated successfully!');
      router.push(`/teacher/quiz/${params.quizId}`);
    } catch (err) {
      alert(err.message || 'Failed to update quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push(`/teacher/quiz/${params.quizId}`);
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

  if (!quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Quiz not found</p>
          <button
            onClick={() => router.push('/teacher/dashboard')}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <EditQuizForm
        quiz={quiz}
        questions={questions}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        loading={submitting}
      />
    </div>
  );
}

export default function EditQuizPage() {
  return (
    <ProtectedRoute requiredRole="teacher">
      <EditQuizContent />
    </ProtectedRoute>
  );
}
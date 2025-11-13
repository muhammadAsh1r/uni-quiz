'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Header from '@/components/layout/Header';
import { getQuizById, deleteQuiz } from '@/lib/api/quizzes';
import { getQuestionsByQuizId, deleteQuestionsByQuizId } from '@/lib/api/questions';
import { Clock, BookOpen, Edit, Trash2, Eye, ArrowLeft } from 'lucide-react';

function QuizDetailContent() {
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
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

  const handleEdit = () => {
    router.push(`/teacher/quiz/${params.quizId}/edit`);
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteQuestionsByQuizId(params.quizId);
      await deleteQuiz(params.quizId);
      alert('Quiz deleted successfully!');
      router.push('/teacher/dashboard');
    } catch (err) {
      alert('Failed to delete quiz');
    }
  };

  const handleViewResults = () => {
    router.push(`/teacher/results/${params.quizId}`);
  };

  const getOptionLetter = (option) => {
    const map = { 'A': 'A', 'B': 'B', 'C': 'C', 'D': 'D' };
    return map[option] || option;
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
    <div className="min-h-screen bg-gray-50">
      <Header title="Quiz Details" />

      <div className="max-w-6xl mx-auto p-4">
        {/* Back Button */}
        <button
          onClick={() => router.push('/teacher/dashboard')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft size={20} />
          Back to Dashboard
        </button>

        {/* Quiz Info Card */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">{quiz.title}</h1>
              <p className="text-gray-600 mb-4">{quiz.description}</p>
              
              <div className="flex gap-6 text-sm text-gray-500">
                <span className="flex items-center gap-2">
                  <Clock size={18} />
                  <span>{quiz.duration_minutes} minutes</span>
                </span>
                <span className="flex items-center gap-2">
                  <BookOpen size={18} />
                  <span>{quiz.batches?.name || 'N/A'}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="font-medium">Total Questions:</span>
                  <span>{questions.length}</span>
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleViewResults}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Eye size={18} />
                Results
              </button>
              <button
                onClick={handleEdit}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <Edit size={18} />
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                <Trash2 size={18} />
                Delete
              </button>
            </div>
          </div>
        </div>

        {/* Questions List */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Questions</h2>

          {questions.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No questions added yet</p>
          ) : (
            <div className="space-y-6">
              {questions.map((question, index) => (
                <div key={question.id} className="border border-gray-200 rounded-lg p-6">
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Question {index + 1}
                    </h3>
                    <p className="text-gray-700">{question.question_text}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                    {['A', 'B', 'C', 'D'].map((letter) => {
                      const optionField = `option_${letter.toLowerCase()}`;
                      const isCorrect = question.correct_option === letter;
                      
                      return (
                        <div
                          key={letter}
                          className={`p-3 rounded-lg border-2 ${
                            isCorrect
                              ? 'border-green-500 bg-green-50'
                              : 'border-gray-200 bg-gray-50'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <span className={`font-semibold ${isCorrect ? 'text-green-700' : 'text-gray-700'}`}>
                              {letter}.
                            </span>
                            <span className={isCorrect ? 'text-green-700' : 'text-gray-700'}>
                              {question[optionField]}
                            </span>
                          </div>
                          {isCorrect && (
                            <span className="text-xs text-green-600 font-medium ml-5">
                              ✓ Correct Answer
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function QuizDetailPage() {
  return (
    <ProtectedRoute requiredRole="teacher">
      <QuizDetailContent />
    </ProtectedRoute>
  );
}
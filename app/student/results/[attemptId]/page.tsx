'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Header from '@/components/layout/Header';
import { getAttemptById } from '@/lib/api/attempts';
import { getQuizById } from '@/lib/api/quizzes';
import { getQuestionsByQuizId } from '@/lib/api/questions';
import { CheckCircle, XCircle, ArrowLeft, Award, Clock, Target } from 'lucide-react';

function StudentResultsContent() {
  const [attempt, setAttempt] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    loadResultsData();
  }, [params.attemptId]);

  const loadResultsData = async () => {
    setLoading(true);

    try {
      const attemptResult = await getAttemptById(params.attemptId);
      
      if (attemptResult.error || !attemptResult.data) {
        alert('Failed to load results');
        router.push('/student/dashboard');
        return;
      }

      const attempt = attemptResult.data;
      setAttempt(attempt);

      const [quizResult, questionsResult] = await Promise.all([
        getQuizById(attempt.quiz_id),
        getQuestionsByQuizId(attempt.quiz_id)
      ]);

      if (!quizResult.error) setQuiz(quizResult.data);
      if (!questionsResult.error) setQuestions(questionsResult.data || []);
    } catch (err) {
      console.error('Error loading results:', err);
      alert('Failed to load results');
      router.push('/student/dashboard');
    }

    setLoading(false);
  };

  const getUserAnswer = (questionId) => {
    if (!attempt || !attempt.answers) return null;
    
    try {
      const answers = typeof attempt.answers === 'string' 
        ? JSON.parse(attempt.answers) 
        : attempt.answers;
      return answers[questionId] || null;
    } catch (err) {
      console.error('Error parsing answers:', err);
      return null;
    }
  };

  const isCorrect = (questionId, correctOption) => {
    const userAnswer = getUserAnswer(questionId);
    return userAnswer === correctOption;
  };

  const getPercentage = () => {
    if (!attempt || !questions.length) return 0;
    return ((attempt.score / questions.length) * 100).toFixed(1);
  };

  const getGrade = (percentage) => {
    if (percentage >= 90) return { grade: 'A+', color: 'text-green-600', bg: 'bg-green-50' };
    if (percentage >= 80) return { grade: 'A', color: 'text-green-600', bg: 'bg-green-50' };
    if (percentage >= 70) return { grade: 'B', color: 'text-blue-600', bg: 'bg-blue-50' };
    if (percentage >= 60) return { grade: 'C', color: 'text-yellow-600', bg: 'bg-yellow-50' };
    if (percentage >= 50) return { grade: 'D', color: 'text-orange-600', bg: 'bg-orange-50' };
    return { grade: 'F', color: 'text-red-600', bg: 'bg-red-50' };
  };

  const getOptionField = (letter) => {
    return `option_${letter.toLowerCase()}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!attempt || !quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Results not found</p>
          <button
            onClick={() => router.push('/student/dashboard')}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const percentage = getPercentage();
  const gradeInfo = getGrade(percentage);
  const isPassing = percentage >= 50;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Quiz Results" />

      <div className="max-w-6xl mx-auto p-4">
        {/* Back Button */}
        <button
          onClick={() => router.push('/student/dashboard')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft size={20} />
          Back to Dashboard
        </button>

        {/* Results Summary Card */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{quiz.title}</h1>
            <p className="text-gray-600">{quiz.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {/* Score Card */}
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg p-4 text-center">
              <Target className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
              <p className="text-sm text-indigo-600 font-medium mb-1">Your Score</p>
              <p className="text-3xl font-bold text-indigo-900">
                {attempt.score}/{questions.length}
              </p>
            </div>

            {/* Percentage Card */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 text-center">
              <Award className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <p className="text-sm text-purple-600 font-medium mb-1">Percentage</p>
              <p className="text-3xl font-bold text-purple-900">{percentage}%</p>
            </div>

            {/* Grade Card */}
            <div className={`${gradeInfo.bg} rounded-lg p-4 text-center`}>
              <div className={`w-8 h-8 ${gradeInfo.color} mx-auto mb-2 flex items-center justify-center text-2xl font-bold`}>
                {gradeInfo.grade}
              </div>
              <p className={`text-sm ${gradeInfo.color} font-medium mb-1`}>Grade</p>
              <p className={`text-3xl font-bold ${gradeInfo.color}`}>{gradeInfo.grade}</p>
            </div>

            {/* Status Card */}
            <div className={`${isPassing ? 'bg-green-50' : 'bg-red-50'} rounded-lg p-4 text-center`}>
              {isPassing ? (
                <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
              ) : (
                <XCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
              )}
              <p className={`text-sm ${isPassing ? 'text-green-600' : 'text-red-600'} font-medium mb-1`}>
                Status
              </p>
              <p className={`text-2xl font-bold ${isPassing ? 'text-green-900' : 'text-red-900'}`}>
                {isPassing ? 'PASS' : 'FAIL'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 text-sm text-gray-600 border-t pt-4">
            <span className="flex items-center gap-2">
              <Clock size={16} />
              Submitted: {new Date(attempt.submitted_at).toLocaleString()}
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle size={16} className="text-green-600" />
              Correct: {attempt.score}
            </span>
            <span className="flex items-center gap-2">
              <XCircle size={16} className="text-red-600" />
              Incorrect: {questions.length - attempt.score}
            </span>
          </div>
        </div>

        {/* Detailed Answer Review */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Answer Review</h2>

          <div className="space-y-6">
            {questions.map((question, index) => {
              const userAnswer = getUserAnswer(question.id);
              const correct = isCorrect(question.id, question.correct_option);

              return (
                <div key={question.id} className={`border-2 rounded-lg p-6 ${
                  correct ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'
                }`}>
                  {/* Question Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-lg font-semibold text-gray-800">
                          Question {index + 1}
                        </span>
                        {correct ? (
                          <span className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white text-sm font-medium rounded-full">
                            <CheckCircle size={16} />
                            Correct
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white text-sm font-medium rounded-full">
                            <XCircle size={16} />
                            Incorrect
                          </span>
                        )}
                      </div>
                      <p className="text-gray-700 text-lg">{question.question_text}</p>
                    </div>
                  </div>

                  {/* Options */}
                  <div className="space-y-3">
                    {['A', 'B', 'C', 'D'].map((letter) => {
                      const optionField = getOptionField(letter);
                      const isUserAnswer = userAnswer === letter;
                      const isCorrectAnswer = question.correct_option === letter;

                      let optionClass = 'border-2 border-gray-200 bg-white';
                      let labelClass = 'text-gray-700';

                      if (isCorrectAnswer) {
                        optionClass = 'border-2 border-green-500 bg-green-100';
                        labelClass = 'text-green-800 font-semibold';
                      } else if (isUserAnswer && !correct) {
                        optionClass = 'border-2 border-red-500 bg-red-100';
                        labelClass = 'text-red-800 font-semibold';
                      }

                      return (
                        <div key={letter} className={`p-4 rounded-lg ${optionClass}`}>
                          <div className="flex items-start gap-3">
                            <span className={`font-bold ${labelClass}`}>{letter}.</span>
                            <span className={labelClass}>{question[optionField]}</span>
                            {isCorrectAnswer && (
                              <span className="ml-auto flex items-center gap-1 text-green-700 text-sm font-medium">
                                <CheckCircle size={16} />
                                Correct Answer
                              </span>
                            )}
                            {isUserAnswer && !isCorrectAnswer && (
                              <span className="ml-auto flex items-center gap-1 text-red-700 text-sm font-medium">
                                <XCircle size={16} />
                                Your Answer
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation for incorrect answers */}
                  {!correct && (
                    <div className="mt-4 p-4 bg-white rounded-lg border border-red-200">
                      <p className="text-sm text-gray-700">
                        <span className="font-semibold text-red-700">Your answer: </span>
                        {userAnswer ? `Option ${userAnswer}` : 'Not answered'}
                      </p>
                      <p className="text-sm text-gray-700 mt-1">
                        <span className="font-semibold text-green-700">Correct answer: </span>
                        Option {question.correct_option}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex gap-4">
          <button
            onClick={() => router.push('/student/dashboard')}
            className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
          >
            Back to Dashboard
          </button>
          <button
            onClick={() => window.print()}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
          >
            Print Results
          </button>
        </div>
      </div>
    </div>
  );
}

export default function StudentResultsPage() {
  return (
    <ProtectedRoute requiredRole="student">
      <StudentResultsContent />
    </ProtectedRoute>
  );
}
'use client';

import { useState, useEffect } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

export default function QuizTaker({ quiz, questions, onSubmit, loading }) {
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    // Calculate time left based on quiz end time
    const calculateTimeLeft = () => {
      if (!quiz.ends_at) {
        // If no end time, use duration from now
        return quiz.duration_minutes * 60;
      }

      const now = new Date();
      const endsAt = new Date(quiz.ends_at);
      const diff = Math.floor((endsAt - now) / 1000);

      return diff > 0 ? diff : 0;
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = prev - 1;
        if (newTime <= 0) {
          clearInterval(timer);
          setIsRunning(false);
          if (!loading) {
            onSubmit(answers, questions);
          }
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, loading]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = () => {
    if (Object.keys(answers).length < questions.length) {
      if (!confirm('You have not answered all questions. Do you want to submit anyway?')) {
        return;
      }
    }
    onSubmit(answers, questions);
  };

  const getOptionField = (letter) => {
    return `option_${letter.toLowerCase()}`;
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Timer Header - Sticky */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-4 sticky top-4 z-10">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{quiz.title}</h2>
            <p className="text-sm text-gray-600 mt-1">
              {Object.keys(answers).length} of {questions.length} answered
            </p>
          </div>
          <div className="flex items-center gap-2 text-lg font-semibold">
            <Clock className={timeLeft < 60 ? 'text-red-600' : timeLeft < 300 ? 'text-orange-600' : 'text-indigo-600'} />
            <span className={timeLeft < 60 ? 'text-red-600' : timeLeft < 300 ? 'text-orange-600' : 'text-gray-800'}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        {/* Warning for low time */}
        {timeLeft < 300 && timeLeft > 0 && (
          <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-center gap-2">
            <AlertTriangle className="text-orange-600" size={20} />
            <span className="text-sm text-orange-800 font-medium">
              {timeLeft < 60 ? 'Less than a minute remaining!' : 'Time is running out!'}
            </span>
          </div>
        )}
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {questions.map((q, idx) => (
          <div key={q.id} className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="font-semibold text-gray-800 mb-4">
              {idx + 1}. {q.question_text}
            </h3>
            <div className="space-y-2">
              {['A', 'B', 'C', 'D'].map(letter => {
                const optionField = getOptionField(letter);
                return (
                  <label
                    key={letter}
                    className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition ${
                      answers[q.id] === letter
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${q.id}`}
                      value={letter}
                      checked={answers[q.id] === letter}
                      onChange={() => setAnswers({...answers, [q.id]: letter})}
                      className="w-4 h-4 text-indigo-600"
                      disabled={!isRunning}
                    />
                    <span className="text-gray-700">{letter}. {q[optionField]}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Submit Button - Sticky */}
      <div className="mt-6 sticky bottom-4">
        <button
          onClick={handleSubmit}
          disabled={loading || !isRunning}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50 shadow-lg"
        >
          {loading ? 'Submitting...' : timeLeft <= 0 ? 'Time Expired - Submitting...' : 'Submit Quiz'}
        </button>
      </div>
    </div>
  );
}
'use client';

import { useState, useEffect } from 'react';
import { Plus, ArrowLeft } from 'lucide-react';
import QuestionForm from './QuestionForm';
import { getBatches } from '@/lib/api/batches';

export default function EditQuizForm({ quiz, questions: initialQuestions, onSubmit, onCancel, loading }) {
  const [batches, setBatches] = useState([]);
  const [quizData, setQuizData] = useState({
    title: quiz?.title || '',
    description: quiz?.description || '',
    duration: quiz?.duration_minutes || 30,
    batch_id: quiz?.batch_id || ''
  });
  const [questions, setQuestions] = useState(
    initialQuestions.length > 0
      ? initialQuestions.map(q => ({
          question_text: q.question_text,
          option_a: q.option_a,
          option_b: q.option_b,
          option_c: q.option_c,
          option_d: q.option_d,
          correct_option: q.correct_option
        }))
      : [{
          question_text: '',
          option_a: '',
          option_b: '',
          option_c: '',
          option_d: '',
          correct_option: 'A'
        }]
  );
  const [error, setError] = useState('');

  useEffect(() => {
    loadBatches();
  }, []);

  const loadBatches = async () => {
    const { data, error } = await getBatches();
    if (error) {
      setError('Failed to load batches');
    } else {
      setBatches(data || []);
    }
  };

  const handleAddQuestion = () => {
    setQuestions([...questions, {
      question_text: '',
      option_a: '',
      option_b: '',
      option_c: '',
      option_d: '',
      correct_option: 'A'
    }]);
  };

  const handleRemoveQuestion = (index) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const handleQuestionChange = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!quizData.title || !quizData.batch_id) {
      setError('Please fill in all required fields');
      return;
    }

    if (questions.some(q => !q.question_text || !q.option_a || !q.option_b || !q.option_c || !q.option_d)) {
      setError('Please fill in all questions and options');
      return;
    }

    onSubmit(quizData, questions);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            type="button"
            onClick={onCancel}
            className="text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-2xl font-bold text-gray-800">Edit Quiz</h2>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quiz Title *</label>
            <input
              type="text"
              value={quizData.title}
              onChange={(e) => setQuizData({...quizData, title: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="Midterm Exam"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={quizData.description}
              onChange={(e) => setQuizData({...quizData, description: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              rows="3"
              placeholder="Quiz description..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Batch *</label>
              <select
                value={quizData.batch_id}
                onChange={(e) => setQuizData({...quizData, batch_id: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                required
              >
                <option value="">Select Batch</option>
                {batches.map(batch => (
                  <option key={batch.id} value={batch.id}>{batch.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes) *</label>
              <input
                type="number"
                value={quizData.duration}
                onChange={(e) => setQuizData({...quizData, duration: parseInt(e.target.value) || 30})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                min="1"
                required
              />
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-800">Questions</h3>
            <button
              type="button"
              onClick={handleAddQuestion}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Plus size={20} />
              Add Question
            </button>
          </div>

          <div className="space-y-6">
            {questions.map((q, idx) => (
              <QuestionForm
                key={idx}
                question={q}
                index={idx}
                onChange={(field, value) => handleQuestionChange(idx, field, value)}
                onRemove={() => handleRemoveQuestion(idx)}
                canRemove={questions.length > 1}
              />
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {loading ? 'Updating Quiz...' : 'Update Quiz'}
          </button>
        </div>
      </div>
    </form>
  );
}
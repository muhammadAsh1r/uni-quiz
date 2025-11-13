'use client';

import { Trash2 } from 'lucide-react';

export default function QuestionForm({ question, index, onChange, onRemove, canRemove }) {
  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex justify-between items-start mb-3">
        <h4 className="font-semibold text-gray-700">Question {index + 1}</h4>
        {canRemove && (
          <button
            onClick={onRemove}
            className="text-red-600 hover:text-red-700"
            type="button"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>

      <div className="space-y-3">
        <input
          type="text"
          value={question.question_text}
          onChange={(e) => onChange('question_text', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          placeholder="Enter question text *"
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            value={question.option_a}
            onChange={(e) => onChange('option_a', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="Option A *"
            required
          />
          <input
            type="text"
            value={question.option_b}
            onChange={(e) => onChange('option_b', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="Option B *"
            required
          />
          <input
            type="text"
            value={question.option_c}
            onChange={(e) => onChange('option_c', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="Option C *"
            required
          />
          <input
            type="text"
            value={question.option_d}
            onChange={(e) => onChange('option_d', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="Option D *"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Correct Answer *</label>
          <select
            value={question.correct_option}
            onChange={(e) => onChange('correct_option', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="A">Option A</option>
            <option value="B">Option B</option>
            <option value="C">Option C</option>
            <option value="D">Option D</option>
          </select>
        </div>
      </div>
    </div>
  );
}
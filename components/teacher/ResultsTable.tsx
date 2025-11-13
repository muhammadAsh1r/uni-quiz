'use client';

import { CheckCircle, XCircle } from 'lucide-react';

export default function ResultsTable({ attempts, totalQuestions }) {
  const calculatePercentage = (score) => {
    if (!totalQuestions) return 0;
    return ((score / totalQuestions) * 100).toFixed(1);
  };

  const calculateStats = () => {
    if (attempts.length === 0) return { avgScore: 0, passRate: 0 };
    
    const avgScore = (attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length).toFixed(1);
    const passRate = ((attempts.filter(a => calculatePercentage(a.score) >= 50).length / attempts.length) * 100).toFixed(0);
    
    return { avgScore, passRate };
  };

  const stats = calculateStats();

  return (
    <div>
      <div className="overflow-x-auto mb-6">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Student Name</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Score</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Percentage</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Submitted At</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {attempts.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-4 py-8 text-center text-gray-600">
                  No attempts yet
                </td>
              </tr>
            ) : (
              attempts.map(attempt => {
                const percentage = calculatePercentage(attempt.score);
                const isPassing = percentage >= 50;

                return (
                  <tr key={attempt.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-800">
                      {attempt.projects?.full_name || 'Unknown Student'}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-800">
                      {attempt.score} / {totalQuestions}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-800">
                      <span className={`font-semibold ${isPassing ? 'text-green-600' : 'text-red-600'}`}>
                        {percentage}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(attempt.submitted_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      {isPassing ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                          <CheckCircle size={14} />
                          Pass
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                          <XCircle size={14} />
                          Fail
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {attempts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-blue-600 font-medium">Total Attempts</p>
            <p className="text-2xl font-bold text-blue-900">{attempts.length}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-sm text-green-600 font-medium">Average Score</p>
            <p className="text-2xl font-bold text-green-900">{stats.avgScore}</p>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <p className="text-sm text-purple-600 font-medium">Pass Rate</p>
            <p className="text-2xl font-bold text-purple-900">{stats.passRate}%</p>
          </div>
        </div>
      )}
    </div>
  );
}
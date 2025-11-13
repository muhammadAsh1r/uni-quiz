'use client'

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, Users, BookOpen, CheckCircle, XCircle, Plus, Edit, Trash2, Eye, LogOut } from 'lucide-react';

// Supabase configuration - Replace with your actual values
const SUPABASE_URL = 'https://bjpzllwirahshuetogwc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJqcHpsbHdpcmFoc2h1ZXRvZ3djIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTYyNTEsImV4cCI6MjA3NzkzMjI1MX0.-820OjO1LNhlNrsfN5WOPEY0ge9oKSO43DuDRC9e7gc';

// Configure axios defaults
axios.defaults.headers.common['apikey'] = SUPABASE_ANON_KEY;
axios.defaults.headers.common['Content-Type'] = 'application/json';

export default function QuizApp() {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [view, setView] = useState('login');
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Check for existing session on mount
  useEffect(() => {
    const savedSession = localStorage.getItem('quiz_session');
    const savedUser = localStorage.getItem('quiz_user');
    
    if (savedSession && savedUser) {
      const sessionData = JSON.parse(savedSession);
      const userData = JSON.parse(savedUser);
      
      setSession(sessionData);
      setUser(userData);
      
      // Set axios authorization header
      axios.defaults.headers.common['Authorization'] = `Bearer ${sessionData.access_token}`;
      
      setView(userData.role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard');
    }
  }, []);

  // Login Component
  const LoginForm = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState('student');
    const [isSignup, setIsSignup] = useState(false);

    const handleAuth = async () => {
      setError('');
      setLoading(true);

      try {
        if (isSignup) {
          // Sign up with Supabase Auth
          const { data: authData, error: authError } = await axios.post(
            `${SUPABASE_URL}/auth/v1/signup`,
            {
              email,
              password,
              data: {
                full_name: fullName,
                role: role
              }
            }
          ).then(res => res.data).catch(err => ({ error: err.response?.data }));

          if (authError) {
            throw new Error(authError.message || 'Signup failed');
          }

          // Create profile in projects table
          await axios.post(
            `${SUPABASE_URL}/rest/v1/projects`,
            {
              id: authData.user.id,
              full_name: fullName,
              role: role
            },
            {
              headers: {
                'Authorization': `Bearer ${authData.session.access_token}`,
                'Prefer': 'return=representation'
              }
            }
          );

          alert('Account created successfully! Please login.');
          setIsSignup(false);
        } else {
          // Sign in with Supabase Auth
          const { data: authData, error: authError } = await axios.post(
            `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
            {
              email,
              password
            }
          ).then(res => res.data).catch(err => ({ error: err.response?.data }));

          if (authError) {
            throw new Error(authError.message || 'Login failed');
          }

          // Get user profile from projects table
          const profileResponse = await axios.get(
            `${SUPABASE_URL}/rest/v1/projects?id=eq.${authData.user.id}`,
            {
              headers: {
                'Authorization': `Bearer ${authData.access_token}`
              }
            }
          );

          const userProfile = profileResponse.data[0];

          if (!userProfile) {
            throw new Error('User profile not found');
          }

          // Save session and user data
          setSession(authData);
          setUser(userProfile);
          
          localStorage.setItem('quiz_session', JSON.stringify(authData));
          localStorage.setItem('quiz_user', JSON.stringify(userProfile));
          
          // Set axios authorization header
          axios.defaults.headers.common['Authorization'] = `Bearer ${authData.access_token}`;

          setView(userProfile.role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard');
        }
      } catch (err) {
        setError(err.message || 'Authentication failed');
      }
      setLoading(false);
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <BookOpen className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800">University Quiz App</h1>
            <p className="text-gray-600 mt-2">{isSignup ? 'Create an account' : 'Sign in to continue'}</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {isSignup && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="John Doe"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="you@university.edu"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="••••••••"
                required
              />
            </div>

            {isSignup && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                </select>
              </div>
            )}

            <button
              onClick={handleAuth}
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {loading ? 'Processing...' : (isSignup ? 'Sign Up' : 'Sign In')}
            </button>

            <button
              onClick={() => setIsSignup(!isSignup)}
              className="w-full text-indigo-600 hover:text-indigo-700 text-sm"
            >
              {isSignup ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Logout function
  const handleLogout = async () => {
    try {
      await axios.post(`${SUPABASE_URL}/auth/v1/logout`, {}, {
        headers: {
          'Authorization': `Bearer ${session?.access_token}`
        }
      });
    } catch (err) {
      console.error('Logout error:', err);
    }

    localStorage.removeItem('quiz_session');
    localStorage.removeItem('quiz_user');
    setSession(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
    setView('login');
  };

  // Teacher Dashboard
  const TeacherDashboard = () => {
    const [showCreateQuiz, setShowCreateQuiz] = useState(false);
    const [newQuiz, setNewQuiz] = useState({
      title: '',
      description: '',
      duration: 30,
      batch_id: ''
    });
    const [quizQuestions, setQuizQuestions] = useState([{
      question_text: '',
      option_a: '',
      option_b: '',
      option_c: '',
      option_d: '',
      correct_option: 'option_a'
    }]);

    useEffect(() => {
      loadBatches();
      loadQuizzes();
    }, []);

    const loadBatches = async () => {
      try {
        const response = await axios.get(
          `${SUPABASE_URL}/rest/v1/batches?order=created_at.desc`
        );
        setBatches(response.data || []);
      } catch (err) {
        console.error('Error loading batches:', err);
        setError('Failed to load batches');
      }
    };

    const loadQuizzes = async () => {
      try {
        const response = await axios.get(
          `${SUPABASE_URL}/rest/v1/quizzes?select=*,batches(name)&order=created_at.desc`
        );
        setQuizzes(response.data || []);
      } catch (err) {
        console.error('Error loading quizzes:', err);
        setError('Failed to load quizzes');
      }
    };

    const createQuiz = async () => {
      if (!newQuiz.title || !newQuiz.batch_id) {
        setError('Please fill in all required fields');
        return;
      }

      if (quizQuestions.some(q => !q.question_text || !q.option_a || !q.option_b || !q.option_c || !q.option_d)) {
        setError('Please fill in all questions and options');
        return;
      }

      setLoading(true);
      setError('');

      try {
        // Insert quiz
        const quizResponse = await axios.post(
          `${SUPABASE_URL}/rest/v1/quizzes`,
          [{
            title: newQuiz.title,
            description: newQuiz.description,
            batch_id: newQuiz.batch_id,
            duration_minutes: newQuiz.duration,
            show_results: false,
            created_by: user.id
          }],
          {
            headers: {
              'Prefer': 'return=representation'
            }
          }
        );

        const createdQuiz = quizResponse.data[0];

        // Insert questions
        const questionsToInsert = quizQuestions.map(q => ({
          quiz_id: createdQuiz.id,
          question_text: q.question_text,
          option_a: q.option_a,
          option_b: q.option_b,
          option_c: q.option_c,
          option_d: q.option_d,
          correct_option: q.correct_option
        }));

        await axios.post(
          `${SUPABASE_URL}/rest/v1/questions`,
          questionsToInsert,
          {
            headers: {
              'Prefer': 'return=representation'
            }
          }
        );

        alert('Quiz created successfully!');
        setShowCreateQuiz(false);
        loadQuizzes();
        resetQuizForm();
      } catch (err) {
        console.error('Error creating quiz:', err);
        setError(err.response?.data?.message || 'Failed to create quiz');
      }
      setLoading(false);
    };

    const resetQuizForm = () => {
      setNewQuiz({ title: '', description: '', duration: 30, batch_id: '' });
      setQuizQuestions([{
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: 'option_a'
      }]);
    };

    const addQuestion = () => {
      setQuizQuestions([...quizQuestions, {
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: 'option_a'
      }]);
    };

    const updateQuestion = (index, field, value) => {
      const updated = [...quizQuestions];
      updated[index][field] = value;
      setQuizQuestions(updated);
    };

    const removeQuestion = (index) => {
      if (quizQuestions.length > 1) {
        setQuizQuestions(quizQuestions.filter((_, i) => i !== index));
      }
    };

    const deleteQuiz = async (quizId) => {
      if (!confirm('Are you sure you want to delete this quiz?')) {
        return;
      }

      try {
        // Delete questions first
        await axios.delete(
          `${SUPABASE_URL}/rest/v1/questions?quiz_id=eq.${quizId}`
        );

        // Delete quiz
        await axios.delete(
          `${SUPABASE_URL}/rest/v1/quizzes?id=eq.${quizId}`
        );

        alert('Quiz deleted successfully!');
        loadQuizzes();
      } catch (err) {
        console.error('Error deleting quiz:', err);
        alert('Failed to delete quiz');
      }
    };

    const viewResults = async (quiz) => {
      try {
        const response = await axios.get(
          `${SUPABASE_URL}/rest/v1/attempts?quiz_id=eq.${quiz.id}&select=*,projects(full_name)`
        );

        setAttempts(response.data || []);
        setSelectedQuiz(quiz);
        setView('results');
      } catch (err) {
        console.error('Error loading results:', err);
        alert('Failed to load results');
      }
    };

    if (showCreateQuiz) {
      return (
        <div className="min-h-screen bg-gray-50 p-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Create New Quiz</h2>
                <button
                  onClick={() => setShowCreateQuiz(false)}
                  className="text-gray-600 hover:text-gray-800 text-2xl"
                >
                  ✕
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                  {error}
                </div>
              )}

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quiz Title *</label>
                  <input
                    type="text"
                    value={newQuiz.title}
                    onChange={(e) => setNewQuiz({...newQuiz, title: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Midterm Exam"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={newQuiz.description}
                    onChange={(e) => setNewQuiz({...newQuiz, description: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    rows="3"
                    placeholder="Quiz description..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Batch *</label>
                    <select
                      value={newQuiz.batch_id}
                      onChange={(e) => setNewQuiz({...newQuiz, batch_id: e.target.value})}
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
                      value={newQuiz.duration}
                      onChange={(e) => setNewQuiz({...newQuiz, duration: parseInt(e.target.value) || 30})}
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
                    onClick={addQuestion}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <Plus size={20} />
                    Add Question
                  </button>
                </div>

                <div className="space-y-6">
                  {quizQuestions.map((q, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-semibold text-gray-700">Question {idx + 1}</h4>
                        {quizQuestions.length > 1 && (
                          <button
                            onClick={() => removeQuestion(idx)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>

                      <div className="space-y-3">
                        <input
                          type="text"
                          value={q.question_text}
                          onChange={(e) => updateQuestion(idx, 'question_text', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          placeholder="Enter question text *"
                          required
                        />

                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={q.option_a}
                            onChange={(e) => updateQuestion(idx, 'option_a', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg"
                            placeholder="Option A *"
                            required
                          />
                          <input
                            type="text"
                            value={q.option_b}
                            onChange={(e) => updateQuestion(idx, 'option_b', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg"
                            placeholder="Option B *"
                            required
                          />
                          <input
                            type="text"
                            value={q.option_c}
                            onChange={(e) => updateQuestion(idx, 'option_c', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg"
                            placeholder="Option C *"
                            required
                          />
                          <input
                            type="text"
                            value={q.option_d}
                            onChange={(e) => updateQuestion(idx, 'option_d', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg"
                            placeholder="Option D *"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Correct Answer *</label>
                          <select
                            value={q.correct_option}
                            onChange={(e) => updateQuestion(idx, 'correct_option', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          >
                            <option value="option_a">Option A</option>
                            <option value="option_b">Option B</option>
                            <option value="option_c">Option C</option>
                            <option value="option_d">Option D</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={createQuiz}
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {loading ? 'Creating Quiz...' : 'Create Quiz'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Teacher Dashboard</h1>
              <p className="text-gray-600">Welcome, {user?.full_name}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto p-4">
          <div className="mb-6">
            <button
              onClick={() => setShowCreateQuiz(true)}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              <Plus size={20} />
              Create New Quiz
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Your Quizzes</h2>
            
            {quizzes.length === 0 ? (
              <p className="text-gray-600 text-center py-8">No quizzes created yet</p>
            ) : (
              <div className="space-y-4">
                {quizzes.map(quiz => (
                  <div key={quiz.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-800">{quiz.title}</h3>
                        <p className="text-gray-600 text-sm mt-1">{quiz.description}</p>
                        <div className="flex gap-4 mt-2 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Clock size={16} />
                            {quiz.duration_minutes} mins
                          </span>
                          <span className="flex items-center gap-1">
                            <BookOpen size={16} />
                            {quiz.batches?.name || 'N/A'}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => viewResults(quiz)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          <Eye size={18} />
                          Results
                        </button>
                        <button
                          onClick={() => deleteQuiz(quiz.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Student Dashboard
  const StudentDashboard = () => {
    const [myAttempts, setMyAttempts] = useState([]);

    useEffect(() => {
      loadAvailableQuizzes();
      loadMyAttempts();
    }, []);

    const loadAvailableQuizzes = async () => {
      try {
        const response = await axios.get(
          `${SUPABASE_URL}/rest/v1/quizzes?select=*,batches(name)&order=created_at.desc`
        );
        setQuizzes(response.data || []);
      } catch (err) {
        console.error('Error loading quizzes:', err);
        setError('Failed to load quizzes');
      }
    };

    const loadMyAttempts = async () => {
      try {
        const response = await axios.get(
          `${SUPABASE_URL}/rest/v1/attempts?student_id=eq.${user.id}&select=*,quizzes(title)`
        );
        setMyAttempts(response.data || []);
      } catch (err) {
        console.error('Error loading attempts:', err);
      }
    };

    const startQuiz = async (quiz) => {
      // Check if already attempted
      const alreadyAttempted = myAttempts.some(a => a.quiz_id === quiz.id);
      if (alreadyAttempted) {
        alert('You have already attempted this quiz!');
        return;
      }

      try {
        const response = await axios.get(
          `${SUPABASE_URL}/rest/v1/questions?quiz_id=eq.${quiz.id}`
        );

        if (!response.data || response.data.length === 0) {
          alert('This quiz has no questions yet!');
          return;
        }

        setQuestions(response.data);
        setSelectedQuiz(quiz);
        setView('take-quiz');
      } catch (err) {
        console.error('Error loading quiz:', err);
        alert('Failed to load quiz');
      }
    };

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Student Dashboard</h1>
              <p className="text-gray-600">Welcome, {user?.full_name}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto p-4">
          {/* My Attempts Section */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">My Quiz History</h2>
            
            {myAttempts.length === 0 ? (
              <p className="text-gray-600 text-center py-4">No quiz attempts yet</p>
            ) : (
              <div className="space-y-3">
                {myAttempts.map(attempt => (
                  <div key={attempt.id} className="flex justify-between items-center border border-gray-200 rounded-lg p-3">
                    <div>
                      <h4 className="font-medium text-gray-800">{attempt.quizzes?.title}</h4>
                      <p className="text-sm text-gray-600">
                        Submitted: {new Date(attempt.submitted_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-indigo-600">
                        Score: {attempt.score}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Available Quizzes Section */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Available Quizzes</h2>
            
            {quizzes.length === 0 ? (
              <p className="text-gray-600 text-center py-8">No quizzes available</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {quizzes.map(quiz => {
                  const attempted = myAttempts.some(a => a.quiz_id === quiz.id);
                  return (
                    <div key={quiz.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">{quiz.title}</h3>
                      <p className="text-gray-600 text-sm mb-3">{quiz.description}</p>
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Clock size={16} />
                          {quiz.duration_minutes} mins
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <BookOpen size={16} />
                          {quiz.batches?.name || 'N/A'}
                        </div>
                      </div>
                      <button
                        onClick={() => startQuiz(quiz)}
                        disabled={attempted}
                        className={`w-full mt-4 px-4 py-2 rounded-lg text-sm font-medium transition ${
                          attempted 
                            ? 'bg-gray-300 text-gray-600 cursor-not-allowed' 
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                      >
                        {attempted ? 'Already Attempted' : 'Start Quiz'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Take Quiz Component
  const TakeQuiz = () => {
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(selectedQuiz?.duration_minutes * 60);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            if (!isSubmitting) {
              submitQuiz();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }, [isSubmitting]);

    const submitQuiz = async () => {
      if (isSubmitting) return;
      setIsSubmitting(true);
      setLoading(true);

      try {
        let score = 0;
        questions.forEach(q => {
          if (answers[q.id] === q.correct_option) {
            score++;
          }
        });

        await axios.post(
          `${SUPABASE_URL}/rest/v1/attempts`,
          [{
            student_id: user.id,
            quiz_id: selectedQuiz.id,
            score: score,
            answers: JSON.stringify(answers)
          }],
          {
            headers: {
              'Prefer': 'return=representation'
            }
          }
        );

        alert(`Quiz submitted successfully!\n\nYour Score: ${score}/${questions.length}`);
        setView('student-dashboard');
      } catch (err) {
        console.error('Error submitting quiz:', err);
        alert('Failed to submit quiz. Please try again.');
        setIsSubmitting(false);
      }
      setLoading(false);
    };

    const formatTime = (seconds) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-6 mb-4 sticky top-4 z-10">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{selectedQuiz?.title}</h2>
                <p className="text-sm text-gray-600 mt-1">
                  {Object.keys(answers).length} of {questions.length} answered
                </p>
              </div>
              <div className="flex items-center gap-2 text-lg font-semibold">
                <Clock className={timeLeft < 60 ? 'text-red-600' : 'text-indigo-600'} />
                <span className={timeLeft < 60 ? 'text-red-600' : 'text-gray-800'}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="font-semibold text-gray-800 mb-4">
                  {idx + 1}. {q.question_text}
                </h3>
                <div className="space-y-2">
                  {['option_a', 'option_b', 'option_c', 'option_d'].map(option => (
                    <label
                      key={option}
                      className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition ${
                        answers[q.id] === option
                          ? 'border-indigo-600 bg-indigo-50'
                          : 'border-gray-200 hover:border-indigo-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${q.id}`}
                        value={option}
                        checked={answers[q.id] === option}
                        onChange={() => setAnswers({...answers, [q.id]: option})}
                        className="w-4 h-4 text-indigo-600"
                      />
                      <span className="text-gray-700">{q[option]}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 sticky bottom-4">
            <button
              onClick={submitQuiz}
              disabled={loading || isSubmitting}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50 shadow-lg"
            >
              {loading ? 'Submitting...' : 'Submit Quiz'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Results View
  const ResultsView = () => {
    const [questionDetails, setQuestionDetails] = useState([]);

    useEffect(() => {
      loadQuestionDetails();
    }, []);

    const loadQuestionDetails = async () => {
      try {
        const response = await axios.get(
          `${SUPABASE_URL}/rest/v1/questions?quiz_id=eq.${selectedQuiz.id}`
        );
        setQuestionDetails(response.data || []);
      } catch (err) {
        console.error('Error loading question details:', err);
      }
    };

    const calculatePercentage = (score) => {
      if (!questionDetails.length) return 0;
      return ((score / questionDetails.length) * 100).toFixed(1);
    };

    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Quiz Results: {selectedQuiz?.title}</h2>
                <p className="text-gray-600 mt-1">Total Questions: {questionDetails.length}</p>
              </div>
              <button
                onClick={() => setView('teacher-dashboard')}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
              >
                Back to Dashboard
              </button>
            </div>

            <div className="overflow-x-auto">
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
                            {attempt.score} / {questionDetails.length}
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
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-blue-600 font-medium">Total Attempts</p>
                  <p className="text-2xl font-bold text-blue-900">{attempts.length}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-green-600 font-medium">Average Score</p>
                  <p className="text-2xl font-bold text-green-900">
                    {(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length).toFixed(1)}
                  </p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-purple-600 font-medium">Pass Rate</p>
                  <p className="text-2xl font-bold text-purple-900">
                    {((attempts.filter(a => calculatePercentage(a.score) >= 50).length / attempts.length) * 100).toFixed(0)}%
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Main render
  if (view === 'login') {
    return <LoginForm />;
  }

  if (view === 'teacher-dashboard') {
    return <TeacherDashboard />;
  }

  if (view === 'student-dashboard') {
    return <StudentDashboard />;
  }

  if (view === 'take-quiz') {
    return <TakeQuiz />;
  }

  if (view === 'results') {
    return <ResultsView />;
  }

  return <LoginForm />;
}
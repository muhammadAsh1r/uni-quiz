import axios from '../supabase';
import { SUPABASE_URL } from '../supabase';

export const getAttemptById = async (attemptId) => {
  try {
    const response = await axios.get(
      `${SUPABASE_URL}/rest/v1/attempts?id=eq.${attemptId}`
    );
    return { data: response.data[0], error: null };
  } catch (error) {
    console.error('Error fetching attempt:', error);
    return { data: null, error: error.response?.data || error.message };
  }
};

export const getAttemptsByQuizId = async (quizId) => {
  try {
    const attemptsResponse = await axios.get(
      `${SUPABASE_URL}/rest/v1/attempts?quiz_id=eq.${quizId}&order=submitted_at.desc`
    );

    const attempts = attemptsResponse.data || [];

    if (attempts.length > 0) {
      const studentIds = [...new Set(attempts.map(a => a.student_id))];
      
      const studentsResponse = await axios.get(
        `${SUPABASE_URL}/rest/v1/profiles?id=in.(${studentIds.join(',')})`
      );

      const students = studentsResponse.data || [];
      
      const attemptsWithNames = attempts.map(attempt => {
        const student = students.find(s => s.id === attempt.student_id);
        return {
          ...attempt,
          profiles: student || { full_name: 'Unknown Student' }
        };
      });

      return { data: attemptsWithNames, error: null };
    }

    return { data: attempts, error: null };
  } catch (error) {
    console.error('Error fetching attempts:', error);
    return { data: null, error: error.response?.data || error.message };
  }
};

export const getAttemptsByStudentId = async (studentId) => {
  try {
    const attemptsResponse = await axios.get(
      `${SUPABASE_URL}/rest/v1/attempts?student_id=eq.${studentId}&order=submitted_at.desc`
    );

    const attempts = attemptsResponse.data || [];

    if (attempts.length > 0) {
      const quizIds = [...new Set(attempts.map(a => a.quiz_id))];
      
      const quizzesResponse = await axios.get(
        `${SUPABASE_URL}/rest/v1/quizzes?id=in.(${quizIds.join(',')})`
      );

      const quizzes = quizzesResponse.data || [];
      
      const attemptsWithQuizzes = attempts.map(attempt => {
        const quiz = quizzes.find(q => q.id === attempt.quiz_id);
        return {
          ...attempt,
          quizzes: quiz || { title: 'Unknown Quiz' }
        };
      });

      return { data: attemptsWithQuizzes, error: null };
    }

    return { data: attempts, error: null };
  } catch (error) {
    console.error('Error fetching attempts:', error);
    return { data: null, error: error.response?.data || error.message };
  }
};

export const createAttempt = async (studentId, quizId, score, answers) => {
  try {
    const response = await axios.post(
      `${SUPABASE_URL}/rest/v1/attempts`,
      [{
        student_id: studentId,
        quiz_id: quizId,
        score: score,
        answers: JSON.stringify(answers)
      }],
      {
        headers: {
          'Prefer': 'return=representation'
        }
      }
    );
    return { data: response.data[0], error: null };
  } catch (error) {
    console.error('Error creating attempt:', error);
    return { data: null, error: error.response?.data || error.message };
  }
};
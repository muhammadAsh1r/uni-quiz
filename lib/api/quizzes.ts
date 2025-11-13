import axios from '../supabase';
import { SUPABASE_URL } from '../supabase';

export const getQuizzes = async () => {
  try {
    const response = await axios.get(
      `${SUPABASE_URL}/rest/v1/quizzes?select=*,batches(name)&order=created_at.desc`
    );
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data || error.message };
  }
};

export const getQuizzesByBatch = async (batchId) => {
  try {
    const response = await axios.get(
      `${SUPABASE_URL}/rest/v1/quizzes?batch_id=eq.${batchId}&is_active=eq.true&select=*,batches(name)&order=created_at.desc`
    );
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data || error.message };
  }
};

export const getQuizById = async (quizId) => {
  try {
    const response = await axios.get(
      `${SUPABASE_URL}/rest/v1/quizzes?id=eq.${quizId}&select=*,batches(name)`
    );
    return { data: response.data[0], error: null };
  } catch (error) {
    return { data: null, error: error.response?.data || error.message };
  }
};

export const createQuiz = async (quizData, userId) => {
  try {
    const response = await axios.post(
      `${SUPABASE_URL}/rest/v1/quizzes`,
      [{
        title: quizData.title,
        description: quizData.description,
        batch_id: quizData.batch_id,
        duration_minutes: quizData.duration,
        show_results: false,
        is_active: false,
        created_by: userId
      }],
      {
        headers: {
          'Prefer': 'return=representation'
        }
      }
    );
    return { data: response.data[0], error: null };
  } catch (error) {
    return { data: null, error: error.response?.data || error.message };
  }
};

export const updateQuiz = async (quizId, quizData) => {
  try {
    const response = await axios.patch(
      `${SUPABASE_URL}/rest/v1/quizzes?id=eq.${quizId}`,
      {
        title: quizData.title,
        description: quizData.description,
        batch_id: quizData.batch_id,
        duration_minutes: quizData.duration
      },
      {
        headers: {
          'Prefer': 'return=representation'
        }
      }
    );
    return { data: response.data[0], error: null };
  } catch (error) {
    return { data: null, error: error.response?.data || error.message };
  }
};

export const activateQuiz = async (quizId, durationMinutes) => {
  try {
    const now = new Date();
    const endsAt = new Date(now.getTime() + durationMinutes * 60000);

    const response = await axios.patch(
      `${SUPABASE_URL}/rest/v1/quizzes?id=eq.${quizId}`,
      {
        is_active: true,
        activated_at: now.toISOString(),
        ends_at: endsAt.toISOString()
      },
      {
        headers: {
          'Prefer': 'return=representation'
        }
      }
    );
    return { data: response.data[0], error: null };
  } catch (error) {
    return { data: null, error: error.response?.data || error.message };
  }
};

export const deactivateQuiz = async (quizId) => {
  try {
    const response = await axios.patch(
      `${SUPABASE_URL}/rest/v1/quizzes?id=eq.${quizId}`,
      {
        is_active: false
      },
      {
        headers: {
          'Prefer': 'return=representation'
        }
      }
    );
    return { data: response.data[0], error: null };
  } catch (error) {
    return { data: null, error: error.response?.data || error.message };
  }
};

export const deleteQuiz = async (quizId) => {
  try {
    await axios.delete(
      `${SUPABASE_URL}/rest/v1/quizzes?id=eq.${quizId}`
    );
    return { error: null };
  } catch (error) {
    return { error: error.response?.data || error.message };
  }
};
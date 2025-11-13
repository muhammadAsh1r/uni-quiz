import axios from '../supabase';
import { SUPABASE_URL } from '../supabase';

// Helper function to convert option format
const convertOptionFormat = (option) => {
  const optionMap = {
    'option_a': 'A',
    'option_b': 'B',
    'option_c': 'C',
    'option_d': 'D',
    'A': 'A',
    'B': 'B',
    'C': 'C',
    'D': 'D'
  };
  return optionMap[option] || 'A';
};

export const getQuestionsByQuizId = async (quizId) => {
  try {
    const response = await axios.get(
      `${SUPABASE_URL}/rest/v1/questions?quiz_id=eq.${quizId}`
    );
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data || error.message };
  }
};

export const createQuestions = async (questions) => {
  try {
    // Convert correct_option format before inserting
    const formattedQuestions = questions.map(q => ({
      ...q,
      correct_option: convertOptionFormat(q.correct_option)
    }));

    const response = await axios.post(
      `${SUPABASE_URL}/rest/v1/questions`,
      formattedQuestions,
      {
        headers: {
          'Prefer': 'return=representation'
        }
      }
    );
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data || error.message };
  }
};

export const deleteQuestionsByQuizId = async (quizId) => {
  try {
    await axios.delete(
      `${SUPABASE_URL}/rest/v1/questions?quiz_id=eq.${quizId}`
    );
    return { error: null };
  } catch (error) {
    return { error: error.response?.data || error.message };
  }
};
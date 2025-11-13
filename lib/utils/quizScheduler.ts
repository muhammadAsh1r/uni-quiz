import axios from '../supabase';
import { SUPABASE_URL } from '../supabase';

export const checkAndDeactivateExpiredQuizzes = async () => {
  try {
    const now = new Date().toISOString();
    
    // Get all active quizzes that have expired
    const response = await axios.get(
      `${SUPABASE_URL}/rest/v1/quizzes?is_active=eq.true&ends_at=lt.${now}`
    );

    const expiredQuizzes = response.data || [];

    // Deactivate each expired quiz
    for (const quiz of expiredQuizzes) {
      await axios.patch(
        `${SUPABASE_URL}/rest/v1/quizzes?id=eq.${quiz.id}`,
        {
          is_active: false
        },
        {
          headers: {
            'Prefer': 'return=representation'
          }
        }
      );
    }

    return { deactivatedCount: expiredQuizzes.length, error: null };
  } catch (error) {
    console.error('Error deactivating expired quizzes:', error);
    return { deactivatedCount: 0, error: error.message };
  }
};
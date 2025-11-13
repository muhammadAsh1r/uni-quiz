import axios from '../supabase';
import { SUPABASE_URL } from '../supabase';

export const updateUserProfile = async (userId, fullName, batchId = null) => {
  try {
    const updateData = {
      full_name: fullName
    };

    // Only add batch_id if provided (for students)
    if (batchId !== null) {
      updateData.batch_id = batchId;
    }

    const response = await axios.patch(
      `${SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}`,
      updateData,
      {
        headers: {
          'Prefer': 'return=representation'
        }
      }
    );
    return { data: response.data[0], error: null };
  } catch (error) {
    console.error('Error updating profile:', error);
    return { data: null, error: error.response?.data || error.message };
  }
};

export const updateUserPassword = async (currentPassword, newPassword) => {
  try {
    const session = JSON.parse(localStorage.getItem('quiz_session'));
    
    if (!session || !session.access_token) {
      throw new Error('No active session found');
    }

    const response = await axios.put(
      `${SUPABASE_URL}/auth/v1/user`,
      {
        password: newPassword
      },
      {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      }
    );

    return { data: response.data, error: null };
  } catch (error) {
    console.error('Error updating password:', error);
    
    let errorMessage = 'Failed to update password';
    
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.response?.status === 401) {
      errorMessage = 'Current password is incorrect';
    } else if (error.response?.status === 422) {
      errorMessage = 'Password does not meet requirements';
    }
    
    return { 
      data: null, 
      error: { message: errorMessage }
    };
  }
};

export const getUserProfile = async (userId) => {
  try {
    const response = await axios.get(
      `${SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}`
    );
    return { data: response.data[0], error: null };
  } catch (error) {
    console.error('Error fetching profile:', error);
    return { data: null, error: error.response?.data || error.message };
  }
};
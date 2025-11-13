import axios from '../supabase';
import { SUPABASE_URL } from '../supabase';

export const signUp = async (email, password, fullName, role) => {
  try {
    const response = await axios.post(`${SUPABASE_URL}/auth/v1/signup`, {
      email,
      password,
      data: {
        full_name: fullName,
        role: role
      }
    });

    if (response.data.user) {
      // Create profile in profiles table
      await axios.post(
        `${SUPABASE_URL}/rest/v1/profiles`,
        {
          id: response.data.user.id,
          full_name: fullName,
          role: role
        },
        {
          headers: {
            'Authorization': `Bearer ${response.data.session.access_token}`,
            'Prefer': 'return=representation'
          }
        }
      );
    }

    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data || error.message };
  }
};

export const signIn = async (email, password) => {
  try {
    const response = await axios.post(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      email,
      password
    });

    if (response.data) {
      // Get user profile from profiles table
      const profileResponse = await axios.get(
        `${SUPABASE_URL}/rest/v1/profiles?id=eq.${response.data.user.id}`,
        {
          headers: {
            'Authorization': `Bearer ${response.data.access_token}`
          }
        }
      );

      const userProfile = profileResponse.data[0];

      return { 
        data: {
          session: response.data,
          user: userProfile
        }, 
        error: null 
      };
    }
  } catch (error) {
    return { data: null, error: error.response?.data || error.message };
  }
};

export const signOut = async (token) => {
  try {
    await axios.post(`${SUPABASE_URL}/auth/v1/logout`, {}, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return { error: null };
  } catch (error) {
    return { error: error.response?.data || error.message };
  }
};
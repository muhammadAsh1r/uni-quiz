import axios from '../supabase';
import { SUPABASE_URL } from '../supabase';

export const getBatches = async () => {
  try {
    const response = await axios.get(
      `${SUPABASE_URL}/rest/v1/batches?order=created_at.desc`
    );
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data || error.message };
  }
};

export const createBatch = async (name) => {
  try {
    const response = await axios.post(
      `${SUPABASE_URL}/rest/v1/batches`,
      [{ name }],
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
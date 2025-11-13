'use client';

import axios from 'axios';

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://bjpzllwirahshuetogwc.supabase.co';
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJqcHpsbHdpcmFoc2h1ZXRvZ3djIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzNTYyNTEsImV4cCI6MjA3NzkzMjI1MX0.-820OjO1LNhlNrsfN5WOPEY0ge9oKSO43DuDRC9e7gc ';

// Configure axios defaults
axios.defaults.headers.common['apikey'] = SUPABASE_ANON_KEY;
axios.defaults.headers.common['Content-Type'] = 'application/json';

export const setAuthToken = (token) => {
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }
};

export default axios;
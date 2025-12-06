// src/lib/supabaseClient.ts
import { createClient } from '@supabase/supabase-js';
const supabaseUrl = process.env.VITE_SUPABASE_URL!;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY!;
export const supabase = createClient("https://ypuudfvgmrnyemxwknlk.supabase.co", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlwdXVkZnZnbnJteWVteHdraW5rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ2OTAyMTMsImV4cCI6MjA4MDI2NjIxM30.nx8OqTO5u1YlJ4Bqre7FmpOTNmj9KIjC8NMYdwQuhYs", {
  auth: { persistSession: true, detectSessionInUrl: false }
});

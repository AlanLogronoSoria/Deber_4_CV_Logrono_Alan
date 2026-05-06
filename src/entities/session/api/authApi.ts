// src/entities/session/api/authApi.ts
import { supabase } from '@shared/api/supabase';

export const authApi = {
  async login(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error('[authApi.login]', error.message);
      throw new Error(error.message);
    }
    return data;
  },

  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('[authApi.logout]', error.message);
      throw new Error(error.message);
    }
    return true;
  },

  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      console.error('[authApi.getSession]', error.message);
      throw new Error(error.message);
    }
    return data.session;
  },
};

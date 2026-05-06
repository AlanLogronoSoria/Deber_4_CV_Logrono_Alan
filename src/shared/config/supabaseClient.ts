// src/shared/config/supabaseClient.ts
// Redirigimos la exportación para asegurar que toda la app use la MISMA instancia con AsyncStorage
import { supabase } from '../api/supabase';
export { supabase };
export default supabase;
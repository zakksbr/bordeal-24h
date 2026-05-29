import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Client public (respecte les RLS policies) — à utiliser côté client ou pour les opérations utilisateur
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Client admin (bypass RLS) — à utiliser uniquement côté serveur pour la modération, etc.
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

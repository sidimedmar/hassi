import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase: SupabaseClient | null = null;
let isSupabaseConnected = false;

// Vérifie si les variables sont définies et ne sont pas des placeholders
if (supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('YOUR_') && !supabaseAnonKey.includes('YOUR_')) {
    try {
        supabase = createClient(supabaseUrl, supabaseAnonKey);
        isSupabaseConnected = true;
    } catch (error) {
        console.error("Erreur lors de l'initialisation de Supabase. Vérifiez vos clés dans le fichier .env.", error);
        isSupabaseConnected = false;
    }
} else {
  // Affiche un avertissement clair si les clés sont manquantes
  console.warn("CONNECTEZ VOTRE PROJET SUPABASE. Les variables d'environnement sont manquantes ou invalides dans le fichier .env. L'application fonctionnera en mode déconnecté.");
}

export { supabase, isSupabaseConnected };

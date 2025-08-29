-- Crée la table pour stocker les informations des membres
CREATE TABLE public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  nom TEXT NOT NULL UNIQUE,
  role TEXT,
  cotisations JSONB DEFAULT '{}'::jsonb
);

-- Crée la table pour l'historique des transactions financières
CREATE TABLE public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  date DATE NOT NULL,
  type TEXT NOT NULL, -- 'entree' ou 'sortie'
  category TEXT NOT NULL, -- 'cotisation', 'depot', 'depense'
  amount NUMERIC NOT NULL,
  description TEXT,
  "memberName" TEXT
);

-- Active la sécurité au niveau des lignes (Row Level Security)
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Crée des politiques d'accès (Policies) pour permettre les opérations depuis l'application
-- Permet à tout le monde de lire les données
CREATE POLICY "Allow public read access on members" ON public.members FOR SELECT USING (true);
CREATE POLICY "Allow public read access on transactions" ON public.transactions FOR SELECT USING (true);

-- Permet à tout le monde d'ajouter, modifier et supprimer des données
-- ATTENTION : Pour une application en production, il est recommandé de restreindre ces accès.
CREATE POLICY "Allow all access for public on members" ON public.members FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access for public on transactions" ON public.transactions FOR ALL USING (true) WITH CHECK (true);

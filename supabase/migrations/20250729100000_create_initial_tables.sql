/*
# [Initial Schema Setup]
This migration creates the initial tables required for the application to function: `members` and `transactions`. It also sets up basic security policies.

## Query Description: 
This script is safe to run on a new project. It creates two new tables and does not affect any existing data. It enables Row Level Security (RLS) and adds policies that allow all users to perform all actions (CRUD). 
**WARNING:** For a production environment, these policies should be restricted to be more secure.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true (by dropping the tables and policies)

## Structure Details:
- Creates table `public.members` with columns: id, created_at, nom, role, cotisations.
- Creates table `public.transactions` with columns: id, created_at, date, type, category, amount, description, memberName.
- Enables RLS on both tables.
- Creates permissive policies for SELECT, INSERT, UPDATE, DELETE on both tables.

## Security Implications:
- RLS Status: Enabled
- Policy Changes: Yes (new policies are created)
- Auth Requirements: The policies use `USING (true)`, allowing any access with the anon key.

## Performance Impact:
- Indexes: Primary keys are automatically indexed.
- Triggers: None.
- Estimated Impact: Low.
*/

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

-- Crée des politiques d'accès (Policies)
-- Permet à tout le monde de lire les données
CREATE POLICY "Allow public read access on members" ON public.members FOR SELECT USING (true);
CREATE POLICY "Allow public read access on transactions" ON public.transactions FOR SELECT USING (true);

-- Permet à tout le monde d'ajouter, modifier et supprimer des données
-- ATTENTION : Pour une application en production, restreignez ces accès !
CREATE POLICY "Allow all access for public on members" ON public.members FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access for public on transactions" ON public.transactions FOR ALL USING (true) WITH CHECK (true);

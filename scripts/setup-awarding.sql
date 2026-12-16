-- HIMASTA 2026 Farewell Makrab Awarding Tables
-- Run this script once in the Supabase SQL Editor.
-- Note: Ensure RLS settings match your existing `staff`, `periods`, and `evaluations` tables
-- (e.g., disable RLS or add permissive policies if using NEXT_PUBLIC_SUPABASE_ANON_KEY).

CREATE TABLE IF NOT EXISTS public.awarding_settings (
  id TEXT PRIMARY KEY,
  "isOpen" BOOLEAN NOT NULL DEFAULT true,
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.awarding_settings (id, "isOpen")
VALUES ('farewell_2026', true)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.awarding_votes (
  id TEXT PRIMARY KEY,
  "voterId" TEXT NOT NULL REFERENCES public.staff(id) ON DELETE CASCADE,
  "categoryId" TEXT NOT NULL,
  "nomineeId" TEXT NOT NULL REFERENCES public.staff(id) ON DELETE CASCADE,
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE ("voterId", "categoryId"),
  UNIQUE ("voterId", "nomineeId"),
  CHECK ("voterId" <> "nomineeId")
);

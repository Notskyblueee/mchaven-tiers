
-- Add new values to tier_category enum
ALTER TYPE public.tier_category ADD VALUE IF NOT EXISTS 'sword';
ALTER TYPE public.tier_category ADD VALUE IF NOT EXISTS 'uhc';
ALTER TYPE public.tier_category ADD VALUE IF NOT EXISTS 'pot';
ALTER TYPE public.tier_category ADD VALUE IF NOT EXISTS 'minecraft';
ALTER TYPE public.tier_category ADD VALUE IF NOT EXISTS 'diasmp';
ALTER TYPE public.tier_category ADD VALUE IF NOT EXISTS 'spear';

-- Add location column to players
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS location text;

-- Add previous_rank column to player_tiers
ALTER TABLE public.player_tiers ADD COLUMN IF NOT EXISTS previous_rank public.player_rank;

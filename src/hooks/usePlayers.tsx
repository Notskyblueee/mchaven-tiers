import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Player = Database["public"]["Tables"]["players"]["Row"];
type PlayerTier = Database["public"]["Tables"]["player_tiers"]["Row"];

export interface PlayerWithTiers extends Player {
  player_tiers: PlayerTier[];
  totalPoints: number;
}

const RANK_POINTS: Record<string, number> = {
  lt5: 1, ht5: 2, lt4: 3, ht4: 4, lt3: 5, ht3: 6, lt2: 7, ht2: 8, lt1: 9, ht1: 10,
};

export { RANK_POINTS };

export function usePlayers(category?: string) {
  return useQuery({
    queryKey: ["players", category],
    queryFn: async () => {
      const { data: players, error: pErr } = await supabase.from("players").select("*");
      if (pErr) throw pErr;

      const { data: tiers, error: tErr } = await supabase.from("player_tiers").select("*");
      if (tErr) throw tErr;

      const result: PlayerWithTiers[] = (players || []).map((p) => {
        const playerTiers = (tiers || []).filter((t) => t.player_id === p.id);
        const totalPoints = playerTiers.reduce((sum, t) => sum + (RANK_POINTS[t.rank] || 0), 0);
        return { ...p, player_tiers: playerTiers, totalPoints };
      });

      if (category && category !== "overall") {
        return result
          .filter((p) => p.player_tiers.some((t) => t.category === category))
          .sort((a, b) => {
            const aRank = a.player_tiers.find((t) => t.category === category);
            const bRank = b.player_tiers.find((t) => t.category === category);
            return (RANK_POINTS[bRank?.rank || "lt5"] || 0) - (RANK_POINTS[aRank?.rank || "lt5"] || 0);
          });
      }

      return result.sort((a, b) => b.totalPoints - a.totalPoints);
    },
  });
}

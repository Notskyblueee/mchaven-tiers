import { useParams, Link } from "react-router-dom";
import { usePlayers, RANK_POINTS } from "@/hooks/usePlayers";
import { getSkinUrl, GAMEMODE_CONFIG, RANK_COLORS } from "@/lib/gamemode-icons";
import BackgroundEffects from "@/components/BackgroundEffects";
import { ArrowLeft, Clock, MapPin } from "lucide-react";

export default function PlayerProfile() {
  const { id } = useParams<{ id: string }>();
  const { data: players, isLoading } = usePlayers();
  const player = players?.find((p) => p.id === id);

  if (isLoading) {
    return <div className="text-center text-muted-foreground py-20">Loading...</div>;
  }

  if (!player) {
    return <div className="text-center text-muted-foreground py-20">Player not found</div>;
  }

  const rank = players ? players.indexOf(player) + 1 : 0;

  // Get a title based on highest rank
  const highestRank = player.player_tiers.reduce((best, t) => {
    const pts = RANK_POINTS[t.rank] || 0;
    return pts > best ? pts : best;
  }, 0);
  
  const title = highestRank >= 9 ? "Legendary Fighter" : highestRank >= 7 ? "Elite Warrior" : highestRank >= 5 ? "Skilled Fighter" : highestRank >= 3 ? "Rising Contender" : highestRank >= 1 ? "Combat Novice" : "Unranked";

  return (
    <div className="relative min-h-screen">
      <BackgroundEffects />
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-4xl">
        <Link to="/rankings" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6 text-sm">
          <ArrowLeft className="h-4 w-4" /> Back to Rankings
        </Link>

        {/* Player header card */}
        <div className="bg-card/80 backdrop-blur-sm border border-border rounded-xl p-8 mb-8 animate-fade-in">
          <div className="flex items-start gap-8">
            <img
              src={getSkinUrl(player)}
              alt={player.username}
              className="h-44 object-contain drop-shadow-[0_0_20px_hsl(var(--primary)/0.3)]"
              onError={(e) => { (e.target as HTMLImageElement).src = `https://mc-heads.net/body/MHF_Steve/right`; }}
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-foreground">{player.username}</h1>
                {player.is_premium && <span className="text-yellow-400">⭐</span>}
                <span className={`h-2.5 w-2.5 rounded-full ${player.is_premium ? "bg-green-500" : "bg-muted-foreground"}`} />
              </div>
              <p className="text-primary text-sm font-medium">{title}</p>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-card/80 backdrop-blur-sm border border-border rounded-xl p-5 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Rank</p>
            <p className="text-2xl font-bold text-foreground">#{rank}</p>
            <p className="text-xs text-muted-foreground">Overall</p>
          </div>
          <div className="bg-card/80 backdrop-blur-sm border border-border rounded-xl p-5 animate-fade-in" style={{ animationDelay: "0.15s" }}>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Points</p>
            <p className="text-2xl font-bold text-primary">{player.totalPoints}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
          <div className="bg-card/80 backdrop-blur-sm border border-border rounded-xl p-5 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Location</p>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-green-500" />
              <p className="text-lg font-bold text-foreground">{(player as any).location || "N/A"}</p>
            </div>
          </div>
        </div>

        {/* Game Mode Tiers */}
        {player.player_tiers.length > 0 && (
          <div className="mb-8 animate-fade-in" style={{ animationDelay: "0.25s" }}>
            <h2 className="text-sm text-muted-foreground uppercase tracking-wider mb-4">Game Mode Tiers</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {player.player_tiers.map((tier) => {
                const gm = GAMEMODE_CONFIG[tier.category] || { label: tier.category, icon: "⚔️" };
                return (
                  <div key={tier.id} className="bg-card/80 backdrop-blur-sm border border-border rounded-xl p-4 hover:border-primary/40 transition-all">
                    <div className="flex items-center gap-2 mb-3">
                      <span>{gm.icon}</span>
                      <span className="text-sm font-medium text-foreground">{gm.label}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={`${RANK_COLORS[tier.rank]} px-3 py-1 rounded text-xs font-bold text-primary-foreground uppercase`}>
                        {tier.rank}
                      </span>
                      <span className="text-xs text-muted-foreground">{RANK_POINTS[tier.rank]}pts</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tier History */}
        {player.player_tiers.some((t) => (t as any).previous_rank) && (
          <div className="animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <div className="flex items-center gap-2 mb-4">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-sm text-muted-foreground uppercase tracking-wider">Tier History</h2>
            </div>
            <div className="bg-card/80 backdrop-blur-sm border border-border rounded-xl overflow-hidden">
              {player.player_tiers
                .filter((t) => (t as any).previous_rank)
                .map((tier) => {
                  const gm = GAMEMODE_CONFIG[tier.category] || { label: tier.category, icon: "⚔️" };
                  const prevRank = (tier as any).previous_rank as string;
                  return (
                    <div key={tier.id} className="flex items-center justify-between px-5 py-3 border-b border-border/50 last:border-0">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground">{new Date(tier.created_at).toLocaleDateString()}</span>
                        <span>{gm.icon}</span>
                        <span className="text-sm text-foreground">{gm.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`${RANK_COLORS[prevRank]} px-2 py-0.5 rounded text-xs font-bold text-primary-foreground uppercase`}>
                          {prevRank}
                        </span>
                        <span className="text-muted-foreground">→</span>
                        <span className={`${RANK_COLORS[tier.rank]} px-2 py-0.5 rounded text-xs font-bold text-primary-foreground uppercase`}>
                          {tier.rank}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { usePlayers } from "@/hooks/usePlayers";
import { getHeadUrl, RANK_COLORS } from "@/lib/gamemode-icons";
import BackgroundEffects from "@/components/BackgroundEffects";
import { Crown } from "lucide-react";
import { Link } from "react-router-dom";

const TIERS = [
  { name: "Tier 1", description: "The absolute elite. Only the best of the best reach this level.", emoji: "🏆",
    ranks: [{ id: "ht1", label: "High Tier 1", desc: "Legendary status — unmatched skill and dominance." }, { id: "lt1", label: "Low Tier 1", desc: "Near-legendary players with exceptional consistency." }] },
  { name: "Tier 2", description: "Top-tier competitors with proven dominance.", emoji: "⚔️",
    ranks: [{ id: "ht2", label: "High Tier 2", desc: "Elite fighters who can challenge the best." }, { id: "lt2", label: "Low Tier 2", desc: "Strong competitors on the edge of elite." }] },
  { name: "Tier 3", description: "Skilled players with solid game sense.", emoji: "🗡️",
    ranks: [{ id: "ht3", label: "High Tier 3", desc: "Highly skilled with room for greatness." }, { id: "lt3", label: "Low Tier 3", desc: "Competent fighters working their way up." }] },
  { name: "Tier 4", description: "Developing players showing potential.", emoji: "🛡️",
    ranks: [{ id: "ht4", label: "High Tier 4", desc: "Rising contenders with growing skill sets." }, { id: "lt4", label: "Low Tier 4", desc: "Learning the ropes, building fundamentals." }] },
  { name: "Tier 5", description: "Entry-level ranked players and newcomers.", emoji: "📦",
    ranks: [{ id: "ht5", label: "High Tier 5", desc: "New to rankings but showing promise." }, { id: "lt5", label: "Low Tier 5", desc: "Starting their journey in the tier system." }] },
];

export default function Tierlist() {
  const { data: players, isLoading } = usePlayers();

  const rankPlayersMap: Record<string, { id: string; username: string; headUrl: string; is_premium: boolean }[]> = {};
  if (players) {
    for (const p of players) {
      for (const t of p.player_tiers) {
        if (!rankPlayersMap[t.rank]) rankPlayersMap[t.rank] = [];
        if (!rankPlayersMap[t.rank].some((x) => x.username === p.username)) {
          rankPlayersMap[t.rank].push({ id: p.id, username: p.username, headUrl: getHeadUrl(p), is_premium: p.is_premium });
        }
      }
    }
  }

  if (isLoading) return <div className="text-center text-muted-foreground py-12">Loading tier list...</div>;

  return (
    <div className="relative min-h-screen">
      <BackgroundEffects />
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-10 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Crown className="h-7 w-7 text-yellow-400" />
            <h1 className="text-3xl font-bold text-foreground">Tier List</h1>
          </div>
          <p className="text-muted-foreground text-sm">Highest to Lowest • Official McHaven Tiers Ranking System</p>
        </div>

        <div className="space-y-6">
          {TIERS.map((tier, tierIdx) => (
            <div key={tier.name} className="bg-card/80 backdrop-blur-sm border border-border rounded-xl p-6 animate-fade-in" style={{ animationDelay: `${tierIdx * 0.1}s` }}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{tier.emoji}</span>
                <div>
                  <h2 className="text-lg font-bold text-primary">{tier.name}</h2>
                  <p className="text-xs text-muted-foreground">{tier.description}</p>
                </div>
              </div>
              <div className="space-y-4">
                {tier.ranks.map((rank, rankIdx) => {
                  const globalIdx = tierIdx * 2 + rankIdx + 1;
                  const playersInRank = rankPlayersMap[rank.id] || [];
                  return (
                    <div key={rank.id}>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-sm text-muted-foreground w-6">{globalIdx}.</span>
                        <span className={`${RANK_COLORS[rank.id]} px-3 py-1 rounded text-xs font-bold text-primary-foreground uppercase`}>{rank.id}</span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{rank.label}</p>
                          <p className="text-xs text-muted-foreground">{rank.desc}</p>
                        </div>
                      </div>
                      {playersInRank.length > 0 && (
                        <div className="flex flex-wrap gap-2 ml-9 mt-2">
                          {playersInRank.map((p) => (
                            <Link to={`/player/${p.id}`} key={p.username} className="flex items-center gap-2 bg-background/80 border border-border rounded-full px-3 py-1.5 hover:border-primary/40 transition-all">
                              <img src={p.headUrl} alt={p.username} className="h-6 w-6 rounded" onError={(e) => { (e.target as HTMLImageElement).src = `https://mc-heads.net/avatar/MHF_Steve/32`; }} />
                              <span className="text-xs font-medium text-foreground">{p.username}</span>
                              <span className={`h-2 w-2 rounded-full ${p.is_premium ? "bg-green-500" : "bg-muted-foreground"}`} />
                            </Link>
                          ))}
                        </div>
                      )}
                      {rankIdx < tier.ranks.length - 1 && <div className="border-b border-border/50 my-3 ml-9" />}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

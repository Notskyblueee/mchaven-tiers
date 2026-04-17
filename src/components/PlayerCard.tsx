import { Link } from "react-router-dom";
import type { PlayerWithTiers } from "@/hooks/usePlayers";
import { getSkinUrl, GAMEMODE_CONFIG, RANK_COLORS } from "@/lib/gamemode-icons";

interface Props {
  player: PlayerWithTiers;
  rank: number;
}

export default function PlayerCard({ player, rank }: Props) {
  return (
    <Link to={`/player/${player.id}`} className="block">
      <div className="bg-card/80 backdrop-blur-sm rounded-lg border border-border/50 p-4 hover:border-primary/40 hover:shadow-[0_0_20px_hsl(var(--primary)/0.15)] transition-all duration-300 hover:-translate-y-1 cursor-pointer animate-fade-in">
        <div className="flex justify-between items-start mb-3">
          <span className="text-xs font-bold text-primary">#{rank}</span>
          <span className="text-xs text-muted-foreground">
            {player.location || ""}
          </span>
        </div>

        <div className="flex justify-center mb-3">
          <img
            src={getSkinUrl(player)}
            alt={player.username}
            className="h-28 object-contain drop-shadow-lg"
            loading="lazy"
            onError={(e) => { (e.target as HTMLImageElement).src = `https://mc-heads.net/body/MHF_Steve/right`; }}
          />
        </div>

        <div className="text-center mb-3">
          <p className="font-semibold text-foreground text-sm">
            {player.username} {player.is_premium && <span className="text-yellow-400">⭐</span>}
            <span className={`inline-block ml-1 h-2 w-2 rounded-full ${player.is_premium ? "bg-green-500" : "bg-muted-foreground"}`} />
          </p>
          <p className="text-xs text-primary">{player.totalPoints} pts</p>
        </div>

        {player.player_tiers.length > 0 && (
          <div className="space-y-1">
            {player.player_tiers.map((tier) => {
              const gm = GAMEMODE_CONFIG[tier.category];
              return (
                <div key={tier.id} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    {gm?.IconComponent && <gm.IconComponent className="h-3 w-3" />}
                    {gm?.label || tier.category}
                  </span>
                  <span className={`${RANK_COLORS[tier.rank]} px-2 py-0.5 rounded text-xs font-bold text-primary-foreground uppercase`}>
                    {tier.rank}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Link>
  );
}

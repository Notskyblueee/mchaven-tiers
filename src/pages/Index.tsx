import { usePlayers } from "@/hooks/usePlayers";
import { getSkinUrl, GAMEMODE_CONFIG, RANK_COLORS } from "@/lib/gamemode-icons";
import BackgroundEffects from "@/components/BackgroundEffects";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Copy, Zap, Monitor } from "lucide-react";

export default function Index() {
  const { data: players } = usePlayers();
  const top3 = players?.slice(0, 3) || [];
  const totalTiers = players?.reduce((sum, p) => sum + p.player_tiers.length, 0) || 0;

  const copyIp = () => {
    navigator.clipboard.writeText("pvp.mchaven.fun");
    toast.success("IP copied!");
  };

  return (
    <div className="relative min-h-screen">
      <BackgroundEffects />
      <div className="relative z-10">
        {/* Hero */}
        <div className="container mx-auto px-4 pt-16 pb-8 text-center">
          <div className="flex items-center justify-center gap-4 mb-6 animate-fade-in">
            <img src="/logo.png" alt="McHaven" className="h-16 w-16 rounded-lg shadow-[0_0_20px_hsl(var(--primary)/0.3)]" />
            <h1 className="text-4xl font-extrabold">
              <span className="text-primary">MCHAVEN</span>
              <span className="text-foreground">TIERS</span>
            </h1>
          </div>

          {/* Server IP */}
          <div
            onClick={copyIp}
            className="inline-flex items-center gap-4 bg-card/80 backdrop-blur-sm border border-border rounded-xl px-6 py-4 cursor-pointer hover:border-primary/40 hover:shadow-[0_0_15px_hsl(var(--primary)/0.15)] transition-all duration-300 mb-8 animate-fade-in"
            style={{ animationDelay: "0.1s" }}
          >
            <Monitor className="h-5 w-5 text-primary" />
            <div className="text-left">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Minecraft Server</p>
              <p className="text-foreground font-bold">pvp.mchaven.fun</p>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
              <Copy className="h-3.5 w-3.5" /> Click to copy
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 max-w-md mx-auto gap-4 mb-12 animate-fade-in" style={{ animationDelay: "0.15s" }}>
            <div className="bg-card/60 backdrop-blur-sm border border-border rounded-xl py-4 px-6 hover:shadow-[0_0_15px_hsl(var(--primary)/0.1)] transition-all duration-300">
              <p className="text-2xl font-bold text-foreground">{totalTiers}+</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Tier Tests</p>
            </div>
            <div className="bg-card/60 backdrop-blur-sm border border-border rounded-xl py-4 px-6 hover:shadow-[0_0_15px_hsl(var(--primary)/0.1)] transition-all duration-300">
              <p className="text-2xl font-bold text-foreground">3+</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Active Testers</p>
            </div>
          </div>
        </div>

        {/* Top Players */}
        {top3.length > 0 && (
          <div className="container mx-auto px-4 pb-16">
            <div className="flex items-center justify-center gap-2 mb-8 animate-fade-in" style={{ animationDelay: "0.2s" }}>
              <Zap className="h-5 w-5 text-yellow-400" />
              <h2 className="text-xl font-bold text-foreground uppercase tracking-wider">Top Players</h2>
              <Zap className="h-5 w-5 text-yellow-400" />
            </div>

            <div className="flex flex-wrap justify-center gap-6">
              {[top3[1], top3[0], top3[2]].filter(Boolean).map((player, idx) => {
                const actualRank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
                const isFirst = actualRank === 1;
                return (
                  <Link
                    to={`/player/${player.id}`}
                    key={player.id}
                    className={`bg-card/80 backdrop-blur-sm border border-border rounded-xl p-6 text-center hover:border-primary/40 hover:shadow-[0_0_30px_hsl(var(--primary)/0.2)] transition-all duration-300 hover:-translate-y-2 animate-fade-in ${isFirst ? "w-64 -mt-4" : "w-56 mt-4"}`}
                    style={{ animationDelay: `${0.25 + idx * 0.1}s` }}
                  >
                    <p className={`text-sm font-bold mb-2 ${isFirst ? "text-yellow-400" : "text-primary"}`}>
                      {actualRank === 1 ? "1st" : actualRank === 2 ? "2nd" : "3rd"}
                    </p>
                    <img
                      src={getSkinUrl(player)}
                      alt={player.username}
                      className={`mx-auto mb-3 object-contain drop-shadow-[0_0_15px_hsl(var(--primary)/0.3)] ${isFirst ? "h-36" : "h-28"}`}
                      onError={(e) => { (e.target as HTMLImageElement).src = `https://mc-heads.net/body/MHF_Steve/right`; }}
                    />
                    <p className="font-bold text-foreground text-sm">{player.username} {player.is_premium && "⭐"}</p>
                    <p className="text-xs text-primary mb-2">{player.totalPoints} pts</p>
                    <div className="space-y-1">
                      {player.player_tiers.slice(0, 3).map((tier) => {
                        const gm = GAMEMODE_CONFIG[tier.category];
                        return (
                          <div key={tier.id} className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1 text-muted-foreground">
                              {gm?.IconComponent && <gm.IconComponent className="h-3 w-3" />}
                              {gm?.label || tier.category}
                            </span>
                            <span className={`${RANK_COLORS[tier.rank]} px-1.5 py-0.5 rounded text-[10px] font-bold text-primary-foreground uppercase`}>{tier.rank}</span>
                          </div>
                        );
                      })}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

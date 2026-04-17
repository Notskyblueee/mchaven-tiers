import { useState } from "react";
import { usePlayers } from "@/hooks/usePlayers";
import PlayerCard from "@/components/PlayerCard";
import BackgroundEffects from "@/components/BackgroundEffects";
import { CATEGORY_TABS } from "@/lib/gamemode-icons";
import { Input } from "@/components/ui/input";
import { Search, Sword } from "lucide-react";

export default function Rankings() {
  const [category, setCategory] = useState("overall");
  const [search, setSearch] = useState("");
  const { data: players, isLoading } = usePlayers(category);

  const filtered = players?.filter((p) =>
    p.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative min-h-screen">
      <BackgroundEffects />
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Category tabs with SVG icons */}
        <div className="flex flex-wrap gap-2 justify-center mb-6">
          {CATEGORY_TABS.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border ${
                category === cat.id
                  ? "bg-primary/10 border-primary text-primary shadow-[0_0_12px_hsl(var(--primary)/0.3)]"
                  : "bg-card/60 border-border text-muted-foreground hover:border-primary/40"
              }`}
            >
              <cat.IconComponent className="h-4 w-4" /> {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex justify-end mb-6">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search players..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-card/60 border-border"
            />
          </div>
        </div>

        {/* Header */}
        <div className="flex items-center gap-2 mb-6">
          <Sword className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-bold text-foreground">All Players</h1>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="text-center text-muted-foreground py-12">Loading players...</div>
        ) : filtered && filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((player, i) => (
              <PlayerCard key={player.id} player={player} rank={i + 1} />
            ))}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-12">No players found</div>
        )}
      </div>
    </div>
  );
}

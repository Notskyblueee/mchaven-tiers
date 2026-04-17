import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { usePlayers } from "@/hooks/usePlayers";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2, Plus, Pencil } from "lucide-react";
import { ALL_CATEGORIES, GAMEMODE_CONFIG, RANK_COLORS } from "@/lib/gamemode-icons";
import type { Database } from "@/integrations/supabase/types";

type TierCategory = Database["public"]["Enums"]["tier_category"];
type PlayerRank = Database["public"]["Enums"]["player_rank"];

const RANKS: PlayerRank[] = ["lt5", "ht5", "lt4", "ht4", "lt3", "ht3", "lt2", "ht2", "lt1", "ht1"];
const RANKS_WITH_UNRANKED = ["unranked", ...RANKS];

export default function Admin() {
  const { isAdmin } = useAuth();
  const { data: players } = usePlayers();
  const queryClient = useQueryClient();

  const [username, setUsername] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [minecraftUuid, setMinecraftUuid] = useState("");
  const [location, setLocation] = useState("");
  const [tiers, setTiers] = useState<{ category: TierCategory; rank: PlayerRank; previous_rank: string }[]>([]);
  const [loading, setLoading] = useState(false);

  // Edit state
  const [editingPlayer, setEditingPlayer] = useState<string | null>(null);
  const [editTiers, setEditTiers] = useState<{ id?: string; category: TierCategory; rank: PlayerRank; previous_rank: string }[]>([]);
  const [editLoading, setEditLoading] = useState(false);

  if (!isAdmin) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <p className="text-destructive font-semibold">Access denied. Admin only.</p>
      </div>
    );
  }

  const addTier = () => {
    const usedCats = tiers.map((t) => t.category);
    const next = ALL_CATEGORIES.find((c) => !usedCats.includes(c));
    if (next) setTiers([...tiers, { category: next as TierCategory, rank: "lt5", previous_rank: "unranked" }]);
  };

  const removeTier = (i: number) => setTiers(tiers.filter((_, idx) => idx !== i));

  const handleAddPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    setLoading(true);

    const { data: player, error } = await supabase
      .from("players")
      .insert({ username: username.trim(), is_premium: isPremium, minecraft_uuid: minecraftUuid || null, location: location || null } as any)
      .select()
      .single();

    if (error) { toast.error(error.message); setLoading(false); return; }

    if (tiers.length > 0) {
      const { error: tErr } = await supabase
        .from("player_tiers")
        .insert(tiers.map((t) => ({
          player_id: player.id,
          category: t.category,
          rank: t.rank,
          previous_rank: t.previous_rank === "unranked" ? null : t.previous_rank,
        } as any)));
      if (tErr) toast.error(tErr.message);
    }

    toast.success(`Player ${username} added!`);
    setUsername(""); setIsPremium(false); setMinecraftUuid(""); setLocation(""); setTiers([]);
    queryClient.invalidateQueries({ queryKey: ["players"] });
    setLoading(false);
  };

  const deletePlayer = async (id: string) => {
    const { error } = await supabase.from("players").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); queryClient.invalidateQueries({ queryKey: ["players"] }); }
  };

  const startEditing = (p: any) => {
    setEditingPlayer(p.id);
    setEditTiers(p.player_tiers.map((t: any) => ({
      id: t.id, category: t.category, rank: t.rank, previous_rank: t.previous_rank || "unranked"
    })));
  };

  const addEditTier = () => {
    const usedCats = editTiers.map((t) => t.category);
    const next = ALL_CATEGORIES.find((c) => !usedCats.includes(c));
    if (next) setEditTiers([...editTiers, { category: next as TierCategory, rank: "lt5", previous_rank: "unranked" }]);
  };

  const saveEdit = async (playerId: string) => {
    setEditLoading(true);
    // Delete all existing tiers for this player
    await supabase.from("player_tiers").delete().eq("player_id", playerId);
    
    if (editTiers.length > 0) {
      const { error } = await supabase.from("player_tiers").insert(
        editTiers.map((t) => ({
          player_id: playerId,
          category: t.category,
          rank: t.rank,
          previous_rank: t.previous_rank === "unranked" ? null : t.previous_rank,
        } as any))
      );
      if (error) { toast.error(error.message); setEditLoading(false); return; }
    }

    toast.success("Tiers updated!");
    setEditingPlayer(null);
    queryClient.invalidateQueries({ queryKey: ["players"] });
    setEditLoading(false);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-bold text-foreground mb-6">Admin Panel</h1>

      {/* Add Player Form */}
      <div className="bg-card border border-border rounded-lg p-6 mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">Add Player</h2>
        <form onSubmit={handleAddPlayer} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required className="bg-secondary border-border" />
            <Input placeholder="Minecraft UUID (for premium)" value={minecraftUuid} onChange={(e) => setMinecraftUuid(e.target.value)} className="bg-secondary border-border" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input placeholder="Location (e.g. AS/AU)" value={location} onChange={(e) => setLocation(e.target.value)} className="bg-secondary border-border" />
            <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
              <input type="checkbox" checked={isPremium} onChange={(e) => setIsPremium(e.target.checked)} className="rounded" />
              Premium Account
            </label>
          </div>

          {/* Tier entries */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Tiers</span>
              <Button type="button" variant="outline" size="sm" onClick={addTier}>
                <Plus className="h-4 w-4 mr-1" /> Add Tier
              </Button>
            </div>
            {tiers.map((tier, i) => (
              <div key={i} className="flex items-center gap-2 flex-wrap">
                <Select value={tier.category} onValueChange={(val) => { const c = [...tiers]; c[i].category = val as TierCategory; setTiers(c); }}>
                  <SelectTrigger className="w-36 bg-secondary border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ALL_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{GAMEMODE_CONFIG[c].icon} {GAMEMODE_CONFIG[c].label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={tier.rank} onValueChange={(val) => { const c = [...tiers]; c[i].rank = val as PlayerRank; setTiers(c); }}>
                  <SelectTrigger className="w-28 bg-secondary border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>{RANKS.map((r) => <SelectItem key={r} value={r}>{r.toUpperCase()}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={tier.previous_rank} onValueChange={(val) => { const c = [...tiers]; c[i].previous_rank = val; setTiers(c); }}>
                  <SelectTrigger className="w-32 bg-secondary border-border"><SelectValue placeholder="Prev Rank" /></SelectTrigger>
                  <SelectContent>{RANKS_WITH_UNRANKED.map((r) => <SelectItem key={r} value={r}>{r.toUpperCase()}</SelectItem>)}</SelectContent>
                </Select>
                <Button type="button" variant="ghost" size="sm" onClick={() => removeTier(i)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            ))}
          </div>

          <Button type="submit" disabled={loading} className="w-full">{loading ? "Adding..." : "Add Player"}</Button>
        </form>
      </div>

      {/* Player list */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Players ({players?.length || 0})</h2>
        <div className="space-y-2">
          {players?.map((p) => (
            <div key={p.id} className="bg-secondary rounded-md px-3 py-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-foreground">{p.username}</span>
                  <span className="text-xs text-muted-foreground ml-2">
                    {p.is_premium ? "Premium" : "Crack"} • {p.totalPoints} pts
                    {(p as any).location && ` • ${(p as any).location}`}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => startEditing(p)}><Pencil className="h-4 w-4 text-primary" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => deletePlayer(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </div>
              
              {/* Edit tiers inline */}
              {editingPlayer === p.id && (
                <div className="mt-3 pt-3 border-t border-border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">Edit Tiers</span>
                    <Button type="button" variant="outline" size="sm" onClick={addEditTier}><Plus className="h-3 w-3 mr-1" /> Add</Button>
                  </div>
                  {editTiers.map((tier, i) => (
                    <div key={i} className="flex items-center gap-2 flex-wrap">
                      <Select value={tier.category} onValueChange={(val) => { const c = [...editTiers]; c[i].category = val as TierCategory; setEditTiers(c); }}>
                        <SelectTrigger className="w-36 bg-background border-border text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>{ALL_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{GAMEMODE_CONFIG[c].icon} {GAMEMODE_CONFIG[c].label}</SelectItem>)}</SelectContent>
                      </Select>
                      <Select value={tier.rank} onValueChange={(val) => { const c = [...editTiers]; c[i].rank = val as PlayerRank; setEditTiers(c); }}>
                        <SelectTrigger className="w-24 bg-background border-border text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>{RANKS.map((r) => <SelectItem key={r} value={r}>{r.toUpperCase()}</SelectItem>)}</SelectContent>
                      </Select>
                      <Select value={tier.previous_rank} onValueChange={(val) => { const c = [...editTiers]; c[i].previous_rank = val; setEditTiers(c); }}>
                        <SelectTrigger className="w-28 bg-background border-border text-xs"><SelectValue placeholder="Prev" /></SelectTrigger>
                        <SelectContent>{RANKS_WITH_UNRANKED.map((r) => <SelectItem key={r} value={r}>{r.toUpperCase()}</SelectItem>)}</SelectContent>
                      </Select>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setEditTiers(editTiers.filter((_, idx) => idx !== i))}>
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                    </div>
                  ))}
                  <div className="flex gap-2 mt-2">
                    <Button size="sm" disabled={editLoading} onClick={() => saveEdit(p.id)}>{editLoading ? "Saving..." : "Save"}</Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingPlayer(null)}>Cancel</Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

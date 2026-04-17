import { ReactNode } from "react";
import { Sword, Axe, Shield, FlaskConical, Pickaxe, Gem, Trophy, Crosshair } from "lucide-react";

// SVG icon components for gamemodes
function MaceIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="7" r="4" />
      <line x1="12" y1="11" x2="12" y2="22" />
      <line x1="8" y1="18" x2="16" y2="18" />
    </svg>
  );
}

function SpearIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="22" x2="19" y2="2" />
      <polygon points="15,2 19,2 19,6" />
    </svg>
  );
}

function SmpIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="12" y1="4" x2="12" y2="20" />
    </svg>
  );
}

export interface GamemodeInfo {
  label: string;
  icon: string; // emoji fallback
  IconComponent: (props: { className?: string }) => ReactNode;
}

export const GAMEMODE_CONFIG: Record<string, GamemodeInfo> = {
  overall:   { label: "Overall",    icon: "🏆", IconComponent: ({ className }) => <Trophy className={className} /> },
  sword:     { label: "Sword",      icon: "⚔️", IconComponent: ({ className }) => <Sword className={className} /> },
  axe:       { label: "Axe",        icon: "🪓", IconComponent: ({ className }) => <Axe className={className} /> },
  uhc:       { label: "UHC",        icon: "🛡️", IconComponent: ({ className }) => <Shield className={className} /> },
  pot:       { label: "Pot",        icon: "🧪", IconComponent: ({ className }) => <FlaskConical className={className} /> },
  smp:       { label: "SMP",        icon: "⚔️", IconComponent: ({ className }) => <SmpIcon className={className} /> },
  crystal:   { label: "Crystal",    icon: "💎", IconComponent: ({ className }) => <Gem className={className} /> },
  minecraft: { label: "Minecraft",  icon: "⛏️", IconComponent: ({ className }) => <Pickaxe className={className} /> },
  diasmp:    { label: "DiaSmp",     icon: "🗡️", IconComponent: ({ className }) => <Sword className={className} /> },
  mace:      { label: "Mace",       icon: "⚫", IconComponent: ({ className }) => <MaceIcon className={className} /> },
  spear:     { label: "Spear",      icon: "🔱", IconComponent: ({ className }) => <SpearIcon className={className} /> },
  nethpot:   { label: "Neth Pot",   icon: "🧪", IconComponent: ({ className }) => <FlaskConical className={className} /> },
};

export const ALL_CATEGORIES = [
  "sword", "axe", "uhc", "pot", "smp", "crystal", "minecraft", "diasmp", "mace", "spear", "nethpot"
] as const;

export const CATEGORY_TABS = [
  { id: "overall", ...GAMEMODE_CONFIG.overall },
  ...ALL_CATEGORIES.map(c => ({ id: c, ...GAMEMODE_CONFIG[c] })),
];

export const RANK_COLORS: Record<string, string> = {
  lt5: "bg-rank-lt5",
  ht5: "bg-rank-ht5",
  lt4: "bg-rank-lt4",
  ht4: "bg-rank-ht4",
  lt3: "bg-rank-lt3",
  ht3: "bg-rank-ht3",
  lt2: "bg-rank-lt2",
  ht2: "bg-rank-ht2",
  lt1: "bg-rank-lt1",
  ht1: "bg-rank-ht1",
};

export function getSkinUrl(player: { is_premium: boolean; minecraft_uuid: string | null }) {
  if (player.is_premium && player.minecraft_uuid) {
    return `https://mc-heads.net/body/${player.minecraft_uuid}/right`;
  }
  return `https://mc-heads.net/body/MHF_Steve/right`;
}

export function getHeadUrl(player: { is_premium: boolean; minecraft_uuid: string | null }, size = 32) {
  if (player.is_premium && player.minecraft_uuid) {
    return `https://mc-heads.net/avatar/${player.minecraft_uuid}/${size}`;
  }
  return `https://mc-heads.net/avatar/MHF_Steve/${size}`;
}

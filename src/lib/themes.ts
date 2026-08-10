export interface NeonPalette {
  id: string;
  label: string;
  /** Rich dark radial/linear background */
  bgGradient: string;
  /** Vibrant neon cup body */
  cupColor: string;
  cupColorMid: string;
  cupColorDark: string;
  cupRim: string;
  /** Contrasting glow for cat / UI */
  accentColor: string;
  accentSecondary: string;
  /** Soft neon glow for shadows */
  glowColor: string;
  glowShadow: string;
  /** Ambient blob tints */
  ambienceA: string;
  ambienceB: string;
}

/** Dark cinematic neon palettes — soft/premium, not harsh primaries */
export const NEON_PALETTES: NeonPalette[] = [
  {
    id: "cyber-cyan",
    label: "Cyber Cyan",
    bgGradient:
      "radial-gradient(ellipse 120% 80% at 50% 0%, #0c1a2e 0%, #071018 45%, #030712 100%)",
    cupColor: "#5eefff",
    cupColorMid: "#22d3ee",
    cupColorDark: "#0e7490",
    cupRim: "#a5f3fc",
    accentColor: "#f0abfc",
    accentSecondary: "#e879f9",
    glowColor: "rgba(34, 211, 238, 0.55)",
    glowShadow: "0 0 12px rgba(34,211,238,0.45), 0 0 28px rgba(232,121,249,0.25)",
    ambienceA: "rgba(34, 211, 238, 0.18)",
    ambienceB: "rgba(232, 121, 249, 0.14)",
  },
  {
    id: "violet-pulse",
    label: "Violet Pulse",
    bgGradient:
      "radial-gradient(ellipse 110% 90% at 50% 10%, #1a0b2e 0%, #0f0618 50%, #050208 100%)",
    cupColor: "#c084fc",
    cupColorMid: "#a855f7",
    cupColorDark: "#6b21a8",
    cupRim: "#e9d5ff",
    accentColor: "#67e8f9",
    accentSecondary: "#22d3ee",
    glowColor: "rgba(168, 85, 247, 0.55)",
    glowShadow: "0 0 12px rgba(168,85,247,0.5), 0 0 28px rgba(34,211,238,0.22)",
    ambienceA: "rgba(168, 85, 247, 0.2)",
    ambienceB: "rgba(34, 211, 238, 0.12)",
  },
  {
    id: "lime-noir",
    label: "Lime Noir",
    bgGradient:
      "radial-gradient(ellipse 120% 85% at 40% 0%, #0a1f14 0%, #06140c 48%, #020805 100%)",
    cupColor: "#b8f56e",
    cupColorMid: "#84cc16",
    cupColorDark: "#3f6212",
    cupRim: "#ecfccb",
    accentColor: "#fb7185",
    accentSecondary: "#f472b6",
    glowColor: "rgba(132, 204, 22, 0.5)",
    glowShadow: "0 0 12px rgba(132,204,22,0.45), 0 0 28px rgba(244,114,182,0.22)",
    ambienceA: "rgba(132, 204, 22, 0.16)",
    ambienceB: "rgba(244, 114, 182, 0.12)",
  },
  {
    id: "sunset-ember",
    label: "Sunset Ember",
    bgGradient:
      "radial-gradient(ellipse 115% 80% at 50% 5%, #1c0f0a 0%, #120808 48%, #050303 100%)",
    cupColor: "#ff9f43",
    cupColorMid: "#f97316",
    cupColorDark: "#9a3412",
    cupRim: "#fed7aa",
    accentColor: "#67e8f9",
    accentSecondary: "#2dd4bf",
    glowColor: "rgba(249, 115, 22, 0.55)",
    glowShadow: "0 0 12px rgba(249,115,22,0.5), 0 0 28px rgba(45,212,191,0.22)",
    ambienceA: "rgba(249, 115, 22, 0.18)",
    ambienceB: "rgba(45, 212, 191, 0.12)",
  },
  {
    id: "electric-magenta",
    label: "Electric Magenta",
    bgGradient:
      "radial-gradient(ellipse 120% 85% at 55% 0%, #1a0820 0%, #0e0514 50%, #050208 100%)",
    cupColor: "#ff6bcb",
    cupColorMid: "#ec4899",
    cupColorDark: "#9d174d",
    cupRim: "#fbcfe8",
    accentColor: "#a5f3fc",
    accentSecondary: "#22d3ee",
    glowColor: "rgba(236, 72, 153, 0.55)",
    glowShadow: "0 0 12px rgba(236,72,153,0.5), 0 0 28px rgba(34,211,238,0.22)",
    ambienceA: "rgba(236, 72, 153, 0.18)",
    ambienceB: "rgba(34, 211, 238, 0.12)",
  },
  {
    id: "royal-azure",
    label: "Royal Azure",
    bgGradient:
      "radial-gradient(ellipse 110% 90% at 50% 8%, #0b1228 0%, #070b18 48%, #03050c 100%)",
    cupColor: "#7dd3fc",
    cupColorMid: "#38bdf8",
    cupColorDark: "#0369a1",
    cupRim: "#e0f2fe",
    accentColor: "#fcd34d",
    accentSecondary: "#fbbf24",
    glowColor: "rgba(56, 189, 248, 0.55)",
    glowShadow: "0 0 12px rgba(56,189,248,0.5), 0 0 28px rgba(251,191,36,0.22)",
    ambienceA: "rgba(56, 189, 248, 0.16)",
    ambienceB: "rgba(251, 191, 36, 0.12)",
  },
];

let lastPaletteId: string | null = null;

function pickPalette(excludeId?: string | null): NeonPalette {
  const pool = NEON_PALETTES.filter((p) => p.id !== excludeId);
  const list = pool.length > 0 ? pool : NEON_PALETTES;
  const idx =
    typeof crypto !== "undefined" && crypto.getRandomValues
      ? crypto.getRandomValues(new Uint32Array(1))[0] % list.length
      : Math.floor(Math.random() * list.length);
  return list[idx];
}

/**
 * Randomly selects a neon palette and writes CSS custom properties
 * onto `:root` / `document.documentElement`. Never repeats the last theme.
 */
export function applyRandomTheme(): NeonPalette {
  if (typeof document === "undefined") {
    return NEON_PALETTES[0];
  }

  const palette = pickPalette(lastPaletteId);
  lastPaletteId = palette.id;

  const root = document.documentElement;
  root.style.setProperty("--bg-gradient", palette.bgGradient);
  root.style.setProperty("--cup-color", palette.cupColor);
  root.style.setProperty("--cup-color-mid", palette.cupColorMid);
  root.style.setProperty("--cup-color-dark", palette.cupColorDark);
  root.style.setProperty("--cup-rim", palette.cupRim);
  root.style.setProperty("--accent-color", palette.accentColor);
  root.style.setProperty("--accent-secondary", palette.accentSecondary);
  root.style.setProperty("--glow-color", palette.glowColor);
  root.style.setProperty("--glow-shadow", palette.glowShadow);
  root.style.setProperty("--ambience-a", palette.ambienceA);
  root.style.setProperty("--ambience-b", palette.ambienceB);
  root.dataset.theme = palette.id;

  return palette;
}

export function getLastThemeId(): string | null {
  return lastPaletteId;
}

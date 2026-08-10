export type GamePhase =
  | "idle"
  | "initial-reveal"
  | "shuffling"
  | "countdown"
  | "result"
  | "level-up"
  | "sequence-complete"
  | "cover";

export type CatMood = "waiting" | "focused" | "shuffling" | "revealing" | "winning";

export type DifficultyTier = "easy" | "medium" | "hard";

export type StageIndex = 1 | 2 | 3;

export interface LevelConfig {
  stage: StageIndex;
  tier: DifficultyTier;
  label: string;
  cycle: number;
  cupCount: number;
}

export interface ShuffleStep {
  slotA: number;
  slotB: number;
  swapDurationMs: number;
  pauseMs: number;
  springStiffness: number;
  springDamping: number;
}

interface TierTemplate {
  stage: StageIndex;
  tier: DifficultyTier;
  label: string;
  cupCount: number;
  shuffleCountRange: [number, number];
  swapDurationRange: [number, number];
  pauseRange: [number, number];
}

const TIER_TEMPLATES: Record<StageIndex, TierTemplate> = {
  1: {
    stage: 1,
    tier: "easy",
    label: "Easy",
    cupCount: 3,
    shuffleCountRange: [5, 7],
    // Live-stream pace: snappy Easy (~30% faster again)
    swapDurationRange: [250, 340],
    pauseRange: [28, 55],
  },
  2: {
    stage: 2,
    tier: "medium",
    label: "Medium",
    cupCount: 4,
    shuffleCountRange: [7, 10],
    swapDurationRange: [160, 230],
    pauseRange: [18, 40],
  },
  3: {
    stage: 3,
    tier: "hard",
    label: "Hard",
    cupCount: 5,
    shuffleCountRange: [9, 13],
    // Blazing — chatbait difficulty
    swapDurationRange: [90, 140],
    pauseRange: [10, 28],
  },
};

export const COUNTDOWN_SECONDS = 5;
/** Shorter reveal — still readable */
export const INITIAL_REVEAL_MS = 1400;
/** Keep ball visible for live chat after reveal */
export const POST_REVEAL_WAIT_MS = 5000;
export const RESULT_DISPLAY_MS = POST_REVEAL_WAIT_MS;
export const LEVEL_UP_MS = 1200;
export const SEQUENCE_COMPLETE_MS = 2200;
/** Hands-free live boot delay before first Easy round */
export const LIVE_BOOT_DELAY_MS = 3000;

/** Brief beat after cups drop before shuffle starts */
export const PRE_SHUFFLE_PAUSE_MIN_MS = 120;
export const PRE_SHUFFLE_PAUSE_MAX_MS = 200;

export interface CupData {
  id: number;
  slot: number;
}

export function getStageConfig(stage: StageIndex, cycle: number): LevelConfig {
  const template = TIER_TEMPLATES[stage];
  return {
    stage: template.stage,
    tier: template.tier,
    label: template.label,
    cycle,
    cupCount: template.cupCount,
  };
}

export function getNextStage(current: StageIndex): StageIndex | "complete" {
  if (current === 3) return "complete";
  return (current + 1) as StageIndex;
}

export function createCups(count: number): CupData[] {
  return Array.from({ length: count }, (_, i) => ({ id: i, slot: i }));
}

export function swapSlots(cups: CupData[], slotA: number, slotB: number): CupData[] {
  const cupA = cups.find((c) => c.slot === slotA);
  const cupB = cups.find((c) => c.slot === slotB);
  if (!cupA || !cupB) return cups;
  return cups.map((c) => {
    if (c.id === cupA.id) return { ...c, slot: slotB };
    if (c.id === cupB.id) return { ...c, slot: slotA };
    return c;
  });
}

function randomInt(min: number, max: number): number {
  return Math.floor(secureRandom() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number): number {
  return min + secureRandom() * (max - min);
}

/** Cryptographically-stronger random in [0, 1) when available. */
function secureRandom(): number {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] / 0x100000000;
  }
  return Math.random();
}

/** Unique seed per page load / new game — never reused across refreshes. */
export function createSessionSeed(): string {
  const a = typeof performance !== "undefined" ? performance.now() : Date.now();
  const b = Math.floor(secureRandom() * 1e9);
  const c = Date.now();
  return `${c}-${a.toFixed(3)}-${b}`;
}

export function randomCupIndex(cupCount: number): number {
  return randomInt(0, Math.max(0, cupCount - 1));
}

export interface FreshRound {
  seed: string;
  cups: CupData[];
  ballCupId: number;
  shufflePlan: ShuffleStep[];
}

/** Brand-new unique round: random ball cup + randomized shuffle path/speeds. */
export function createFreshRound(
  stage: StageIndex,
  recentHashes: Set<string> = new Set(),
): FreshRound {
  const template = TIER_TEMPLATES[stage];
  const seed = createSessionSeed();
  const cups = createCups(template.cupCount);
  const ballCupId = randomCupIndex(template.cupCount);
  // Mix seed into uniqueness so refresh never collides with prior patterns
  recentHashes.add(`seed:${seed}`);
  const shufflePlan = generateShufflePlan(stage, seed, recentHashes);
  return { seed, cups, ballCupId, shufflePlan };
}

function isReverseSwap(a: [number, number], b: [number, number]): boolean {
  return a[0] === b[1] && a[1] === b[0];
}

function pickSwap(cupCount: number, avoid: [number, number] | null): [number, number] {
  for (let attempt = 0; attempt < 12; attempt++) {
    const a = randomInt(0, cupCount - 1);
    let b = randomInt(0, cupCount - 1);
    while (b === a) b = randomInt(0, cupCount - 1);
    const pair: [number, number] = [a, b];
    if (!avoid || !isReverseSwap(pair, avoid)) return pair;
  }
  const a = randomInt(0, cupCount - 1);
  let b = randomInt(0, cupCount - 1);
  while (b === a) b = randomInt(0, cupCount - 1);
  return [a, b];
}

export function hashShufflePlan(plan: ShuffleStep[]): string {
  return plan.map((s) => `${s.slotA}:${s.slotB}:${s.swapDurationMs}:${s.pauseMs}`).join("|");
}

export function generateShufflePlan(
  stage: StageIndex,
  cycleOrSeed: number | string,
  recentHashes: Set<string>,
): ShuffleStep[] {
  const template = TIER_TEMPLATES[stage];

  for (let attempt = 0; attempt < 48; attempt++) {
    const shuffleCount = randomInt(...template.shuffleCountRange);
    const steps: ShuffleStep[] = [];
    let lastSwap: [number, number] | null = null;

    for (let i = 0; i < shuffleCount; i++) {
      const [slotA, slotB] = pickSwap(template.cupCount, lastSwap);
      // Per-step speed jitter so every Easy/Medium/Hard round feels unique
      const swapDurationMs = Math.round(randomFloat(...template.swapDurationRange));
      const pauseMs = Math.round(randomFloat(...template.pauseRange));
      const speedFactor = 240 / swapDurationMs;

      steps.push({
        slotA,
        slotB,
        swapDurationMs,
        pauseMs,
        springStiffness: Math.round(randomFloat(320, 520) * speedFactor),
        springDamping: Math.round(randomFloat(22, 36)),
      });
      lastSwap = [slotA, slotB];
    }

    const hash = hashShufflePlan(steps);
    const uniqueKey = `${cycleOrSeed}-${stage}-${hash}-${attempt}-${secureRandom().toString(36).slice(2, 8)}`;

    // Only reject exact path+timing matches; seed makes collisions vanishingly rare
    const pathKey = `${stage}-${hash}`;
    if (!recentHashes.has(pathKey)) {
      recentHashes.add(pathKey);
      recentHashes.add(uniqueKey);
      if (recentHashes.size > 48) {
        const first = recentHashes.values().next().value;
        if (first) recentHashes.delete(first);
      }
      return steps;
    }
  }

  const fallback = generateShufflePlanFallback(stage);
  recentHashes.add(`${cycleOrSeed}-${stage}-${hashShufflePlan(fallback)}-${createSessionSeed()}`);
  return fallback;
}

function generateShufflePlanFallback(stage: StageIndex): ShuffleStep[] {
  const template = TIER_TEMPLATES[stage];
  const shuffleCount = randomInt(...template.shuffleCountRange);
  const steps: ShuffleStep[] = [];
  let lastSwap: [number, number] | null = null;

  for (let i = 0; i < shuffleCount; i++) {
    const [slotA, slotB] = pickSwap(template.cupCount, lastSwap);
    const swapDurationMs = Math.round(randomFloat(...template.swapDurationRange));
    steps.push({
      slotA,
      slotB,
      swapDurationMs,
      pauseMs: Math.round(randomFloat(...template.pauseRange)),
      springStiffness: 300,
      springDamping: 24,
    });
    lastSwap = [slotA, slotB];
  }
  return steps;
}

export function getCupSpacing(cupCount: number): number {
  if (cupCount <= 3) return 88;
  if (cupCount === 4) return 72;
  return 58;
}

export function getCupWidth(cupCount: number): number {
  if (cupCount <= 3) return 72;
  if (cupCount === 4) return 62;
  return 52;
}

export function slotToX(slot: number, cupCount: number, spacing: number): number {
  return slot * spacing - ((cupCount - 1) * spacing) / 2;
}

export function getCatMood(phase: GamePhase): CatMood {
  switch (phase) {
    case "shuffling":
      return "shuffling";
    case "countdown":
      return "focused";
    case "result":
      return "winning";
    case "level-up":
      return "revealing";
    case "sequence-complete":
    case "cover":
      return "waiting";
    default:
      return "waiting";
  }
}

export function getTierColor(tier: DifficultyTier): string {
  switch (tier) {
    case "easy":
      return "#34d399";
    case "medium":
      return "#00f5ff";
    case "hard":
      return "#ff2d95";
  }
}

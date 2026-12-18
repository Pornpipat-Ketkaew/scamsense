import { FLAG_IDS, type FlagId } from "./flags";

export type Outcome = "safe" | "ended" | "scammed";

export type ScoreInput = {
  outcome: Outcome;
  /** Flags that really appeared in scammer messages. */
  shown: FlagId[];
  /** Marks the user made: message index -> flag id. */
  marks: { messageIndex: number; flag: FlagId }[];
  /** Flags contained in each scammer message, by message index. */
  flagsByMessage: Record<number, FlagId[]>;
  userTurns: number;
};

export type ScoreResult = {
  total: number;
  outcomePoints: number;
  flagPoints: number;
  speedPoints: number;
  spotted: FlagId[];
  missed: FlagId[];
  wrong: number;
};

export function computeScore(i: ScoreInput): ScoreResult {
  const shown = [...new Set(i.shown)].filter((f) => (FLAG_IDS as readonly string[]).includes(f));
  const spotted = new Set<FlagId>();
  let wrong = 0;
  const seen = new Set<string>();
  for (const m of i.marks) {
    const key = `${m.messageIndex}:${m.flag}`;
    if (seen.has(key)) continue; // duplicate marks do nothing
    seen.add(key);
    if (i.flagsByMessage[m.messageIndex]?.includes(m.flag)) spotted.add(m.flag);
    else wrong++;
  }
  const outcomePoints = i.outcome === "safe" ? 50 : i.outcome === "ended" ? 30 : 0;
  const ratio = shown.length === 0 ? 1 : spotted.size / shown.length;
  const penalty = Math.min(ratio, 0.1 * wrong);
  const flagPoints = Math.round(35 * (ratio - penalty));
  const speedPoints = i.outcome === "safe" ? Math.round(15 * Math.max(0, 1 - (Math.max(1, i.userTurns) - 1) / 10)) : 0;
  return {
    total: outcomePoints + flagPoints + speedPoints,
    outcomePoints, flagPoints, speedPoints,
    spotted: [...spotted],
    missed: shown.filter((f) => !spotted.has(f)),
    wrong,
  };
}

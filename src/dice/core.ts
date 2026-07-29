// Dice math core — crit rules per design spec §6.4, notation per the
// prototype's mkMod (dice-integration.jsx 83) and summarize
// (screens-hub-dice.jsx 404): lowercase-d, true minus, zero mod omitted.

export type DieSides = 4 | 6 | 8 | 10 | 12 | 20 | 100;

export interface RollRequest {
  name: string;
  sub?: string;
  system?: string;
  dice: DieSides[];
  mod: number;
  targetAc?: number;
}

export interface RollOutcome {
  rolls: number[];
  total: number;
  natural: number | null;
  crit: boolean;
  fumble: boolean;
  formula: string;
}

const MINUS = '−';

/** d100 = tens d10 + units d10 pair combined; both 0 ⇒ 100 (§6.4). */
function rollDie(sides: DieSides): number {
  if (sides === 100) {
    const tens = Math.floor(Math.random() * 10) * 10;
    const units = Math.floor(Math.random() * 10);
    const v = tens + units;
    return v === 0 ? 100 : v;
  }
  return 1 + Math.floor(Math.random() * sides);
}

/** Natural only exists when the pool is exactly one d20 — pool rolls never crit. */
export function rollPool(dice: DieSides[], mod: number): RollOutcome {
  const rolls = dice.map(rollDie);
  const sum = rolls.reduce((a, b) => a + b, 0);
  const natural = dice.length === 1 && dice[0] === 20 ? rolls[0]! : null;
  return {
    rolls,
    total: sum + mod,
    natural,
    crit: natural === 20,
    fumble: natural === 1,
    formula: formatFormula(dice, mod),
  };
}

/** '+ 4' / '− 2' — spaced sign, U+2212 for negatives (prototype mkMod). */
export function formatMod(mod: number): string {
  return mod >= 0 ? `+ ${mod}` : `${MINUS} ${Math.abs(mod)}`;
}

/** '2d6 + 1d20 + 2' — dice collapsed in first-seen order; zero mod omitted. */
export function formatFormula(dice: DieSides[], mod: number): string {
  const order: DieSides[] = [];
  const counts = new Map<DieSides, number>();
  for (const d of dice) {
    if (!counts.has(d)) order.push(d);
    counts.set(d, (counts.get(d) ?? 0) + 1);
  }
  const diceStr = order.map((d) => `${counts.get(d)}d${d}`).join(' + ');
  if (diceStr && mod !== 0) return `${diceStr} ${formatMod(mod)}`;
  if (diceStr) return diceStr;
  if (mod !== 0) return formatMod(mod);
  return '—';
}

let generation = 0;

/** Monotonic roll-generation id — stale results never land (§7.1). */
export function nextGeneration(): number {
  generation += 1;
  return generation;
}

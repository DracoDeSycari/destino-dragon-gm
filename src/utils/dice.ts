export interface InitiativeRollOptions {
  bonusDice?: number;
  flatModifier?: number;
  keepCount?: number;
}

export interface InitiativeRoll {
  initialDice: number[];
  keptDice: number[];
  keptTotal: number;
  extraDice: number[];
  extraTotal: number;
  explosions: number;
  cancelledExplosions: number;
  extraCancellations: number;
  bonusDice: number;
  flatModifier: number;
  total: number;
}

function rollD10(): number {
  return Math.floor(Math.random() * 10) + 1;
}

export function rollInitiative(
  destreza: number,
  percepcion: number,
  options: InitiativeRollOptions = {}
): InitiativeRoll {
  const bonusDice = Math.max(0, options.bonusDice ?? 0);
  const flatModifier = options.flatModifier ?? 0;
  const poolSize = Math.max(0, destreza + percepcion + bonusDice);
  const initialDice = Array.from({ length: poolSize }, () => rollD10());

  const tens = initialDice.filter((d) => d === 10).length;
  const ones = initialDice.filter((d) => d === 1).length;
  const explosions = Math.max(0, tens - ones);
  const cancelledExplosions = Math.min(tens, ones);

  const requestedKeep = options.keepCount ?? destreza;
  const keep = Math.min(Math.max(0, requestedKeep), poolSize);
  const keptDice = [...initialDice].sort((a, b) => b - a).slice(0, keep);
  const keptTotal = keptDice.reduce((sum, die) => sum + die, 0);

  const extraDice: number[] = [];
  let extraCancellations = 0;
  let guaranteed = explosions;
  let chained = 0;
  while (guaranteed > 0 || chained > 0) {
    if (guaranteed > 0) {
      guaranteed -= 1;
    } else {
      chained -= 1;
    }
    const value = rollD10();
    extraDice.push(value);
    if (value === 10) {
      chained += 1;
    } else if (value === 1 && chained > 0) {
      chained -= 1;
      extraCancellations += 1;
    }
  }
  const extraTotal = extraDice.reduce((sum, die) => sum + die, 0);

  return {
    initialDice,
    keptDice,
    keptTotal,
    extraDice,
    extraTotal,
    explosions,
    cancelledExplosions,
    extraCancellations,
    bonusDice,
    flatModifier,
    total: Math.max(0, keptTotal + extraTotal + flatModifier),
  };
}

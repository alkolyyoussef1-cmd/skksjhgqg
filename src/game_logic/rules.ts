import {
  REGULAR_SYMBOLS,
  SPECIAL_NON_SUBSTITUTABLE,
  SYMBOL_ORDER,
  SYMBOLS,
  type SymbolId,
} from './symbols';
import type { RngFn } from '../game_engine/rng';

export const REEL_COUNT = 5;
export const ROW_COUNT = 3;
export const BASE_COINS = 10;

export const PLAY_LEVELS = [
  500,
  1000,
  5000,
  10000,
  50000,
  100000,
  200000,
  500000,
  1000000,
  2000000,
  5000000,
  10000000,
] as const;

export type JackpotTier = 'grand' | 'mega' | 'major' | 'minor' | 'mini';

export interface JackpotValues {
  grand: number;
  mega: number;
  major: number;
  minor: number;
  mini: number;
}

export interface GridPosition {
  reel: number;
  row: number;
}

export interface SymbolWinLine {
  symbol: SymbolId;
  matchLength: 3 | 4 | 5;
  ways: number;
  baseWin: number;
  wildMultiplier: number;
  winAmount: number;
  positions: GridPosition[];
  hasWild: boolean;
}

export interface SpinEvaluation {
  grid: SymbolId[][];
  symbolWins: SymbolWinLine[];
  scatterCount: number;
  scatterAdjacentFromLeft: number;
  scatterWin: number;
  scatterPositions: GridPosition[];
  ingotCount: number;
  ingotPositions: GridPosition[];
  envelopeCount: number;
  envelopePositions: GridPosition[];
  totalWin: number;
  winningPositions: GridPosition[];
  triggeredFreeGames: boolean;
  triggeredFortuneLink: boolean;
  triggeredJackpot: boolean;
  winTier: 'none' | 'win' | 'big' | 'mega' | 'super';
  appliedMultiplier: number;
}

export interface FreeGameOption {
  id: string;
  spins: number;
  wildMultipliers: readonly [number, number, number];
  labelAr: string;
  labelEn: string;
  color: string;
}

export const FREE_GAME_OPTIONS: FreeGameOption[] = [
  {
    id: 'fg_25',
    spins: 25,
    wildMultipliers: [2, 3, 5],
    labelAr: '25 لفة مجانية',
    labelEn: '25 Free Games',
    color: '#00a80e',
  },
  {
    id: 'fg_20',
    spins: 20,
    wildMultipliers: [3, 5, 8],
    labelAr: '20 لفة مجانية',
    labelEn: '20 Free Games',
    color: '#1179ff',
  },
  {
    id: 'fg_15',
    spins: 15,
    wildMultipliers: [5, 8, 10],
    labelAr: '15 لفة مجانية',
    labelEn: '15 Free Games',
    color: '#a626d9',
  },
  {
    id: 'fg_10',
    spins: 10,
    wildMultipliers: [8, 10, 15],
    labelAr: '10 لفات مجانية',
    labelEn: '10 Free Games',
    color: '#d97706',
  },
  {
    id: 'fg_6',
    spins: 6,
    wildMultipliers: [10, 15, 30],
    labelAr: '6 لفات مجانية',
    labelEn: '6 Free Games',
    color: '#c81e1e',
  },
];

/** Exact starting board mirroring the reference video main screen frame. */
export const INITIAL_DISPLAY_GRID: SymbolId[][] = [
  // Reel 0 (top -> bottom)
  ['a', 'turtle', 'q'],
  // Reel 1
  ['ingot', 'nine', 'ingot'],
  // Reel 2
  ['phoenix', 'ten', 'ten'],
  // Reel 3
  ['scatter', 'ingot', 'fish'],
  // Reel 4
  ['nine', 'envelope', 'j'],
];

/**
 * Compute dynamic jackpot values matching the proportions in the reference video:
 * At 1,000 play => GRAND ~7,420,904, MEGA ~2,023,796, MAJOR ~101,188, MINOR 25,000, MINI 10,000.
 */
export function computeJackpotValues(playAmount: number, tickerOffset = 0): JackpotValues {
  const scale = Math.max(0.1, playAmount / 1000);
  const drift = Math.max(0, Math.floor(tickerOffset));
  return {
    grand: Math.floor(7420904 * scale + drift * 2),
    mega: Math.floor(2023796 * scale + drift),
    major: Math.floor(101188 * scale + Math.floor(drift / 3)),
    minor: Math.floor(25000 * scale),
    mini: Math.floor(10000 * scale),
  };
}

/**
 * Play multiplier used by the Pay Table formula:
 * `Symbol Win = Base Coins (10) × Symbol Pay × Play Multiplier`
 */
export function getPlayMultiplier(playAmount: number): number {
  return Math.max(0.1, playAmount / 1000);
}

/**
 * Pick one weighted symbol valid for the given reel index.
 */
export function pickWeightedSymbol(reelIndex: number, rng: RngFn, freeSpinMode = false): SymbolId {
  let totalWeight = 0;
  const candidates: Array<{ id: SymbolId; weight: number }> = [];

  for (const id of SYMBOL_ORDER) {
    const def = SYMBOLS[id];
    if (!def.allowedReels.includes(reelIndex)) continue;
    let w = def.weight;
    if (freeSpinMode) {
      if (id === 'wild') w = Math.round(w * 1.65);
      if (id === 'scatter') w = Math.round(w * 0.4);
      if (id === 'ingot') w = Math.round(w * 0.5);
    }
    totalWeight += w;
    candidates.push({ id, weight: w });
  }

  let roll = rng() * totalWeight;
  for (const entry of candidates) {
    roll -= entry.weight;
    if (roll <= 0) return entry.id;
  }
  return candidates[candidates.length - 1].id;
}

/**
 * Generate a 5×3 reel matrix (`grid[reelIndex][rowIndex]`).
 */
export function generateReelGrid(rng: RngFn, freeSpinMode = false): SymbolId[][] {
  const grid: SymbolId[][] = [];
  for (let reel = 0; reel < REEL_COUNT; reel++) {
    const col: SymbolId[] = [];
    for (let row = 0; row < ROW_COUNT; row++) {
      col.push(pickWeightedSymbol(reel, rng, freeSpinMode));
    }
    grid.push(col);
  }
  return grid;
}

export interface EvaluateOptions {
  playAmount: number;
  isFreeSpin?: boolean;
  wildMultipliers?: readonly [number, number, number];
  rng?: RngFn;
  forceJackpotChance?: number;
}

/**
 * Pure 243-Ways win evaluator matching every rule shown on the Pay Table & Golden Fortune screens.
 */
export function evaluateSpinGrid(grid: SymbolId[][], options: EvaluateOptions): SpinEvaluation {
  const { playAmount, isFreeSpin = false, wildMultipliers, rng } = options;
  const playMultiplier = getPlayMultiplier(playAmount);

  const symbolWins: SymbolWinLine[] = [];
  const winPosMap = new Map<string, GridPosition>();

  const recordPos = (pos: GridPosition) => {
    winPosMap.set(`${pos.reel}:${pos.row}`, pos);
  };

  // Evaluate each regular paying symbol left-to-right across reels 0..4
  for (const symbol of REGULAR_SYMBOLS) {
    const countsPerReel: GridPosition[][] = [];
    let matchLength = 0;
    let hasWild = false;

    for (let reel = 0; reel < REEL_COUNT; reel++) {
      const matches: GridPosition[] = [];
      for (let row = 0; row < ROW_COUNT; row++) {
        const cell = grid[reel][row];
        const canMatch = cell === symbol || (cell === 'wild' && !SPECIAL_NON_SUBSTITUTABLE.has(symbol));
        if (canMatch) {
          if (cell === 'wild') hasWild = true;
          matches.push({ reel, row });
        }
      }
      if (matches.length === 0) break;
      countsPerReel.push(matches);
      matchLength += 1;
    }

    if (matchLength >= 3) {
      const len = Math.min(5, matchLength) as 3 | 4 | 5;
      const ways = countsPerReel.reduce((acc, arr) => acc * arr.length, 1);
      const symPay = SYMBOLS[symbol].payouts[len];
      const baseWin = Math.round(BASE_COINS * symPay * playMultiplier * (ways / 1));

      let appliedWildMult = 1;
      if (isFreeSpin && hasWild && wildMultipliers) {
        const pickIdx = rng ? Math.floor(rng() * wildMultipliers.length) : 0;
        appliedWildMult = wildMultipliers[Math.min(pickIdx, wildMultipliers.length - 1)];
      } else if (hasWild && matchLength >= 4) {
        appliedWildMult = 1;
      }

      const winAmount = Math.round(baseWin * appliedWildMult);
      const positions = countsPerReel.flat();
      positions.forEach(recordPos);

      symbolWins.push({
        symbol,
        matchLength: len,
        ways,
        baseWin,
        wildMultiplier: appliedWildMult,
        winAmount,
        positions,
        hasWild,
      });
    }
  }

  // Gather special symbols
  const scatterPositions: GridPosition[] = [];
  const ingotPositions: GridPosition[] = [];
  const envelopePositions: GridPosition[] = [];

  let scatterAdjacentFromLeft = 0;
  let scatterChainBroken = false;

  for (let reel = 0; reel < REEL_COUNT; reel++) {
    let reelHasScatter = false;
    for (let row = 0; row < ROW_COUNT; row++) {
      const cell = grid[reel][row];
      if (cell === 'scatter') {
        scatterPositions.push({ reel, row });
        reelHasScatter = true;
      } else if (cell === 'ingot') {
        ingotPositions.push({ reel, row });
      } else if (cell === 'envelope') {
        envelopePositions.push({ reel, row });
      }
    }
    if (!scatterChainBroken && reelHasScatter) {
      scatterAdjacentFromLeft += 1;
    } else {
      scatterChainBroken = true;
    }
  }

  const scatterCount = scatterPositions.length;
  const ingotCount = ingotPositions.length;
  const envelopeCount = envelopePositions.length;

  let scatterWin = 0;
  if (scatterCount >= 3) {
    const sLen = Math.min(5, scatterCount) as 3 | 4 | 5;
    scatterWin = Math.round(SYMBOLS.scatter.payouts[sLen] * playAmount);
    scatterPositions.forEach(recordPos);
  }

  const triggeredFreeGames = scatterAdjacentFromLeft >= 3;
  const triggeredFortuneLink = ingotCount >= 6;
  const jackpotRoll = rng ? rng() : 1;
  const jackpotChance = options.forceJackpotChance ?? 0.08;
  const triggeredJackpot = !isFreeSpin && envelopeCount >= 1 && jackpotRoll < jackpotChance;

  const lineWinSum = symbolWins.reduce((sum, w) => sum + w.winAmount, 0);
  const totalWin = lineWinSum + scatterWin;

  const maxMult = symbolWins.reduce((m, w) => Math.max(m, w.wildMultiplier), 1);

  const ratio = playAmount > 0 ? totalWin / playAmount : 0;
  let winTier: SpinEvaluation['winTier'] = 'none';
  if (ratio >= 12) winTier = 'super';
  else if (ratio >= 5) winTier = 'mega';
  else if (ratio >= 2) winTier = 'big';
  else if (totalWin > 0) winTier = 'win';

  if (triggeredFreeGames) {
    scatterPositions.forEach(recordPos);
  }
  if (triggeredFortuneLink) {
    ingotPositions.forEach(recordPos);
  }
  if (triggeredJackpot) {
    envelopePositions.forEach(recordPos);
  }

  return {
    grid,
    symbolWins,
    scatterCount,
    scatterAdjacentFromLeft,
    scatterWin,
    scatterPositions,
    ingotCount,
    ingotPositions,
    envelopeCount,
    envelopePositions,
    totalWin,
    winningPositions: Array.from(winPosMap.values()),
    triggeredFreeGames,
    triggeredFortuneLink,
    triggeredJackpot,
    winTier,
    appliedMultiplier: maxMult,
  };
}

export interface FortuneLinkCell {
  row: number;
  col: number;
  kind: 'empty' | 'ingot' | 'bowl';
  multiplier: number;
  value: number;
  unlocked: boolean;
}

export interface FortuneLinkState {
  playAmount: number;
  cells: FortuneLinkCell[][]; // 6 rows x 5 cols (rows 3..5 start open, rows 0..2 locked)
  respinsLeft: number;
  unlockedRows: number; // starts at 3, max 6
  totalCollected: number;
  finished: boolean;
}

const BOWL_MULTIPLIERS = [1, 2, 3, 5, 8, 10, 15, 25];

export function createFortuneLinkState(
  initialIngots: GridPosition[],
  playAmount: number,
  rng: RngFn
): FortuneLinkState {
  const cells: FortuneLinkCell[][] = [];
  for (let r = 0; r < 6; r++) {
    const rowArr: FortuneLinkCell[] = [];
    for (let c = 0; c < 5; c++) {
      rowArr.push({
        row: r,
        col: c,
        kind: 'empty',
        multiplier: 0,
        value: 0,
        unlocked: r >= 3,
      });
    }
    cells.push(rowArr);
  }

  for (const pos of initialIngots) {
    const targetRow = pos.row + 3;
    if (cells[targetRow] && cells[targetRow][pos.reel]) {
      const mult = BOWL_MULTIPLIERS[Math.floor(rng() * 4)];
      cells[targetRow][pos.reel] = {
        row: targetRow,
        col: pos.reel,
        kind: 'ingot',
        multiplier: mult,
        value: Math.round(playAmount * mult),
        unlocked: true,
      };
    }
  }

  return {
    playAmount,
    cells,
    respinsLeft: 3,
    unlockedRows: 3,
    totalCollected: computeFortuneLinkTotal(cells),
    finished: false,
  };
}

export function computeFortuneLinkTotal(cells: FortuneLinkCell[][]): number {
  let total = 0;
  for (const row of cells) {
    for (const cell of row) {
      if (cell.unlocked && cell.kind !== 'empty') {
        total += cell.value;
      }
    }
  }
  return total;
}

export function stepFortuneLink(state: FortuneLinkState, rng: RngFn): FortuneLinkState {
  if (state.finished) return state;

  const nextCells = state.cells.map((row) => row.map((cell) => ({ ...cell })));
  let landedNew = false;
  let newBowlsCount = 0;

  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 5; c++) {
      const cell = nextCells[r][c];
      if (!cell.unlocked || cell.kind !== 'empty') continue;
      const roll = rng();
      if (roll < 0.14) {
        landedNew = true;
        newBowlsCount += 1;
        const mult = BOWL_MULTIPLIERS[Math.floor(rng() * 6)];
        cell.kind = 'bowl';
        cell.multiplier = mult;
        cell.value = Math.round(state.playAmount * mult);
      } else if (roll < 0.175) {
        landedNew = true;
        const sumCurrent = computeFortuneLinkTotal(nextCells);
        cell.kind = 'ingot';
        cell.multiplier = 1;
        cell.value = Math.max(state.playAmount, Math.round(sumCurrent * 0.25));
      }
    }
  }

  let unlockedRows = state.unlockedRows;
  if (newBowlsCount > 0 && unlockedRows < 6) {
    const unlockedCount = nextCells.flat().filter((c) => c.unlocked && c.kind !== 'empty').length;
    if (unlockedCount >= 8) unlockedRows = 4;
    if (unlockedCount >= 11) unlockedRows = 5;
    if (unlockedCount >= 14) unlockedRows = 6;
    for (let r = 6 - unlockedRows; r < 6; r++) {
      for (let c = 0; c < 5; c++) {
        nextCells[r][c].unlocked = true;
      }
    }
  }

  const respinsLeft = landedNew ? 3 : state.respinsLeft - 1;
  const anyEmpty = nextCells.some((row) => row.some((cell) => cell.unlocked && cell.kind === 'empty'));
  const finished = respinsLeft <= 0 || !anyEmpty;

  return {
    ...state,
    cells: nextCells,
    respinsLeft: Math.max(0, respinsLeft),
    unlockedRows,
    totalCollected: computeFortuneLinkTotal(nextCells),
    finished,
  };
}

export interface JackpotEnvelopeCard {
  index: number;
  tier: JackpotTier;
  revealed: boolean;
}

export function createJackpotPickDeck(rng: RngFn): JackpotEnvelopeCard[] {
  const pool: JackpotTier[] = [
    'grand', 'grand', 'grand',
    'mega', 'mega', 'mega',
    'major', 'major', 'major',
    'minor', 'minor', 'minor',
    'mini', 'mini', 'mini',
  ];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.map((tier, index) => ({ index, tier, revealed: false }));
}

export function findMatchedJackpotTier(cards: JackpotEnvelopeCard[]): JackpotTier | null {
  const counts: Record<JackpotTier, number> = {
    grand: 0,
    mega: 0,
    major: 0,
    minor: 0,
    mini: 0,
  };
  for (const card of cards) {
    if (card.revealed) {
      counts[card.tier] += 1;
      if (counts[card.tier] >= 3) return card.tier;
    }
  }
  return null;
}

export function formatCompactNumber(num: number): string {
  return Math.floor(num).toLocaleString('en-US');
}

export function formatPlayBadge(num: number): string {
  if (num >= 1_000_000 && num % 1_000_000 === 0) {
    return `${num / 1_000_000}M`;
  }
  if (num >= 1000 && num % 1000 === 0) {
    return `${num / 1000}K`;
  }
  return formatCompactNumber(num);
}

/** Compact display strictly for narrow MINOR/MAJOR/MINI badges when values exceed 9 digits. */
export function formatJackpotMini(num: number): string {
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(2).replace(/\.?0+$/, '')}B`;
  }
  if (num >= 10_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  return formatCompactNumber(num);
}

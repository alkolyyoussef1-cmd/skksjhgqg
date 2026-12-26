import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeJackpotValues,
  createFortuneLinkState,
  createJackpotPickDeck,
  evaluateSpinGrid,
  findMatchedJackpotTier,
  formatJackpotMini,
  formatPlayBadge,
  generateReelGrid,
  PLAY_LEVELS,
  stepFortuneLink,
} from './rules';
import { createSeededRng } from '../game_engine/rng';
import { StandaloneDemoAdapter } from '../tomox_bridge/standaloneAdapter';
import type { SymbolId } from './symbols';

test('243-Ways counts multiple ways across consecutive reels including wilds', () => {
  const grid: SymbolId[][] = [
    ['q', 'q', 'nine'],
    ['q', 'ten', 'j'],
    ['q', 'ten', 'j'],
    ['wild', 'wild', 'nine'],
    ['q', 'nine', 'ten'],
  ];

  const result = evaluateSpinGrid(grid, { playAmount: 1000 });
  const qWin = result.symbolWins.find((w) => w.symbol === 'q');
  assert.ok(qWin, 'Expected Q winning combination');
  assert.equal(qWin.matchLength, 5);
  assert.equal(qWin.ways, 4); // 2 * 1 * 1 * 2 * 1 = 4 ways
  assert.equal(qWin.hasWild, true);
  assert.equal(qWin.winAmount, 10 * 90 * 1 * 4);
  assert.equal(result.totalWin, 3600);
});

test('Wild does NOT substitute for scatter, ingot, or red envelope', () => {
  const grid: SymbolId[][] = [
    ['scatter', 'ten', 'nine'],
    ['wild', 'j', 'k'],
    ['scatter', 'ten', 'nine'],
    ['nine', 'j', 'k'],
    ['nine', 'j', 'k'],
  ];

  const result = evaluateSpinGrid(grid, { playAmount: 500 });
  assert.equal(result.scatterCount, 2);
  assert.equal(result.scatterAdjacentFromLeft, 1);
  assert.equal(result.triggeredFreeGames, false);
  assert.equal(result.scatterWin, 0);
});

test('3 adjacent gold coins from left trigger Free Games and pay scatter reward', () => {
  const grid: SymbolId[][] = [
    ['scatter', 'nine', 'ten'],
    ['nine', 'scatter', 'j'],
    ['ten', 'j', 'scatter'],
    ['a', 'k', 'q'],
    ['a', 'k', 'q'],
  ];

  const result = evaluateSpinGrid(grid, { playAmount: 500 });
  assert.equal(result.scatterCount, 3);
  assert.equal(result.scatterAdjacentFromLeft, 3);
  assert.equal(result.triggeredFreeGames, true);
  assert.equal(result.scatterWin, 1000); // 2x total play
});

test('6+ Caishen ingots trigger Fortune Link feature', () => {
  const grid: SymbolId[][] = [
    ['ingot', 'ingot', 'nine'],
    ['ingot', 'ten', 'j'],
    ['ingot', 'ingot', 'nine'],
    ['ingot', 'k', 'q'],
    ['a', 'k', 'q'],
  ];

  const result = evaluateSpinGrid(grid, { playAmount: 1000 });
  assert.equal(result.ingotCount, 6);
  assert.equal(result.triggeredFortuneLink, true);
});

test('Jackpot values scale accurately with play level', () => {
  const j500 = computeJackpotValues(500);
  const j1000 = computeJackpotValues(1000);
  assert.equal(j1000.minor, 25000);
  assert.equal(j1000.mini, 10000);
  assert.equal(j500.minor, 12500);
  assert.equal(j500.mini, 5000);
});

test('Seeded reel generation creates valid 5x3 grid with allowed wild reels', () => {
  const rng = createSeededRng(42);
  for (let i = 0; i < 40; i++) {
    const grid = generateReelGrid(rng);
    assert.equal(grid.length, 5);
    assert.equal(grid[0].length, 3);
    assert.ok(!grid[0].includes('wild'), 'Wild should not appear on reel 0');
  }
});

test('Fortune Link state tracks respins and unlocks cleanly', () => {
  const rng = createSeededRng(123);
  const initial = createFortuneLinkState(
    [
      { reel: 0, row: 0 },
      { reel: 1, row: 1 },
      { reel: 2, row: 0 },
      { reel: 2, row: 2 },
      { reel: 3, row: 1 },
      { reel: 4, row: 0 },
    ],
    500,
    rng
  );
  assert.equal(initial.respinsLeft, 3);
  assert.equal(initial.unlockedRows, 3);
  assert.ok(initial.totalCollected > 0);
  const next = stepFortuneLink(initial, rng);
  assert.ok(next.respinsLeft >= 0 && next.respinsLeft <= 3);
});

test('Jackpot pick deck contains 15 cards (3 of each tier) and detects match-3', () => {
  const rng = createSeededRng(99);
  const deck = createJackpotPickDeck(rng);
  assert.equal(deck.length, 15);
  assert.equal(findMatchedJackpotTier(deck), null);

  let revealed = 0;
  for (const card of deck) {
    if (card.tier === 'major') {
      card.revealed = true;
      revealed += 1;
      if (revealed === 3) break;
    }
  }
  assert.equal(findMatchedJackpotTier(deck), 'major');
});

test('StandaloneDemoAdapter rejects duplicate roundId settlement (idempotency)', async () => {
  const adapter = new StandaloneDemoAdapter(10000);
  const r1 = await adapter.submitRoundResult({
    roundId: 'test_round_unique_1',
    gameId: 'golden_fortune',
    timestamp: Date.now(),
    playPoints: 500,
    awardedPoints: 1200,
    netDelta: 700,
    isFreeSpin: false,
    multiplierApplied: 1,
    featureTriggered: 'none',
    winTier: 'big',
    winningSummary: 'Test win',
  });
  assert.equal(r1.accepted, true);
  assert.equal(r1.balanceAfter, 10700);

  const dup = await adapter.submitRoundResult({
    roundId: 'test_round_unique_1',
    gameId: 'golden_fortune',
    timestamp: Date.now(),
    playPoints: 500,
    awardedPoints: 1200,
    netDelta: 700,
    isFreeSpin: false,
    multiplierApplied: 1,
    featureTriggered: 'none',
    winTier: 'big',
    winningSummary: 'Test win duplicate',
  });
  assert.equal(dup.accepted, false);
  assert.equal(dup.duplicate, true);
  assert.equal(dup.balanceAfter, 10700);
});

test('PLAY_LEVELS matches exact requested 12 tiers from 500 to 10M and formats cleanly', () => {
  assert.deepEqual(
    [...PLAY_LEVELS],
    [500, 1000, 5000, 10000, 50000, 100000, 200000, 500000, 1000000, 2000000, 5000000, 10000000]
  );
  assert.equal(PLAY_LEVELS.map(String).join(''), '50010005000100005000010000020000050000010000002000000500000010000000');
  assert.equal(formatPlayBadge(500), '500');
  assert.equal(formatPlayBadge(1000), '1K');
  assert.equal(formatPlayBadge(500000), '500K');
  assert.equal(formatPlayBadge(1000000), '1M');
  assert.equal(formatPlayBadge(10000000), '10M');
  assert.equal(formatJackpotMini(250000000), '250M');
  assert.equal(formatJackpotMini(1011880000), '1.01B');
});

test('StandaloneDemoAdapter initializes with 50,000,000 free virtual points', async () => {
  const adapter = new StandaloneDemoAdapter();
  const bal = await adapter.getPointsBalance();
  assert.equal(bal.points, 50_000_000);
});

import { readStorage, writeStorage } from '../services/storage';
import {
  evaluateSpinGrid,
  FREE_GAME_OPTIONS,
  generateReelGrid,
  INITIAL_DISPLAY_GRID,
  PLAY_LEVELS,
  type FreeGameOption,
  type SpinEvaluation,
} from '../game_logic/rules';
import type { SymbolId } from '../game_logic/symbols';
import { secureRng, type RngFn } from './rng';
import { TOMOX_GAME_BRIDGE, type TomoxRoundReceipt, type TomoxRoundResult } from '../tomox_bridge';

const HISTORY_KEY = 'gf_round_history_v1';
const QUEST_KEY = 'gf_quest_progress_v1';

export interface RoundHistoryEntry {
  roundId: string;
  timestamp: number;
  playAmount: number;
  winAmount: number;
  isFreeSpin: boolean;
  winTier: SpinEvaluation['winTier'];
  featureTriggered: TomoxRoundResult['featureTriggered'];
  summaryAr: string;
  summaryEn: string;
}

export interface QuestProgress {
  spinsCompleted: number;
  targetSpins: number;
  rewardClaimed: boolean;
}

export interface EngineSpinOutcome {
  roundId: string;
  evaluation: SpinEvaluation;
  receipt: TomoxRoundReceipt;
  historyEntry: RoundHistoryEntry;
}

export class GoldenFortuneEngine {
  private rng: RngFn;
  private activeRoundIds = new Set<string>();
  private history: RoundHistoryEntry[];
  private quest: QuestProgress;
  private roundCounter = 0;

  constructor(rng: RngFn = secureRng) {
    this.rng = rng;
    this.history = readStorage<RoundHistoryEntry[]>(HISTORY_KEY, []);
    this.quest = readStorage<QuestProgress>(QUEST_KEY, {
      spinsCompleted: 0,
      targetSpins: 20,
      rewardClaimed: false,
    });
  }

  getInitialGrid(): SymbolId[][] {
    return INITIAL_DISPLAY_GRID.map((col) => [...col]);
  }

  getPlayLevels(): readonly number[] {
    return PLAY_LEVELS;
  }

  getFreeGameOptions(): FreeGameOption[] {
    return FREE_GAME_OPTIONS;
  }

  getHistory(): RoundHistoryEntry[] {
    return [...this.history];
  }

  getQuestProgress(): QuestProgress {
    return { ...this.quest };
  }

  claimQuestReward(): number {
    if (this.quest.spinsCompleted < this.quest.targetSpins || this.quest.rewardClaimed) {
      return 0;
    }
    this.quest = {
      spinsCompleted: 0,
      targetSpins: this.quest.targetSpins + 10,
      rewardClaimed: false,
    };
    writeStorage(QUEST_KEY, this.quest);
    return 2500;
  }

  createRoundId(): string {
    this.roundCounter += 1;
    const rand = Math.floor(this.rng() * 0xfffff).toString(36);
    return `gf_${Date.now()}_${this.roundCounter}_${rand}`;
  }

  /**
   * Executes one full arcade spin through the game engine and settles it idempotently
   * via `TOMOX_GAME_BRIDGE`. Rejects duplicate roundIds and insufficient virtual points.
   */
  async executeSpin(params: {
    playAmount: number;
    isFreeSpin?: boolean;
    wildMultipliers?: readonly [number, number, number];
    forcedGrid?: SymbolId[][];
    roundId?: string;
  }): Promise<EngineSpinOutcome> {
    const roundId = params.roundId ?? this.createRoundId();
    if (this.activeRoundIds.has(roundId)) {
      throw new Error('Duplicate spin round rejected by engine');
    }

    const isFreeSpin = Boolean(params.isFreeSpin);
    const grid = params.forcedGrid ?? generateReelGrid(this.rng, isFreeSpin);
    const evaluation = evaluateSpinGrid(grid, {
      playAmount: params.playAmount,
      isFreeSpin,
      wildMultipliers: params.wildMultipliers,
      rng: this.rng,
    });

    const featureTriggered: TomoxRoundResult['featureTriggered'] = evaluation.triggeredJackpot
      ? 'jackpot'
      : evaluation.triggeredFortuneLink
      ? 'fortune_link'
      : evaluation.triggeredFreeGames
      ? 'free_games'
      : 'none';

    const topWin = evaluation.symbolWins.reduce<(typeof evaluation.symbolWins)[number] | null>(
      (best, cur) => (!best || cur.winAmount > best.winAmount ? cur : best),
      null
    );

    const summaryAr =
      featureTriggered === 'jackpot'
        ? 'تم تفعيل ميزة الجائزة الكبرى'
        : featureTriggered === 'fortune_link'
        ? 'تم تفعيل Fortune Link'
        : featureTriggered === 'free_games'
        ? 'تم تفعيل الألعاب المجانية'
        : topWin
        ? `${topWin.matchLength} رموز · فوز ${evaluation.totalWin.toLocaleString('en-US')}`
        : evaluation.totalWin > 0
        ? `فوز ${evaluation.totalWin.toLocaleString('en-US')}`
        : 'دورة بدون فوز';

    const summaryEn =
      featureTriggered === 'jackpot'
        ? 'Jackpot Feature Triggered'
        : featureTriggered === 'fortune_link'
        ? 'Fortune Link Triggered'
        : featureTriggered === 'free_games'
        ? 'Free Games Triggered'
        : topWin
        ? `${topWin.matchLength} of a kind · Won ${evaluation.totalWin.toLocaleString('en-US')}`
        : evaluation.totalWin > 0
        ? `Won ${evaluation.totalWin.toLocaleString('en-US')}`
        : 'No Win';

    this.activeRoundIds.add(roundId);

    const resultPayload: TomoxRoundResult = {
      roundId,
      gameId: 'golden_fortune',
      timestamp: Date.now(),
      playPoints: params.playAmount,
      awardedPoints: evaluation.totalWin,
      netDelta: evaluation.totalWin - (isFreeSpin ? 0 : params.playAmount),
      isFreeSpin,
      multiplierApplied: evaluation.appliedMultiplier,
      featureTriggered,
      winTier: evaluation.winTier,
      winningSummary: summaryEn,
    };

    const receipt = await TOMOX_GAME_BRIDGE.submitRoundResult(resultPayload);
    if (!receipt.accepted) {
      this.activeRoundIds.delete(roundId);
      throw new Error(receipt.message || 'Round settlement was declined');
    }

    await TOMOX_GAME_BRIDGE.sendActivityLog({
      eventId: `evt_${roundId}`,
      timestamp: resultPayload.timestamp,
      type:
        featureTriggered === 'jackpot'
          ? 'jackpot_triggered'
          : featureTriggered === 'fortune_link'
          ? 'fortune_link_triggered'
          : featureTriggered === 'free_games'
          ? 'free_games_triggered'
          : 'spin_completed',
      payload: {
        playPoints: params.playAmount,
        awardedPoints: evaluation.totalWin,
        winTier: evaluation.winTier,
      },
    });

    const historyEntry: RoundHistoryEntry = {
      roundId,
      timestamp: resultPayload.timestamp,
      playAmount: params.playAmount,
      winAmount: evaluation.totalWin,
      isFreeSpin,
      winTier: evaluation.winTier,
      featureTriggered,
      summaryAr,
      summaryEn,
    };

    this.history = [historyEntry, ...this.history].slice(0, 30);
    writeStorage(HISTORY_KEY, this.history);

    if (!isFreeSpin && this.quest.spinsCompleted < this.quest.targetSpins) {
      this.quest = {
        ...this.quest,
        spinsCompleted: this.quest.spinsCompleted + 1,
      };
      writeStorage(QUEST_KEY, this.quest);
    }

    return { roundId, evaluation, receipt, historyEntry };
  }

  async settleBonusAward(bonusName: 'fortune_link' | 'jackpot', awardAmount: number): Promise<TomoxRoundReceipt> {
    const roundId = this.createRoundId();
    const receipt = await TOMOX_GAME_BRIDGE.submitRoundResult({
      roundId,
      gameId: 'golden_fortune',
      timestamp: Date.now(),
      playPoints: 0,
      awardedPoints: Math.max(0, Math.floor(awardAmount)),
      netDelta: Math.max(0, Math.floor(awardAmount)),
      isFreeSpin: true,
      multiplierApplied: 1,
      featureTriggered: bonusName,
      winTier: awardAmount >= 10000 ? 'super' : awardAmount >= 3000 ? 'mega' : 'big',
      winningSummary: `${bonusName} bonus award ${awardAmount}`,
    });

    if (receipt.accepted) {
      const entry: RoundHistoryEntry = {
        roundId,
        timestamp: Date.now(),
        playAmount: 0,
        winAmount: Math.max(0, Math.floor(awardAmount)),
        isFreeSpin: true,
        winTier: awardAmount >= 10000 ? 'super' : 'mega',
        featureTriggered: bonusName,
        summaryAr: bonusName === 'jackpot' ? `جائزة كبرى · ${awardAmount.toLocaleString('en-US')}` : `مكافأة Fortune Link · ${awardAmount.toLocaleString('en-US')}`,
        summaryEn: bonusName === 'jackpot' ? `Jackpot Award · ${awardAmount.toLocaleString('en-US')}` : `Fortune Link Bonus · ${awardAmount.toLocaleString('en-US')}`,
      };
      this.history = [entry, ...this.history].slice(0, 30);
      writeStorage(HISTORY_KEY, this.history);
    }

    return receipt;
  }

  clearHistory(): void {
    this.history = [];
    writeStorage(HISTORY_KEY, []);
  }
}

export const gameEngine = new GoldenFortuneEngine();

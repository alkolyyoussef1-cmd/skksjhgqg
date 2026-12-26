import { ASSETS } from '../assets/assetManifest';
import { readStorage, writeStorage } from '../services/storage';
import type {
  SupportedLanguage,
  TomoxActivityEvent,
  TomoxBalanceResponse,
  TomoxBridgeAdapter,
  TomoxRoundReceipt,
  TomoxRoundResult,
  TomoxUserProfile,
  TomoxUserSettings,
} from './types';

const KEYS = {
  balance: 'gf_demo_virtual_points_v2',
  ledger: 'gf_demo_round_ledger_v2',
  logs: 'gf_demo_activity_logs_v1',
  lang: 'gf_demo_lang_v1',
  settings: 'gf_demo_settings_v1',
} as const;

const DEFAULT_DEMO_POINTS = 50_000_000;

const DEFAULT_SETTINGS: TomoxUserSettings = {
  soundEnabled: true,
  reducedMotion: false,
  autoSpinAllowed: true,
  vibrationEnabled: true,
};

/**
 * Independent standalone demo adapter using ONLY free entertainment virtual points.
 * Never claims to hold real TOMOX CHAT user balances or real money.
 * Enforces idempotent roundId tracking so rounds can never be settled twice.
 */
export class StandaloneDemoAdapter implements TomoxBridgeAdapter {
  readonly mode = 'standalone_demo' as const;

  private profile: TomoxUserProfile = {
    userId: 'demo-arcade-guest',
    userName: 'ضيف تجريبي',
    userAvatar: ASSETS.characters.goldenFortuneLogo,
    isDemoMode: true,
  };

  private balance: number;
  private processedRounds: Set<string>;
  private logs: TomoxActivityEvent[];
  private language: SupportedLanguage;
  private settings: TomoxUserSettings;

  constructor(initialPoints = DEFAULT_DEMO_POINTS) {
    this.balance = readStorage<number>(KEYS.balance, initialPoints);
    if (!Number.isFinite(this.balance) || this.balance < 0) {
      this.balance = initialPoints;
    }
    const ledger = readStorage<string[]>(KEYS.ledger, []);
    this.processedRounds = new Set(Array.isArray(ledger) ? ledger : []);
    this.logs = readStorage<TomoxActivityEvent[]>(KEYS.logs, []);
    this.language = readStorage<SupportedLanguage>(KEYS.lang, 'ar');
    this.settings = {
      ...DEFAULT_SETTINGS,
      ...readStorage<Partial<TomoxUserSettings>>(KEYS.settings, {}),
    };
  }

  async getUserId(): Promise<string> {
    return this.profile.userId;
  }

  async getUserName(): Promise<string> {
    return this.language === 'ar' ? this.profile.userName : 'Demo Guest';
  }

  async getUserAvatar(): Promise<string> {
    return this.profile.userAvatar;
  }

  async getUserProfile(): Promise<TomoxUserProfile> {
    return {
      ...this.profile,
      userName: this.language === 'ar' ? this.profile.userName : 'Demo Guest',
    };
  }

  async getPointsBalance(): Promise<TomoxBalanceResponse> {
    return {
      points: Math.floor(this.balance),
      verifiedByServer: false,
      source: 'demo_sandbox',
      updatedAt: Date.now(),
    };
  }

  async requestBalanceRefresh(): Promise<TomoxBalanceResponse> {
    await this.sendActivityLog({
      eventId: `refresh_${Date.now()}`,
      timestamp: Date.now(),
      type: 'balance_refresh_requested',
    });
    return this.getPointsBalance();
  }

  async submitRoundResult(result: TomoxRoundResult): Promise<TomoxRoundReceipt> {
    if (!result.roundId) {
      return {
        accepted: false,
        duplicate: false,
        roundId: '',
        balanceAfter: this.balance,
        verifiedByServer: false,
        message: 'Missing roundId',
      };
    }

    // Strict idempotency guard: prevent double settlement of the same round
    if (this.processedRounds.has(result.roundId)) {
      return {
        accepted: false,
        duplicate: true,
        roundId: result.roundId,
        balanceAfter: this.balance,
        verifiedByServer: false,
        message: 'Duplicate roundId rejected',
      };
    }

    if (!result.isFreeSpin && result.playPoints > this.balance) {
      return {
        accepted: false,
        duplicate: false,
        roundId: result.roundId,
        balanceAfter: this.balance,
        verifiedByServer: false,
        message: 'Insufficient virtual arcade points',
      };
    }

    const nextBalance = Math.max(
      0,
      Math.floor(this.balance - (result.isFreeSpin ? 0 : result.playPoints) + result.awardedPoints)
    );
    this.balance = nextBalance;
    this.processedRounds.add(result.roundId);

    // Keep bounded ledger in storage
    const ledgerArray = Array.from(this.processedRounds).slice(-300);
    writeStorage(KEYS.balance, this.balance);
    writeStorage(KEYS.ledger, ledgerArray);

    return {
      accepted: true,
      duplicate: false,
      roundId: result.roundId,
      balanceAfter: this.balance,
      verifiedByServer: false,
    };
  }

  async sendActivityLog(event: TomoxActivityEvent): Promise<void> {
    this.logs = [event, ...this.logs].slice(0, 60);
    writeStorage(KEYS.logs, this.logs);
  }

  getRecentActivityLogs(): TomoxActivityEvent[] {
    return this.logs;
  }

  async getLanguageSettings(): Promise<SupportedLanguage> {
    return this.language;
  }

  async updateLanguage(lang: SupportedLanguage): Promise<SupportedLanguage> {
    this.language = lang;
    writeStorage(KEYS.lang, lang);
    return lang;
  }

  async getUserSettings(): Promise<TomoxUserSettings> {
    return { ...this.settings };
  }

  async updateUserSettings(partial: Partial<TomoxUserSettings>): Promise<TomoxUserSettings> {
    this.settings = { ...this.settings, ...partial };
    writeStorage(KEYS.settings, this.settings);
    await this.sendActivityLog({
      eventId: `settings_${Date.now()}`,
      timestamp: Date.now(),
      type: 'settings_updated',
      payload: { ...partial } as Record<string, string | number | boolean>,
    });
    return { ...this.settings };
  }

  /** Demo-only refill helper so players can continue testing when virtual points run low. */
  async refillDemoPoints(amount = DEFAULT_DEMO_POINTS): Promise<TomoxBalanceResponse> {
    this.balance = Math.max(this.balance, Math.floor(amount));
    writeStorage(KEYS.balance, this.balance);
    await this.sendActivityLog({
      eventId: `refill_${Date.now()}`,
      timestamp: Date.now(),
      type: 'demo_points_refilled',
      payload: { newBalance: this.balance },
    });
    return this.getPointsBalance();
  }
}

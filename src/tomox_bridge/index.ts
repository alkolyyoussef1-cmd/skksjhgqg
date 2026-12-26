import { StandaloneDemoAdapter } from './standaloneAdapter';
import { createPostMessageHostClient, TomoxChatHostAdapter, type TomoxHostClient } from './tomoxHostAdapter';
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

export * from './types';
export { StandaloneDemoAdapter } from './standaloneAdapter';
export { TomoxChatHostAdapter, createPostMessageHostClient, type TomoxHostClient } from './tomoxHostAdapter';

/**
 * TOMOX_GAME_BRIDGE
 * Single modular integration layer decoupling GOLDEN FORTUNE from TOMOX CHAT.
 * Currently runs with StandaloneDemoAdapter; swap cleanly via `setAdapter()` or `connectTomoxHost()`.
 */
class TomoxGameBridge {
  private adapter: TomoxBridgeAdapter;
  private listeners = new Set<() => void>();

  constructor(initialAdapter?: TomoxBridgeAdapter) {
    this.adapter = initialAdapter ?? new StandaloneDemoAdapter();
  }

  getAdapterMode(): 'standalone_demo' | 'tomox_host' {
    return this.adapter.mode;
  }

  setAdapter(nextAdapter: TomoxBridgeAdapter): void {
    this.adapter = nextAdapter;
    this.notify();
  }

  connectTomoxHost(hostClient: TomoxHostClient): void {
    this.setAdapter(new TomoxChatHostAdapter(hostClient));
  }

  connectPostMessageHost(targetOrigin: string): void {
    this.connectTomoxHost(createPostMessageHostClient(targetOrigin));
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  getUserId(): Promise<string> {
    return this.adapter.getUserId();
  }

  getUserName(): Promise<string> {
    return this.adapter.getUserName();
  }

  getUserAvatar(): Promise<string> {
    return this.adapter.getUserAvatar();
  }

  getUserProfile(): Promise<TomoxUserProfile> {
    return this.adapter.getUserProfile();
  }

  getPointsBalance(): Promise<TomoxBalanceResponse> {
    return this.adapter.getPointsBalance();
  }

  requestBalanceRefresh(): Promise<TomoxBalanceResponse> {
    return this.adapter.requestBalanceRefresh();
  }

  submitRoundResult(result: TomoxRoundResult): Promise<TomoxRoundReceipt> {
    return this.adapter.submitRoundResult(result);
  }

  sendActivityLog(event: TomoxActivityEvent): Promise<void> {
    return this.adapter.sendActivityLog(event);
  }

  getLanguageSettings(): Promise<SupportedLanguage> {
    return this.adapter.getLanguageSettings();
  }

  getUserSettings(): Promise<TomoxUserSettings> {
    return this.adapter.getUserSettings();
  }

  async updateUserSettings(partial: Partial<TomoxUserSettings>): Promise<TomoxUserSettings> {
    if (this.adapter.updateUserSettings) {
      return this.adapter.updateUserSettings(partial);
    }
    const current = await this.adapter.getUserSettings();
    return { ...current, ...partial };
  }

  async updateLanguage(lang: SupportedLanguage): Promise<SupportedLanguage> {
    if (this.adapter.updateLanguage) {
      return this.adapter.updateLanguage(lang);
    }
    return lang;
  }

  async refillDemoPoints(amount?: number): Promise<TomoxBalanceResponse> {
    if (this.adapter instanceof StandaloneDemoAdapter) {
      return this.adapter.refillDemoPoints(amount);
    }
    return this.adapter.requestBalanceRefresh();
  }

  getDemoActivityLogs(): TomoxActivityEvent[] {
    if (this.adapter instanceof StandaloneDemoAdapter) {
      return this.adapter.getRecentActivityLogs();
    }
    return [];
  }
}

export const TOMOX_GAME_BRIDGE = new TomoxGameBridge();

// Expose cleanly on window for parent app host discovery / integration testing
if (typeof window !== 'undefined') {
  (window as unknown as { TOMOX_GAME_BRIDGE?: TomoxGameBridge }).TOMOX_GAME_BRIDGE = TOMOX_GAME_BRIDGE;
}

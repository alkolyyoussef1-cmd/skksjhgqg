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

/**
 * Contract that the parent TOMOX CHAT host application injects or responds to via postMessage.
 * The game NEVER mutates TOMOX CHAT points directly — every round result and balance refresh
 * is validated by the TOMOX backend through the host app.
 */
export interface TomoxHostClient {
  getUserProfile(): Promise<TomoxUserProfile>;
  getPointsBalance(): Promise<TomoxBalanceResponse>;
  requestBalanceRefresh(): Promise<TomoxBalanceResponse>;
  submitRoundResult(result: TomoxRoundResult): Promise<TomoxRoundReceipt>;
  sendActivityLog(event: TomoxActivityEvent): Promise<void>;
  getLanguageSettings(): Promise<SupportedLanguage>;
  getUserSettings(): Promise<TomoxUserSettings>;
}

export class TomoxChatHostAdapter implements TomoxBridgeAdapter {
  readonly mode = 'tomox_host' as const;
  private host: TomoxHostClient;

  constructor(hostClient: TomoxHostClient) {
    this.host = hostClient;
  }

  async getUserId(): Promise<string> {
    const profile = await this.host.getUserProfile();
    return profile.userId;
  }

  async getUserName(): Promise<string> {
    const profile = await this.host.getUserProfile();
    return profile.userName;
  }

  async getUserAvatar(): Promise<string> {
    const profile = await this.host.getUserProfile();
    return profile.userAvatar;
  }

  async getUserProfile(): Promise<TomoxUserProfile> {
    return this.host.getUserProfile();
  }

  async getPointsBalance(): Promise<TomoxBalanceResponse> {
    return this.host.getPointsBalance();
  }

  async requestBalanceRefresh(): Promise<TomoxBalanceResponse> {
    return this.host.requestBalanceRefresh();
  }

  async submitRoundResult(result: TomoxRoundResult): Promise<TomoxRoundReceipt> {
    return this.host.submitRoundResult(result);
  }

  async sendActivityLog(event: TomoxActivityEvent): Promise<void> {
    return this.host.sendActivityLog(event);
  }

  async getLanguageSettings(): Promise<SupportedLanguage> {
    return this.host.getLanguageSettings();
  }

  async getUserSettings(): Promise<TomoxUserSettings> {
    return this.host.getUserSettings();
  }
}

/**
 * Helper to wire a TOMOX CHAT host via window.postMessage when embedded inside an iframe/WebView.
 */
export function createPostMessageHostClient(targetOrigin: string, timeoutMs = 8000): TomoxHostClient {
  const callHost = <T,>(action: string, payload?: unknown): Promise<T> =>
    new Promise((resolve, reject) => {
      const requestId = `tmx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const timer = window.setTimeout(() => {
        window.removeEventListener('message', onMessage);
        reject(new Error(`TOMOX host timeout for ${action}`));
      }, timeoutMs);

      const onMessage = (event: MessageEvent) => {
        if (targetOrigin !== '*' && event.origin !== targetOrigin) return;
        const data = event.data;
        if (!data || data.channel !== 'TOMOX_GAME_BRIDGE' || data.requestId !== requestId) return;
        window.clearTimeout(timer);
        window.removeEventListener('message', onMessage);
        if (data.error) {
          reject(new Error(String(data.error)));
        } else {
          resolve(data.payload as T);
        }
      };

      window.addEventListener('message', onMessage);
      window.parent.postMessage(
        {
          channel: 'TOMOX_GAME_BRIDGE',
          requestId,
          action,
          payload,
        },
        targetOrigin
      );
    });

  return {
    getUserProfile: () => callHost<TomoxUserProfile>('getUserProfile'),
    getPointsBalance: () => callHost<TomoxBalanceResponse>('getPointsBalance'),
    requestBalanceRefresh: () => callHost<TomoxBalanceResponse>('requestBalanceRefresh'),
    submitRoundResult: (result) => callHost<TomoxRoundReceipt>('submitRoundResult', result),
    sendActivityLog: (event) => callHost<void>('sendActivityLog', event),
    getLanguageSettings: () => callHost<SupportedLanguage>('getLanguageSettings'),
    getUserSettings: () => callHost<TomoxUserSettings>('getUserSettings'),
  };
}

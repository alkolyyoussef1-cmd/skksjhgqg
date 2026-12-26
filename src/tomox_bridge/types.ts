export type SupportedLanguage = 'ar' | 'en';

export interface TomoxUserProfile {
  userId: string;
  userName: string;
  userAvatar: string;
  isDemoMode: boolean;
}

export interface TomoxUserSettings {
  soundEnabled: boolean;
  reducedMotion: boolean;
  autoSpinAllowed: boolean;
  vibrationEnabled: boolean;
}

export interface TomoxRoundResult {
  roundId: string;
  gameId: 'golden_fortune';
  timestamp: number;
  playPoints: number;
  awardedPoints: number;
  netDelta: number;
  isFreeSpin: boolean;
  multiplierApplied: number;
  featureTriggered: 'none' | 'free_games' | 'fortune_link' | 'jackpot';
  winTier: 'none' | 'win' | 'big' | 'mega' | 'super';
  winningSummary: string;
}

export interface TomoxActivityEvent {
  eventId: string;
  timestamp: number;
  type:
    | 'session_start'
    | 'spin_completed'
    | 'free_games_triggered'
    | 'fortune_link_triggered'
    | 'jackpot_triggered'
    | 'balance_refresh_requested'
    | 'settings_updated'
    | 'demo_points_refilled';
  payload?: Record<string, string | number | boolean>;
}

export interface TomoxBalanceResponse {
  points: number;
  verifiedByServer: boolean;
  source: 'demo_sandbox' | 'tomox_host';
  updatedAt: number;
}

export interface TomoxRoundReceipt {
  accepted: boolean;
  duplicate: boolean;
  roundId: string;
  balanceAfter: number;
  verifiedByServer: boolean;
  message?: string;
}

export interface TomoxBridgeAdapter {
  readonly mode: 'standalone_demo' | 'tomox_host';
  getUserId(): Promise<string>;
  getUserName(): Promise<string>;
  getUserAvatar(): Promise<string>;
  getUserProfile(): Promise<TomoxUserProfile>;
  getPointsBalance(): Promise<TomoxBalanceResponse>;
  requestBalanceRefresh(): Promise<TomoxBalanceResponse>;
  submitRoundResult(result: TomoxRoundResult): Promise<TomoxRoundReceipt>;
  sendActivityLog(event: TomoxActivityEvent): Promise<void>;
  getLanguageSettings(): Promise<SupportedLanguage>;
  getUserSettings(): Promise<TomoxUserSettings>;
  updateUserSettings?(partial: Partial<TomoxUserSettings>): Promise<TomoxUserSettings>;
  updateLanguage?(lang: SupportedLanguage): Promise<SupportedLanguage>;
}

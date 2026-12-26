import { ASSETS } from '../assets/assetManifest';

export type SymbolId =
  | 'wild'
  | 'scatter'
  | 'ingot'
  | 'envelope'
  | 'phoenix'
  | 'lion'
  | 'fish'
  | 'turtle'
  | 'a'
  | 'k'
  | 'q'
  | 'j'
  | 'ten'
  | 'nine';

export type SymbolCategory = 'special' | 'high' | 'low';

export interface SymbolDefinition {
  id: SymbolId;
  nameAr: string;
  nameEn: string;
  category: SymbolCategory;
  image: string;
  /** Pay table multipliers for 3, 4, 5 consecutive reels (per Pay Table frame). */
  payouts: {
    3: number;
    4: number;
    5: number;
  };
  /** Base reel strip appearance weights (tuned for balanced arcade fun). */
  weight: number;
  /** Allowed on reel index (0..4). Wild appears on reels 2-5 like classic 243-ways games (still allowed 1-4 in free games). */
  allowedReels: readonly number[];
}

export const SYMBOL_ORDER: SymbolId[] = [
  'wild',
  'scatter',
  'ingot',
  'envelope',
  'phoenix',
  'lion',
  'fish',
  'turtle',
  'a',
  'k',
  'q',
  'j',
  'ten',
  'nine',
];

export const SYMBOLS: Record<SymbolId, SymbolDefinition> = {
  wild: {
    id: 'wild',
    nameAr: 'التنين البري (Wild)',
    nameEn: 'Dragon Wild',
    category: 'special',
    image: ASSETS.symbols.wild,
    payouts: { 3: 0, 4: 0, 5: 0 },
    weight: 7,
    allowedReels: [1, 2, 3, 4],
  },
  scatter: {
    id: 'scatter',
    nameAr: 'العملة الذهبية (Scatter)',
    nameEn: 'Gold Coin Scatter',
    category: 'special',
    image: ASSETS.symbols.scatter,
    // Total play multipliers: 3=2x, 4=2x, 5=25x (exact match to Pay Table frame)
    payouts: { 3: 2, 4: 2, 5: 25 },
    weight: 6,
    allowedReels: [0, 1, 2, 3, 4],
  },
  ingot: {
    id: 'ingot',
    nameAr: 'سبيكة الثروة (Fortune Link)',
    nameEn: 'Caishen Ingot',
    category: 'special',
    image: ASSETS.symbols.ingotReel,
    payouts: { 3: 0, 4: 0, 5: 0 },
    weight: 8,
    allowedReels: [0, 1, 2, 3, 4],
  },
  envelope: {
    id: 'envelope',
    nameAr: 'المغلف الأحمر (Jackpot)',
    nameEn: 'Red Envelope',
    category: 'special',
    image: ASSETS.symbols.envelope,
    payouts: { 3: 0, 4: 0, 5: 0 },
    weight: 4,
    allowedReels: [0, 1, 2, 3, 4],
  },
  phoenix: {
    id: 'phoenix',
    nameAr: 'طائر الفينيق',
    nameEn: 'Golden Phoenix',
    category: 'high',
    image: ASSETS.symbols.phoenix,
    payouts: { 3: 50, 4: 100, 5: 300 },
    weight: 10,
    allowedReels: [0, 1, 2, 3, 4],
  },
  lion: {
    id: 'lion',
    nameAr: 'الأسد الذهبي',
    nameEn: 'Guardian Lion',
    category: 'high',
    image: ASSETS.symbols.lion,
    payouts: { 3: 40, 4: 80, 5: 200 },
    weight: 12,
    allowedReels: [0, 1, 2, 3, 4],
  },
  fish: {
    id: 'fish',
    nameAr: 'السمكة الذهبية',
    nameEn: 'Golden Koi',
    category: 'high',
    image: ASSETS.symbols.fish,
    payouts: { 3: 35, 4: 60, 5: 160 },
    weight: 14,
    allowedReels: [0, 1, 2, 3, 4],
  },
  turtle: {
    id: 'turtle',
    nameAr: 'السلحفاة الذهبية',
    nameEn: 'Golden Turtle',
    category: 'high',
    image: ASSETS.symbols.turtle,
    payouts: { 3: 30, 4: 50, 5: 140 },
    weight: 15,
    allowedReels: [0, 1, 2, 3, 4],
  },
  a: {
    id: 'a',
    nameAr: 'حرف A',
    nameEn: 'Ace',
    category: 'low',
    image: ASSETS.symbols.a,
    payouts: { 3: 20, 4: 40, 5: 120 },
    weight: 18,
    allowedReels: [0, 1, 2, 3, 4],
  },
  k: {
    id: 'k',
    nameAr: 'حرف K',
    nameEn: 'King',
    category: 'low',
    image: ASSETS.symbols.k,
    payouts: { 3: 15, 4: 30, 5: 100 },
    weight: 20,
    allowedReels: [0, 1, 2, 3, 4],
  },
  q: {
    id: 'q',
    nameAr: 'حرف Q',
    nameEn: 'Queen',
    category: 'low',
    image: ASSETS.symbols.q,
    payouts: { 3: 12, 4: 20, 5: 90 },
    weight: 22,
    allowedReels: [0, 1, 2, 3, 4],
  },
  j: {
    id: 'j',
    nameAr: 'حرف J',
    nameEn: 'Jack',
    category: 'low',
    image: ASSETS.symbols.j,
    payouts: { 3: 10, 4: 15, 5: 60 },
    weight: 24,
    allowedReels: [0, 1, 2, 3, 4],
  },
  ten: {
    id: 'ten',
    nameAr: 'الرقم 10',
    nameEn: 'Ten',
    category: 'low',
    image: ASSETS.symbols.ten,
    payouts: { 3: 5, 4: 10, 5: 50 },
    weight: 26,
    allowedReels: [0, 1, 2, 3, 4],
  },
  nine: {
    id: 'nine',
    nameAr: 'الرقم 9',
    nameEn: 'Nine',
    category: 'low',
    image: ASSETS.symbols.nine,
    payouts: { 3: 5, 4: 10, 5: 50 },
    weight: 26,
    allowedReels: [0, 1, 2, 3, 4],
  },
};

export const REGULAR_SYMBOLS: SymbolId[] = [
  'phoenix',
  'lion',
  'fish',
  'turtle',
  'a',
  'k',
  'q',
  'j',
  'ten',
  'nine',
];

export const PAY_TABLE_HIGH_TO_LOW: SymbolId[] = [
  'phoenix',
  'lion',
  'fish',
  'turtle',
  'a',
  'k',
  'q',
  'j',
  'ten',
  'nine',
];

export const SPECIAL_NON_SUBSTITUTABLE: ReadonlySet<SymbolId> = new Set([
  'scatter',
  'ingot',
  'envelope',
]);

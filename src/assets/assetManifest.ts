/**
 * Central manifest of every extracted visual asset in GOLDEN FORTUNE.
 * Every image can be replaced or upgraded here without touching UI components.
 */
export const ASSETS = {
  backgrounds: {
    purpleCurtains: '/assets/backgrounds/purple_curtains.png',
    descPanelBg: '/assets/backgrounds/desc_panel_bg.png',
    jackpotBackdrop: '/assets/backgrounds/jackpot_backdrop.png',
  },
  characters: {
    goldenFortuneLogo: '/assets/characters/golden_fortune_logo.png',
    caishenHero: '/assets/characters/caishen_hero.png',
    caishenWelcomeDragon: '/assets/characters/caishen_welcome_dragon.png',
    welcomeTitleLogo: '/assets/characters/welcome_title_logo.png',
  },
  effects: {
    progressBg: '/assets/effects/progress_bg.png',
    progressFill: '/assets/effects/progress_fill.png',
  },
  frames: {
    reelGoldCrown: '/assets/frames/reel_gold_crown.png',
  },
  icons: {
    jackpotGrand: '/assets/icons/jackpot_grand.png',
    jackpotMega: '/assets/icons/jackpot_mega.png',
    jackpotMajor: '/assets/icons/jackpot_major.png',
    jackpotMinor: '/assets/icons/jackpot_minor.png',
    jackpotMini: '/assets/icons/jackpot_mini.png',
    winCoin: '/assets/icons/win_coin.png',
    questClipboard: '/assets/icons/quest_clipboard.png',
    bonusVault: '/assets/icons/bonus_vault.png',
    bonusJar: '/assets/icons/bonus_jar.png',
    trophyIcon: '/assets/icons/trophy_icon.png',
  },
  symbols: {
    wild: '/assets/symbols/sym_wild_dragon.png',
    scatter: '/assets/symbols/sym_scatter_coin.png',
    ingot: '/assets/symbols/sym_ingot_caishen.png',
    ingotReel: '/assets/symbols/sym_ingot_reel.png',
    envelope: '/assets/symbols/sym_red_envelope.png',
    goldBowl: '/assets/symbols/sym_gold_bowl.png',
    phoenix: '/assets/symbols/sym_phoenix.png',
    lion: '/assets/symbols/sym_lion.png',
    fish: '/assets/symbols/sym_fish.png',
    turtle: '/assets/symbols/sym_turtle.png',
    a: '/assets/symbols/sym_a.png',
    k: '/assets/symbols/sym_k.png',
    q: '/assets/symbols/sym_q.png',
    j: '/assets/symbols/sym_j.png',
    ten: '/assets/symbols/sym_10.png',
    nine: '/assets/symbols/sym_9.png',
  },
} as const;

export const ALL_ASSET_URLS: string[] = [
  ...Object.values(ASSETS.backgrounds),
  ...Object.values(ASSETS.characters),
  ...Object.values(ASSETS.effects),
  ...Object.values(ASSETS.frames),
  ...Object.values(ASSETS.icons),
  ...Object.values(ASSETS.symbols),
];

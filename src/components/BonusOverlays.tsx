import { useState } from 'react';
import { Lock } from 'lucide-react';
import { ASSETS } from '../assets/assetManifest';
import {
  findMatchedJackpotTier,
  formatCompactNumber,
  stepFortuneLink,
  type FortuneLinkState,
  type FreeGameOption,
  type JackpotEnvelopeCard,
  type JackpotTier,
  type JackpotValues,
} from '../game_logic/rules';
import { secureRng } from '../game_engine/rng';
import { soundEngine } from '../game_engine/audio';
import type { SupportedLanguage } from '../tomox_bridge';
import { AssetImage } from './SymbolImage';

/* ======================== 1. LUCKY ZOOM FREE GAMES PICKER ======================== */
interface FreeGamesPickerProps {
  options: FreeGameOption[];
  lang: SupportedLanguage;
  onSelect: (option: FreeGameOption) => void;
}

export function FreeGamesPickerOverlay({ options, lang, onSelect }: FreeGamesPickerProps) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center px-4 bg-[#120029]/90 animate-fade-in">
      <div className="w-full max-w-[335px] flex flex-col items-center gap-3">
        <AssetImage src={ASSETS.symbols.scatter} alt="" className="w-14 h-14 object-contain animate-float-slow" />
        <h3 className="font-display text-[22px] font-black text-gold-title text-center">
          Lucky Zoom - Free Games
        </h3>
        <p className="text-[12px] text-purple-100/90 text-center">
          {lang === 'ar'
            ? 'اختر باقة اللفات المجانية ومضاعفات التنين البري:'
            : 'Choose your Free Games spins and Wild multipliers:'}
        </p>

        <div className="w-full flex flex-col gap-2">
          {options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelect(opt);
              }}
              className="w-full rounded-lg border-2 border-amber-300/80 px-3.5 py-2.5 flex items-center justify-between text-white shadow-lg hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${opt.color} 0%, #1c003c 100%)`,
              }}
            >
              <div className="flex flex-col items-start leading-tight">
                <span className="font-arcade text-[15px] font-black">
                  {lang === 'ar' ? opt.labelAr : opt.labelEn}
                </span>
                <span className="text-[10px] text-amber-200 font-bold">
                  Wild: {opt.wildMultipliers.map((m) => `${m}×`).join(' / ')}
                </span>
              </div>
              <span className="font-arcade text-[12px] font-black px-2.5 py-1 rounded bg-black/35 border border-amber-200/50">
                {lang === 'ar' ? 'اختيار' : 'PICK'}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ======================== 2. FORTUNE LINK HOLD & RESPIN ======================== */
interface FortuneLinkOverlayProps {
  initialState: FortuneLinkState;
  lang: SupportedLanguage;
  onComplete: (award: number) => void;
}

export function FortuneLinkOverlay({ initialState, lang, onComplete }: FortuneLinkOverlayProps) {
  const [state, setState] = useState<FortuneLinkState>(initialState);

  const handleRespin = () => {
    if (state.finished) {
      onComplete(state.totalCollected);
      return;
    }
    soundEngine.playSpinLaunch();
    const next = stepFortuneLink(state, secureRng);
    setState(next);
    if (next.finished) {
      soundEngine.playMegaWin();
    } else {
      soundEngine.playReelStop(2);
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-between py-5 px-3 bg-[#100024]/94 animate-fade-in">
      <div className="text-center">
        <h3 className="font-display text-[24px] font-black text-gold-title">Fortune Link</h3>
        <div className="flex items-center justify-center gap-3 mt-1 text-[12px] font-bold">
          <span className="text-amber-300 font-arcade">
            {lang === 'ar' ? `اللفات المتبقية: ${state.respinsLeft}` : `RESPINS: ${state.respinsLeft}`}
          </span>
          <span className="text-purple-200">
            {lang === 'ar' ? `الصفوف المفتوحة: ${state.unlockedRows}/6` : `ROWS: ${state.unlockedRows}/6`}
          </span>
        </div>
      </div>

      {/* 6 x 5 Grid */}
      <div className="w-full max-w-[330px] grid grid-cols-5 gap-1 p-2 rounded-lg border-2 border-[#f4c430] bg-reel-pattern shadow-2xl" dir="ltr">
        {state.cells.flat().map((cell) => (
          <div
            key={`${cell.row}_${cell.col}`}
            className={`h-[44px] rounded flex flex-col items-center justify-center border ${
              !cell.unlocked
                ? 'bg-black/60 border-purple-700/60 text-purple-300/60'
                : cell.kind === 'empty'
                ? 'bg-[#04153a]/80 border-blue-800/70'
                : 'bg-gradient-to-b from-amber-900/90 to-red-950 border-amber-300 shadow-[0_0_8px_rgba(255,205,60,0.45)]'
            }`}
          >
            {!cell.unlocked ? (
              <Lock className="w-3.5 h-3.5" />
            ) : cell.kind === 'ingot' ? (
              <>
                <AssetImage src={ASSETS.symbols.ingot} alt="" className="w-6 h-5 object-contain" />
                <span className="font-arcade text-[8.5px] font-black text-amber-200 leading-none">
                  {formatCompactNumber(cell.value)}
                </span>
              </>
            ) : cell.kind === 'bowl' ? (
              <>
                <AssetImage src={ASSETS.symbols.goldBowl} alt="" className="w-6 h-5 object-contain" />
                <span className="font-arcade text-[8.5px] font-black text-yellow-200 leading-none">
                  {formatCompactNumber(cell.value)}
                </span>
              </>
            ) : null}
          </div>
        ))}
      </div>

      <div className="w-full max-w-[320px] flex flex-col items-center gap-2.5">
        <div className="win-display-box w-full py-2 rounded-md text-center">
          <div className="text-[10px] text-purple-200 font-bold">
            {lang === 'ar' ? 'إجمالي النقاط المجمّعة' : 'TOTAL COLLECTED'}
          </div>
          <div className="font-arcade text-[24px] font-black text-gold-metallic">
            {formatCompactNumber(state.totalCollected)}
          </div>
        </div>
        <button
          type="button"
          onClick={handleRespin}
          className="btn-gloss-green w-full py-2.5 rounded-full font-arcade text-[19px] font-black text-white cursor-pointer"
        >
          {state.finished
            ? lang === 'ar'
              ? 'استلام المكافأة'
              : 'COLLECT BONUS'
            : lang === 'ar'
            ? `إعادة التدوير (${state.respinsLeft})`
            : `RESPIN (${state.respinsLeft})`}
        </button>
      </div>
    </div>
  );
}

/* ======================== 3. JACKPOT PICK-3 ENVELOPES ======================== */
interface JackpotPickOverlayProps {
  initialDeck: JackpotEnvelopeCard[];
  jackpotValues: JackpotValues;
  lang: SupportedLanguage;
  onComplete: (tier: JackpotTier, award: number) => void;
}

const TIER_META: Record<JackpotTier, { icon: string; cls: string; label: string }> = {
  grand: { icon: ASSETS.icons.jackpotGrand, cls: 'jp-grand', label: 'GRAND' },
  mega: { icon: ASSETS.icons.jackpotMega, cls: 'jp-mega', label: 'MEGA' },
  major: { icon: ASSETS.icons.jackpotMajor, cls: 'jp-major', label: 'MAJOR' },
  minor: { icon: ASSETS.icons.jackpotMinor, cls: 'jp-minor', label: 'MINOR' },
  mini: { icon: ASSETS.icons.jackpotMini, cls: 'jp-mini', label: 'MINI' },
};

export function JackpotPickOverlay({
  initialDeck,
  jackpotValues,
  lang,
  onComplete,
}: JackpotPickOverlayProps) {
  const [deck, setDeck] = useState<JackpotEnvelopeCard[]>(initialDeck);
  const [wonTier, setWonTier] = useState<JackpotTier | null>(null);

  const handlePick = (index: number) => {
    if (wonTier) return;
    const card = deck[index];
    if (!card || card.revealed) return;
    soundEngine.playFlip();

    const next = deck.map((c) => (c.index === index ? { ...c, revealed: true } : c));
    setDeck(next);
    const matched = findMatchedJackpotTier(next);
    if (matched) {
      setWonTier(matched);
      soundEngine.playMegaWin();
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-between py-5 px-3 bg-[#100024]/95 animate-fade-in">
      <div className="text-center">
        <h3 className="font-display text-[24px] font-black text-gold-title">Jackpot Feature</h3>
        <p className="text-[12px] text-purple-100/90 mt-1">
          {wonTier
            ? lang === 'ar'
              ? `مبروك! طابقت 3 بطاقات ${TIER_META[wonTier].label}`
              : `Matched 3 ${TIER_META[wonTier].label} cards!`
            : lang === 'ar'
            ? 'اختر المغلفات حتى تطابق 3 بطاقات متماثلة'
            : 'Pick envelopes until you match 3 of the same tier'}
        </p>
      </div>

      {/* 15 Red Envelopes (3 x 5) */}
      <div className="w-full max-w-[330px] grid grid-cols-3 gap-2" dir="ltr">
        {deck.map((card) => {
          const meta = TIER_META[card.tier];
          return (
            <button
              key={card.index}
              type="button"
              onClick={() => handlePick(card.index)}
              disabled={card.revealed || Boolean(wonTier)}
              aria-label={card.revealed ? meta.label : `Envelope ${card.index + 1}`}
              className={`h-[64px] rounded-lg flex flex-col items-center justify-center transition-transform active:scale-95 cursor-pointer ${
                card.revealed
                  ? `${meta.cls} animate-pop-in`
                  : 'bg-gradient-to-b from-red-700 to-red-950 border-2 border-amber-300/80 hover:brightness-110'
              }`}
            >
              {card.revealed ? (
                <>
                  <AssetImage src={meta.icon} alt={meta.label} className="w-8 h-8 object-contain" />
                  <span className="font-display text-[9px] font-black text-amber-200">{meta.label}</span>
                </>
              ) : (
                <AssetImage src={ASSETS.symbols.envelope} alt="" className="w-11 h-11 object-contain" />
              )}
            </button>
          );
        })}
      </div>

      <div className="w-full max-w-[320px] min-h-[64px] flex flex-col items-center justify-center">
        {wonTier ? (
          <button
            type="button"
            onClick={() => onComplete(wonTier, jackpotValues[wonTier])}
            className="btn-gloss-green w-full py-2.5 rounded-full font-arcade text-[18px] font-black text-white cursor-pointer"
          >
            {lang === 'ar'
              ? `استلام ${formatCompactNumber(jackpotValues[wonTier])}`
              : `CLAIM ${formatCompactNumber(jackpotValues[wonTier])}`}
          </button>
        ) : (
          <span className="text-[11px] text-purple-200/75 font-bold">
            {lang === 'ar' ? '15 مغلفاً · 3 رموز متطابقة تفوز' : '15 envelopes · Match 3 to win'}
          </span>
        )}
      </div>
    </div>
  );
}

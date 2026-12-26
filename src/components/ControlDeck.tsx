import { useRef } from 'react';
import { Minus, Plus } from 'lucide-react';
import { formatCompactNumber, formatPlayBadge } from '../game_logic/rules';
import type { SupportedLanguage } from '../tomox_bridge';

interface ControlDeckProps {
  lang: SupportedLanguage;
  statusBanner: string;
  totalWin: number;
  playAmount: number;
  canDecrease: boolean;
  canIncrease: boolean;
  isSpinning: boolean;
  isAutoSpin: boolean;
  canSpin: boolean;
  isFreeSpin: boolean;
  onDecreasePlay: () => void;
  onIncreasePlay: () => void;
  onMaxPlay: () => void;
  onSpinClick: () => void;
  onStopClick: () => void;
  onToggleAutoSpin: () => void;
}

export function ControlDeck({
  lang,
  statusBanner,
  totalWin,
  playAmount,
  canDecrease,
  canIncrease,
  isSpinning,
  isAutoSpin,
  canSpin,
  isFreeSpin,
  onDecreasePlay,
  onIncreasePlay,
  onMaxPlay,
  onSpinClick,
  onStopClick,
  onToggleAutoSpin,
}: ControlDeckProps) {
  const holdTimerRef = useRef<number | null>(null);
  const heldTriggeredRef = useRef(false);

  const clearHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handlePointerDown = () => {
    heldTriggeredRef.current = false;
    if (isFreeSpin) return;
    holdTimerRef.current = window.setTimeout(() => {
      heldTriggeredRef.current = true;
      onToggleAutoSpin();
    }, 550);
  };

  const handlePointerUp = () => {
    clearHold();
    if (heldTriggeredRef.current) {
      heldTriggeredRef.current = false;
      return;
    }
    if (isSpinning || isAutoSpin) {
      onStopClick();
    } else if (canSpin) {
      onSpinClick();
    }
  };

  return (
    <div
      className="bottom-purple-deck w-full px-2.5 pt-2.5 pb-3 flex items-stretch gap-2 shrink-0 z-20"
      dir="ltr"
    >
      {/* Left Column: Win Readout + Play Stepper & MAX */}
      <div className="flex flex-col justify-between gap-2.5 flex-1 min-w-0">
        {/* Display Readout Box */}
        <div className="win-display-box rounded-md relative h-[40px] flex items-center justify-center px-2">
          <span className="absolute -top-[7px] left-1/2 -translate-x-1/2 px-1.5 bg-[#36006b] text-[8.5px] font-arcade font-extrabold tracking-widest text-amber-200 whitespace-nowrap leading-tight">
            {statusBanner}
          </span>
          <span
            data-testid="total-win-display"
            className={`font-arcade font-black tracking-wide leading-none whitespace-nowrap ${
              totalWin > 0
                ? formatCompactNumber(totalWin).length >= 12
                  ? 'text-[14px] text-gold-metallic'
                  : 'text-[19px] text-gold-metallic'
                : 'text-[13px] text-purple-200/75'
            }`}
          >
            {totalWin > 0 ? formatCompactNumber(totalWin) : '—'}
          </span>
          <span className="absolute -bottom-[6px] left-1/2 -translate-x-1/2 px-1.5 bg-[#26004d] text-[7.5px] font-arcade font-bold tracking-widest text-purple-100/90 whitespace-nowrap leading-tight">
            {lang === 'ar' ? 'TOTAL WIN · إجمالي الفوز' : 'TOTAL WIN'}
          </span>
        </div>

        {/* Play Level Controls + MAX */}
        <div className="flex items-center gap-1.5 h-[38px]">
          <div className="flex items-center flex-1 h-full rounded-[6px] border border-[#f5c73b]/80 bg-[#180036] overflow-hidden shadow-inner">
            <button
              type="button"
              onClick={onDecreasePlay}
              disabled={!canDecrease || isSpinning || isFreeSpin}
              aria-label={lang === 'ar' ? 'تقليل قيمة الجولة' : 'Decrease play level'}
              className="btn-gloss-silver w-[32px] h-full flex items-center justify-center text-white shrink-0"
            >
              <Minus className="w-4 h-4 stroke-[3]" />
            </button>

            <div className="flex-1 flex flex-col items-center justify-center leading-none px-1 min-w-0">
              <span
                data-testid="play-amount-value"
                className="font-arcade text-[15px] font-black text-amber-300 whitespace-nowrap"
              >
                {formatPlayBadge(playAmount)}
              </span>
              <span className="text-[7px] font-arcade font-bold tracking-wider text-purple-200/80 whitespace-nowrap">
                TOTAL PLAY
              </span>
            </div>

            <button
              type="button"
              onClick={onIncreasePlay}
              disabled={!canIncrease || isSpinning || isFreeSpin}
              aria-label={lang === 'ar' ? 'زيادة قيمة الجولة' : 'Increase play level'}
              className="btn-gloss-silver w-[32px] h-full flex items-center justify-center text-white shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
            </button>
          </div>

          <button
            type="button"
            onClick={onMaxPlay}
            disabled={isSpinning || isFreeSpin}
            aria-label={lang === 'ar' ? 'أعلى مستوى لعب MAX' : 'Max play level'}
            className="btn-gloss-blue h-full px-3 rounded-[6px] font-arcade text-[13px] font-black text-white tracking-wide whitespace-nowrap shrink-0"
          >
            MAX
          </button>
        </div>
      </div>

      {/* Right Column: Iconic Green Glossy SPIN / STOP Button */}
      <button
        type="button"
        data-testid="spin-button"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={clearHold}
        onPointerCancel={clearHold}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (isSpinning || isAutoSpin) onStopClick();
            else if (canSpin) onSpinClick();
          }
        }}
        disabled={!canSpin && !isSpinning && !isAutoSpin}
        aria-label={
          isSpinning || isAutoSpin
            ? lang === 'ar'
              ? 'إيقاف البكرات'
              : 'Stop reels'
            : lang === 'ar'
            ? 'تدوير البكرات SPIN'
            : 'Spin reels'
        }
        className="btn-gloss-green w-[112px] rounded-[12px] flex flex-col items-center justify-center leading-none shrink-0 cursor-pointer"
      >
        <span className="font-arcade text-[23px] font-black text-white drop-shadow-[0_2px_2px_rgba(0,40,0,0.85)] tracking-wide">
          {isSpinning || isAutoSpin ? 'STOP' : 'SPIN'}
        </span>
        <span className="font-arcade text-[7.5px] font-extrabold text-green-50/95 tracking-wider mt-1 whitespace-nowrap">
          {isAutoSpin ? 'AUTO ACTIVE' : isFreeSpin ? 'FREE GAME' : 'HOLD FOR AUTO'}
        </span>
      </button>
    </div>
  );
}

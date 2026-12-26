import { ASSETS } from '../assets/assetManifest';
import { SYMBOLS, type SymbolId } from '../game_logic/symbols';
import type { GridPosition } from '../game_logic/rules';
import { AssetImage } from './SymbolImage';

interface ReelGridProps {
  grid: SymbolId[][];
  spinningReels: boolean[];
  stoppedTick: number[];
  winningPositions: GridPosition[];
  highlightWins: boolean;
  isFreeSpin: boolean;
  freeSpinsLeft: number;
  lang: 'ar' | 'en';
}

const BLUR_STRIP: SymbolId[] = [
  'phoenix',
  'a',
  'scatter',
  'nine',
  'ingot',
  'k',
  'lion',
  'q',
  'fish',
  'ten',
  'wild',
  'j',
  'turtle',
  'envelope',
];

export function ReelGrid({
  grid,
  spinningReels,
  stoppedTick,
  winningPositions,
  highlightWins,
  isFreeSpin,
  freeSpinsLeft,
  lang,
}: ReelGridProps) {
  const winSet = new Set(winningPositions.map((p) => `${p.reel}:${p.row}`));

  return (
    <div className="w-full px-1.5 relative shrink-0 z-10" dir="ltr" data-testid="reel-grid-wrapper">
      {/* Ornate Golden Top Crown Header matching reference */}
      <div className="relative w-full h-[18px] overflow-hidden rounded-t-sm">
        <AssetImage
          src={ASSETS.frames.reelGoldCrown}
          alt=""
          className="w-full h-full object-cover object-center"
        />
        {isFreeSpin && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45">
            <span className="font-arcade text-[11px] font-black text-amber-200 tracking-wide">
              {lang === 'ar' ? `اللفات المجانية المتبقية: ${freeSpinsLeft}` : `FREE GAMES LEFT: ${freeSpinsLeft}`}
            </span>
          </div>
        )}
      </div>

      {/* 5 x 3 Ornate Gold Framed Reels */}
      <div
        className="w-full grid grid-cols-5 bg-reel-pattern border-x-[3px] border-b-[3px] border-[#f4c430] rounded-b-md overflow-hidden shadow-[0_6px_18px_rgba(0,0,0,0.8)]"
        style={{
          boxShadow:
            'inset 0 0 18px rgba(0,0,0,0.7), 0 0 0 1.5px #7c4200, 0 8px 20px rgba(0,0,0,0.7)',
        }}
        data-testid="reel-grid"
      >
        {grid.map((column, reelIdx) => {
          const isSpinning = spinningReels[reelIdx];
          const stopKey = stoppedTick[reelIdx];

          return (
            <div
              key={reelIdx}
              data-reel-index={reelIdx}
              data-spinning={isSpinning ? 'true' : 'false'}
              className={`relative h-[clamp(204px,30.6dvh,258px)] sm:h-[222px] overflow-hidden ${
                reelIdx < 4 ? 'border-e-[2px] border-[#d9a72a]' : ''
              }`}
            >
              {isSpinning ? (
                <div className="animate-reel-spin flex flex-col w-full opacity-90">
                  {[...BLUR_STRIP, ...BLUR_STRIP].map((symId, i) => (
                    <div
                      key={`${reelIdx}_blur_${i}`}
                      className="h-[clamp(68px,10.2dvh,86px)] sm:h-[74px] w-full flex items-center justify-center p-1"
                    >
                      <AssetImage
                        src={SYMBOLS[symId].image}
                        alt=""
                        className="w-full h-full object-contain scale-y-110 blur-[1.2px]"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div key={stopKey} className="flex flex-col w-full h-full animate-reel-stop">
                  {column.map((symId, rowIdx) => {
                    const isWin = highlightWins && winSet.has(`${reelIdx}:${rowIdx}`);
                    const dim = highlightWins && winningPositions.length > 0 && !isWin;
                    const sym = SYMBOLS[symId];

                    return (
                      <div
                        key={`${reelIdx}_${rowIdx}`}
                        data-cell={`${reelIdx}-${rowIdx}`}
                        data-symbol={symId}
                        data-win={isWin ? 'true' : 'false'}
                        className={`relative h-[clamp(68px,10.2dvh,86px)] sm:h-[74px] w-full flex items-center justify-center p-[2px] transition-opacity duration-200 ${
                          dim ? 'opacity-45' : 'opacity-100'
                        }`}
                      >
                        {isWin && (
                          <div className="absolute inset-[1px] rounded-[4px] animate-win-ring pointer-events-none z-20" />
                        )}
                        <AssetImage
                          src={sym.image}
                          alt={lang === 'ar' ? sym.nameAr : sym.nameEn}
                          className={`w-[70px] h-[72px] sm:w-[68px] sm:h-[66px] object-contain relative z-10 rounded-[3px] ${
                            isWin ? 'animate-win-pulse' : ''
                          } ${symId === 'wild' ? 'scale-[1.06]' : ''}`}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Subtle top/bottom cylindrical drum shading */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-3.5"
                style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, transparent 100%)' }}
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-3.5"
                style={{ background: 'linear-gradient(0deg, rgba(0,0,0,0.58) 0%, transparent 100%)' }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

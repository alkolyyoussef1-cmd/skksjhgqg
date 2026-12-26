import { useMemo } from 'react';
import { ASSETS } from '../assets/assetManifest';
import { AssetImage } from '../components/SymbolImage';

interface CoinBurstProps {
  active: boolean;
  count?: number;
  burstKey: number;
}

export function CoinBurst({ active, count = 18, burstKey }: CoinBurstProps) {
  const coins = useMemo(() => {
    return Array.from({ length: count }, (_, idx) => {
      const seed = (idx + 1) * 97 + burstKey * 31;
      const rand = (offset: number) => {
        const x = Math.sin(seed + offset) * 10000;
        return x - Math.floor(x);
      };
      const startLeft = 20 + rand(1) * 60;
      const startTop = 32 + rand(2) * 20;
      const tx = (rand(3) - 0.5) * 320;
      const ty = 140 + rand(4) * 280;
      const sc = 0.65 + rand(5) * 0.7;
      const rot = (rand(6) > 0.5 ? 1 : -1) * (320 + Math.floor(rand(7) * 420));
      const delay = rand(8) * 0.45;
      const dur = 1.05 + rand(9) * 0.65;
      const size = 28 + Math.floor(rand(10) * 22);
      return { idx, startLeft, startTop, tx, ty, sc, rot, delay, dur, size };
    });
  }, [count, burstKey]);

  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-40">
      {coins.map((c) => (
        <div
          key={`${burstKey}_${c.idx}`}
          className="absolute animate-coin-fly"
          style={
            {
              left: `${c.startLeft}%`,
              top: `${c.startTop}%`,
              width: `${c.size}px`,
              height: `${c.size}px`,
              '--tx': `${c.tx.toFixed(0)}px`,
              '--ty': `${c.ty.toFixed(0)}px`,
              '--sc': c.sc.toFixed(2),
              '--rot': `${c.rot}deg`,
              '--delay': `${c.delay.toFixed(2)}s`,
              '--dur': `${c.dur.toFixed(2)}s`,
            } as React.CSSProperties
          }
        >
          <AssetImage src={ASSETS.icons.winCoin} alt="" className="w-full h-full object-contain drop-shadow-lg" />
        </div>
      ))}
    </div>
  );
}

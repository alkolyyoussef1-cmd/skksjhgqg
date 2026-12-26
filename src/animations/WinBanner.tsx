import { useEffect, useState } from 'react';
import { formatCompactNumber } from '../game_logic/rules';

interface WinBannerProps {
  visible: boolean;
  tier: 'none' | 'win' | 'big' | 'mega' | 'super';
  amount: number;
  onDismiss: () => void;
}

export function WinBanner({ visible, tier, amount, onDismiss }: WinBannerProps) {
  const [displayAmount, setDisplayAmount] = useState(0);

  useEffect(() => {
    if (!visible || amount <= 0) {
      setDisplayAmount(0);
      return;
    }

    const start = performance.now();
    const duration = 1100;
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayAmount(Math.round(amount * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible, amount]);

  if (!visible || tier === 'none' || tier === 'win') return null;

  const heading =
    tier === 'super' ? 'SUPER' : tier === 'mega' ? 'MEGA' : 'BIG';

  return (
    <button
      type="button"
      onClick={onDismiss}
      aria-label={`Dismiss ${heading} WIN ${amount}`}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/35 animate-fade-in cursor-pointer"
      data-testid="win-banner"
    >
      <div className="w-full max-w-[330px] animate-pop-in flex flex-col items-center">
        {/* Ornate Marquee Header */}
        <div
          className="px-6 py-1 rounded-t-xl border-x-[4px] border-t-[4px] border-[#ffd44d] shadow-[0_0_25px_rgba(255,200,50,0.65)]"
          style={{
            background: 'linear-gradient(180deg, #1b0047 0%, #4d0099 100%)',
          }}
        >
          <span
            className="font-arcade text-[42px] font-black leading-none tracking-wider"
            style={{
              background: 'linear-gradient(180deg, #e0ffff 0%, #4ee7ff 45%, #008cff 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              filter: 'drop-shadow(0 3px 0 #002b66) drop-shadow(0 0 12px rgba(80,220,255,0.7))',
            }}
          >
            {heading}
          </span>
        </div>

        {/* Center Counting Ribbon */}
        <div
          className="w-full py-2.5 border-y-[3px] border-[#52d5ff] flex items-center justify-center shadow-[0_8px_28px_rgba(0,0,0,0.85)]"
          style={{
            background: 'linear-gradient(90deg, rgba(0,18,45,0.2) 0%, #001433 18%, #00234f 50%, #001433 82%, rgba(0,18,45,0.2) 100%)',
          }}
        >
          <span className="font-arcade text-[34px] font-black text-gold-metallic tracking-wider leading-none">
            {formatCompactNumber(displayAmount)}
          </span>
        </div>

        {/* WIN Bottom Marquee */}
        <div
          className="px-8 py-1 rounded-b-xl border-x-[4px] border-b-[4px] border-[#ffd44d] shadow-[0_10px_24px_rgba(0,0,0,0.75)]"
          style={{
            background: 'linear-gradient(180deg, #4d0099 0%, #1b0047 100%)',
          }}
        >
          <span
            className="font-arcade text-[36px] font-black leading-none tracking-wider"
            style={{
              background: 'linear-gradient(180deg, #fff0fa 0%, #ff63cc 45%, #d60087 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              filter: 'drop-shadow(0 3px 0 #4f0033) drop-shadow(0 0 12px rgba(255,90,200,0.7))',
            }}
          >
            WIN
          </span>
        </div>
      </div>
    </button>
  );
}

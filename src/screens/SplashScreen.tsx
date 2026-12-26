import { useEffect, useState } from 'react';
import { ASSETS } from '../assets/assetManifest';
import type { SupportedLanguage } from '../tomox_bridge';
import { AssetImage } from '../components/SymbolImage';

interface SplashScreenProps {
  lang: SupportedLanguage;
  onComplete: () => void;
}

export function SplashScreen({ lang, onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const start = performance.now();
    const duration = 1450;
    let rafId = 0;
    let finished = false;

    const tick = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      const eased = t < 0.85 ? t * 1.12 : 0.952 + (t - 0.85) * 0.32;
      const pct = Math.max(12, Math.min(100, Math.round(eased * 100)));
      setProgress(pct);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else if (!finished) {
        finished = true;
        window.setTimeout(onComplete, 220);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-between py-8 px-4 overflow-hidden select-none"
      data-testid="splash-screen"
    >
      {/* Purple velvet curtains background */}
      <AssetImage
        src={ASSETS.backgrounds.purpleCurtains}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 34%, rgba(168, 72, 255, 0.22) 0%, rgba(16, 0, 38, 0.65) 75%)',
        }}
      />

      {/* Skip tap button */}
      <div className="relative z-10 w-full flex justify-end">
        <button
          type="button"
          onClick={onComplete}
          className="px-3 py-1 rounded-full text-[11px] font-bold text-amber-200/90 bg-black/35 border border-amber-300/35 hover:bg-black/55 transition"
        >
          {lang === 'ar' ? 'تخطي' : 'Skip'}
        </button>
      </div>

      {/* Center Logo & Rules Box matching exact Splash Frame */}
      <div className="relative z-10 w-full flex flex-col items-center gap-4">
        <div className="w-[196px] h-[196px] animate-float-slow drop-shadow-[0_12px_28px_rgba(0,0,0,0.7)]">
          <AssetImage
            src={ASSETS.characters.goldenFortuneLogo}
            alt="GOLDEN FORTUNE"
            className="w-full h-full object-contain rounded-[32px]"
          />
        </div>

        {/* Greek-key Indigo Description Panel */}
        <div
          className="w-full max-w-[330px] rounded-md overflow-hidden border border-purple-400/50 shadow-[0_8px_22px_rgba(0,0,0,0.7)] relative px-3.5 py-3"
          style={{
            backgroundImage: `url(${ASSETS.backgrounds.descPanelBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="flex flex-col gap-1.5 text-[13px] font-bold text-amber-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              <span>{lang === 'ar' ? '3 أو أكثر من' : '3 or more'}</span>
              <AssetImage src={ASSETS.symbols.scatter} alt="" className="w-5 h-5 object-contain" />
              <span>{lang === 'ar' ? 'تفعّل الألعاب المجانية!' : 'trigger Free Games!'}</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              <span>{lang === 'ar' ? '6 أو أكثر من' : '6 or more'}</span>
              <AssetImage src={ASSETS.symbols.ingot} alt="" className="w-5 h-5 object-contain" />
              <span>{lang === 'ar' ? 'تفعّل رابط الحظ!' : 'trigger Fortune Link!'}</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              <span>{lang === 'ar' ? '1 أو أكثر من' : '1 or more'}</span>
              <AssetImage src={ASSETS.symbols.envelope} alt="" className="w-5 h-5 object-contain" />
              <span>{lang === 'ar' ? 'تفعّل ميزة الجائزة الكبرى!' : 'trigger Jackpot Feature!'}</span>
            </div>
          </div>
        </div>

        {/* Golden Striped Loading Bar matching reference assets */}
        <div className="w-full max-w-[310px] flex flex-col items-center gap-1.5 mt-1" dir="ltr">
          <div
            className="w-full h-[18px] relative rounded-full overflow-hidden p-[2px]"
            style={{
              backgroundImage: `url(${ASSETS.effects.progressBg})`,
              backgroundSize: '100% 100%',
            }}
          >
            <div
              className="h-full rounded-full overflow-hidden transition-[width] duration-75"
              style={{
                width: `${progress}%`,
                backgroundImage: `url(${ASSETS.effects.progressFill})`,
                backgroundSize: 'cover',
              }}
            />
          </div>
          <span className="font-arcade text-[13px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
            {progress}%
          </span>
        </div>
      </div>

      {/* Subtle Bottom Flavor Text */}
      <p className="relative z-10 text-center text-[10.5px] leading-snug text-amber-100/80 max-w-[290px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
        {lang === 'ar'
          ? 'إصدار ترفيهي بالنقاط الافتراضية المجانية فقط · جاهز للربط مع TOMOX CHAT'
          : 'Free-play virtual points arcade edition · Ready for TOMOX CHAT integration'}
      </p>
    </div>
  );
}

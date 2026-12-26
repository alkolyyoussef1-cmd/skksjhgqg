import { ASSETS } from '../assets/assetManifest';
import type { SupportedLanguage } from '../tomox_bridge';
import { AssetImage } from '../components/SymbolImage';

interface WelcomeOverlayProps {
  lang: SupportedLanguage;
  onStart: () => void;
}

export function WelcomeOverlay({ lang, onStart }: WelcomeOverlayProps) {
  return (
    <div
      className="absolute inset-0 z-30 flex flex-col items-center justify-center px-2.5 py-3 bg-black/58 animate-fade-in overflow-y-auto"
      data-testid="welcome-overlay"
    >
      <div className="w-full max-w-[360px] flex flex-col items-center my-auto">
        {/* Extracted Dragon-riding Caishen + GOLDEN FORTUNE emblem */}
        <div className="w-[92%] relative z-10 overflow-hidden rounded-t-xl border-x-[2.5px] border-t-[2.5px] border-[#f4c430] shadow-[0_12px_28px_rgba(0,0,0,0.85)] bg-[#2a0000]">
          <AssetImage
            src={ASSETS.characters.caishenWelcomeDragon}
            alt="GOLDEN FORTUNE"
            className="w-full h-auto object-cover block"
          />
        </div>

        {/* Rules Panel matching welcome frame */}
        <div
          className="w-[92%] rounded-b-xl border-x-[2.5px] border-b-[2.5px] border-t-[1.5px] border-[#f4c430] px-3 py-3.5 shadow-[0_14px_30px_rgba(0,0,0,0.85)] relative z-20"
          style={{
            background: 'linear-gradient(180deg, #071947 0%, #030e2c 100%)',
          }}
        >
          <div className="flex flex-col gap-2 text-[12.5px] font-extrabold tracking-wide text-center">
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              <span className="text-amber-300">{lang === 'ar' ? '3 أو أكثر' : '3 OR MORE'}</span>
              <AssetImage src={ASSETS.symbols.scatter} alt="" className="w-5 h-5 object-contain" />
              <span className="text-white">{lang === 'ar' ? 'تفعّل' : 'TRIGGER'}</span>
              <span className="text-sky-300">{lang === 'ar' ? 'الألعاب المجانية!' : 'FREE GAMES!'}</span>
            </div>

            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              <span className="text-amber-300">{lang === 'ar' ? '6 أو أكثر' : '6 OR MORE'}</span>
              <AssetImage src={ASSETS.symbols.ingot} alt="" className="w-5 h-5 object-contain" />
              <span className="text-white">{lang === 'ar' ? 'تفعّل' : 'TRIGGER'}</span>
              <span dir="ltr" className="text-rose-400">FORTUNE LINK!</span>
            </div>

            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              <span className="text-amber-300">{lang === 'ar' ? '1 أو أكثر' : '1 OR MORE'}</span>
              <AssetImage src={ASSETS.symbols.envelope} alt="" className="w-5 h-5 object-contain" />
              <span className="text-white">{lang === 'ar' ? 'تفعّل' : 'TRIGGER'}</span>
              <span className="text-amber-300">
                {lang === 'ar' ? 'ميزة الجائزة الكبرى!' : 'JACKPOT FEATURE!'}
              </span>
            </div>
          </div>

          <p className="mt-2.5 text-center text-[10px] text-purple-200/80 font-medium">
            {lang === 'ar'
              ? 'نقاط ترفيهية مجانية فقط — لا توجد أموال حقيقية'
              : 'Free virtual arcade points only — no real money'}
          </p>
        </div>

        {/* Iconic Glossy Green START Button matching reference */}
        <button
          type="button"
          data-start="true"
          onClick={onStart}
          className="btn-gloss-green mt-5 px-12 py-2.5 rounded-full font-arcade text-[24px] font-black text-white tracking-wider drop-shadow-[0_6px_16px_rgba(0,0,0,0.85)] cursor-pointer relative z-20"
        >
          {lang === 'ar' ? 'START · ابدأ' : 'START'}
        </button>
      </div>
    </div>
  );
}

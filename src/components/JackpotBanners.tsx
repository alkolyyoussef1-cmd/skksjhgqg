import { ASSETS } from '../assets/assetManifest';
import { formatCompactNumber, formatJackpotMini, type JackpotValues } from '../game_logic/rules';
import { AssetImage } from './SymbolImage';

interface JackpotBannersProps {
  values: JackpotValues;
  onSelectTier?: () => void;
}

function getHeroFontClass(text: string, tier: 'grand' | 'mega'): string {
  const len = text.length;
  if (tier === 'grand') {
    if (len >= 13) return 'text-[19px] sm:text-[21px]';
    if (len >= 11) return 'text-[22px] sm:text-[24px]';
    return 'text-[25px] sm:text-[27px]';
  }
  if (len >= 13) return 'text-[14px] sm:text-[15px]';
  if (len >= 11) return 'text-[16px] sm:text-[17px]';
  return 'text-[18px] sm:text-[19px]';
}

export function JackpotBanners({ values, onSelectTier }: JackpotBannersProps) {
  const grandStr = formatCompactNumber(values.grand);
  const megaStr = formatCompactNumber(values.mega);
  const majorStr = formatJackpotMini(values.major);
  const minorStr = formatJackpotMini(values.minor);
  const miniStr = formatJackpotMini(values.mini);

  return (
    <div
      className="w-full px-2 pt-0.5 flex flex-col gap-1 shrink-0 relative z-10"
      dir="ltr"
      onClick={onSelectTier}
    >
      {/* GRAND Banner */}
      <div className="jp-grand rounded-md h-[48px] flex items-center justify-between gap-1.5 px-2.5 overflow-hidden relative">
        <div className="flex flex-col items-center justify-center shrink-0 w-[56px]">
          <AssetImage
            src={ASSETS.icons.jackpotGrand}
            alt="GRAND"
            className="h-[27px] w-auto object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)]"
          />
          <span className="font-display text-[10px] font-black leading-none tracking-wider text-gold-metallic -mt-0.5">
            GRAND
          </span>
        </div>
        <span
          className={`font-arcade ${getHeroFontClass(grandStr, 'grand')} leading-none font-black text-gold-metallic tracking-wide flex-1 text-center whitespace-nowrap`}
        >
          {grandStr}
        </span>
      </div>

      {/* MEGA Banner */}
      <div className="jp-mega rounded-md h-[35px] w-[86%] mx-auto flex items-center justify-between gap-1 px-2 overflow-hidden">
        <div className="flex flex-col items-center justify-center shrink-0 w-[48px]">
          <AssetImage
            src={ASSETS.icons.jackpotMega}
            alt="MEGA"
            className="h-[20px] w-auto object-contain"
          />
          <span className="font-display text-[8.5px] font-black leading-none tracking-wider text-gold-metallic -mt-0.5">
            MEGA
          </span>
        </div>
        <span
          className={`font-arcade ${getHeroFontClass(megaStr, 'mega')} leading-none font-black text-gold-metallic tracking-wide flex-1 text-center whitespace-nowrap`}
        >
          {megaStr}
        </span>
      </div>

      {/* MAJOR / MINOR / MINI row */}
      <div className="grid grid-cols-3 gap-1 w-full">
        <div className="jp-major rounded h-[32px] flex items-center justify-between gap-0.5 px-1.5 overflow-hidden">
          <div className="flex flex-col items-center shrink-0 leading-none">
            <AssetImage src={ASSETS.icons.jackpotMajor} alt="MAJOR" className="h-[17px] w-auto object-contain" />
            <span className="font-display text-[7px] font-black text-gold-metallic tracking-tight">MAJOR</span>
          </div>
          <span className="font-arcade text-[11px] font-extrabold text-amber-100 leading-none whitespace-nowrap">
            {majorStr}
          </span>
        </div>

        <div className="jp-minor rounded h-[32px] flex items-center justify-between gap-0.5 px-1.5 overflow-hidden">
          <div className="flex flex-col items-center shrink-0 leading-none">
            <AssetImage src={ASSETS.icons.jackpotMinor} alt="MINOR" className="h-[17px] w-auto object-contain" />
            <span className="font-display text-[7px] font-black text-gold-metallic tracking-tight">MINOR</span>
          </div>
          <span className="font-arcade text-[11px] font-extrabold text-amber-100 leading-none whitespace-nowrap">
            {minorStr}
          </span>
        </div>

        <div className="jp-mini rounded h-[32px] flex items-center justify-between gap-0.5 px-1.5 overflow-hidden">
          <div className="flex flex-col items-center shrink-0 leading-none">
            <AssetImage src={ASSETS.icons.jackpotMini} alt="MINI" className="h-[17px] w-auto object-contain" />
            <span className="font-display text-[7px] font-black text-gold-metallic tracking-tight">MINI</span>
          </div>
          <span className="font-arcade text-[11px] font-extrabold text-amber-100 leading-none whitespace-nowrap">
            {miniStr}
          </span>
        </div>
      </div>
    </div>
  );
}

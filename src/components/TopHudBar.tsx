import { ChevronLeft, Info, LayoutGrid, Volume2, VolumeX } from 'lucide-react';
import { ASSETS } from '../assets/assetManifest';
import { formatCompactNumber } from '../game_logic/rules';
import type { QuestProgress } from '../game_engine/engine';
import type { SupportedLanguage } from '../tomox_bridge';
import { AssetImage } from './SymbolImage';

interface TopHudBarProps {
  balance: number;
  sessionWin: number;
  quest: QuestProgress;
  lang: SupportedLanguage;
  soundEnabled: boolean;
  onBack: () => void;
  onOpenInfo: () => void;
  onOpenPayTable: () => void;
  onOpenMenu: () => void;
  onClaimQuest: () => void;
  onOpenVault: () => void;
  onOpenHistory: () => void;
  onToggleSound: () => void;
}

export function TopHudBar({
  balance,
  sessionWin,
  quest,
  lang,
  soundEnabled,
  onBack,
  onOpenInfo,
  onOpenPayTable,
  onOpenMenu,
  onClaimQuest,
  onOpenVault,
  onOpenHistory,
  onToggleSound,
}: TopHudBarProps) {
  const questPct = Math.min(100, Math.round((quest.spinsCompleted / Math.max(1, quest.targetSpins)) * 100));
  const questReady = quest.spinsCompleted >= quest.targetSpins;

  return (
    <div className="w-full shrink-0 z-20">
      {/* Main Purple Top Utility Bar matching reference video */}
      <div className="top-purple-bar flex items-center justify-between gap-2 px-2 py-1.5 h-[44px]" dir="ltr">
        <button
          type="button"
          onClick={onBack}
          aria-label={lang === 'ar' ? 'شاشة البداية' : 'Back to title'}
          className="w-8 h-8 rounded-full bg-gradient-to-b from-purple-400/70 to-purple-800 border border-purple-200/70 flex items-center justify-center text-white shadow-md hover:brightness-110 active:scale-95 transition shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Quest progress bar with clipboard icon */}
        <button
          type="button"
          onClick={onClaimQuest}
          aria-label={lang === 'ar' ? 'التقدم في المهمة' : 'Quest progress'}
          className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/35 border ${
            questReady ? 'border-amber-300 shadow-[0_0_10px_rgba(255,215,60,0.6)]' : 'border-purple-300/35'
          } min-w-0 flex-1 max-w-[162px] hover:brightness-110 transition`}
        >
          <AssetImage
            src={ASSETS.icons.questClipboard}
            alt="Quest"
            className="w-6 h-6 object-contain shrink-0 -ms-1"
          />
          <div className="flex flex-col flex-1 min-w-0">
            <div className="w-full h-2 rounded-full bg-[#1a0036] overflow-hidden border border-purple-400/40">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
                style={{ width: `${questPct}%` }}
              />
            </div>
            <span className="text-[10px] leading-tight text-amber-100 font-bold truncate text-center">
              {questReady
                ? lang === 'ar'
                  ? 'استلم +2,500'
                  : 'Claim +2,500'
                : lang === 'ar'
                ? `التقدم في المهمة (${quest.spinsCompleted}/${quest.targetSpins})`
                : `Quest (${quest.spinsCompleted}/${quest.targetSpins})`}
            </span>
          </div>
        </button>

        {/* Quick action extracted icons matching reference */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenVault}
            aria-label={lang === 'ar' ? 'نقاط تجريبية مجانية' : 'Free demo points vault'}
            className="relative w-8 h-8 rounded-full bg-purple-950/70 border border-amber-300/60 flex items-center justify-center hover:brightness-115 active:scale-95 transition"
          >
            <AssetImage src={ASSETS.icons.bonusVault} alt="Vault" className="w-6 h-6 object-contain" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? (lang === 'ar' ? 'كتم الصوت' : 'Mute sound') : lang === 'ar' ? 'تشغيل الصوت' : 'Unmute sound'}
            className="w-8 h-8 rounded-full bg-purple-950/70 border border-purple-300/50 flex items-center justify-center text-amber-200 hover:brightness-115 active:scale-95 transition"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-70" />}
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            aria-label={lang === 'ar' ? 'سجل الجولات' : 'Round history'}
            className="w-8 h-8 rounded-full bg-purple-950/70 border border-amber-300/70 flex items-center justify-center overflow-hidden hover:brightness-115 active:scale-95 transition"
          >
            <AssetImage src={ASSETS.icons.trophyIcon} alt="History" className="w-7 h-7 object-cover" />
          </button>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={lang === 'ar' ? 'القائمة والإعدادات' : 'Menu and settings'}
            className="w-8 h-8 rounded-full bg-gradient-to-b from-purple-400/70 to-purple-800 border border-purple-200/70 flex items-center justify-center text-white shadow-md hover:brightness-110 active:scale-95 transition"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Balance & Session Win Sub-Bar matching reference */}
      <div
        className="mx-2 mt-1 mb-0.5 flex items-center justify-between px-3 py-1 rounded-full border border-purple-300/50 shadow-md"
        style={{
          background: 'linear-gradient(180deg, #5d0eb3 0%, #2b005a 55%, #1d003d 100%)',
        }}
        dir="ltr"
      >
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <AssetImage src={ASSETS.symbols.scatter} alt="Points" className="w-5 h-5 object-contain shrink-0" />
          <div className="flex flex-col leading-none min-w-0">
            <span className="text-[9px] text-purple-200/90 font-semibold whitespace-nowrap">
              {lang === 'ar' ? 'الرصيد' : 'Balance'}
            </span>
            <span
              data-testid="balance-value"
              className="font-arcade text-[13px] font-extrabold text-white tracking-wide truncate"
            >
              {formatCompactNumber(balance)}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenInfo}
            aria-label={lang === 'ar' ? 'شرح اللعبة وجدول المكافآت' : 'Game rules and pay table'}
            className="ms-auto me-2 w-5 h-5 rounded-full border border-purple-200/80 text-purple-100 flex items-center justify-center hover:bg-white/15 active:scale-90 transition shrink-0"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="w-[1px] h-6 bg-purple-300/35 mx-1 shrink-0" />

        <button
          type="button"
          onClick={onOpenPayTable}
          aria-label={lang === 'ar' ? 'أرباح الجلسة وجدول المكافآت' : 'Session wins and pay table'}
          className="flex items-center gap-1.5 flex-1 min-w-0 ps-2 hover:brightness-110 transition"
        >
          <AssetImage src={ASSETS.symbols.scatter} alt="Wins" className="w-5 h-5 object-contain shrink-0" />
          <div className="flex flex-col items-start leading-none min-w-0">
            <span className="text-[9px] text-purple-200/90 font-semibold whitespace-nowrap">
              {lang === 'ar' ? 'أرباح اليوم' : 'Session Win'}
            </span>
            <span
              data-testid="session-win-value"
              className="font-arcade text-[13px] font-extrabold text-amber-200 tracking-wide truncate"
            >
              {formatCompactNumber(sessionWin)}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}

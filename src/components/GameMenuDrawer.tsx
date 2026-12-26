import {
  BookOpen,
  History,
  Languages,
  RefreshCw,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatCompactNumber } from '../game_logic/rules';
import type { RoundHistoryEntry } from '../game_engine/engine';
import type { SupportedLanguage, TomoxUserProfile } from '../tomox_bridge';
import type { InfoPageIndex } from '../screens/InfoCarouselScreen';

export type DrawerTab = 'menu' | 'history' | 'bridge';

interface GameMenuDrawerProps {
  open: boolean;
  tab: DrawerTab;
  lang: SupportedLanguage;
  soundEnabled: boolean;
  profile: TomoxUserProfile | null;
  adapterMode: 'standalone_demo' | 'tomox_host';
  history: RoundHistoryEntry[];
  onClose: () => void;
  onChangeTab: (tab: DrawerTab) => void;
  onOpenInfoPage: (page: InfoPageIndex) => void;
  onToggleSound: () => void;
  onToggleLang: () => void;
  onRefillDemoPoints: () => void;
  onRefreshBridgeBalance: () => void;
  onClearHistory: () => void;
}

export function GameMenuDrawer({
  open,
  tab,
  lang,
  soundEnabled,
  profile,
  adapterMode,
  history,
  onClose,
  onChangeTab,
  onOpenInfoPage,
  onToggleSound,
  onToggleLang,
  onRefillDemoPoints,
  onRefreshBridgeBalance,
  onClearHistory,
}: GameMenuDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-50 bg-black/65 flex flex-col justify-end animate-fade-in"
      data-testid="menu-drawer"
    >
      <div
        className="w-full max-h-[82%] rounded-t-2xl border-t-2 border-amber-300/80 flex flex-col overflow-hidden shadow-2xl"
        style={{
          background: 'linear-gradient(180deg, #2d005e 0%, #15002e 100%)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-purple-300/20">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'menu', label: lang === 'ar' ? 'القائمة' : 'Menu' },
                { id: 'history', label: lang === 'ar' ? 'السجل' : 'History' },
                { id: 'bridge', label: 'TOMOX' },
              ] as Array<{ id: DrawerTab; label: string }>
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`px-3 py-1 rounded-md text-[12px] font-bold transition cursor-pointer ${
                  tab === item.id
                    ? 'bg-amber-400 text-[#1d003d]'
                    : 'bg-white/10 text-purple-100 hover:bg-white/20'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق القائمة' : 'Close menu'}
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto gf-scroll p-4 space-y-3">
          {tab === 'menu' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-purple-900/60 border border-purple-300/35 text-[13px] font-bold text-white hover:bg-purple-800/70 cursor-pointer"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4" />}
                  <span>{soundEnabled ? (lang === 'ar' ? 'الصوت: يعمل' : 'Sound: On') : lang === 'ar' ? 'الصوت: صامت' : 'Sound: Off'}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleLang}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-purple-900/60 border border-purple-300/35 text-[13px] font-bold text-white hover:bg-purple-800/70 cursor-pointer"
                >
                  <Languages className="w-4 h-4 text-amber-300" />
                  <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-amber-200/90 px-1">
                  {lang === 'ar' ? 'صفحات الشرح وجدول المكافآت' : 'Info & Pay Table'}
                </div>
                {[
                  { page: 0 as InfoPageIndex, title: 'Golden Fortune' },
                  { page: 1 as InfoPageIndex, title: 'Fortune Link' },
                  { page: 2 as InfoPageIndex, title: 'Lucky Zoom - Free Games' },
                  { page: 3 as InfoPageIndex, title: 'Jackpot Feature' },
                  { page: 4 as InfoPageIndex, title: 'Pay Table' },
                ].map((link) => (
                  <button
                    key={link.page}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenInfoPage(link.page);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-black/30 border border-purple-300/25 text-white text-[13px] font-bold hover:border-amber-300/60 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-amber-300" />
                      {link.title}
                    </span>
                    <span className="text-amber-200 text-[11px]">
                      {lang === 'ar' ? 'عرض' : 'Open'}
                    </span>
                  </button>
                ))}
              </div>

              {adapterMode === 'standalone_demo' && (
                <button
                  type="button"
                  onClick={onRefillDemoPoints}
                  className="btn-gloss-green w-full py-2.5 rounded-lg font-bold text-[14px] text-white cursor-pointer"
                >
                  {lang === 'ar'
                    ? 'إعادة شحن النقاط التجريبية المجانية (50,000,000)'
                    : 'Refill Free Demo Points (50,000,000)'}
                </button>
              )}
            </>
          )}

          {tab === 'history' && (
            <>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[12px] font-bold text-amber-200">
                  <History className="w-4 h-4" />
                  {lang === 'ar' ? 'سجل آخر الجولات' : 'Recent Rounds'}
                </span>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="text-[11px] text-purple-200/80 hover:text-white underline cursor-pointer"
                  >
                    {lang === 'ar' ? 'مسح السجل' : 'Clear'}
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="py-10 text-center text-[13px] text-purple-200/70">
                  {lang === 'ar' ? 'لا توجد جولات مسجّلة بعد — اضغط SPIN للبدء.' : 'No rounds yet — press SPIN to play.'}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {history.map((entry) => (
                    <div
                      key={entry.roundId}
                      className="rounded-lg bg-black/35 border border-purple-300/20 px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[12px] font-bold text-white truncate">
                          {lang === 'ar' ? entry.summaryAr : entry.summaryEn}
                        </div>
                        <div className="text-[10px] text-purple-200/70 font-arcade">
                          {entry.isFreeSpin
                            ? lang === 'ar'
                              ? 'لفة مجانية'
                              : 'FREE'
                            : `${lang === 'ar' ? 'الجولة:' : 'Play:'} ${formatCompactNumber(entry.playAmount)}`}
                        </div>
                      </div>
                      <span
                        className={`font-arcade text-[13px] font-black shrink-0 ${
                          entry.winAmount > 0 ? 'text-amber-300' : 'text-purple-300/60'
                        }`}
                      >
                        {entry.winAmount > 0 ? `+${formatCompactNumber(entry.winAmount)}` : '0'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'bridge' && (
            <div className="space-y-3 text-[12px] text-purple-100">
              <div className="rounded-lg bg-black/35 border border-amber-300/40 p-3 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-[13px]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>TOMOX_GAME_BRIDGE</span>
                </div>
                <p className="text-[11px] text-purple-100/85 leading-relaxed">
                  {lang === 'ar'
                    ? 'تعمل اللعبة الآن بوضع تجريبي مستقل بنقاط ترفيهية مجانية فقط. لا يُعدّل رصيد TOMOX CHAT مباشرة من اللعبة دون تحقق الخادم.'
                    : 'Running in independent standalone demo mode using free virtual points only. Real TOMOX CHAT balances require host verification.'}
                </p>
              </div>

              <div className="rounded-lg bg-black/30 border border-purple-300/20 p-3 space-y-1.5 font-arcade text-[11.5px]">
                <div className="flex justify-between">
                  <span className="text-purple-200/80">Adapter:</span>
                  <span className="text-amber-200 font-bold">{adapterMode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200/80">User ID:</span>
                  <span className="text-white">{profile?.userId ?? '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200/80">User Name:</span>
                  <span className="text-white">{profile?.userName ?? '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200/80">Language:</span>
                  <span className="text-white">{lang.toUpperCase()}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onRefreshBridgeBalance}
                className="btn-gloss-blue w-full py-2 rounded-lg text-[13px] font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>
                  {lang === 'ar' ? 'طلب تحديث الرصيد عبر الجسر' : 'Request Balance Refresh via Bridge'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

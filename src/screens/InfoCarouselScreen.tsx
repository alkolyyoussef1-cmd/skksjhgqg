import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ASSETS } from '../assets/assetManifest';
import { PAY_TABLE_HIGH_TO_LOW, SYMBOLS } from '../game_logic/symbols';
import type { SupportedLanguage } from '../tomox_bridge';
import { AssetImage } from '../components/SymbolImage';

export type InfoPageIndex = 0 | 1 | 2 | 3 | 4;

interface InfoCarouselScreenProps {
  pageIndex: InfoPageIndex;
  lang: SupportedLanguage;
  onChangePage: (page: InfoPageIndex) => void;
  onReturn: () => void;
}

export function InfoCarouselScreen({
  pageIndex,
  lang,
  onChangePage,
  onReturn,
}: InfoCarouselScreenProps) {
  const prevPage = () => onChangePage((((pageIndex - 1) + 5) % 5) as InfoPageIndex);
  const nextPage = () => onChangePage(((pageIndex + 1) % 5) as InfoPageIndex);

  const pageTitles = [
    'Golden Fortune',
    'Fortune Link',
    'Lucky Zoom-Free Games',
    'Jackpot Feature',
    'Pay Table',
  ];

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col overflow-hidden animate-fade-in"
      data-testid="info-carousel-screen"
    >
      {/* Purple velvet curtains backdrop matching all 5 reference info pages */}
      <AssetImage
        src={ASSETS.backgrounds.purpleCurtains}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, rgba(16,0,38,0.45) 0%, rgba(22,0,50,0.82) 32%, rgba(16,0,38,0.92) 100%)',
        }}
      />

      {/* Title Banner */}
      <div className="relative z-10 pt-5 pb-3 px-4 text-center shrink-0">
        <h2 className="font-display text-[26px] font-black text-gold-title tracking-wide leading-tight">
          {pageTitles[pageIndex]}
        </h2>
        <div className="flex items-center justify-center gap-1.5 mt-2">
          {pageTitles.map((title, idx) => (
            <button
              key={title}
              type="button"
              onClick={() => onChangePage(idx as InfoPageIndex)}
              aria-label={title}
              className={`h-1.5 rounded-full transition-all ${
                idx === pageIndex ? 'w-6 bg-amber-300' : 'w-2 bg-purple-300/45 hover:bg-purple-200/70'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Scrollable Page Content */}
      <div className="relative z-10 flex-1 overflow-y-auto gf-scroll px-3.5 py-2 border-y border-purple-300/25 bg-[#120028]/55">
        {pageIndex === 0 && (
          <div className="flex flex-col gap-3 text-[13.5px] leading-relaxed text-purple-50 font-semibold py-2">
            <p className="flex items-center gap-1.5 flex-wrap">
              <span>1.</span>
              <span>{lang === 'ar' ? 'جمع 6 أو أكثر من' : 'Collect 6 or more'}</span>
              <AssetImage src={ASSETS.symbols.ingot} alt="Ingot" className="w-6 h-6 object-contain inline" />
              <span>{lang === 'ar' ? 'يُفعّل ميزة' : 'to trigger'}</span>
              <strong className="text-amber-300">Fortune Link.</strong>
            </p>
            <p className="flex items-center gap-1.5 flex-wrap">
              <span>2.</span>
              <span>{lang === 'ar' ? 'ظهور 3 رموز' : '3 or more'}</span>
              <AssetImage src={ASSETS.symbols.scatter} alt="Coin" className="w-6 h-6 object-contain inline" />
              <span>{lang === 'ar' ? 'أو أكثر على بكرات متجاورة يُفعّل' : 'on adjacent reels trigger'}</span>
              <strong className="text-amber-300">Lucky Zoom-Free Games.</strong>
            </p>
            <p className="flex items-center gap-1.5 flex-wrap">
              <span>3.</span>
              <span>{lang === 'ar' ? 'عند ظهور رمز' : 'When'}</span>
              <AssetImage src={ASSETS.symbols.envelope} alt="Envelope" className="w-6 h-6 object-contain inline" />
              <span>{lang === 'ar' ? 'في أي مكان، قد يُفعّل' : 'appears anywhere, it may trigger'}</span>
              <strong className="text-amber-300">Jackpot Feature.</strong>
            </p>
            <p className="flex items-center gap-1.5 flex-wrap">
              <span>4.</span>
              <span>{lang === 'ar' ? 'يمكن لرمز التنين' : 'Dragon Wild'}</span>
              <AssetImage src={ASSETS.symbols.wild} alt="Wild" className="w-6 h-6 object-contain inline" />
              <span>{lang === 'ar' ? 'أن يحل محل أي رمز باستثناء:' : 'substitutes for all symbols except:'}</span>
              <AssetImage src={ASSETS.symbols.ingot} alt="Ingot" className="w-5 h-5 object-contain inline" />
              <AssetImage src={ASSETS.symbols.scatter} alt="Coin" className="w-5 h-5 object-contain inline" />
              <AssetImage src={ASSETS.symbols.envelope} alt="Envelope" className="w-5 h-5 object-contain inline" />
            </p>
            <p className="pt-1 text-amber-200 font-bold">
              5. {lang === 'ar' ? '243 طريقة للفوز — بدون خطوط دفع ثابتة!' : '243 ways to win — no fixed paylines!'}
            </p>
          </div>
        )}

        {pageIndex === 1 && (
          <div className="flex flex-col gap-3 text-[13px] leading-relaxed text-purple-50 font-semibold py-2">
            <p className="flex items-center gap-1.5 flex-wrap">
              <span>1.</span>
              <span>{lang === 'ar' ? '6 أو أكثر من' : '6 or more'}</span>
              <AssetImage src={ASSETS.symbols.ingot} alt="Ingot" className="w-6 h-6 object-contain" />
              <span>{lang === 'ar' ? 'تفعّل ميزة' : 'trigger'}</span>
              <strong className="text-amber-300">Fortune Link.</strong>
            </p>
            <p className="flex items-center gap-1.5 flex-wrap">
              <span>2.</span>
              <span>{lang === 'ar' ? 'عند بدء الميزة، تتحول جميع رموز' : 'When started, all'}</span>
              <AssetImage src={ASSETS.symbols.ingot} alt="Ingot" className="w-5 h-5 object-contain" />
              <span>{lang === 'ar' ? 'إلى' : 'transform into'}</span>
              <AssetImage src={ASSETS.symbols.goldBowl} alt="Bowl" className="w-5 h-5 object-contain" />
            </p>
            <p>
              3.{' '}
              {lang === 'ar'
                ? 'تحتوي اللوحة على ثلاث صفوف مفتوحة وثلاث صفوف مغلقة؛ جمع المزيد من السبائك الذهبية يفتح صفوفاً إضافية.'
                : 'The board has 3 unlocked rows and 3 locked rows; collecting more golden ingots unlocks extra rows.'}
            </p>
            <p className="flex items-center gap-1.5 flex-wrap">
              <span>4.</span>
              <span>
                {lang === 'ar'
                  ? 'أثناء الميزة، كل سبيكة ذهبية تحمل قيمة من إجمالي جولتك × مضاعفات مختلفة، ورمز Caishen يجمع قيمة جميع السبائك.'
                  : 'During the feature, each golden ingot carries a play multiplier value, and Caishen collects all values on screen.'}
              </span>
            </p>
            <p>
              5.{' '}
              {lang === 'ar'
                ? 'ظهور أي رمز مكافأة جديد يعيد عدد اللفات المتبقية إلى 3.'
                : 'Landing any new bonus symbol resets remaining respins to 3.'}
            </p>
            <p>
              6.{' '}
              {lang === 'ar'
                ? 'عند انتهاء الميزة، يتم منح جميع النقاط الترفيهية المجمّعة على البكرات.'
                : 'When finished, all collected virtual points are awarded.'}
            </p>
          </div>
        )}

        {pageIndex === 2 && (
          <div className="flex flex-col gap-3 text-[13.5px] leading-relaxed text-purple-50 font-semibold py-2">
            <p className="flex items-center gap-1.5 flex-wrap">
              <span>1.</span>
              <span>{lang === 'ar' ? 'بدءاً من البكرة اليسرى، ظهور 3 أو أكثر من' : 'Starting from reel 1, 3 or more'}</span>
              <AssetImage src={ASSETS.symbols.scatter} alt="Coin" className="w-6 h-6 object-contain" />
              <span>{lang === 'ar' ? 'المتجاورة يُفعّل ميزة الألعاب المجانية.' : 'adjacent coins trigger Free Games.'}</span>
            </p>
            <p>
              2.{' '}
              {lang === 'ar'
                ? 'قبل بدء الميزة، يمكنك اختيار نوع الألعاب المجانية بعدد لفات ومضاعفات مختلفة، حتى 25 لفة مجانية.'
                : 'Before starting, choose your volatility option with different spins and multipliers, up to 25 Free Games.'}
            </p>
            <p className="flex items-center gap-1.5 flex-wrap">
              <span>3.</span>
              <span>{lang === 'ar' ? 'خلال الألعاب المجانية، أي فوز يحتوي على' : 'During Free Games, any win with'}</span>
              <AssetImage src={ASSETS.symbols.wild} alt="Wild" className="w-6 h-6 object-contain" />
              <span>{lang === 'ar' ? 'يُضرب في مضاعف التنين العشوائي.' : 'is boosted by a random Wild multiplier.'}</span>
            </p>
            <p className="flex items-center gap-1.5 flex-wrap">
              <span>4.</span>
              <span>{lang === 'ar' ? 'الألعاب المجانية لا تخصم من رصيدك وتمنح نقاطاً إضافية.' : 'Free Games cost 0 points from your balance.'}</span>
            </p>
          </div>
        )}

        {pageIndex === 3 && (
          <div className="flex flex-col gap-3.5 text-[13.5px] leading-relaxed text-purple-50 font-semibold py-2">
            <p className="flex items-center gap-1.5 flex-wrap">
              <span>1.</span>
              <span>{lang === 'ar' ? 'عند ظهور رمز' : 'Whenever'}</span>
              <AssetImage src={ASSETS.symbols.envelope} alt="Envelope" className="w-6 h-6 object-contain" />
              <span>{lang === 'ar' ? 'في أي مكان، قد يتم تفعيل' : 'lands anywhere, it may trigger'}</span>
              <strong className="text-amber-300">Jackpot Feature.</strong>
            </p>
            <p className="flex items-center gap-1.5 flex-wrap">
              <span>2.</span>
              <span>{lang === 'ar' ? 'في لعبة الجائزة الكبرى هناك 15 بطاقة' : 'In the Jackpot game, there are 15'}</span>
              <AssetImage src={ASSETS.symbols.envelope} alt="Envelope" className="w-5 h-5 object-contain" />
              <span>
                {lang === 'ar'
                  ? 'اكشف البطاقات واحدة تلو الأخرى؛ كل بطاقة تتحول إلى أحد الرموز الخمسة، وعند تطابق 3 بطاقات تربح الجائزة المقابلة.'
                  : 'cards. Reveal them one by one to match 3 icons and win the corresponding tier!'}
              </span>
            </p>

            {/* Tier emblem preview row */}
            <div className="grid grid-cols-5 gap-1.5 pt-2" dir="ltr">
              {[
                { label: 'GRAND', img: ASSETS.icons.jackpotGrand, cls: 'jp-grand' },
                { label: 'MEGA', img: ASSETS.icons.jackpotMega, cls: 'jp-mega' },
                { label: 'MAJOR', img: ASSETS.icons.jackpotMajor, cls: 'jp-major' },
                { label: 'MINOR', img: ASSETS.icons.jackpotMinor, cls: 'jp-minor' },
                { label: 'MINI', img: ASSETS.icons.jackpotMini, cls: 'jp-mini' },
              ].map((t) => (
                <div key={t.label} className={`${t.cls} rounded-md p-1.5 flex flex-col items-center gap-1`}>
                  <AssetImage src={t.img} alt={t.label} className="w-7 h-7 object-contain" />
                  <span className="font-display text-[8px] font-black text-amber-200">{t.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {pageIndex === 4 && (
          <div className="flex flex-col gap-2.5 pb-3">
            {/* Special Symbols top 2 cards matching Pay Table frame */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-purple-400/50 bg-[#2c0060]/80 p-2 flex items-center gap-2">
                <AssetImage src={ASSETS.symbols.wild} alt="Wild" className="w-11 h-11 object-contain shrink-0" />
                <div className="text-[10px] leading-snug text-purple-100">
                  <div className="text-amber-300 font-bold mb-0.5">
                    {lang === 'ar' ? 'يستبدل أي رمز عدا:' : 'Substitutes except:'}
                  </div>
                  <div className="flex items-center gap-1">
                    <AssetImage src={ASSETS.symbols.envelope} alt="" className="w-4 h-4 object-contain" />
                    <AssetImage src={ASSETS.symbols.ingot} alt="" className="w-4 h-4 object-contain" />
                    <AssetImage src={ASSETS.symbols.scatter} alt="" className="w-4 h-4 object-contain" />
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-purple-400/50 bg-[#2c0060]/80 p-2 flex items-center gap-2">
                <AssetImage src={ASSETS.symbols.scatter} alt="Scatter" className="w-11 h-11 object-contain shrink-0" />
                <div className="text-[10px] leading-tight text-purple-100 font-arcade" dir="ltr">
                  <div className="text-amber-300 font-bold mb-0.5">
                    {lang === 'ar' ? 'يدفع في أي موضع' : 'Pays anywhere'}
                  </div>
                  <div>5 : 25× Play</div>
                  <div>4 : 2× Play</div>
                  <div>3 : 2× Play</div>
                </div>
              </div>
            </div>

            {/* 3x2 grid for Phoenix, Lion, Fish, Turtle, A, K (exact reference frame) */}
            <div className="grid grid-cols-3 gap-1.5" dir="ltr">
              {PAY_TABLE_HIGH_TO_LOW.slice(0, 6).map((symId) => {
                const sym = SYMBOLS[symId];
                return (
                  <div
                    key={symId}
                    className="rounded-lg border border-purple-400/45 bg-[#290059]/85 p-1.5 flex items-center gap-1.5"
                  >
                    <AssetImage src={sym.image} alt={sym.nameEn} className="w-11 h-11 object-contain shrink-0" />
                    <div className="font-arcade text-[10px] leading-[1.35] font-bold text-amber-100">
                      <div>5 : {sym.payouts[5]}</div>
                      <div>4 : {sym.payouts[4]}</div>
                      <div>3 : {sym.payouts[3]}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 4-column bottom row for Q, J, 10, 9 — zero orphans, exact reference match */}
            <div className="grid grid-cols-4 gap-1.5" dir="ltr">
              {PAY_TABLE_HIGH_TO_LOW.slice(6).map((symId) => {
                const sym = SYMBOLS[symId];
                return (
                  <div
                    key={symId}
                    className="rounded-lg border border-purple-400/45 bg-[#290059]/85 py-1.5 px-1 flex items-center justify-center gap-1"
                  >
                    <AssetImage src={sym.image} alt={sym.nameEn} className="w-8 h-8 object-contain shrink-0" />
                    <div className="font-arcade text-[9.5px] leading-[1.3] font-bold text-amber-100">
                      <div>5:{sym.payouts[5]}</div>
                      <div>4:{sym.payouts[4]}</div>
                      <div>3:{sym.payouts[3]}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Formula & Rules footer matching Pay Table bottom */}
            <div className="text-[11.5px] text-purple-100/95 leading-relaxed space-y-1.5 pt-2 border-t border-purple-400/25">
              <p>1. {lang === 'ar' ? '243 طريقة للفوز — بدون خطوط دفع ثابتة!' : '243 ways to win — no fixed paylines!'}</p>
              <p>
                2.{' '}
                {lang === 'ar'
                  ? 'تُحتسب النقاط عند ظهور رموز متطابقة على 3 بكرات متتالية أو أكثر من اليسار إلى اليمين.'
                  : 'Wins pay for matching symbols on 3 or more consecutive reels from left to right.'}
              </p>
              <p>
                3.{' '}
                {lang === 'ar'
                  ? 'فوز الرمز = عملات الأساس (10) × مضاعف الرمز × مضاعف الجولة.'
                  : 'Symbol Win = Base Coins (10) × Symbol Pay × Play Multiplier.'}
              </p>
              <p>
                4.{' '}
                {lang === 'ar'
                  ? 'إذا حدثت عدة مجموعات فوز في دورة واحدة، تُجمع جميعها.'
                  : 'All simultaneous winning ways in a single round are added together.'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation Bar matching reference video (<  RETURN To The Game  >) */}
      <div
        className="relative z-10 px-4 py-3.5 flex items-center justify-center gap-3 shrink-0"
        style={{
          background: 'linear-gradient(180deg, #52008f 0%, #240047 100%)',
          borderTop: '2px solid rgba(215, 130, 255, 0.55)',
        }}
        dir="ltr"
      >
        <button
          type="button"
          onClick={prevPage}
          aria-label={lang === 'ar' ? 'الصفحة السابقة' : 'Previous page'}
          className="btn-gloss-blue w-[56px] h-[44px] rounded-lg flex items-center justify-center text-white cursor-pointer"
        >
          <ChevronLeft className="w-7 h-7 stroke-[3]" />
        </button>

        <button
          type="button"
          onClick={onReturn}
          data-testid="return-to-game-btn"
          className="btn-gloss-blue flex-1 max-w-[180px] h-[46px] rounded-lg flex flex-col items-center justify-center leading-none text-white cursor-pointer"
        >
          <span className="font-arcade text-[18px] font-black tracking-wide">RETURN</span>
          <span className="font-arcade text-[9.5px] font-bold opacity-95 mt-0.5">
            {lang === 'ar' ? 'العودة إلى اللعبة' : 'To The Game'}
          </span>
        </button>

        <button
          type="button"
          onClick={nextPage}
          aria-label={lang === 'ar' ? 'الصفحة التالية' : 'Next page'}
          className="btn-gloss-blue w-[56px] h-[44px] rounded-lg flex items-center justify-center text-white cursor-pointer"
        >
          <ChevronRight className="w-7 h-7 stroke-[3]" />
        </button>
      </div>
    </div>
  );
}

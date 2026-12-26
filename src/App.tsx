import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ASSETS } from './assets/assetManifest';
import { CoinBurst } from './animations/CoinBurst';
import { WinBanner } from './animations/WinBanner';
import {
  FortuneLinkOverlay,
  FreeGamesPickerOverlay,
  JackpotPickOverlay,
} from './components/BonusOverlays';
import { ControlDeck } from './components/ControlDeck';
import { GameMenuDrawer, type DrawerTab } from './components/GameMenuDrawer';
import { JackpotBanners } from './components/JackpotBanners';
import { ReelGrid } from './components/ReelGrid';
import { AssetImage } from './components/SymbolImage';
import { TopHudBar } from './components/TopHudBar';
import { soundEngine } from './game_engine/audio';
import { gameEngine, type QuestProgress, type RoundHistoryEntry } from './game_engine/engine';
import { secureRng } from './game_engine/rng';
import {
  computeJackpotValues,
  createFortuneLinkState,
  createJackpotPickDeck,
  PLAY_LEVELS,
  type FortuneLinkState,
  type FreeGameOption,
  type GridPosition,
  type JackpotEnvelopeCard,
  type JackpotTier,
  type SpinEvaluation,
} from './game_logic/rules';
import type { SymbolId } from './game_logic/symbols';
import { InfoCarouselScreen, type InfoPageIndex } from './screens/InfoCarouselScreen';
import { SplashScreen } from './screens/SplashScreen';
import { WelcomeOverlay } from './screens/WelcomeOverlay';
import {
  TOMOX_GAME_BRIDGE,
  type SupportedLanguage,
  type TomoxUserProfile,
} from './tomox_bridge';

type ScreenState = 'splash' | 'welcome' | 'playing';
type ActiveBonus =
  | { type: 'none' }
  | { type: 'free_picker' }
  | { type: 'fortune_link'; state: FortuneLinkState }
  | { type: 'jackpot_pick'; deck: JackpotEnvelopeCard[] };

const SPIN_REEL_STOP_DELAYS = [420, 620, 820, 1020, 1220];

export default function App() {
  const autostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [screen, setScreen] = useState<ScreenState>(autostart ? 'playing' : 'splash');
  const [lang, setLang] = useState<SupportedLanguage>('ar');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [profile, setProfile] = useState<TomoxUserProfile | null>(null);
  const [balance, setBalance] = useState<number>(50_000_000);
  const [sessionWin, setSessionWin] = useState<number>(0);

  const [playIdx, setPlayIdx] = useState<number>(0); // Default 500 matching reference video & starting tier
  const playAmount = PLAY_LEVELS[playIdx];

  const [grid, setGrid] = useState<SymbolId[][]>(() => gameEngine.getInitialGrid());
  const [spinningReels, setSpinningReels] = useState<boolean[]>([false, false, false, false, false]);
  const [stoppedTick, setStoppedTick] = useState<number[]>([0, 0, 0, 0, 0]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isAutoSpin, setIsAutoSpin] = useState(false);

  const [lastWin, setLastWin] = useState<number>(0);
  const [winPositions, setWinPositions] = useState<GridPosition[]>([]);
  const [highlightWins, setHighlightWins] = useState(false);
  const [statusBanner, setStatusBanner] = useState("LET'S SPIN!");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [showWinBanner, setShowWinBanner] = useState(false);
  const [winBannerTier, setWinBannerTier] = useState<SpinEvaluation['winTier']>('none');
  const [coinBurstKey, setCoinBurstKey] = useState(0);
  const [coinBurstActive, setCoinBurstActive] = useState(false);

  const [infoOpen, setInfoOpen] = useState(false);
  const [infoPage, setInfoPage] = useState<InfoPageIndex>(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuTab, setMenuTab] = useState<DrawerTab>('menu');

  const [history, setHistory] = useState<RoundHistoryEntry[]>(() => gameEngine.getHistory());
  const [quest, setQuest] = useState<QuestProgress>(() => gameEngine.getQuestProgress());

  const [activeBonus, setActiveBonus] = useState<ActiveBonus>({ type: 'none' });
  const [freeSpinsLeft, setFreeSpinsLeft] = useState(0);
  const [activeFreeOption, setActiveFreeOption] = useState<FreeGameOption | null>(null);

  const [jackpotTick, setJackpotTick] = useState(0);

  const timersRef = useRef<number[]>([]);
  const autoSpinTimerRef = useRef<number | null>(null);
  const pendingOutcomeRef = useRef<{
    finalGrid: SymbolId[][];
    evaluation: SpinEvaluation;
    balanceAfter: number;
  } | null>(null);

  const isFreeSpin = freeSpinsLeft > 0;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    const t = window.setTimeout(() => setToastMsg(null), 2600);
    timersRef.current.push(t);
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Mirror state to body[data-state] & document dir/lang
  useEffect(() => {
    document.body.dataset.state = screen;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [screen, lang]);

  // Hydrate initial profile, balance, language & settings from TOMOX_GAME_BRIDGE
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [p, bal, lng, settings] = await Promise.all([
          TOMOX_GAME_BRIDGE.getUserProfile(),
          TOMOX_GAME_BRIDGE.getPointsBalance(),
          TOMOX_GAME_BRIDGE.getLanguageSettings(),
          TOMOX_GAME_BRIDGE.getUserSettings(),
        ]);
        if (!active) return;
        setProfile(p);
        setBalance(bal.points);
        setLang(lng);
        setSoundEnabled(settings.soundEnabled);
        soundEngine.setEnabled(settings.soundEnabled);
        await TOMOX_GAME_BRIDGE.sendActivityLog({
          eventId: `start_${Date.now()}`,
          timestamp: Date.now(),
          type: 'session_start',
        });
      } catch {
        // Fallback safely without crashing UI
      }
    })();
    return () => {
      active = false;
      clearTimers();
      if (autoSpinTimerRef.current !== null) window.clearTimeout(autoSpinTimerRef.current);
    };
  }, [clearTimers]);

  // Gentle jackpot ticker increment matching reference live feel
  useEffect(() => {
    if (screen !== 'playing') return;
    const id = window.setInterval(() => {
      setJackpotTick((t) => t + 1);
    }, 2400);
    return () => window.clearInterval(id);
  }, [screen]);

  const jackpotValues = useMemo(
    () => computeJackpotValues(playAmount, jackpotTick),
    [playAmount, jackpotTick]
  );

  const finalizeSpinVisuals = useCallback(
    (finalGrid: SymbolId[][], evaluation: SpinEvaluation, balanceAfter: number) => {
      pendingOutcomeRef.current = null;
      setGrid(finalGrid);
      setSpinningReels([false, false, false, false, false]);
      setStoppedTick((prev) => prev.map((v) => v + 1));
      setIsSpinning(false);
      setBalance(balanceAfter);
      setHistory(gameEngine.getHistory());
      setQuest(gameEngine.getQuestProgress());

      if (evaluation.totalWin > 0) {
        setLastWin(evaluation.totalWin);
        setSessionWin((s) => s + evaluation.totalWin);
        setWinPositions(evaluation.winningPositions);
        setHighlightWins(true);

        if (evaluation.winTier === 'super' || evaluation.winTier === 'mega' || evaluation.winTier === 'big') {
          setStatusBanner(
            evaluation.winTier === 'super'
              ? 'SUPER WIN!'
              : evaluation.winTier === 'mega'
              ? 'MEGA WIN!'
              : 'BIG WIN!'
          );
          setWinBannerTier(evaluation.winTier);
          setShowWinBanner(true);
          setCoinBurstKey((k) => k + 1);
          setCoinBurstActive(true);
          soundEngine.playMegaWin();
          const hideCoins = window.setTimeout(() => setCoinBurstActive(false), 2100);
          const hideBanner = window.setTimeout(() => setShowWinBanner(false), 2600);
          timersRef.current.push(hideCoins, hideBanner);
        } else {
          setStatusBanner(lang === 'ar' ? 'WIN · مبروك!' : 'NICE WIN!');
          setCoinBurstKey((k) => k + 1);
          setCoinBurstActive(true);
          soundEngine.playSmallWin();
          const hideCoins = window.setTimeout(() => setCoinBurstActive(false), 1400);
          timersRef.current.push(hideCoins);
        }
      } else {
        setLastWin(0);
        setWinPositions([]);
        setHighlightWins(false);
        setStatusBanner(isFreeSpin ? 'FREE GAME!' : 'GOOD LUCK!');
      }

      // Trigger playable bonus features if landed!
      if (evaluation.triggeredJackpot && activeBonus.type === 'none') {
        soundEngine.playBonusTrigger();
        const t = window.setTimeout(() => {
          setIsAutoSpin(false);
          setActiveBonus({
            type: 'jackpot_pick',
            deck: createJackpotPickDeck(secureRng),
          });
        }, 700);
        timersRef.current.push(t);
        return;
      }

      if (evaluation.triggeredFortuneLink && activeBonus.type === 'none') {
        soundEngine.playBonusTrigger();
        const t = window.setTimeout(() => {
          setIsAutoSpin(false);
          setActiveBonus({
            type: 'fortune_link',
            state: createFortuneLinkState(evaluation.ingotPositions, playAmount, secureRng),
          });
        }, 700);
        timersRef.current.push(t);
        return;
      }

      if (evaluation.triggeredFreeGames && !isFreeSpin && activeBonus.type === 'none') {
        soundEngine.playBonusTrigger();
        const t = window.setTimeout(() => {
          setIsAutoSpin(false);
          setActiveBonus({ type: 'free_picker' });
        }, 700);
        timersRef.current.push(t);
        return;
      }

      if (isFreeSpin) {
        const remaining = freeSpinsLeft - 1;
        setFreeSpinsLeft(remaining);
        if (remaining === 0) {
          setActiveFreeOption(null);
          showToast(lang === 'ar' ? 'انتهت الألعاب المجانية!' : 'Free Games finished!');
        }
      }
    },
    [activeBonus.type, freeSpinsLeft, isFreeSpin, lang, playAmount, showToast]
  );

  const handleStopSpin = useCallback(() => {
    setIsAutoSpin(false);
    if (autoSpinTimerRef.current !== null) {
      window.clearTimeout(autoSpinTimerRef.current);
      autoSpinTimerRef.current = null;
    }
    if (isSpinning && pendingOutcomeRef.current) {
      clearTimers();
      const { finalGrid, evaluation, balanceAfter } = pendingOutcomeRef.current;
      finalizeSpinVisuals(finalGrid, evaluation, balanceAfter);
    }
  }, [clearTimers, finalizeSpinVisuals, isSpinning]);

  const handleSpin = useCallback(async () => {
    if (isSpinning || activeBonus.type !== 'none' || infoOpen || menuOpen) return;

    if (!isFreeSpin && balance < playAmount) {
      setIsAutoSpin(false);
      showToast(
        lang === 'ar'
          ? 'رصيد النقاط التجريبية غير كافٍ — اخفض قيمة الجولة أو أعد الشحن مجاناً.'
          : 'Not enough demo points — lower play or refill free points.'
      );
      return;
    }

    clearTimers();
    setShowWinBanner(false);
    setCoinBurstActive(false);
    setHighlightWins(false);
    setWinPositions([]);
    setLastWin(0);
    setIsSpinning(true);
    setStatusBanner(isFreeSpin ? 'FREE GAME!' : 'GOOD LUCK!');
    setSpinningReels([true, true, true, true, true]);
    soundEngine.playSpinLaunch();

    try {
      const outcome = await gameEngine.executeSpin({
        playAmount,
        isFreeSpin,
        wildMultipliers: activeFreeOption?.wildMultipliers,
      });

      const finalGrid = outcome.evaluation.grid;
      const balanceAfter = outcome.receipt.balanceAfter;

      // Immediately show debited balance while reels spin (authentic feel!)
      if (!isFreeSpin) {
        setBalance((b) => Math.max(0, b - playAmount));
      }

      pendingOutcomeRef.current = {
        finalGrid,
        evaluation: outcome.evaluation,
        balanceAfter,
      };

      // Staggered sequential reel stop matching reference video!
      SPIN_REEL_STOP_DELAYS.forEach((delay, reelIndex) => {
        const timerId = window.setTimeout(() => {
          soundEngine.playReelStop(reelIndex);
          setGrid((prev) => {
            const next = prev.map((col) => [...col]);
            next[reelIndex] = finalGrid[reelIndex];
            return next;
          });
          setSpinningReels((prev) => {
            const next = [...prev];
            next[reelIndex] = false;
            return next;
          });
          setStoppedTick((prev) => {
            const next = [...prev];
            next[reelIndex] += 1;
            return next;
          });

          if (reelIndex === SPIN_REEL_STOP_DELAYS.length - 1) {
            finalizeSpinVisuals(finalGrid, outcome.evaluation, balanceAfter);
          }
        }, delay);
        timersRef.current.push(timerId);
      });
    } catch (err) {
      setSpinningReels([false, false, false, false, false]);
      setIsSpinning(false);
      setIsAutoSpin(false);
      showToast(err instanceof Error ? err.message : lang === 'ar' ? 'تعذّر تنفيذ الدورة' : 'Spin failed');
    }
  }, [
    activeBonus.type,
    activeFreeOption?.wildMultipliers,
    balance,
    clearTimers,
    finalizeSpinVisuals,
    infoOpen,
    isFreeSpin,
    isSpinning,
    lang,
    menuOpen,
    playAmount,
    showToast,
  ]);

  // Auto-spin & Free-games automatic continuation loop
  useEffect(() => {
    if (screen !== 'playing' || isSpinning || activeBonus.type !== 'none' || infoOpen || menuOpen) {
      return;
    }
    if (isAutoSpin || isFreeSpin) {
      autoSpinTimerRef.current = window.setTimeout(() => {
        void handleSpin();
      }, showWinBanner ? 2200 : 850);
      return () => {
        if (autoSpinTimerRef.current !== null) window.clearTimeout(autoSpinTimerRef.current);
      };
    }
  }, [activeBonus.type, handleSpin, infoOpen, isAutoSpin, isFreeSpin, isSpinning, menuOpen, screen, showWinBanner]);

  const handleStartFromWelcome = useCallback(() => {
    soundEngine.playStart();
    setScreen('playing');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  // Keyboard shortcuts (Enter/Space to start or spin, Escape to close modals)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (infoOpen) setInfoOpen(false);
        else if (menuOpen) setMenuOpen(false);
        else if (showWinBanner) setShowWinBanner(false);
        return;
      }

      if (e.key === 'Enter' || e.key === ' ') {
        if (screen === 'welcome') {
          e.preventDefault();
          handleStartFromWelcome();
        } else if (screen === 'playing' && !infoOpen && !menuOpen && activeBonus.type === 'none') {
          if (document.activeElement?.getAttribute('data-testid') === 'spin-button') return;
          e.preventDefault();
          if (isSpinning) handleStopSpin();
          else void handleSpin();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeBonus.type, handleSpin, handleStartFromWelcome, handleStopSpin, infoOpen, isSpinning, menuOpen, screen, showWinBanner]);

  const handleSelectFreeOption = (option: FreeGameOption) => {
    setActiveFreeOption(option);
    setFreeSpinsLeft(option.spins);
    setActiveBonus({ type: 'none' });
    showToast(
      lang === 'ar'
        ? `بدأت ${option.labelAr}!`
        : `Started ${option.labelEn}!`
    );
  };

  const handleCompleteFortuneLink = async (award: number) => {
    setActiveBonus({ type: 'none' });
    const receipt = await gameEngine.settleBonusAward('fortune_link', award);
    if (receipt.accepted) {
      setBalance(receipt.balanceAfter);
      setSessionWin((s) => s + award);
      setLastWin(award);
      setHistory(gameEngine.getHistory());
      setWinBannerTier('super');
      setShowWinBanner(true);
      setCoinBurstKey((k) => k + 1);
      setCoinBurstActive(true);
      soundEngine.playMegaWin();
      timersRef.current.push(window.setTimeout(() => setCoinBurstActive(false), 2000));
      timersRef.current.push(window.setTimeout(() => setShowWinBanner(false), 2600));
    }
  };

  const handleCompleteJackpot = async (_tier: JackpotTier, award: number) => {
    setActiveBonus({ type: 'none' });
    const receipt = await gameEngine.settleBonusAward('jackpot', award);
    if (receipt.accepted) {
      setBalance(receipt.balanceAfter);
      setSessionWin((s) => s + award);
      setLastWin(award);
      setHistory(gameEngine.getHistory());
      setWinBannerTier('super');
      setShowWinBanner(true);
      setCoinBurstKey((k) => k + 1);
      setCoinBurstActive(true);
      soundEngine.playMegaWin();
      timersRef.current.push(window.setTimeout(() => setCoinBurstActive(false), 2200));
      timersRef.current.push(window.setTimeout(() => setShowWinBanner(false), 2800));
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
    if (next) soundEngine.playClick();
    void TOMOX_GAME_BRIDGE.updateUserSettings({ soundEnabled: next });
  };

  const handleToggleLang = () => {
    const next: SupportedLanguage = lang === 'ar' ? 'en' : 'ar';
    setLang(next);
    soundEngine.playClick();
    void TOMOX_GAME_BRIDGE.updateLanguage(next);
    void TOMOX_GAME_BRIDGE.getUserProfile().then(setProfile);
  };

  const handleRefillDemo = async () => {
    soundEngine.playStart();
    const res = await TOMOX_GAME_BRIDGE.refillDemoPoints(50_000_000);
    setBalance(res.points);
    showToast(
      lang === 'ar'
        ? 'تمت إعادة شحن 50,000,000 نقطة ترفيهية مجانية!'
        : 'Refilled 50,000,000 free demo points!'
    );
  };

  const handleClaimQuest = async () => {
    const bonus = gameEngine.claimQuestReward();
    if (bonus <= 0) {
      showToast(
        lang === 'ar'
          ? `أكمل ${quest.targetSpins} جولة للحصول على مكافأة +2,500 نقطة مجانية`
          : `Complete ${quest.targetSpins} spins for +2,500 free points`
      );
      return;
    }
    const receipt = await gameEngine.settleBonusAward('fortune_link', bonus);
    if (receipt.accepted) {
      setBalance(receipt.balanceAfter);
      setQuest(gameEngine.getQuestProgress());
      setCoinBurstKey((k) => k + 1);
      setCoinBurstActive(true);
      soundEngine.playMegaWin();
      showToast(lang === 'ar' ? 'تم استلام مكافأة المهمة +2,500!' : 'Quest reward claimed +2,500!');
      timersRef.current.push(window.setTimeout(() => setCoinBurstActive(false), 1600));
    }
  };

  return (
    <div className="relative w-full h-[100dvh] flex items-center justify-center overflow-hidden bg-[#100024]">
      {/* Desktop Atmospheric Purple Velvet Theater Backdrop */}
      <AssetImage
        src={ASSETS.backgrounds.purpleCurtains}
        alt=""
        className="hidden sm:block absolute inset-0 w-full h-full object-cover scale-105 opacity-45 blur-[2px]"
      />
      <div
        className="hidden sm:block absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(60, 0, 120, 0.15) 0%, rgba(10, 0, 24, 0.92) 72%)',
        }}
      />

      {/* Main Portrait Game Shell (Full-bleed on Mobile, Tightly Proportioned Frame on Desktop) */}
      <main
        className="relative w-full h-[100dvh] max-w-[430px] sm:w-[408px] sm:h-[min(760px,96dvh)] sm:rounded-[26px] sm:border-[3px] sm:border-[#d4a02c]/85 sm:shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_50px_rgba(145,45,255,0.3)] overflow-hidden flex flex-col justify-between"
        style={{ backgroundColor: '#1d003d' }}
      >
        {screen === 'splash' ? (
          <SplashScreen lang={lang} onComplete={() => setScreen('welcome')} />
        ) : (
          <>
            {/* Ambient Golden Temple Backdrop behind Jackpot Banners */}
            <div className="absolute inset-x-0 top-[44px] h-[360px] pointer-events-none z-0 overflow-hidden">
              <AssetImage
                src={ASSETS.backgrounds.jackpotBackdrop}
                alt=""
                className="w-full h-full object-cover opacity-95"
              />
            </div>

            {/* Bottom Purple Glow under Reels */}
            <div
              className="absolute inset-x-0 bottom-0 h-[180px] pointer-events-none z-0"
              style={{ background: 'linear-gradient(180deg, #06183b 0%, #2d005e 45%, #16002e 100%)' }}
            />

            {/* Top HUD Bar + Balance/Session Win Sub-Bar */}
            <TopHudBar
              balance={balance}
              sessionWin={sessionWin}
              quest={quest}
              lang={lang}
              soundEnabled={soundEnabled}
              onBack={() => {
                setIsAutoSpin(false);
                setScreen('welcome');
              }}
              onOpenInfo={() => {
                soundEngine.playClick();
                setInfoPage(0);
                setInfoOpen(true);
              }}
              onOpenPayTable={() => {
                soundEngine.playClick();
                setInfoPage(4);
                setInfoOpen(true);
              }}
              onOpenMenu={() => {
                soundEngine.playClick();
                setMenuTab('menu');
                setMenuOpen(true);
              }}
              onClaimQuest={() => void handleClaimQuest()}
              onOpenVault={() => {
                soundEngine.playClick();
                setMenuTab('bridge');
                setMenuOpen(true);
              }}
              onOpenHistory={() => {
                soundEngine.playClick();
                setMenuTab('history');
                setMenuOpen(true);
              }}
              onToggleSound={handleToggleSound}
            />

            {/* Center Vertical Arcade Stage */}
            <div className="flex-1 flex flex-col justify-between min-h-0 relative z-10 overflow-hidden">
              {/* 5 Tiered Jackpot Banners */}
              <JackpotBanners
                values={jackpotValues}
                onSelectTier={() => {
                  soundEngine.playClick();
                  setInfoPage(3);
                  setInfoOpen(true);
                }}
              />

              {/* Hero Caishen (God of Wealth) Centerpiece Stage — edge-to-edge zero gap */}
              <div className="relative flex-1 min-h-[156px] w-full flex items-end justify-center overflow-hidden mt-0 -mb-0.5 pointer-events-none">
                <AssetImage
                  src={ASSETS.characters.caishenHero}
                  alt="Caishen God of Wealth"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {/* Staggered 5x3 Ornate Reel Grid */}
              <ReelGrid
                grid={grid}
                spinningReels={spinningReels}
                stoppedTick={stoppedTick}
                winningPositions={winPositions}
                highlightWins={highlightWins}
                isFreeSpin={isFreeSpin}
                freeSpinsLeft={freeSpinsLeft}
                lang={lang}
              />
            </div>

            {/* Bottom Control Deck */}
            <ControlDeck
              lang={lang}
              statusBanner={statusBanner}
              totalWin={lastWin}
              playAmount={playAmount}
              canDecrease={playIdx > 0}
              canIncrease={playIdx < PLAY_LEVELS.length - 1}
              isSpinning={isSpinning}
              isAutoSpin={isAutoSpin}
              canSpin={isFreeSpin || balance >= playAmount}
              isFreeSpin={isFreeSpin}
              onDecreasePlay={() => {
                soundEngine.playClick();
                setPlayIdx((i) => Math.max(0, i - 1));
              }}
              onIncreasePlay={() => {
                soundEngine.playClick();
                setPlayIdx((i) => Math.min(PLAY_LEVELS.length - 1, i + 1));
              }}
              onMaxPlay={() => {
                soundEngine.playClick();
                setPlayIdx(PLAY_LEVELS.length - 1);
              }}
              onSpinClick={() => void handleSpin()}
              onStopClick={handleStopSpin}
              onToggleAutoSpin={() => {
                soundEngine.playClick();
                setIsAutoSpin((v) => !v);
              }}
            />

            {/* Win Effects */}
            <CoinBurst active={coinBurstActive} burstKey={coinBurstKey} />
            <WinBanner
              visible={showWinBanner}
              tier={winBannerTier}
              amount={lastWin}
              onDismiss={() => setShowWinBanner(false)}
            />

            {/* Welcome Overlay (after Splash completes) */}
            {screen === 'welcome' && (
              <WelcomeOverlay lang={lang} onStart={handleStartFromWelcome} />
            )}

            {/* 5-Page Info & Pay Table Carousel */}
            {infoOpen && (
              <InfoCarouselScreen
                pageIndex={infoPage}
                lang={lang}
                onChangePage={(p) => {
                  soundEngine.playClick();
                  setInfoPage(p);
                }}
                onReturn={() => {
                  soundEngine.playClick();
                  setInfoOpen(false);
                }}
              />
            )}

            {/* Playable Bonus Mini-Games */}
            {activeBonus.type === 'free_picker' && (
              <FreeGamesPickerOverlay
                options={gameEngine.getFreeGameOptions()}
                lang={lang}
                onSelect={handleSelectFreeOption}
              />
            )}
            {activeBonus.type === 'fortune_link' && (
              <FortuneLinkOverlay
                initialState={activeBonus.state}
                lang={lang}
                onComplete={(award) => void handleCompleteFortuneLink(award)}
              />
            )}
            {activeBonus.type === 'jackpot_pick' && (
              <JackpotPickOverlay
                initialDeck={activeBonus.deck}
                jackpotValues={jackpotValues}
                lang={lang}
                onComplete={(tier, award) => void handleCompleteJackpot(tier, award)}
              />
            )}

            {/* Menu / History / TOMOX Bridge Drawer */}
            <GameMenuDrawer
              open={menuOpen}
              tab={menuTab}
              lang={lang}
              soundEnabled={soundEnabled}
              profile={profile}
              adapterMode={TOMOX_GAME_BRIDGE.getAdapterMode()}
              history={history}
              onClose={() => setMenuOpen(false)}
              onChangeTab={(t) => setMenuTab(t)}
              onOpenInfoPage={(p) => {
                setInfoPage(p);
                setInfoOpen(true);
              }}
              onToggleSound={handleToggleSound}
              onToggleLang={handleToggleLang}
              onRefillDemoPoints={() => void handleRefillDemo()}
              onRefreshBridgeBalance={() => {
                void TOMOX_GAME_BRIDGE.requestBalanceRefresh().then((res) => {
                  setBalance(res.points);
                  showToast(
                    lang === 'ar'
                      ? `تم تحديث الرصيد من الجسر: ${res.points.toLocaleString('en-US')}`
                      : `Balance refreshed via bridge: ${res.points.toLocaleString('en-US')}`
                  );
                });
              }}
              onClearHistory={() => {
                gameEngine.clearHistory();
                setHistory([]);
              }}
            />

            {/* Clean inline notification banner */}
            {toastMsg && (
              <div
                role="status"
                className="pointer-events-none absolute top-[94px] left-1/2 -translate-x-1/2 z-[60] max-w-[90%] px-3.5 py-1.5 rounded-full bg-[#1a0038]/95 border border-amber-300/75 text-[12px] font-bold text-amber-100 shadow-lg text-center animate-pop-in"
              >
                {toastMsg}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

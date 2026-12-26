# GOLDEN FORTUNE — Modular Arcade Module (TOMOX CHAT Ready)

لعبة أركيد ترفيهية مستقلة مستوحاة بالكامل من تصميم وحركات وألوان وشاشات **GOLDEN FORTUNE** المرجعية، وتعمل بنظام **النقاط الافتراضية المجانية فقط** (لا توجد رهانات مالية حقيقية، ولا إيداعات أو سحوبات، ولا تحويل نقاط إلى أموال).

## التشغيل السريع

```bash
npm install
npm run dev
```

لتشغيل الاختبارات الآلية لمحرك اللعبة وطبقة الجسر:

```bash
npx --yes tsx --test src/game_logic/rules.test.ts
```

## بنية المشروع

```text
public/assets/
  backgrounds/   # الستائر البنفسجية وخلفية المعبد ولوحة الشرح
  characters/    # شخصية Caishen وشعار GOLDEN FORTUNE والتنين
  symbols/       # جميع رموز اللعبة الـ 14 المستخرجة من الفيديو المرجعي
  icons/         # أيقونات الجوائز الكبرى والشريط العلوي وعملة الفوز الذهبية
  effects/       # خلفية وشريط التحميل الذهبي
  frames/        # الإطار الذهبي العلوي للبكرات

src/
  assets/        # assetManifest.ts (مرجع مركزي سهل الاستبدال لجميع الأصول)
  tomox_bridge/  # TOMOX_GAME_BRIDGE + StandaloneDemoAdapter + TomoxChatHostAdapter
  game_logic/    # rules.ts + symbols.ts + rules.test.ts (منطق 243 Ways نقي ومختبر)
  game_engine/   # engine.ts + rng.ts + audio.ts (محرك اللعبة منفصل عن الواجهة)
  animations/    # CoinBurst.tsx + WinBanner.tsx
  components/    # TopHudBar, JackpotBanners, ReelGrid, ControlDeck, BonusOverlays, GameMenuDrawer
  screens/       # SplashScreen, WelcomeOverlay, InfoCarouselScreen (5 صفحات + Pay Table)
  services/      # storage.ts (حفظ محلي آمن للوضع التجريبي)
```

## الشاشات المنفّذة

1. **شاشة البداية (Splash / Loading):** الستائر البنفسجية الفاخرة، شعار `GOLDEN FORTUNE`، لوحة الشرح بالزخرفة الزرقاء، شريط التحميل الذهبي المخطط حتى `100%`.
2. **شاشة الترحيب (Welcome Overlay):** شخصية `Caishen` مع التنين الأحمر والذهبي وشرح القواعد الثلاث وزر `START` الأخضر.
3. **الشاشة الرئيسية:** الشريط العلوي البنفسجي، شريط الرصيد وأرباح الجلسة، لوحات الجوائز الكبرى (`GRAND / MEGA / MAJOR / MINOR / MINI`)، منطقة `Caishen`، شبكة البكرات `5×3` بإطارها الذهبي، ولوحة التحكم السفلية (`SPIN / HOLD FOR AUTO`، `MAX`، `-/+`).
4. **مؤثرات الفوز:** تطاير العملات الذهبية ولافتة `BIG / MEGA / SUPER WIN` المتحركة مع عدّاد النقاط وإبراز الرموز الفائزة.
5. **صفحات الشرح (Carousel):**
   - `Golden Fortune`
   - `Fortune Link`
   - `Lucky Zoom-Free Games`
   - `Jackpot Feature`
   - `Pay Table` (قابلة للتمرير مع جميع الرموز ومضاعفاتها وصيغة `243 Ways`)
6. **الميزات التفاعلية القابلة للعب:**
   - اختيار اللفات المجانية ومضاعفات `Wild` في `Lucky Zoom - Free Games`.
   - لوحة `Fortune Link` التفاعلية `6×5` (3 صفوف مفتوحة + 3 صفوف تُفتح بالتجميع).
   - لعبة `Jackpot Feature` لاختيار 3 بطاقات متطابقة من 15 مغلفاً أحمر.

## الربط لاحقاً مع TOMOX CHAT عبر `TOMOX_GAME_BRIDGE`

لا تحتاج لإعادة كتابة اللعبة عند دمجها داخل **TOMOX CHAT**. جميع عمليات الرصيد والمستخدم وتسجيل الجولات تمر عبر واجهة `TomoxBridgeAdapter` داخل `src/tomox_bridge/`.

### 1. عبر `postMessage` (داخل iframe أو WebView):

```ts
import { TOMOX_GAME_BRIDGE } from './tomox_bridge';

TOMOX_GAME_BRIDGE.connectPostMessageHost('https://your-tomox-chat-domain.com');
```

### 2. أو عبر Adapter مخصص مباشر:

```ts
import { TOMOX_GAME_BRIDGE, type TomoxHostClient } from './tomox_bridge';

const tomoxClient: TomoxHostClient = {
  getUserProfile: () => fetch('/api/tomox/me').then((r) => r.json()),
  getPointsBalance: () => fetch('/api/tomox/points').then((r) => r.json()),
  requestBalanceRefresh: () => fetch('/api/tomox/points/refresh', { method: 'POST' }).then((r) => r.json()),
  submitRoundResult: (result) =>
    fetch('/api/tomox/games/golden-fortune/round', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result),
    }).then((r) => r.json()),
  sendActivityLog: (event) =>
    fetch('/api/tomox/games/activity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    }).then(() => undefined),
  getLanguageSettings: async () => 'ar',
  getUserSettings: async () => ({
    soundEnabled: true,
    reducedMotion: false,
    autoSpinAllowed: true,
    vibrationEnabled: true,
  }),
};

TOMOX_GAME_BRIDGE.connectTomoxHost(tomoxClient);
```

### ضمانات الأمان ومنع التكرار

- كل جولة تحمل معرّف `roundId` فريداً لمنع تكرار احتساب الجولة (`idempotency`).
- اللعبة لا تعدّل رصيد **TOMOX CHAT** مباشرة أبداً؛ الخادم الرئيسي هو المصدر الوحيد المعتمد لتحديث الرصيد.
- الوضع الافتراضي الحالي هو `standalone_demo` بنقاط ترفيهية تجريبية فقط.

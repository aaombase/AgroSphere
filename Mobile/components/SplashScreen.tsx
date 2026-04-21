import React, { useCallback, useEffect } from 'react';

import { View, StyleSheet, Dimensions, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withDelay,
  withSequence,
  withSpring,
  Easing,
  interpolate,
  runOnJS,
  type SharedValue,
} from 'react-native-reanimated';
import { SvgXml, Line, Svg } from 'react-native-svg';

const { width: W, height: H } = Dimensions.get('window');
const CX = W / 2;
const CY = H / 2;

/* ══════════════════════════════════════════════════════════════════════════════
   SVG DATA
   ══════════════════════════════════════════════════════════════════════════════ */

const CARROT = `<svg width="150" height="150" viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="sc1" x1="20%" y1="0%" x2="80%" y2="100%">
    <stop offset="0%" stop-color="#ffcc66"/><stop offset="30%" stop-color="#ff8c00"/>
    <stop offset="80%" stop-color="#cc5500"/><stop offset="100%" stop-color="#803300"/>
  </linearGradient></defs>
  <path d="M100 40 C115 50,75 100,40 125 C25 130,20 120,25 105 C50 70,90 25,100 40" fill="url(#sc1)"/>
  <path d="M100 40 Q115 15 130 20 Q115 25 110 45Z" fill="#228B22"/>
  <path d="M95 35 Q100 5 115 5 Q105 15 100 40Z" fill="#32CD32"/>
  <path d="M90 35 Q85 10 70 15 Q85 20 95 40Z" fill="#006400"/>
</svg>`;

const TOMATO = `<svg width="150" height="150" viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="st1" cx="35%" cy="30%" r="65%">
    <stop offset="0%" stop-color="#ff7b7b"/><stop offset="40%" stop-color="#e60000"/>
    <stop offset="90%" stop-color="#990000"/>
  </radialGradient></defs>
  <circle cx="75" cy="80" r="55" fill="url(#st1)"/>
  <ellipse cx="55" cy="45" rx="20" ry="10" fill="white" opacity="0.3" transform="rotate(-30 55 45)"/>
  <path d="M75 25 Q60 40 40 45 Q60 55 70 35 Q75 60 95 65 Q85 45 80 35 Q100 30 110 25 Q85 25 75 25Z" fill="#228B22"/>
</svg>`;

const GRAPES = `<svg width="150" height="150" viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="sg1" cx="35%" cy="30%" r="65%">
    <stop offset="0%" stop-color="#e0b3ff"/><stop offset="40%" stop-color="#8a2be2"/>
    <stop offset="85%" stop-color="#4b0082"/>
  </radialGradient></defs>
  <circle cx="55" cy="55" r="20" fill="url(#sg1)"/><circle cx="95" cy="55" r="20" fill="url(#sg1)"/>
  <circle cx="45" cy="80" r="20" fill="url(#sg1)"/><circle cx="75" cy="75" r="20" fill="url(#sg1)"/>
  <circle cx="105" cy="80" r="20" fill="url(#sg1)"/>
  <circle cx="60" cy="105" r="20" fill="url(#sg1)"/><circle cx="90" cy="105" r="20" fill="url(#sg1)"/>
  <path d="M75 45 Q75 20 95 15" stroke="#6b4423" stroke-width="5" fill="none" stroke-linecap="round"/>
</svg>`;

const POTATO = `<svg width="150" height="150" viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="sp1" cx="40%" cy="35%" r="70%">
    <stop offset="0%" stop-color="#f4d092"/><stop offset="50%" stop-color="#c49045"/>
    <stop offset="90%" stop-color="#7a5223"/>
  </radialGradient></defs>
  <path d="M50 30 C20 50,15 90,50 120 C85 140,125 100,130 65 C135 30,85 10,50 30" fill="url(#sp1)"/>
  <circle cx="60" cy="55" r="6" fill="#4a3012" opacity="0.4"/>
  <circle cx="100" cy="75" r="7" fill="#4a3012" opacity="0.4"/>
  <circle cx="75" cy="100" r="5" fill="#4a3012" opacity="0.4"/>
</svg>`;

const TRACTOR = `<svg width="150" height="150" viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="sm1" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#55ff55"/><stop offset="40%" stop-color="#00aa00"/>
    <stop offset="100%" stop-color="#004400"/>
  </linearGradient></defs>
  <path d="M60 40 L105 40 L110 75 L55 75Z" fill="#88ccff" opacity="0.9"/>
  <rect x="25" y="70" width="50" height="30" rx="5" fill="url(#sm1)"/>
  <path d="M55 70 L115 70 L115 100 L55 100Z" fill="url(#sm1)"/>
  <circle cx="100" cy="100" r="28" fill="#333"/><circle cx="100" cy="100" r="14" fill="#888"/>
  <circle cx="45" cy="105" r="18" fill="#333"/><circle cx="45" cy="105" r="8" fill="#888"/>
</svg>`;

const LOGO_IMG = require('@/assets/images/logo.jpeg');

/* ══════════════════════════════════════════════════════════════════════════════
   ICON CONFIG
   ══════════════════════════════════════════════════════════════════════════════ */

interface IconDef {
  svg: string; angle: number; distance: number; baseScale: number;
  rotX: number; rotY: number; rotZ: number;
}

const ICONS: IconDef[] = [
  { svg: CARROT, angle: 225, distance: 170, baseScale: 1.2, rotX: 25, rotY: -30, rotZ: 45 },
  { svg: TOMATO, angle: 315, distance: 155, baseScale: 1.4, rotX: -20, rotY: 35, rotZ: -30 },
  { svg: GRAPES, angle: 135, distance: 140, baseScale: 0.9, rotX: 30, rotY: 20, rotZ: 60 },
  { svg: POTATO, angle: 45, distance: 160, baseScale: 0.7, rotX: -35, rotY: -25, rotZ: -50 },
  { svg: TRACTOR, angle: 0, distance: 180, baseScale: 1.1, rotX: 15, rotY: 40, rotZ: 25 },
];

const ICON_PX = 65;
const TARGETS = ICONS.map((ic) => ({
  tx: Math.cos((ic.angle * Math.PI) / 180) * ic.distance,
  ty: Math.sin((ic.angle * Math.PI) / 180) * ic.distance,
}));
const PAIRS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 3], [1, 4],
];

/* ── Timing (total ≈ 2.2s — smoother, more cinematic) ────────────────────── */
const T_EXPLODE = 500;
const T_RETURN = 450;
const T_BOUNCE = 350;
const T_EXPAND = 500;
const T_FADEOUT = 400;
const COLLISION = T_EXPLODE + T_RETURN;

/* ══════════════════════════════════════════════════════════════════════════════
   EXPLODING ICON
   ══════════════════════════════════════════════════════════════════════════════ */

function ExplodingIcon({
  icon, idx, progress, returnProg, shake, opacity,
}: {
  icon: IconDef; idx: number;
  progress: SharedValue<number>; returnProg: SharedValue<number>;
  shake: SharedValue<number>; opacity: SharedValue<number>;
}) {
  const t = TARGETS[idx];
  const style = useAnimatedStyle(() => {
    const pf = progress.value * (1 - returnProg.value);
    const es = icon.baseScale + 0.4 * icon.baseScale * progress.value;
    const rs = interpolate(returnProg.value, [0, 1], [1, 0.5]);
    const sX = shake.value * (idx % 2 === 0 ? 3 : -3);
    const sY = shake.value * (idx % 2 === 0 ? -2 : 2);
    return {
      opacity: opacity.value,
      transform: [
        { perspective: 800 },
        { translateX: t.tx * pf + sX },
        { translateY: t.ty * pf + sY },
        { scale: es * rs },
        { rotateX: `${icon.rotX * pf}deg` },
        { rotateY: `${icon.rotY * pf}deg` },
        { rotateZ: `${icon.rotZ * pf}deg` },
      ],
    };
  });
  return (
    <Animated.View style={[styles.icon, style]}>
      <SvgXml xml={icon.svg} width={ICON_PX} height={ICON_PX} />
    </Animated.View>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   CONNECTION LINE
   ══════════════════════════════════════════════════════════════════════════════ */

const ReanimatedLine = Animated.createAnimatedComponent(Line);

function ConnLine({
  a, b, progress, returnProg, lineAlpha,
}: {
  a: number; b: number;
  progress: SharedValue<number>; returnProg: SharedValue<number>;
  lineAlpha: SharedValue<number>;
}) {
  const tA = TARGETS[a];
  const tB = TARGETS[b];
  const sw = interpolate((ICONS[a].baseScale + ICONS[b].baseScale) / 2, [0.6, 1.5], [1, 2.5]);
  const props = useAnimatedProps(() => {
    const f = progress.value * (1 - returnProg.value);
    return {
      x1: String(CX + tA.tx * f), y1: String(CY + tA.ty * f),
      x2: String(CX + tB.tx * f), y2: String(CY + tB.ty * f),
      opacity: lineAlpha.value,
    };
  });
  return (
    <ReanimatedLine animatedProps={props}
      stroke="rgba(255,255,255,0.3)" strokeWidth={sw} strokeLinecap="round" />
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN SPLASH
   ══════════════════════════════════════════════════════════════════════════════ */

interface Props { onFinish: () => void; }

export default function SplashScreen({ onFinish }: Props) {
  // ── shared values ─────────────────────────────────────────────────────────
  const explode = useSharedValue(0);
  const ret = useSharedValue(0);
  const shk = useSharedValue(0);
  const iconAlpha = useSharedValue(1);
  const lineAlpha = useSharedValue(0);

  // Logo — always mounted, starts INVISIBLE
  const logoAlpha = useSharedValue(0);    // starts 0
  const logoScale = useSharedValue(0.5);  // starts 0.5


  // Entire splash container fade-out (happens AFTER logo fills screen)
  const splashAlpha = useSharedValue(1);

  // ── debug logs ────────────────────────────────────────────────────────────
  const logCollision = useCallback(() =>
    console.log('[Splash] ✅ Collision complete — icons hidden'), []);
  const logLogoVisible = useCallback(() =>
    console.log('[Splash] 🌱 Logo now visible (opacity: 1)'), []);
  const logExpandStart = useCallback(() =>
    console.log('[Splash] 🔄 Logo expansion started (1 → 8)'), []);
  const logExpandDone = useCallback(() =>
    console.log('[Splash] ✅ Logo expansion done — fading splash out'), []);
  const logNavigate = useCallback(() => {
    console.log('[Splash] 🚀 Navigation triggered — splash fully done');
    onFinish();
  }, [onFinish]);

  // ── animated styles ───────────────────────────────────────────────────────

  // Entire splash container — fades out AFTER logo fills screen
  const splashStyle = useAnimatedStyle(() => ({
    opacity: splashAlpha.value,
  }));

  // Logo — stays opacity:1 throughout expansion (NEVER fades out)
  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoAlpha.value,
    transform: [{ scale: logoScale.value }],
  }));



  // ── choreography (~1.5s total) ────────────────────────────────────────────
  useEffect(() => {

    /* ── Phase 1: EXPLODING (0 → 500ms) ─────────────────────────────────── */
    explode.value = withTiming(1, {
      duration: T_EXPLODE,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),  // smooth ease-out
    });
    // Lines fade in gently
    lineAlpha.value = withDelay(80,
      withTiming(0.6, { duration: T_EXPLODE - 100, easing: Easing.out(Easing.quad) }),
    );

    /* ── Phase 2: RETURNING (500 → 950ms) ────────────────────────────────── */
    ret.value = withDelay(T_EXPLODE,
      withSpring(1, { damping: 18, stiffness: 90, mass: 0.9 }),  // softer spring
    );
    // Lines fade out smoothly
    lineAlpha.value = withDelay(COLLISION - 150,
      withTiming(0, { duration: 120, easing: Easing.out(Easing.quad) }),
    );
    // Gentler micro-shake
    shk.value = withDelay(COLLISION - 40, withSequence(
      withTiming(0.6, { duration: 40 }), withTiming(-0.4, { duration: 40 }),
      withTiming(0.15, { duration: 35 }), withTiming(0, { duration: 35 }),
    ));

    /* ── COLLISION (950ms): smooth icon fade-out ─────────────────────────── */
    iconAlpha.value = withDelay(COLLISION - 30,
      withTiming(0, { duration: 100, easing: Easing.out(Easing.quad) }, () => {
        runOnJS(logCollision)();
      }),
    );

    /* ── Phase 3+4: LOGO BOUNCE → EXPAND (continuous, no freeze) ───────────── */
    // Logo fades in smoothly
    logoAlpha.value = withDelay(COLLISION,
      withTiming(1, { duration: 150, easing: Easing.out(Easing.quad) }, () => {
        runOnJS(logLogoVisible)();
      }),
    );

    // SINGLE withSequence: bounce (0.5→1.4→1) then expand (1→8) — NO reassignment
    logoScale.value = withDelay(COLLISION, withSequence(
      withTiming(0.5, { duration: 0 }),
      // Bounce
      withSpring(1.4, { damping: 10, stiffness: 150, mass: 0.6 }),
      withTiming(1, { duration: 150, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }, () => {
        runOnJS(logExpandStart)();
      }),
      // Expand — continuous, no gap
      withTiming(8, {
        duration: T_EXPAND,
        easing: Easing.bezier(0.4, 0, 0.2, 1),
      }, () => {
        runOnJS(logExpandDone)();
      }),
    ));

    /* ── Phase 5: SPLASH FADE-OUT (after expand completes) ────────────────── */
    // Delay = collision + bounce (~350ms) + expand (500ms) + small buffer
    const fadeStart = COLLISION + T_BOUNCE + T_EXPAND + 50;
    splashAlpha.value = withDelay(fadeStart,
      withTiming(0, {
        duration: T_FADEOUT,
        easing: Easing.bezier(0.4, 0, 0.2, 1),
      }, () => {
        runOnJS(logNavigate)();
      }),
    );

  }, []);

  // ── render ────────────────────────────────────────────────────────────────
  // Everything is ALWAYS MOUNTED. No conditional rendering.
  // Logo is NEVER faded out — it stays visible until the whole splash fades.

  return (
    <Animated.View style={[styles.root, splashStyle]}>

      {/* Layer 1: Icons (zIndex: 1) — start visible, fade to 0 at collision */}
      {ICONS.map((ic, i) => (
        <ExplodingIcon key={i} icon={ic} idx={i}
          progress={explode} returnProg={ret} shake={shk} opacity={iconAlpha} />
      ))}

      {/* Layer 2: Connection lines (zIndex: 2) */}
      <View style={styles.linesLayer} pointerEvents="none">
        <Svg width={W} height={H}>
          {PAIRS.map(([a, b], i) => (
            <ConnLine key={i} a={a} b={b}
              progress={explode} returnProg={ret} lineAlpha={lineAlpha} />
          ))}
        </Svg>
      </View>

      {/* Layer 3: Logo (zIndex: 3) — ALWAYS MOUNTED
          Starts at opacity:0, scale:0.5
          After collision: opacity:1, bounces to scale:1
          Then expands to scale:8 (STILL opacity:1)
          Logo is NEVER hidden — the whole splash fades out instead */}
      <Animated.View style={[styles.logoWrap, logoStyle]}>
        <Image source={LOGO_IMG} style={styles.logoImg} resizeMode="contain" />

      </Animated.View>

    </Animated.View>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   STYLES
   ══════════════════════════════════════════════════════════════════════════════ */

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    backgroundColor: '#1B5E20', // matches logo gradient edge — seamless
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    position: 'absolute',
    zIndex: 1,
  },
  linesLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
  },
  logoWrap: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
  },
  logoImg: {
    width: 130,
    height: 130,
    borderRadius: 65,
  },
});

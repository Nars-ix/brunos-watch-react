import { useEffect, useRef } from 'react';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function getResponsiveU(): number {
  if (typeof window === 'undefined') return 1;
  const w = window.innerWidth;
  if (w <= 820) return w / 390;
  const h = window.innerHeight;
  return Math.min(w / 1440, h / 956);
}

/**
 * Exact fade helper: opacity 0 -> 1, fill: 'both', default easing cubic-bezier(.25,.6,.3,1)
 */
export function fadeInEl(
  el: HTMLElement | null,
  duration = 550,
  delay = 0,
  easing = 'cubic-bezier(.25,.6,.3,1)'
): Animation | null {
  if (!el) return null;
  if (prefersReducedMotion()) {
    el.style.opacity = '1';
    return null;
  }
  el.classList.remove('hidden-until-animated');
  return el.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration,
    delay,
    easing,
    fill: 'both',
  });
}

function cubicBezierY(t: number, p1x: number, p1y: number, p2x: number, p2y: number): number {
  // Solve x(s) = t using Newton-Raphson, then return y(s)
  let s = t;
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;

  for (let i = 0; i < 6; i++) {
    const x = ((ax * s + bx) * s + cx) * s - t;
    const dx = (3 * ax * s + 2 * bx) * s + cx;
    if (Math.abs(x) < 1e-5 || Math.abs(dx) < 1e-6) break;
    s -= x / dx;
    s = Math.max(0, Math.min(1, s));
  }

  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;
  return ((ay * s + by) * s + cy) * s;
}

export interface StripRevealOptions {
  duration: number;
  pitchPx: number;
  phasePx?: number;
  bezier?: [number, number, number, number];
  onDone?: () => void;
}

/**
 * Downward growing horizontal band strip reveal using repeating-linear-gradient CSS mask
 */
export function runStripReveal(
  el: HTMLElement | null,
  { duration, pitchPx, phasePx = 0, bezier = [0.3, 0, 0.2, 1], onDone }: StripRevealOptions
): () => void {
  if (!el) return () => {};
  if (prefersReducedMotion()) {
    el.style.maskImage = '';
    el.style.webkitMaskImage = '';
    el.style.opacity = '1';
    onDone?.();
    return () => {};
  }

  let rafId = 0;
  let cancelled = false;
  const P = Math.max(8, pitchPx);
  const posY = ((phasePx % P) + P) % P;
  const start = performance.now();

  el.style.opacity = '1';
  el.style.maskRepeat = 'repeat';
  el.style.webkitMaskRepeat = 'repeat';
  el.style.maskPosition = `0px ${posY.toFixed(2)}px`;
  el.style.webkitMaskPosition = `0px ${posY.toFixed(2)}px`;

  const tick = (now: number) => {
    if (cancelled) return;
    const rawT = Math.min(1, (now - start) / duration);
    const f = cubicBezierY(rawT, bezier[0], bezier[1], bezier[2], bezier[3]);
    const a = Math.max(0.6, f * P);
    const grad = `repeating-linear-gradient(180deg, black 0px, black ${a.toFixed(2)}px, transparent ${a.toFixed(2)}px, transparent ${P.toFixed(2)}px)`;
    el.style.maskImage = grad;
    el.style.webkitMaskImage = grad;

    if (rawT < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      el.style.maskImage = '';
      el.style.webkitMaskImage = '';
      el.style.maskPosition = '';
      el.style.webkitMaskPosition = '';
      onDone?.();
    }
  };

  rafId = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    cancelAnimationFrame(rafId);
  };
}

/**
 * Letter-by-letter vertical clip-path wipe
 */
export function runLetterWipe(
  chars: (HTMLElement | null)[],
  stepMs: number,
  initialDelayMs = 0,
  onComplete?: () => void
): void {
  const valid = chars.filter((c): c is HTMLElement => c !== null);
  if (valid.length === 0) {
    onComplete?.();
    return;
  }

  if (prefersReducedMotion()) {
    valid.forEach((c) => {
      c.classList.remove('wipe-char-pending');
      c.style.opacity = '1';
      c.style.clipPath = 'inset(0 0 0 0)';
    });
    onComplete?.();
    return;
  }

  valid.forEach((char, idx) => {
    char.classList.remove('wipe-char-pending');
    const anim = char.animate(
      [
        { clipPath: 'inset(0 0 100% 0)', opacity: 0.35 },
        { clipPath: 'inset(0 0 0 0)', opacity: 1 },
      ],
      {
        duration: 110,
        delay: initialDelayMs + idx * stepMs,
        easing: 'cubic-bezier(.3,.6,.4,1)',
        fill: 'both',
      }
    );
    if (idx === valid.length - 1 && onComplete) {
      anim.onfinish = () => onComplete();
    }
  });
}

/**
 * Per-character stencil mask cut matching the exact OVRA design language
 */
const STENCIL_CUTS: Record<string, { dir: '90deg' | '180deg'; pct: number }> = {
  W: { dir: '90deg', pct: 50 },
  O: { dir: '90deg', pct: 50 },
  R: { dir: '90deg', pct: 29 },
  K: { dir: '90deg', pct: 27 },
  U: { dir: '90deg', pct: 50 },
  T: { dir: '180deg', pct: 21 },
  F: { dir: '90deg', pct: 29 },
  E: { dir: '90deg', pct: 29 },
  É: { dir: '90deg', pct: 29 },
  È: { dir: '90deg', pct: 29 },
  Ê: { dir: '90deg', pct: 29 },
  S: { dir: '90deg', pct: 50 },
  H: { dir: '90deg', pct: 29 },
  I: { dir: '180deg', pct: 52 },
  Î: { dir: '180deg', pct: 52 },
  Y: { dir: '180deg', pct: 50 },
  N: { dir: '90deg', pct: 29 },
  X: { dir: '180deg', pct: 50 },
  C: { dir: '90deg', pct: 52 },
  Ç: { dir: '90deg', pct: 52 },
  A: { dir: '180deg', pct: 62 },
  À: { dir: '180deg', pct: 62 },
  P: { dir: '90deg', pct: 29 },
  L: { dir: '90deg', pct: 29 },
  B: { dir: '90deg', pct: 29 },
  D: { dir: '90deg', pct: 29 },
  G: { dir: '90deg', pct: 50 },
  Q: { dir: '90deg', pct: 50 },
  V: { dir: '90deg', pct: 50 },
  M: { dir: '90deg', pct: 50 },
  J: { dir: '90deg', pct: 50 },
  Z: { dir: '180deg', pct: 50 },
};

export function getStencilMaskStyle(ch: string): React.CSSProperties {
  const upper = ch.toUpperCase();
  const spec = STENCIL_CUTS[upper];
  if (!spec) return {};
  const grad = `linear-gradient(${spec.dir}, black 0%, black calc(${spec.pct}% - 0.034em), transparent calc(${spec.pct}% - 0.034em), transparent calc(${spec.pct}% + 0.034em), black calc(${spec.pct}% + 0.034em), black 100%)`;
  return {
    maskImage: grad,
    WebkitMaskImage: grad,
  };
}

/**
 * Smooth wheel glide matching 1 - 0.9^(dt/16.67); automatically bypassed when a modal/drawer is open
 */
export function useSmoothWheelScroll(disabled: boolean): void {
  const targetRef = useRef<number>(0);
  const currentRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const activeRef = useRef<boolean>(false);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    if (disabled || prefersReducedMotion()) return;

    targetRef.current = window.scrollY;
    currentRef.current = window.scrollY;

    const step = (now: number) => {
      const dt = Math.min(64, now - lastTimeRef.current);
      lastTimeRef.current = now;
      const factor = 1 - Math.pow(0.9, dt / 16.67);
      const diff = targetRef.current - currentRef.current;

      if (Math.abs(diff) <= 0.5) {
        window.scrollTo(0, targetRef.current);
        currentRef.current = targetRef.current;
        activeRef.current = false;
        return;
      }

      currentRef.current += diff * factor;
      window.scrollTo(0, currentRef.current);
      rafRef.current = requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      // Let inner scrollable containers (like modals) scroll natively if inside one
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[data-native-scroll="true"]')) return;

      e.preventDefault();

      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 40;
      else if (e.deltaMode === 2) delta *= window.innerHeight;

      if (!activeRef.current) {
        currentRef.current = window.scrollY;
        targetRef.current = window.scrollY;
      }

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      targetRef.current = Math.max(0, Math.min(maxScroll, targetRef.current + delta));

      if (!activeRef.current) {
        activeRef.current = true;
        lastTimeRef.current = performance.now();
        rafRef.current = requestAnimationFrame(step);
      }
    };

    const onNativeScroll = () => {
      if (!activeRef.current) {
        targetRef.current = window.scrollY;
        currentRef.current = window.scrollY;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onNativeScroll, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
      cancelAnimationFrame(rafRef.current);
      activeRef.current = false;
    };
  }, [disabled]);
}

import { useEffect } from 'react';
import { prefersReducedMotion } from '../utils/motion';

export interface HeroIntroRefs {
  heroRef: React.RefObject<HTMLElement | null>;
  navWrapRef: React.RefObject<HTMLDivElement | null>;
  raysRef: React.RefObject<SVGSVGElement | null>;
  w1WrapRef: React.RefObject<HTMLDivElement | null>;
  w2WrapRef: React.RefObject<HTMLDivElement | null>;
  watchWrapRef: React.RefObject<HTMLDivElement | null>;
  watchInnerRef: React.RefObject<HTMLDivElement | null>;
  glintRef: React.RefObject<HTMLDivElement | null>;
  revealRefs: React.MutableRefObject<(HTMLElement | null)[]>;
}

const EASE_OUT_EXPO = 'cubic-bezier(.16,1,.3,1)';

export function useHeroIntro(watchSrc: string, refs: HeroIntroRefs): void {
  useEffect(() => {
    document.documentElement.classList.add('js');

    const {
      heroRef,
      navWrapRef,
      raysRef,
      w1WrapRef,
      w2WrapRef,
      watchWrapRef,
      watchInnerRef,
      glintRef,
      revealRefs,
    } = refs;

    const reduced = prefersReducedMotion();
    const animations: Animation[] = [];
    let cancelled = false;
    let failsafeTimer = 0;

    const revealAllImmediately = () => {
      const targets: (Element | null | undefined)[] = [
        navWrapRef.current,
        raysRef.current,
        w1WrapRef.current?.firstElementChild,
        w2WrapRef.current?.firstElementChild,
        watchInnerRef.current,
        ...revealRefs.current,
      ];
      targets.forEach((el) => {
        if (el instanceof HTMLElement || el instanceof SVGElement) {
          el.style.opacity = '1';
          el.style.transform = '';
        }
      });
    };

    if (reduced) {
      revealAllImmediately();
      return;
    }

    failsafeTimer = window.setTimeout(() => {
      if (!cancelled) {
        revealAllImmediately();
      }
    }, 6000);

    const preloadWatch = new Promise<void>((resolve) => {
      if (!watchSrc) {
        resolve();
        return;
      }
      const img = new Image();
      img.src = watchSrc;
      const maxWait = window.setTimeout(resolve, 4000);
      const done = () => {
        clearTimeout(maxWait);
        resolve();
      };
      if (img.complete) {
        if (img.decode) {
          img.decode().then(done).catch(done);
        } else {
          done();
        }
        return;
      }
      img.onload = () => {
        if (img.decode) {
          img.decode().then(done).catch(done);
        } else {
          done();
        }
      };
      img.onerror = done;
    });

    const waitFonts = document.fonts ? document.fonts.ready : Promise.resolve();

    const animateEl = (
      el: Element | null | undefined,
      keyframes: Keyframe[],
      options: KeyframeAnimationOptions
    ): Animation | null => {
      if (!el || typeof el.animate !== 'function') return null;
      const anim = el.animate(keyframes, {
        fill: 'backwards',
        easing: EASE_OUT_EXPO,
        ...options,
      });
      animations.push(anim);
      return anim;
    };

    Promise.all([preloadWatch, waitFonts]).then(() => {
      if (cancelled) return;
      clearTimeout(failsafeTimer);

      if (glintRef.current) {
        animateEl(
          glintRef.current,
          [
            { backgroundPositionX: '130%', offset: 0 },
            { backgroundPositionX: '-30%', offset: 0.2 },
            { backgroundPositionX: '-30%', offset: 1 },
          ],
          {
            duration: 7000,
            iterations: Infinity,
            easing: 'ease-in-out',
            delay: 2400,
            fill: 'none',
          }
        );
      }

      animateEl(
        w1WrapRef.current?.firstElementChild,
        [{ transform: 'translateX(-100vw)' }, { transform: 'none' }],
        { duration: 1600, delay: 200 }
      );

      animateEl(
        w2WrapRef.current?.firstElementChild,
        [{ transform: 'translateX(100vw)' }, { transform: 'none' }],
        { duration: 1600, delay: 320 }
      );

      const riseAnim = animateEl(
        watchInnerRef.current,
        [
          { transform: 'translateY(105vh) rotate(-9deg) scale(.92)' },
          { transform: 'none' },
        ],
        { duration: 1700, delay: 420 }
      );

      animateEl(raysRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 1400,
        delay: 300,
        easing: 'ease-out',
      });

      animateEl(
        navWrapRef.current,
        [
          { opacity: 0, transform: 'translateY(-10px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 800, delay: 100 }
      );

      revealRefs.current.forEach((el, i) => {
        animateEl(
          el,
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 800, delay: 1000 + i * 90 }
        );
      });

      const startFloat = () => {
        if (cancelled || !watchInnerRef.current) return;
        animateEl(
          watchInnerRef.current,
          [{ transform: 'translateY(0)' }, { transform: 'translateY(-9px) rotate(.5deg)' }],
          {
            duration: 4200,
            direction: 'alternate',
            iterations: Infinity,
            easing: 'ease-in-out',
            fill: 'none',
          }
        );
      };

      if (riseAnim?.finished) {
        riseAnim.finished.then(startFloat).catch(() => {});
      } else {
        startFloat();
      }
    });

    // Pointer parallax only when (pointer: fine) and not reduced motion
    const heroEl = heroRef.current;
    const finePointer =
      typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;

    const parallaxPairs: [React.RefObject<HTMLDivElement | null>, number][] = [
      [w1WrapRef, -1],
      [w2WrapRef, 1],
      [watchWrapRef, 0.45],
    ];

    const onPointerMove = (e: PointerEvent) => {
      if (!heroEl) return;
      const r = heroEl.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      parallaxPairs.forEach(([ref, k]) => {
        const el = ref.current;
        if (el) {
          el.style.setProperty('--x', `${(nx * 34 * k).toFixed(2)}px`);
          el.style.setProperty('--y', `${(ny * 14 * k).toFixed(2)}px`);
        }
      });
    };

    const onPointerLeave = () => {
      parallaxPairs.forEach(([ref]) => {
        const el = ref.current;
        if (el) {
          el.style.setProperty('--x', '0px');
          el.style.setProperty('--y', '0px');
        }
      });
    };

    if (heroEl && finePointer) {
      heroEl.addEventListener('pointermove', onPointerMove);
      heroEl.addEventListener('pointerleave', onPointerLeave);
    }

    return () => {
      cancelled = true;
      clearTimeout(failsafeTimer);
      animations.forEach((a) => {
        try {
          a.cancel();
        } catch {
          // Ignore already finished animations
        }
      });
      if (heroEl && finePointer) {
        heroEl.removeEventListener('pointermove', onPointerMove);
        heroEl.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, [watchSrc]);
}

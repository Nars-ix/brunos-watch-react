import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { formatPriceEur, RING_WATCH_IDS, WATCHES, WatchFinish, WatchProduct } from '../data/watches';
import { useDbCatalog } from '../services/catalog';
import { prefersReducedMotion } from '../utils/motion';

interface WatchRingSectionProps {
  onAddToCart: (watch: WatchProduct, finish: WatchFinish) => void;
  onOpenBoutique: () => void;
  onOpenCart: () => void;
  cartCount: number;
  bagButtonRef?: React.RefObject<HTMLButtonElement | null>;
}

const CX = 718;
const CY = 408;
const R = 411;
const DROP = 110;
const S0 = 0.92;
const TILT = 9;
const N = 6;
const STEP = (Math.PI * 2) / N;
const OMEGA = STEP / 4.2; // 1 slot every 4.2s

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export const WatchRingSection: React.FC<WatchRingSectionProps> = ({
  onAddToCart,
  onOpenBoutique,
  onOpenCart,
  cartCount,
  bagButtonRef,
}) => {
  const { watches: dbWatches, fromDb } = useDbCatalog();

  const ringWatches = useMemo(() => {
    if (fromDb) {
      const valid = dbWatches.filter((w) => w.isAvailable !== false && Boolean(w.image)).slice(0, 6);
      if (valid.length === 6) return valid;
    }
    return RING_WATCH_IDS.map((id) => WATCHES.find((w) => w.id === id)).filter(
      (w): w is WatchProduct => Boolean(w)
    );
  }, [dbWatches, fromDb]);

  const stageWrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const art1Refs = useRef<(HTMLDivElement | null)[]>([]);
  const art2Refs = useRef<(HTMLDivElement | null)[]>([]);
  const shadowRef = useRef<HTMLDivElement>(null);
  const dotsWrapRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const sectionBagRef = useRef<HTMLButtonElement>(null);

  // Selected finish index per ring watch
  const [finishIdxByWatch, setFinishIdxByWatch] = useState<number[]>(() =>
    ringWatches.map(() => 0)
  );
  const finishIdxRef = useRef<number[]>(ringWatches.map(() => 0));

  // Ring state kept in refs for 60fps zero-re-render motion
  const baseAngleRef = useRef(0);
  const autoTurnWeightRef = useRef(1);
  const flingVelRef = useRef(0);
  const draggingRef = useRef(false);
  const wasDragRef = useRef(false);
  const dragStartXRef = useRef(0);
  const lastDragXRef = useRef(0);
  const lastMoveTimeRef = useRef(0);
  const dragAccumRef = useRef(0);
  const ringVelRef = useRef(0);

  // Detail state
  const [openedIdx, setOpenedIdx] = useState<number | null>(null);
  const openedIdxRef = useRef<number | null>(null);
  const detailBlendRef = useRef(0); // 0 -> 1
  const detailTargetRef = useRef(0); // 0 or 1
  const detailAnimStartRef = useRef(0);
  const detailAnimFromRef = useRef(0);

  // Bounce per item when swatch changes
  const bounceStartRef = useRef<number[]>(ringWatches.map(() => 0));

  // Entrance progress
  const enteredOnceRef = useRef(false);
  const entranceStartRef = useRef<number | null>(null);

  // Active front dot index & rolling bottom-left index display
  const [frontDotIdx, setFrontDotIdx] = useState(0);
  const [displayIdx, setDisplayIdx] = useState(0);
  const [indexPhase, setIndexPhase] = useState<'rest' | 'out' | 'in-prep'>('rest');
  const rollTimersRef = useRef<number[]>([]);

  const [addedFeedback, setAddedFeedback] = useState(false);
  const [isPortraitPhone, setIsPortraitPhone] = useState(false);

  useEffect(() => {
    const checkViewport = () => {
      setIsPortraitPhone(window.innerWidth <= 640 && window.innerHeight >= 521);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  // Rolling bottom-left number animation
  const rollIndexTo = useCallback((nextIdx: number) => {
    rollTimersRef.current.forEach((t) => clearTimeout(t));
    rollTimersRef.current = [];

    if (prefersReducedMotion()) {
      setDisplayIdx(nextIdx);
      setIndexPhase('rest');
      return;
    }

    setIndexPhase('out');
    rollTimersRef.current.push(
      window.setTimeout(() => {
        setDisplayIdx(nextIdx);
        setIndexPhase('in-prep');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setIndexPhase('rest');
          });
        });
      }, 280)
    );
  }, []);

  // Trigger entrance once when section scrolls into view
  useEffect(() => {
    const el = stageWrapRef.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      enteredOnceRef.current = true;
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !enteredOnceRef.current) {
          enteredOnceRef.current = true;
          entranceStartRef.current = performance.now() + 200;
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Main 60fps ring RAF loop
  useEffect(() => {
    const reduced = prefersReducedMotion();
    let rafId = 0;
    let lastTime = performance.now();
    let lastFront = -1;

    const frame = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const stageEl = stageRef.current;
      const stageRect = stageEl?.getBoundingClientRect();
      const u = stageRect ? stageRect.width / 1440 : 1;

      const isDetailOpen = detailTargetRef.current === 1 || detailBlendRef.current > 0.001;

      // Update detail blend d
      if (detailBlendRef.current !== detailTargetRef.current) {
        const dur = reduced ? 1 : 560;
        const t = Math.min(1, (now - detailAnimStartRef.current) / dur);
        const eased = easeInOutCubic(t);
        detailBlendRef.current =
          detailAnimFromRef.current +
          (detailTargetRef.current - detailAnimFromRef.current) * eased;
        if (t >= 1) {
          detailBlendRef.current = detailTargetRef.current;
        }
      }

      const d = detailBlendRef.current;

      // Advance ring rotation if not dragging, not open, not hidden, not reduced-motion
      if (!reduced && !draggingRef.current && !isDetailOpen && !document.hidden) {
        if (Math.abs(flingVelRef.current) > 0.0005) {
          baseAngleRef.current += flingVelRef.current;
          flingVelRef.current *= Math.pow(0.92, dtSec * 60);
        } else {
          flingVelRef.current = 0;
        }

        autoTurnWeightRef.current = Math.min(1, autoTurnWeightRef.current + 0.8 * dtSec);
        baseAngleRef.current += OMEGA * dtSec * autoTurnWeightRef.current;
      }

      // Target coordinates in product view
      const targetX = isPortraitPhone ? 718 : 455;
      const targetY = isPortraitPhone ? 275 : 420;
      const targetScale = isPortraitPhone ? 0.86 : 1.14;

      let bestCos = -2;
      let bestIdx = 0;

      // Update each of the 6 watch pieces
      for (let i = 0; i < N; i++) {
        const itemEl = itemRefs.current[i];
        if (!itemEl) continue;

        const theta = baseAngleRef.current + i * STEP;
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const k = (1 + c) / 2;

        if (c > bestCos) {
          bestCos = c;
          bestIdx = i;
        }

        const ringX = CX + R * s;
        const ringY = CY + (1 - k) * DROP;
        const ringScale = S0 * (0.72 + 0.28 * k);
        const ringRot = TILT * s;
        const ringZ = Math.round(k * 100) + 1;

        // Entrance factor
        let entOpacity = 1;
        let entY = 0;
        let entScale = 1;
        if (!reduced && entranceStartRef.current !== null) {
          const elapsed = now - entranceStartRef.current;
          const pRaw = Math.max(0, Math.min(1, (elapsed - (1 - c) * 240) / 900));
          const p = easeOutCubic(pRaw);
          entOpacity = p;
          entY = (1 - p) * 34;
          entScale = 0.95 + 0.05 * p;
        } else if (!reduced && !enteredOnceRef.current) {
          entOpacity = 0;
        }

        // Swatch bounce
        let bounceMult = 1;
        const bStart = bounceStartRef.current[i];
        if (bStart > 0) {
          const bt = (now - bStart) / 420;
          if (bt < 1) {
            bounceMult = 1 + 0.035 * Math.sin(Math.PI * bt);
          } else {
            bounceStartRef.current[i] = 0;
          }
        }

        const activeOpen = openedIdxRef.current;
        if (activeOpen !== null && d > 0) {
          if (i === activeOpen) {
            const x = ringX + (targetX - ringX) * d;
            const y = ringY + (targetY - ringY) * d;
            const sc = (ringScale + (targetScale - ringScale) * d) * bounceMult * entScale;
            const rot = ringRot * (1 - d);
            itemEl.style.transform = `translate3d(${(x * u).toFixed(2)}px, ${((y + entY) * u).toFixed(2)}px, 0) scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
            itemEl.style.zIndex = d > 0.05 ? '300' : String(ringZ);
            itemEl.style.opacity = String(entOpacity);
            itemEl.style.pointerEvents = 'auto';
          } else {
            const openTheta = baseAngleRef.current + activeOpen * STEP;
            const openRingX = CX + R * Math.sin(openTheta);
            const dir = ringX >= openRingX ? 1 : -1;
            const x = ringX + dir * 240 * d;
            const y = ringY;
            const sc = ringScale * (1 - 0.45 * d) * entScale;
            const op = Math.max(0, 1 - 1.4 * d) * entOpacity;
            itemEl.style.transform = `translate3d(${(x * u).toFixed(2)}px, ${((y + entY) * u).toFixed(2)}px, 0) scale(${sc.toFixed(4)}) rotate(${ringRot.toFixed(2)}deg)`;
            itemEl.style.zIndex = String(ringZ);
            itemEl.style.opacity = op.toFixed(3);
            itemEl.style.pointerEvents = d > 0.1 ? 'none' : 'auto';
          }
        } else {
          const sc = ringScale * bounceMult * entScale;
          itemEl.style.transform = `translate3d(${(ringX * u).toFixed(2)}px, ${((ringY + entY) * u).toFixed(2)}px, 0) scale(${sc.toFixed(4)}) rotate(${ringRot.toFixed(2)}deg)`;
          itemEl.style.zIndex = String(ringZ);
          itemEl.style.opacity = String(entOpacity);
          itemEl.style.pointerEvents = 'auto';
        }
      }

      if (bestIdx !== lastFront) {
        lastFront = bestIdx;
        setFrontDotIdx(bestIdx);
      }

      // Floor shadow position & scale
      if (shadowRef.current) {
        const sx = (targetX - 718) * 0.82 * d;
        const sy = (targetY - 418) * d + (isPortraitPhone ? -40 * d : 0);
        const sScaleX = 1 - 0.45 * d;
        shadowRef.current.style.transform = `translate3d(${(sx * u).toFixed(2)}px, ${(sy * u).toFixed(2)}px, 0) scaleX(${sScaleX.toFixed(3)})`;
      }

      // Dots fade
      if (dotsWrapRef.current) {
        dotsWrapRef.current.style.opacity = String(Math.max(0, 1 - d));
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [isPortraitPhone]);

  // Pointer drag & fling handlers on the stage
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || openedIdxRef.current !== null) return;
    draggingRef.current = true;
    wasDragRef.current = false;
    dragStartXRef.current = e.clientX;
    lastDragXRef.current = e.clientX;
    lastMoveTimeRef.current = performance.now();
    dragAccumRef.current = 0;
    ringVelRef.current = 0;
    flingVelRef.current = 0;
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const stageRect = stageRef.current?.getBoundingClientRect();
      const stageScale = stageRect ? stageRect.width / 1440 : 1;
      const dxPx = e.clientX - lastDragXRef.current;
      const dxDesign = dxPx / Math.max(0.2, stageScale);
      const dTheta = dxDesign / R;

      dragAccumRef.current += Math.abs(dxDesign);
      if (dragAccumRef.current > 6) {
        wasDragRef.current = true;
      }

      baseAngleRef.current += dTheta;

      const now = performance.now();
      const dt = Math.max(4, now - lastMoveTimeRef.current);
      const instVel = dTheta * (16.67 / dt);
      ringVelRef.current = 0.6 * ringVelRef.current + 0.4 * instVel;

      lastDragXRef.current = e.clientX;
      lastMoveTimeRef.current = now;
    };

    const onPointerUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      if (wasDragRef.current) {
        flingVelRef.current = Math.max(-0.12, Math.min(0.12, ringVelRef.current));
        autoTurnWeightRef.current = 0;
        window.setTimeout(() => {
          wasDragRef.current = false;
        }, 60);
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  const openProductView = (idx: number) => {
    if (wasDragRef.current) return;
    openedIdxRef.current = idx;
    setOpenedIdx(idx);
    setAddedFeedback(false);
    detailAnimFromRef.current = detailBlendRef.current;
    detailTargetRef.current = 1;
    detailAnimStartRef.current = performance.now();
    rollIndexTo(idx);
    window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 300);
  };

  const closeProductView = useCallback(() => {
    if (openedIdxRef.current === null) return;
    const prevIdx = openedIdxRef.current;
    detailAnimFromRef.current = detailBlendRef.current;
    detailTargetRef.current = 0;
    detailAnimStartRef.current = performance.now();
    setOpenedIdx(null);
    openedIdxRef.current = null;
    rollIndexTo(0);
    window.setTimeout(() => {
      itemRefs.current[prevIdx]?.focus();
    }, 300);
  }, [rollIndexTo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openedIdxRef.current !== null) {
        closeProductView();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeProductView]);

  // Swap swatch colorway with 350ms cross-fade + bounce
  const handleSelectSwatch = (watchIdx: number, swatchIdx: number) => {
    if (finishIdxRef.current[watchIdx] === swatchIdx) return;

    const watch = ringWatches[watchIdx];
    const nextFinish = watch.finishes[swatchIdx];
    const art1 = art1Refs.current[watchIdx];
    const art2 = art2Refs.current[watchIdx];

    finishIdxRef.current[watchIdx] = swatchIdx;
    setFinishIdxByWatch((prev) => prev.map((v, i) => (i === watchIdx ? swatchIdx : v)));
    bounceStartRef.current[watchIdx] = performance.now();

    if (!art1 || !art2 || prefersReducedMotion()) {
      return;
    }

    const nextSrc = nextFinish.previewImage || watch.image;
    const nextFilter = nextFinish.imageFilter || 'none';

    const img2 = art2.querySelector('img');
    if (img2) {
      img2.src = nextSrc;
      img2.style.filter = nextFilter;
    }

    art2.style.transition = 'opacity 0.35s ease';
    art2.style.opacity = '1';

    window.setTimeout(() => {
      const img1 = art1.querySelector('img');
      if (img1) {
        img1.src = nextSrc;
        img1.style.filter = nextFilter;
      }
      art2.style.transition = 'none';
      art2.style.opacity = '0';
    }, 360);
  };

  // Fly-to-bag Bézier arc animation
  const handleAddToBagFromRing = () => {
    if (openedIdx === null) return;
    const watch = ringWatches[openedIdx];
    const finish = watch.finishes[finishIdxByWatch[openedIdx]] || watch.finishes[0];
    const pieceEl = itemRefs.current[openedIdx];

    // Pick visible bag target: either section floating bag or header bag
    const sectionBagRect = sectionBagRef.current?.getBoundingClientRect();
    const headerBagRect = bagButtonRef?.current?.getBoundingClientRect();
    const useHeaderBag =
      headerBagRect && headerBagRect.top >= 0 && headerBagRect.top < window.innerHeight;
    const targetBagEl = useHeaderBag ? bagButtonRef?.current : sectionBagRef.current;
    const bagRect = (useHeaderBag ? headerBagRect : sectionBagRect) || null;

    if (!pieceEl || !bagRect || prefersReducedMotion()) {
      onAddToCart(watch, finish);
      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1800);
      return;
    }

    const pRect = pieceEl.getBoundingClientRect();
    const flyEl = document.createElement('div');
    flyEl.style.position = 'fixed';
    flyEl.style.left = `${pRect.left}px`;
    flyEl.style.top = `${pRect.top}px`;
    flyEl.style.width = `${pRect.width}px`;
    flyEl.style.height = `${pRect.height}px`;
    flyEl.style.zIndex = '1000';
    flyEl.style.pointerEvents = 'none';
    flyEl.style.transformOrigin = '50% 50%';
    flyEl.style.borderRadius = '24px';
    flyEl.style.overflow = 'hidden';
    flyEl.style.filter = 'drop-shadow(0 12px 18px rgba(22, 24, 29, 0.22))';

    const flyImg = document.createElement('img');
    flyImg.src = finish.previewImage || watch.image;
    flyImg.style.width = '100%';
    flyImg.style.height = '100%';
    flyImg.style.objectFit = 'cover';
    if (finish.imageFilter) flyImg.style.filter = finish.imageFilter;
    flyEl.appendChild(flyImg);
    document.body.appendChild(flyEl);

    const endX = bagRect.left + bagRect.width / 2 - pRect.width / 2;
    const endY = bagRect.top + bagRect.height / 2 - pRect.height / 2;
    const ctrlX = pRect.left + 0.62 * (endX - pRect.left);
    const ctrlY = Math.max(0, Math.min(pRect.top, endY) - 0.12 * pRect.height);

    const keyframes: Keyframe[] = [];
    const steps = 25;
    const minScale = Math.max(0.04, (bagRect.width * 0.9) / pRect.width);

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const omt = 1 - t;
      const bx = omt * omt * pRect.left + 2 * omt * t * ctrlX + t * t * endX;
      const by = omt * omt * pRect.top + 2 * omt * t * ctrlY + t * t * endY;
      const dx = bx - pRect.left;
      const dy = by - pRect.top;

      let sc = 1;
      if (t <= 0.12) {
        sc = 1 + 0.06 * Math.sin((t / 0.12) * (Math.PI / 2));
      } else {
        const shrinkT = (t - 0.12) / 0.88;
        sc = 1.06 - (1.06 - minScale) * Math.pow(shrinkT, 0.55);
      }

      const rot = -14 * Math.sin(Math.PI * t);
      const op = t > 0.9 ? 1 - ((t - 0.9) / 0.1) * 0.6 : 1;

      keyframes.push({
        transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`,
        opacity: op,
      });
    }

    const anim = flyEl.animate(keyframes, {
      duration: 950,
      easing: 'cubic-bezier(.45,0,.25,1)',
      fill: 'forwards',
    });

    anim.onfinish = () => {
      flyEl.remove();
      onAddToCart(watch, finish);
      targetBagEl?.animate(
        [
          { transform: 'scale(1) rotate(0deg)' },
          { transform: 'scale(1.28) rotate(-8deg)', offset: 0.35 },
          { transform: 'scale(0.94) rotate(4deg)', offset: 0.7 },
          { transform: 'scale(1) rotate(0deg)' },
        ],
        { duration: 520, easing: 'ease-out' }
      );
    };

    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const activeWatch = openedIdx !== null ? ringWatches[openedIdx] : null;
  const activeFinish =
    openedIdx !== null && activeWatch
      ? activeWatch.finishes[finishIdxByWatch[openedIdx]] || activeWatch.finishes[0]
      : null;

  const isDetail = openedIdx !== null;
  const activeCategoryLabel = ringWatches[displayIdx]?.category.toUpperCase() || 'AUTOMATIQUE';

  // Close button target coordinates inside 1440x900 stage
  const closeTargetX = isPortraitPhone ? 718 + 185 * 0.86 : 455 + 195 * 1.14;
  const closeTargetY = isPortraitPhone ? 275 - 190 * 0.86 : 420 - 190 * 1.14;

  return (
    <section
      id="ring-gallery"
      aria-label="Galerie rotative des montres Bruno's Watch"
      className="relative w-full"
      style={{
        paddingTop: isPortraitPhone ? 'calc(8 * var(--u))' : 'calc(16 * var(--u))',
        paddingBottom: isPortraitPhone ? 'calc(8 * var(--u))' : 'calc(16 * var(--u))',
      }}
    >
      <div
        ref={stageWrapRef}
        className="watch-ring-stage-wrap relative overflow-hidden select-none"
        style={{
          height: isPortraitPhone ? 'max(660px, 90svh)' : 'max(580px, calc(750 * var(--ring-u)))',
          backgroundColor: 'var(--ring-bg)',
        }}
      >
        {/* Edge Chrome: Top-Left */}
        {!isPortraitPhone && (
          <div
            className="ring-caps pointer-events-none absolute z-20"
            style={{
              left: 'max(20px, calc(38 * var(--ring-n)))',
              top: 'max(18px, calc(28 * var(--ring-n)))',
              color: 'var(--ink)',
            }}
          >
            LA GALERIE — 06 CALIBRES
          </div>
        )}

        {/* Edge Chrome: Top-Center */}
        <div
          className="ring-caps pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 text-center whitespace-nowrap"
          style={{
            top: isPortraitPhone ? '20px' : 'max(18px, calc(28 * var(--ring-n)))',
            paddingLeft: '0.28em',
            color: 'var(--muted)',
          }}
        >
          HORLOGERIE MULTICOULEUR
        </div>

        {/* Edge Chrome: Top-Right Bag Pill inside Stage */}
        <div
          className="absolute z-20 flex items-center gap-3"
          style={{
            right: isPortraitPhone ? '16px' : 'max(20px, calc(34 * var(--ring-n)))',
            top: isPortraitPhone ? '14px' : 'max(14px, calc(22 * var(--ring-n)))',
          }}
        >
          {!isPortraitPhone && (
            <span className="ring-caps pointer-events-none hidden sm:inline text-right text-[#5F6572]">
              ACIER 904L &amp; TITANE
            </span>
          )}
          <button
            ref={sectionBagRef}
            type="button"
            onClick={onOpenCart}
            aria-label={`Panier, ${cartCount} article${cartCount > 1 ? 's' : ''}`}
            className="relative flex items-center justify-center rounded-full border border-[#D4CFC6] bg-[#F4F2EE]/90 text-[#16181D] transition-colors hover:border-[#16181D] cursor-pointer"
            style={{
              width: 'max(34px, calc(38 * var(--ring-n)))',
              height: 'max(34px, calc(38 * var(--ring-n)))',
            }}
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" aria-hidden="true">
              <path
                d="M3.5 5.5h9l-.7 8h-7.6z"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="M5.8 5.5V4.4a2.2 2.2 0 0 1 4.4 0v1.1"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#16181D] px-1 text-[9.5px] font-semibold tabular-nums text-[#F4F2EE]">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Far-Left Vertical Label */}
        {!isPortraitPhone && (
          <div
            className="ring-caps pointer-events-none absolute z-20 hidden lg:flex items-center justify-center whitespace-nowrap"
            style={{
              left: '24px',
              top: '50%',
              width: 0,
              transform: 'translateY(-50%) rotate(-90deg)',
              color: 'var(--muted)',
              fontSize: 'max(8px, calc(9 * var(--ring-n)))',
            }}
          >
            BRUNO'S WATCH — COTONOU &amp; BOUTIQUE EN LIGNE
          </div>
        )}

        {/* Bottom-Left Rolling Index & Category Swap */}
        <div
          className="pointer-events-none absolute z-20 flex items-center"
          style={{
            left: isPortraitPhone ? '18px' : 'max(22px, calc(38 * var(--ring-n)))',
            bottom: isPortraitPhone ? '20px' : 'max(20px, calc(32 * var(--ring-n)))',
          }}
        >
          <div
            className="overflow-hidden"
            style={{
              height: '1em',
              fontSize: isPortraitPhone ? '34px' : 'max(34px, calc(48 * var(--ring-n)))',
              lineHeight: 1,
            }}
          >
            <span
              className="font-display block font-light tracking-[-0.04em] tabular-nums"
              style={{
                transform:
                  indexPhase === 'out'
                    ? 'translateY(-110%)'
                    : indexPhase === 'in-prep'
                    ? 'translateY(110%)'
                    : 'translateY(0%)',
                transition:
                  indexPhase === 'in-prep'
                    ? 'none'
                    : 'transform 0.55s cubic-bezier(.65,0,.35,1)',
              }}
            >
              {String(displayIdx + 1).padStart(2, '0')}
            </span>
          </div>

          <div
            style={{
              width: '1px',
              height: isPortraitPhone ? '22px' : 'max(22px, calc(26 * var(--ring-n)))',
              backgroundColor: 'var(--ink)',
              opacity: 0.45,
              margin: isPortraitPhone ? '0 12px' : '0 max(14px, calc(18 * var(--ring-n)))',
            }}
          />

          <div className="relative" style={{ minWidth: '14em', height: '2.6em' }}>
            <div
              className="ring-caps absolute inset-0"
              style={{
                fontSize: 'max(8px, calc(9 * var(--ring-n)))',
                opacity: isDetail ? 0 : 1,
                transform: isDetail ? 'translateY(-8px)' : 'translateY(0)',
                transition: 'opacity 0.45s ease, transform 0.45s ease',
              }}
            >
              <div>{activeCategoryLabel}</div>
              <div className="text-[#5F6572]">COLLECTION</div>
            </div>

            <div
              className="ring-caps absolute inset-0"
              style={{
                fontSize: 'max(8px, calc(9 * var(--ring-n)))',
                opacity: isDetail ? 1 : 0,
                transform: isDetail ? 'translateY(0)' : 'translateY(8px)',
                transition: 'opacity 0.45s ease, transform 0.45s ease',
              }}
            >
              <div>CHOISIR</div>
              <div className="text-[#5F6572]">UNE COULEUR</div>
            </div>
          </div>
        </div>

        {/* Bottom-Center Hint + Direct Boutique Link */}
        <div
          className="absolute z-20 flex items-center gap-4"
          style={{
            left: isPortraitPhone ? 'auto' : '50%',
            right: isPortraitPhone ? '18px' : 'auto',
            transform: isPortraitPhone ? 'none' : 'translateX(-50%)',
            bottom: isPortraitPhone ? '22px' : 'max(22px, calc(34 * var(--ring-n)))',
          }}
        >
          {!isPortraitPhone && (
            <span
              className="ring-caps pointer-events-none hidden md:inline text-[#5F6572]"
              style={{ fontSize: 'max(8.5px, calc(9 * var(--ring-n)))' }}
            >
              GLISSER POUR TOURNER
            </span>
          )}
          <button
            type="button"
            onClick={onOpenBoutique}
            className="ring-caps rounded-full border border-[#C9C5BE] bg-white/75 px-4 py-2 text-[#16181D] transition-colors hover:border-[#16181D] hover:bg-white cursor-pointer whitespace-nowrap"
            style={{ fontSize: 'max(8.5px, calc(9 * var(--ring-n)))' }}
          >
            VOIR LA BOUTIQUE →
          </button>
        </div>

        {/* Centered Stage (logical 1440x900 mapped by --stage-s = stageRect.width/1440) */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            top: isPortraitPhone ? '44%' : '50%',
            width: 'calc(1440 * var(--stage-s))',
            height: 'calc(900 * var(--stage-s))',
            touchAction: 'pan-y',
            cursor: isDetail ? 'default' : draggingRef.current ? 'grabbing' : 'grab',
          }}
        >
          {/* Giant Ghost Word Behind Ring (Cormorant Garamond) */}
          <div
            aria-hidden="true"
            className="font-display pointer-events-none absolute inset-x-0 text-center uppercase select-none"
            style={{
              top: isPortraitPhone ? 'calc(125 * var(--stage-s))' : 'calc(108 * var(--stage-s))',
              fontSize: isPortraitPhone ? 'calc(210 * var(--stage-s))' : 'calc(285 * var(--stage-s))',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              lineHeight: 1,
              color: 'var(--ring-ghost)',
            }}
          >
            TEMPS
          </div>

          {/* Floor Shadow */}
          <div
            ref={shadowRef}
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full"
            style={{
              left: 'calc(370 * var(--stage-s))',
              top: 'calc(686 * var(--stage-s))',
              width: 'calc(700 * var(--stage-s))',
              height: 'calc(48 * var(--stage-s))',
              background:
                'radial-gradient(ellipse at center, rgba(22,24,29,0.16) 0%, rgba(22,24,29,0.06) 55%, transparent 100%)',
              filter: 'blur(3px)',
            }}
          />

          {/* Pagination Dots */}
          <div
            ref={dotsWrapRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 flex items-center"
            style={{
              top: 'calc(752 * var(--stage-s))',
              gap: 'calc(14 * var(--stage-s))',
            }}
          >
            {ringWatches.map((_, idx) => (
              <span
                key={idx}
                className="rounded-full transition-colors duration-500"
                style={{
                  width: 'max(6px, calc(9 * var(--stage-s)))',
                  height: 'max(6px, calc(9 * var(--stage-s)))',
                  backgroundColor: frontDotIdx === idx ? 'var(--ink)' : 'var(--dot)',
                }}
              />
            ))}
          </div>

          {/* Six Floating Watch Elements */}
          {ringWatches.map((watch, idx) => {
            const activeFin = watch.finishes[finishIdxByWatch[idx]] || watch.finishes[0];
            const imgSrc = activeFin.previewImage || watch.image;
            const imgFilter = activeFin.imageFilter || 'none';

            return (
              <div
                key={watch.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                role="button"
                tabIndex={0}
                aria-label={`${watch.name} — ${activeFin.label}`}
                onClick={() => openProductView(idx)}
                onMouseEnter={() => {
                  if (openedIdxRef.current === null) rollIndexTo(idx);
                }}
                onMouseLeave={() => {
                  if (openedIdxRef.current === null) rollIndexTo(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openProductView(idx);
                  }
                }}
                className="group absolute left-0 top-0 cursor-pointer focus-visible:outline-none"
                style={{
                  width: 'calc(380 * var(--stage-s))',
                  height: 'calc(480 * var(--stage-s))',
                  marginLeft: 'calc(-190 * var(--stage-s))',
                  marginTop: 'calc(-240 * var(--stage-s))',
                  transformOrigin: '50% 50%',
                }}
              >
                <div
                  className="relative w-full h-full overflow-hidden shadow-[0_24px_48px_-22px_rgba(22,24,29,0.32)] transition-shadow duration-300 group-hover:shadow-[0_32px_56px_-18px_rgba(22,24,29,0.4)]"
                  style={{
                    borderRadius: 'calc(28 * var(--stage-s))',
                    backgroundColor: '#EAECEE',
                  }}
                >
                  {/* Base art layer */}
                  <div ref={(el) => { art1Refs.current[idx] = el; }} className="absolute inset-0">
                    <img
                      src={imgSrc}
                      alt={`${watch.name} ${activeFin.label}`}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="w-full h-full object-contain p-4"
                      style={{
                        objectPosition: watch.focalPosition || '50% 50%',
                        filter: imgFilter,
                      }}
                    />
                  </div>

                  {/* Cross-fade art2 layer */}
                  <div
                    ref={(el) => { art2Refs.current[idx] = el; }}
                    className="absolute inset-0 pointer-events-none"
                    style={{ opacity: 0 }}
                  >
                    <img
                      src={imgSrc}
                      alt=""
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="w-full h-full object-contain p-4"
                      style={{
                        objectPosition: watch.focalPosition || '50% 50%',
                        filter: imgFilter,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {/* Round Close Button (Product View Only) */}
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeProductView}
            aria-label="Fermer l'aperçu de la montre"
            className="absolute flex items-center justify-center rounded-full border border-[#D4CFC6] bg-[#F4F2EE]/85 text-[#16181D] hover:border-[#16181D] cursor-pointer"
            style={{
              left: `calc(${closeTargetX} * var(--stage-s))`,
              top: `calc(${closeTargetY} * var(--stage-s))`,
              width: 'max(34px, calc(44 * var(--stage-s)))',
              height: 'max(34px, calc(44 * var(--stage-s)))',
              zIndex: 310,
              opacity: isDetail ? 1 : 0,
              pointerEvents: isDetail ? 'auto' : 'none',
              transform: isDetail ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0.6)',
              transition: isDetail
                ? 'opacity 0.35s ease 0.25s, transform 0.45s cubic-bezier(.22,1,.36,1) 0.25s, border-color 0.2s ease'
                : 'opacity 0.2s ease, transform 0.2s ease',
            }}
          >
            <svg viewBox="0 0 12 12" fill="none" className="w-3.5 h-3.5" aria-hidden="true">
              <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>

          {/* Right / Stacked Product Panel (Product View Only) */}
          <div
            className="absolute"
            style={{
              left: isPortraitPhone ? 'calc(50% - 260 * var(--stage-s))' : 'calc(840 * var(--stage-s))',
              top: isPortraitPhone ? 'calc(545 * var(--stage-s))' : 'calc(210 * var(--stage-s))',
              width: isPortraitPhone ? 'calc(520 * var(--stage-s))' : 'calc(480 * var(--stage-s))',
              zIndex: 250,
              pointerEvents: isDetail ? 'auto' : 'none',
            }}
          >
            {activeWatch && activeFinish && (
              <>
                {/* Child 1: Category */}
                <p
                  className="ring-caps text-[#5F6572]"
                  style={{
                    fontSize: isPortraitPhone ? '10px' : 'max(10px, calc(10.5 * var(--stage-s)))',
                    opacity: isDetail ? 1 : 0,
                    transform: isDetail ? 'translateY(0)' : 'translateY(18px)',
                    transition: 'opacity 0.55s ease 0ms, transform 0.7s cubic-bezier(.22,1,.36,1) 0ms',
                  }}
                >
                  {activeWatch.category} · {activeWatch.diameterMm} mm · {activeWatch.reference}
                </p>

                {/* Child 2: Model Name & Prominent Price in Cormorant Garamond */}
                <div
                  style={{
                    marginTop: 'max(6px, calc(10 * var(--stage-s)))',
                    marginBottom: 'max(8px, calc(12 * var(--stage-s)))',
                    opacity: isDetail ? 1 : 0,
                    transform: isDetail ? 'translateY(0)' : 'translateY(18px)',
                    transition: 'opacity 0.55s ease 60ms, transform 0.7s cubic-bezier(.22,1,.36,1) 60ms',
                  }}
                >
                  <h2
                    className="font-display font-semibold tracking-[-0.02em] text-[#16181D]"
                    style={{
                      fontSize: isPortraitPhone ? '28px' : 'max(26px, calc(42 * var(--stage-s)))',
                      lineHeight: 1.05,
                    }}
                  >
                    {activeWatch.name}
                  </h2>
                  <p
                    className="font-display font-semibold tabular-nums text-[#16181D] mt-1"
                    style={{
                      fontSize: isPortraitPhone ? '24px' : 'max(22px, calc(32 * var(--stage-s)))',
                    }}
                  >
                    {formatPriceEur(activeWatch.priceEur)}
                  </p>
                </div>

                {/* Child 3: Description in Outfit */}
                <p
                  className="text-[#5F6572]"
                  style={{
                    fontSize: isPortraitPhone ? '13px' : 'max(12.5px, calc(14.5 * var(--stage-s)))',
                    lineHeight: 1.5,
                    maxWidth: '34em',
                    opacity: isDetail ? 1 : 0,
                    transform: isDetail ? 'translateY(0)' : 'translateY(18px)',
                    transition: 'opacity 0.55s ease 120ms, transform 0.7s cubic-bezier(.22,1,.36,1) 120ms',
                  }}
                >
                  {activeWatch.description}
                </p>

                {/* Child 4: 4 Colour Swatches */}
                <div
                  style={{
                    marginTop: isPortraitPhone ? '14px' : 'max(14px, calc(22 * var(--stage-s)))',
                    marginBottom: isPortraitPhone ? '16px' : 'max(16px, calc(26 * var(--stage-s)))',
                    opacity: isDetail ? 1 : 0,
                    transform: isDetail ? 'translateY(0)' : 'translateY(18px)',
                    transition: 'opacity 0.55s ease 180ms, transform 0.7s cubic-bezier(.22,1,.36,1) 180ms',
                  }}
                >
                  <p className="text-xs font-medium text-[#16181D] mb-2">
                    Coloris : <span className="text-[#5F6572]">{activeFinish.strapName}</span>
                  </p>
                  <div
                    role="radiogroup"
                    aria-label="Couleurs de la montre"
                    className="flex items-center"
                    style={{ gap: 'max(12px, calc(14 * var(--stage-s)))' }}
                  >
                    {activeWatch.finishes.map((fin, fIdx) => {
                      const checked = finishIdxByWatch[openedIdx!] === fIdx;
                      return (
                        <button
                          key={fin.id}
                          type="button"
                          role="radio"
                          aria-checked={checked}
                          aria-label={fin.label}
                          title={fin.label}
                          onClick={() => handleSelectSwatch(openedIdx!, fIdx)}
                          className="swatch-ring-btn relative rounded-full cursor-pointer transition-transform duration-150 hover:scale-105"
                          style={{
                            width: 'max(22px, calc(26 * var(--stage-s)))',
                            height: 'max(22px, calc(26 * var(--stage-s)))',
                            backgroundColor: fin.swatchHex,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Child 5: Add to Bag & View Boutique Actions */}
                <div
                  className="flex flex-wrap items-center gap-5"
                  style={{
                    opacity: isDetail ? 1 : 0,
                    transform: isDetail ? 'translateY(0)' : 'translateY(18px)',
                    transition: 'opacity 0.55s ease 240ms, transform 0.7s cubic-bezier(.22,1,.36,1) 240ms',
                  }}
                >
                  <button
                    type="button"
                    onClick={handleAddToBagFromRing}
                    className="ring-caps border-b border-[#16181D] pb-1.5 text-[#16181D] hover:opacity-65 cursor-pointer"
                    style={{ fontSize: isPortraitPhone ? '10.5px' : 'max(10.5px, calc(11 * var(--stage-s)))' }}
                  >
                    {addedFeedback ? 'AJOUTÉ AU PANIER ✓' : 'AJOUTER AU PANIER →'}
                  </button>

                  <button
                    type="button"
                    onClick={onOpenBoutique}
                    className="ring-caps text-[#5F6572] hover:text-[#16181D] cursor-pointer"
                    style={{ fontSize: isPortraitPhone ? '10px' : 'max(10px, calc(10.5 * var(--stage-s)))' }}
                  >
                    TOUTE LA BOUTIQUE →
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

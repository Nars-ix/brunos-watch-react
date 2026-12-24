import { useCallback, useEffect, useState } from 'react';
import { prefersReducedMotion } from './motion';

/**
 * Révèle une section ou un bloc dès qu'il entre dans le viewport.
 * Utilise une callback ref pour fonctionner même quand le nœud DOM est monté
 * de manière conditionnelle / asynchrone (ex. PromoSection après chargement Supabase).
 */
export function useRevealOnScroll<T extends HTMLElement = HTMLDivElement>(
  threshold = 0.04
): { ref: (node: T | null) => void; visible: boolean } {
  const [node, setNode] = useState<T | null>(null);
  const [visible, setVisible] = useState<boolean>(() => prefersReducedMotion());

  const ref = useCallback((el: T | null) => {
    setNode(el);
  }, []);

  useEffect(() => {
    if (visible || !node) return;

    const checkVisible = () => {
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        setVisible(true);
        return true;
      }
      return false;
    };

    if (checkVisible()) return;

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                setVisible(true);
                observer?.disconnect();
              }
            },
            { threshold, rootMargin: '0px 0px -10px 0px' }
          )
        : null;

    observer?.observe(node);

    const onScroll = () => {
      if (checkVisible()) {
        observer?.disconnect();
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [node, visible, threshold]);

  return { ref, visible };
}

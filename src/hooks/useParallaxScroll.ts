import { useEffect, useRef, useState } from 'react';

/**
 * Hook useParallaxScroll
 * Menggerakkan beberapa layer visual secara GPU-accelerated (translate3d)
 * melalui requestAnimationFrame dan menghormati prefers-reduced-motion.
 */
export function useParallaxScroll() {
  const [scrollY, setScrollY] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setReducedMotion(media.matches);
    syncPreference();
    media.addEventListener('change', syncPreference);

    let rafId: number | null = null;
    const handleScroll = () => {
      if (media.matches) return;
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        setScrollY(window.scrollY);
        rafId = null;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      media.removeEventListener('change', syncPreference);
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const getLayerStyle = (speed: number, maxOffset = 140) => {
    if (reducedMotion) {
      return { transform: 'translate3d(0, 0, 0)' };
    }
    const clamped = Math.min(scrollY * speed, maxOffset);
    return {
      transform: `translate3d(0, ${clamped.toFixed(2)}px, 0)`,
      willChange: 'transform',
    };
  };

  return { scrollY, reducedMotion, getLayerStyle };
}

/**
 * Hook useScrollReveal
 * Mendeteksi kapan kartu memasuki viewport untuk memicu transisi kemunculan halus
 * serta pergeseran kedalaman paralaks mikro.
 */
export function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };
}

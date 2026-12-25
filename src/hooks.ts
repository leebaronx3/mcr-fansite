import { useEffect, type RefObject } from 'react';
import { clamp } from './stage/math';

/**
 * Reports how far a tall section with a sticky child has been scrolled, 0 to 1.
 * Runs only while the section is near the screen.
 */
export function useScrub(ref: RefObject<HTMLElement | null>, onProgress: (progress: number) => void) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = element.getBoundingClientRect();
      onProgress(clamp(-top / Math.max(1, height - window.innerHeight)));
    };
    const schedule = () => (frame ||= requestAnimationFrame(update));
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ref, onProgress]);
}

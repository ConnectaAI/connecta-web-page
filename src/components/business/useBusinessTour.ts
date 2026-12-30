import { useEffect, useRef, useState } from 'react';

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const topOf = (el: Element) => el.getBoundingClientRect().top;

export default function useBusinessTour() {
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const page = root.current!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const tour = page.querySelector<HTMLElement>('#gestion')!;
    const hero = page.querySelector<HTMLElement>('#inicio')!;
    const story = page.querySelector<HTMLElement>('.story')!;
    const entering = page.querySelectorAll<HTMLElement>('#bandeja,#agenda,.closing');
    let frame = 0;
    let pinned = false;
    function update() {
      frame = 0;
      const height = window.innerHeight;
      if (pinned) {
        const progress = clamp(-topOf(tour) / (tour.offsetHeight - height));
        const active = progress < 0.275 ? 0 : progress < 0.685 ? 1 : 2;
        setIndex(active);
        const shift = progress * 2 - active;
        tour.style.setProperty('--progress', String(progress));
        tour.style.setProperty(
          '--shift',
          String(Math.sign(shift) * Math.max(0, Math.abs(shift) - 0.13) * 1.4),
        );
      }
      const drift = motion.matches ? 0 : clamp(-topOf(hero) / hero.offsetHeight);
      hero.style.setProperty('--drift', String(drift));
      entering.forEach((el) =>
        el.style.setProperty(
          '--enter',
          String(motion.matches ? 0 : clamp((topOf(el) / height - 0.3) / 0.7)),
        ),
      );
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function resize() {
      const height = window.innerHeight;
      page.style.setProperty('--screen', height + 'px');
      page.classList.toggle('short', height < 760);
      // Keep ordinary document scrolling if the entire presentation cannot fit.
      const unit = parseFloat(getComputedStyle(page).fontSize);
      const padding = innerWidth <= 650 ? (height < 760 ? 4.55 : 7.6) * unit : 5 * unit + height * 0.15;
      const minimum =
        story.offsetHeight +
        page.querySelector<HTMLElement>('.controls')!.offsetHeight +
        page.querySelector<HTMLElement>('.footbar')!.offsetHeight +
        padding;
      pinned = !motion.matches && height >= minimum;
      page.classList.toggle('pin', pinned);
      if (!pinned) {
        tour.style.removeProperty('--progress');
        tour.style.removeProperty('--shift');
      }
      schedule();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(story);
    resize();
    // The sticky section changes the position of links further down the page.
    const target = document.getElementById(window.location.hash.slice(1));
    if (target && page.contains(target)) target.scrollIntoView({ behavior: 'instant' });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', resize);
    motion.addEventListener('change', resize);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', resize);
      motion.removeEventListener('change', resize);
    };
  }, []);
  function go(next: number) {
    const page = root.current!;
    const tour = page.querySelector<HTMLElement>('#gestion')!;
    const pinned = page.classList.contains('pin');
    if (!pinned) setIndex(next);
    const offset = pinned ? (tour.offsetHeight - innerHeight) * [0.06, 0.47, 0.95][next] : 0;
    if (pinned || Math.abs(topOf(tour)) > innerHeight * 0.25)
      window.scrollTo({
        top: scrollY + topOf(tour) + offset,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
  }
  return { root, index, go };
}

import { useEffect } from 'react';

/**
 * Subtle, website-only reveal and pointer effects.
 * These never touch broker or trading functionality.
 */
export function usePromoMotion() {
  useEffect(() => {
    const page = document.querySelector('.promo-landing');
    if (!page) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const revealTargets = [
      ...page.querySelectorAll(
        '.promo-section-header, .promo-market-state, .promo-tv-panel, .promo-ticker, ' +
          '.promo-join-copy, .promo-social-btn, .promo-feature-card, .promo-plan, ' +
          '.promo-app-cta > *, .promo-footer',
      ),
    ];

    revealTargets.forEach((el, index) => {
      el.classList.add('promo-reveal');
      el.style.setProperty('--promo-reveal-delay', `${Math.min(index % 5, 4) * 75}ms`);
    });

    let observer;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('promo-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.09, rootMargin: '0px 0px -35px 0px' },
      );
      revealTargets.forEach((el) => observer.observe(el));
    } else {
      revealTargets.forEach((el) => el.classList.add('promo-visible'));
    }

    page.classList.add('promo-motion-ready');

    const hoverTargets = [
      ...page.querySelectorAll('.promo-ticker, .promo-feature-card, .promo-plan'),
    ];
    const listeners = [];

    hoverTargets.forEach((el) => {
      const move = (event) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--promo-mouse-x', `${event.clientX - rect.left}px`);
        el.style.setProperty('--promo-mouse-y', `${event.clientY - rect.top}px`);
      };
      const leave = () => {
        el.style.removeProperty('--promo-mouse-x');
        el.style.removeProperty('--promo-mouse-y');
      };
      el.addEventListener('pointermove', move, { passive: true });
      el.addEventListener('pointerleave', leave);
      listeners.push([el, move, leave]);
    });

    let raf = 0;
    const updateScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        const total = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        page.style.setProperty('--promo-page-progress', `${((window.scrollY / total) * 100).toFixed(2)}%`);
        raf = 0;
      });
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });

    return () => {
      observer?.disconnect();
      listeners.forEach(([el, move, leave]) => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      });
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      if (raf) window.cancelAnimationFrame(raf);
      page.classList.remove('promo-motion-ready');
    };
  }, []);
}

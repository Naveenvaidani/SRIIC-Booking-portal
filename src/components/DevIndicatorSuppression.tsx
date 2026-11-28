'use client';

import { useEffect } from 'react';

/**
 * Ensures any Next.js development indicator badge or dev overlay button
 * is forcefully removed from the DOM in real-time.
 */
export default function DevIndicatorSuppression() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const purgeIndicators = () => {
      const selectors = [
        'nextjs-portal',
        '[data-nextjs-dev-tools-indicator]',
        '#nextjs-dev-tools-indicator',
        '[data-nextjs-portal]',
        '#__next-build-watcher'
      ];
      selectors.forEach((sel) => {
        document.querySelectorAll(sel).forEach((el) => {
          el.remove();
        });
      });
    };

    purgeIndicators();
    const observer = new MutationObserver(() => {
      purgeIndicators();
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, []);

  return null;
}

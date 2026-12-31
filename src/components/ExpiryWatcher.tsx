import { useEffect, useRef } from 'react';

interface ExpiryWatcherProps {
  onTick: (nowMs: number) => void;
  intervalMs?: number;
}

/**
 * Isolated headless timer component for periodic check-out expiry (12:00 UTC+8)
 * checks. Keeping the 60-second interval in its own leaf component prevents
 * timer state updates from re-rendering the main App or the 82 PlaceCard items.
 */
export function ExpiryWatcher({ onTick, intervalMs = 60_000 }: ExpiryWatcherProps) {
  const callbackRef = useRef(onTick);
  callbackRef.current = onTick;

  useEffect(() => {
    callbackRef.current(Date.now());
    const timer = window.setInterval(() => {
      callbackRef.current(Date.now());
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);

  return null;
}

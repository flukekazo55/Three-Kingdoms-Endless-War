export interface PlatformInfo {
  isTouch: boolean;
  isMobile: boolean;
  /** Running inside a Capacitor native shell (Phase 2). */
  isNative: boolean;
  prefersReducedMotion: boolean;
  devicePixelRatio: number;
}

export function detectPlatform(): PlatformInfo {
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  return {
    isTouch,
    isMobile: isTouch && coarse,
    isNative: Boolean((window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()),
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    devicePixelRatio: window.devicePixelRatio || 1,
  };
}

export interface LifecycleHandlers {
  /** App hidden, backgrounded or lost focus. */
  onPause(): void;
  onResume?(): void;
}

/** Web lifecycle today; Capacitor's App `pause`/`resume` events map onto the same handlers. */
export function watchLifecycle(h: LifecycleHandlers): () => void {
  const onVisibility = () => (document.hidden ? h.onPause() : h.onResume?.());
  const onBlur = () => h.onPause();
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('blur', onBlur);
  window.addEventListener('pagehide', onBlur);
  return () => {
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('pagehide', onBlur);
  };
}

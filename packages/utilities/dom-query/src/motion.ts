const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

/** Whether the user asked the system to reduce motion */
export function prefersReducedMotion(win: Window): boolean {
  return !!win.matchMedia?.(REDUCED_MOTION_QUERY).matches
}

/** Calls `fn` with the current preference, then on every change */
export function trackPrefersReducedMotion(win: Window, fn: (matches: boolean) => void): VoidFunction {
  const mediaQuery = win.matchMedia?.(REDUCED_MOTION_QUERY)
  if (!mediaQuery) return () => {}

  const onChange = (event: MediaQueryListEvent) => fn(event.matches)
  fn(mediaQuery.matches)
  mediaQuery.addEventListener("change", onChange)
  return () => mediaQuery.removeEventListener("change", onChange)
}

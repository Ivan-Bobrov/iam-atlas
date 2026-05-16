export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

export function shouldReduceHomeMotion() {
  if (typeof window === "undefined" || !("matchMedia" in window)) {
    return false
  }

  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

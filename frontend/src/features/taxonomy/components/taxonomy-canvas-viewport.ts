export const TAXONOMY_CANVAS_MIN_ZOOM = 0.01
export const TAXONOMY_CANVAS_MAX_ZOOM = 1.8
export const TAXONOMY_CANVAS_FIT_VIEW_MAX_ZOOM = 1
/* The bottom margin keeps the hierarchy above the floating controls. */
export const TAXONOMY_CANVAS_FIT_VIEW_PADDING = {
  bottom: "64px",
  top: "12px",
  x: "15.5%",
} as const
export const TAXONOMY_CANVAS_ZOOM_FACTOR = 1.2
export const TAXONOMY_CANVAS_VIEWPORT_ANIMATION_MS = 180

export const taxonomyInitialFitViewOptions = {
  maxZoom: TAXONOMY_CANVAS_FIT_VIEW_MAX_ZOOM,
  padding: TAXONOMY_CANVAS_FIT_VIEW_PADDING,
} as const

export const taxonomyViewportAnimationOptions = {
  duration: TAXONOMY_CANVAS_VIEWPORT_ANIMATION_MS,
} as const

export const taxonomyFitViewOptions = {
  ...taxonomyInitialFitViewOptions,
  ...taxonomyViewportAnimationOptions,
} as const

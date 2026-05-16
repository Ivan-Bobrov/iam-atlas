type ViewportUpdateCallback = () => void

const viewportUpdateCallbacks = new Set<ViewportUpdateCallback>()

let animationFrameId = 0

function runViewportUpdates() {
  animationFrameId = 0

  Array.from(viewportUpdateCallbacks).forEach((callback) => {
    callback()
  })
}

function requestViewportUpdate() {
  if (animationFrameId > 0) {
    return
  }

  animationFrameId = window.requestAnimationFrame(runViewportUpdates)
}

function addViewportUpdateListeners() {
  window.addEventListener("scroll", requestViewportUpdate, {
    passive: true,
  })
  window.addEventListener("resize", requestViewportUpdate)
}

function removeViewportUpdateListeners() {
  window.removeEventListener("scroll", requestViewportUpdate)
  window.removeEventListener("resize", requestViewportUpdate)
}

export function subscribeToViewportUpdates(
  callback: ViewportUpdateCallback
) {
  if (typeof window === "undefined") {
    return () => {}
  }

  const shouldAddListeners = viewportUpdateCallbacks.size === 0

  viewportUpdateCallbacks.add(callback)

  if (shouldAddListeners) {
    addViewportUpdateListeners()
  }

  requestViewportUpdate()

  return () => {
    viewportUpdateCallbacks.delete(callback)

    if (viewportUpdateCallbacks.size > 0) {
      return
    }

    removeViewportUpdateListeners()

    if (animationFrameId > 0) {
      window.cancelAnimationFrame(animationFrameId)
      animationFrameId = 0
    }
  }
}

import { describe, expect, it } from "vitest"

import { shouldReduceHomeMotion } from "./homeMotionPreferences"

import {
  installMatchMediaMock,
  removeWindowProperty,
} from "@test/vitest/dom/browser-api-mocks"

describe("shouldReduceHomeMotion", () => {
  it("uses the non-reduced motion path when matchMedia is unavailable", () => {
    const matchMediaProperty = removeWindowProperty("matchMedia")

    try {
      expect(shouldReduceHomeMotion()).toBe(false)
    } finally {
      matchMediaProperty.restore()
    }
  })

  it("returns false when the reduced-motion media query does not match", () => {
    const matchMedia = installMatchMediaMock(false)

    try {
      expect(shouldReduceHomeMotion()).toBe(false)
    } finally {
      matchMedia.restore()
    }
  })

  it("returns true when the reduced-motion media query matches", () => {
    const matchMedia = installMatchMediaMock(true)

    try {
      expect(shouldReduceHomeMotion()).toBe(true)
    } finally {
      matchMedia.restore()
    }
  })
})

import { describe, expect, it } from "vitest"

import {
  getAppRouteIdForPathname,
  getAppRoutePath,
  normalizeAppPathname,
} from "./routes"

describe("app route metadata", () => {
  it("resolves route paths by route id", () => {
    expect(getAppRoutePath("home")).toBe("/")
    expect(getAppRoutePath("taxonomy")).toBe("/taxonomy")
  })

  it("normalizes route pathnames before matching routes", () => {
    expect(normalizeAppPathname("/taxonomy/")).toBe("/taxonomy")
    expect(getAppRouteIdForPathname("/taxonomy/")).toBe("taxonomy")
  })

  it("falls unknown pathnames back to Home route chrome", () => {
    expect(getAppRouteIdForPathname("/missing")).toBe("home")
  })
})

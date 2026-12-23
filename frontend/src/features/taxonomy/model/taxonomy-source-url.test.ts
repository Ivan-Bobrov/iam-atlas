import { describe, expect, it } from "vitest"

import { isWebUrl } from "./taxonomy-source-url"

describe("isWebUrl", () => {
  it.each([
    "https://doi.org/10.1109/35.312842",
    "http://example.invalid/source",
    "HTTPS://EXAMPLE.INVALID",
  ])("accepts %s", (url) => {
    expect(isWebUrl(url)).toBe(true)
  })

  it.each([
    "",
    "not a url",
    "doi.org/10.1109/35.312842",
    "/relative/path",
    "javascript:alert(1)",
    "data:text/html,source",
    "ftp://example.invalid/source",
  ])("rejects %j", (url) => {
    expect(isWebUrl(url)).toBe(false)
  })
})

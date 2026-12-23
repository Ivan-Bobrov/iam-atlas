/*
 * Source URLs are rendered as links, so only web addresses are accepted.
 */
export function isWebUrl(value: string) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

import type { TaxonomyLoadSnapshotResult } from "./taxonomy-storage"

let hasShownOutdatedCanonicalSnapshotAlert = false

export function resetOutdatedCanonicalSnapshotAlertForTests() {
  hasShownOutdatedCanonicalSnapshotAlert = false
}

export function showOutdatedCanonicalSnapshotAlertOnce(
  result: TaxonomyLoadSnapshotResult
) {
  if (
    result.status !== "outdated-customized" ||
    hasShownOutdatedCanonicalSnapshotAlert
  ) {
    return
  }

  hasShownOutdatedCanonicalSnapshotAlert = true

  window.alert(
    "Your local IAM taxonomy is based on an older bundled canonical taxonomy. " +
      "IAM Atlas is preserving your local changes."
  )
}

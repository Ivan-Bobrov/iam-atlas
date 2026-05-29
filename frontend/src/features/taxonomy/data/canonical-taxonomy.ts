import canonicalTaxonomyBundleJson from "./canonical-taxonomy.json"

import {
  validateCanonicalTaxonomyBundle,
  type CanonicalTaxonomyBundle,
} from "./taxonomy-runtime-validation"

export type { CanonicalTaxonomyBundle } from "./taxonomy-runtime-validation"

function loadCanonicalTaxonomyBundle(): CanonicalTaxonomyBundle {
  const result = validateCanonicalTaxonomyBundle(canonicalTaxonomyBundleJson)

  if (result.status === "invalid") {
    throw new Error(
      `Bundled canonical taxonomy data is invalid: ${result.message}`
    )
  }

  return result.bundle
}

export const canonicalTaxonomyBundle = loadCanonicalTaxonomyBundle()

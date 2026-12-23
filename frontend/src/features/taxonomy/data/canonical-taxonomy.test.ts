import { describe, expect, it } from "vitest"

import { canonicalTaxonomyBundle } from "./canonical-taxonomy"

describe("canonical taxonomy editorial rules", () => {
  it("cites each source URL the same way everywhere", () => {
    const citationsByUrl = new Map<string, Set<string>>()

    for (const node of canonicalTaxonomyBundle.taxonomy.nodes) {
      for (const source of [node.anchorSource, ...node.supportingSources]) {
        const citations = citationsByUrl.get(source.url) ?? new Set()

        citations.add(source.cite)
        citationsByUrl.set(source.url, citations)
      }
    }

    const conflictingCitations = [...citationsByUrl]
      .filter(([, citations]) => citations.size > 1)
      .map(([url, citations]) => ({ citations: [...citations], url }))

    expect(conflictingCitations).toEqual([])
  })
})

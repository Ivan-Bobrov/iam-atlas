import { describe, expect, it } from "vitest"

import { canonicalTaxonomyBundle } from "./canonical-taxonomy"

const workNotePattern = /\b(?:evidence review|fixme|lucid|todo)\b/i

describe("canonical taxonomy editorial rules", () => {
  it("keeps internal work notes out of descriptions", () => {
    const nodeIdsWithWorkNotes = canonicalTaxonomyBundle.taxonomy.nodes
      .filter((node) => workNotePattern.test(node.description))
      .map((node) => node.id)

    expect(nodeIdsWithWorkNotes).toEqual([])
  })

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

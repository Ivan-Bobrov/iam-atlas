import { seedTaxonomyNodes } from "@/features/taxonomy/test-data/seed-taxonomy"

export function TaxonomyOverviewPlaceholder() {
  const rootNode = seedTaxonomyNodes.find((node) => node.parentId === null)
  const rootChildren = seedTaxonomyNodes.filter(
    (node) => node.parentId === rootNode?.id
  )

  return (
    <section
      aria-labelledby="taxonomy-preview-title"
      className="grid gap-8 border-t border-border pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,24rem)]"
    >
      <div className="flex flex-col gap-4">
        <h2 id="taxonomy-preview-title" className="text-xl font-medium">
          Taxonomy preview
        </h2>
        <p className="max-w-2xl leading-7 text-muted-foreground">
          This scaffold keeps IAM Atlas concepts separate from reusable UI
          primitives. The taxonomy feature area will own node models, hierarchy
          rendering, local persistence, and interaction state.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          {rootChildren.map((node) => (
            <div
              className="rounded-lg border border-border px-3 py-2 text-sm"
              key={node.id}
            >
              {node.shortLabel}
            </div>
          ))}
        </div>
      </div>

      <aside className="flex flex-col gap-3 border-l border-border pl-6">
        <p className="text-sm font-medium text-muted-foreground">
          Selected node placeholder
        </p>
        <h3 className="text-xl font-medium">
          {rootNode?.fullLabel ?? "Identity and Access Management"}
        </h3>
        <p className="leading-7 text-muted-foreground">
          {rootNode?.description ??
            "The root concept for the IAM Atlas taxonomy."}
        </p>
      </aside>
    </section>
  )
}

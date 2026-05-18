import { ExternalLink, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import type {
  TaxonomyNode,
  TaxonomySource,
} from "@/features/taxonomy/model/taxonomy-node"
import { cn } from "@/lib/utils"

type TaxonomyNodeDetailsSidebarProps = {
  breadcrumbLabels: readonly string[]
  className?: string
  node: TaxonomyNode
  onClose: () => void
}

type TaxonomyNodeDetailsFieldProps = {
  label: string
  value: string
}

type TaxonomySourceItemProps = {
  source: TaxonomySource
}

function TaxonomyNodeDetailsField({
  label,
  value,
}: TaxonomyNodeDetailsFieldProps) {
  return (
    <div className="flex w-full flex-col gap-0">
      <dt className="text-sm leading-5 font-medium text-text-muted">{label}</dt>
      <dd className="text-base leading-[26px] text-foreground">{value}</dd>
    </div>
  )
}

function TaxonomySourceItem({ source }: TaxonomySourceItemProps) {
  return (
    <div className="flex w-full flex-col gap-0">
      <p className="text-base leading-[26px] text-foreground">{source.cite}</p>
      <a
        aria-label={`View source: ${source.cite}`}
        className="inline-flex w-fit items-center gap-1 rounded-sm text-xs leading-4 text-secondary-foreground outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/30"
        href={source.url}
        rel="noreferrer"
        target="_blank"
      >
        <ExternalLink aria-hidden="true" className="size-3" />
        <span>View source</span>
      </a>
    </div>
  )
}

export function TaxonomyNodeDetailsSidebar({
  breadcrumbLabels,
  className,
  node,
  onClose,
}: TaxonomyNodeDetailsSidebarProps) {
  const supportingSourceCount = node.supportingSources.length

  return (
    <aside
      aria-label="Node details"
      className={cn(
        "flex h-full w-full flex-col overflow-hidden border-l border-border bg-background px-6 py-4 text-foreground",
        className
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
        <header className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl leading-7 font-medium">Node Details</h2>
            <Button
              aria-label="Close node details"
              onClick={onClose}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <X aria-hidden="true" data-icon="inline-start" />
            </Button>
          </div>
          <p className="text-base leading-[26px] text-text-muted">
            {breadcrumbLabels.join("/")}
          </p>
        </header>

        <dl className="flex flex-col gap-5">
          <TaxonomyNodeDetailsField label="Full Label" value={node.fullLabel} />
          <TaxonomyNodeDetailsField
            label="Description"
            value={node.description}
          />

          <div className="flex w-full flex-col gap-0">
            <dt className="text-sm leading-5 font-medium text-text-muted">
              Anchor Source
            </dt>
            <dd>
              <TaxonomySourceItem source={node.anchorSource} />
            </dd>
          </div>

          <div className="flex w-full flex-col gap-1">
            <dt className="text-sm leading-5 font-medium text-text-muted">
              Supporting Sources ({supportingSourceCount})
            </dt>
            <dd className="flex flex-col gap-1">
              {supportingSourceCount > 0 ? (
                node.supportingSources.map((source) => (
                  <TaxonomySourceItem key={source.url} source={source} />
                ))
              ) : (
                <p className="text-base leading-[26px] text-foreground">
                  No supporting sources.
                </p>
              )}
            </dd>
          </div>

          {node.notes ? (
            <TaxonomyNodeDetailsField label="Notes" value={node.notes} />
          ) : null}
        </dl>
      </div>

      <div className="flex shrink-0 flex-col gap-3 border-t border-border py-5">
        <Button className="w-full" disabled type="button">
          Edit node
        </Button>
        <div className="flex gap-3">
          <Button
            className="min-w-0 flex-1"
            disabled
            type="button"
            variant="secondary"
          >
            Create child node
          </Button>
          <Button
            className="min-w-0 flex-1"
            disabled
            type="button"
            variant="destructive"
          >
            Delete node
          </Button>
        </div>
      </div>
    </aside>
  )
}

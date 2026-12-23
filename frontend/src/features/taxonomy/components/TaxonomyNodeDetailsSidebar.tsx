import { ExternalLink } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  TaxonomySidebarActions,
  TaxonomySidebarHeader,
  TaxonomySidebarPanel,
  TaxonomySidebarSectionLabel,
  TaxonomySidebarSourceList,
} from "@/features/taxonomy/components/TaxonomySidebar"
import type {
  TaxonomyNode,
  TaxonomySource,
} from "@/features/taxonomy/model/taxonomy-node"
import type { TaxonomyBreadcrumbItem } from "@/features/taxonomy/model/taxonomy-path"
import { isWebUrl } from "@/features/taxonomy/model/taxonomy-source-url"

type TaxonomyNodeDetailsSidebarProps = {
  breadcrumbItems: readonly TaxonomyBreadcrumbItem[]
  canDeleteNode: boolean
  className?: string
  node: TaxonomyNode
  onClose: () => void
  onCreateChildNode: (nodeId: string) => void
  onDeleteNode: (nodeId: string) => void
  onEditNode: (nodeId: string) => void
  onSelectBreadcrumbNode: (nodeId: string) => void
}

type TaxonomyNodeDetailsFieldProps = {
  label: string
  value: string
}

type TaxonomySourceItemProps = {
  source: TaxonomySource
}

function compareTaxonomySourcesByCitation(
  firstSource: TaxonomySource,
  secondSource: TaxonomySource
) {
  const citationComparison = firstSource.cite.localeCompare(
    secondSource.cite,
    undefined,
    {
      sensitivity: "base",
    }
  )

  return citationComparison === 0
    ? firstSource.url.localeCompare(secondSource.url, undefined, {
        sensitivity: "base",
      })
    : citationComparison
}

function TaxonomyNodeDetailsField({
  label,
  value,
}: TaxonomyNodeDetailsFieldProps) {
  return (
    <div className="flex w-full flex-col gap-1">
      <TaxonomySidebarSectionLabel label={label} />
      <p className="text-base leading-[26px] text-foreground">{value}</p>
    </div>
  )
}

function TaxonomySourceItem({ source }: TaxonomySourceItemProps) {
  return (
    <div className="flex w-full flex-col gap-0">
      <p className="text-base leading-[26px] text-foreground">{source.cite}</p>
      {isWebUrl(source.url) ? (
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
      ) : (
        <p className="text-xs leading-4 break-all text-secondary-foreground">
          {source.url}
        </p>
      )}
    </div>
  )
}

export function TaxonomyNodeDetailsSidebar({
  breadcrumbItems,
  canDeleteNode,
  className,
  node,
  onClose,
  onCreateChildNode,
  onDeleteNode,
  onEditNode,
  onSelectBreadcrumbNode,
}: TaxonomyNodeDetailsSidebarProps) {
  const supportingSourceCount = node.supportingSources.length
  const sortedSupportingSources = [...node.supportingSources].sort(
    compareTaxonomySourcesByCitation
  )

  return (
    <TaxonomySidebarPanel
      aria-label="Node details"
      className={className}
      actions={
        <TaxonomySidebarActions>
          <div className="flex flex-col gap-3">
            <Button
              className="w-full"
              onClick={() => {
                onEditNode(node.id)
              }}
              type="button"
            >
              Edit node
            </Button>
            <div className="flex gap-3">
              <Button
                className="min-w-0 flex-1"
                onClick={() => {
                  onCreateChildNode(node.id)
                }}
                type="button"
                variant="secondary"
              >
                Create child node
              </Button>
              <Button
                className="min-w-0 flex-1"
                disabled={!canDeleteNode}
                onClick={() => {
                  onDeleteNode(node.id)
                }}
                type="button"
                variant="destructive"
              >
                Delete node
              </Button>
            </div>
          </div>
        </TaxonomySidebarActions>
      }
    >
      <TaxonomySidebarHeader
        breadcrumbItems={breadcrumbItems}
        closeLabel="Close node details"
        onClose={onClose}
        onSelectBreadcrumbNode={onSelectBreadcrumbNode}
        title="Node Details"
      />

      <div className="flex flex-col gap-5">
        <TaxonomyNodeDetailsField label="Full Label" value={node.fullLabel} />
        <TaxonomyNodeDetailsField
          label="Description"
          value={node.description}
        />

        <TaxonomySidebarSourceList label="Anchor Source" variant="readonly">
          <TaxonomySourceItem source={node.anchorSource} />
        </TaxonomySidebarSourceList>

        <TaxonomySidebarSourceList
          count={supportingSourceCount}
          label="Supporting Sources"
          variant="readonly"
        >
          {supportingSourceCount > 0 ? (
            sortedSupportingSources.map((source, index) => (
              <TaxonomySourceItem
                key={`${source.cite}-${source.url}-${index}`}
                source={source}
              />
            ))
          ) : (
            <p className="text-base leading-[26px] text-foreground">
              No supporting sources.
            </p>
          )}
        </TaxonomySidebarSourceList>

        {node.notes ? (
          <TaxonomyNodeDetailsField label="Notes" value={node.notes} />
        ) : null}
      </div>
    </TaxonomySidebarPanel>
  )
}

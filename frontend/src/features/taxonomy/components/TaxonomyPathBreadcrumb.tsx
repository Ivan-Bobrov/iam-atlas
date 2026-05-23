import { Fragment, useCallback, useLayoutEffect, useRef, useState } from "react"

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { TaxonomyBreadcrumbItem } from "@/features/taxonomy/model/taxonomy-path"
import { cn } from "@/lib/utils"

type TaxonomyPathBreadcrumbProps = {
  className?: string | undefined
  items: readonly TaxonomyBreadcrumbItem[]
  onSelectNode?: ((nodeId: string) => void) | undefined
}

type TaxonomyBreadcrumbItemRole = "ancestor" | "current" | "root"

type TaxonomyPathBreadcrumbEntry =
  | {
      item: TaxonomyBreadcrumbItem
      role: TaxonomyBreadcrumbItemRole
      type: "item"
    }
  | {
      items: readonly TaxonomyBreadcrumbItem[]
      role: "ellipsis"
      type: "ellipsis"
    }

type TaxonomyBreadcrumbDisplayMode = "collapsed" | "full"

const taxonomyBreadcrumbBaseLabelClassName = "align-bottom text-text-muted"

const taxonomyBreadcrumbActionClassName =
  "rounded-sm text-left underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/30"

const taxonomyBreadcrumbMenuItemClassName =
  "line-clamp-2 whitespace-normal rounded-sm break-words leading-snug transition-colors hover:bg-primary/10 hover:text-foreground data-[highlighted]:bg-primary/10 data-[highlighted]:text-foreground"

function getTaxonomyBreadcrumbItemRole(
  index: number,
  length: number
): TaxonomyBreadcrumbItemRole {
  if (index === 0) {
    return "root"
  }

  if (index === length - 1) {
    return "current"
  }

  return "ancestor"
}

function getFullTaxonomyPathBreadcrumbEntries(
  items: readonly TaxonomyBreadcrumbItem[]
): readonly TaxonomyPathBreadcrumbEntry[] {
  return items.map((item, index) => ({
    item,
    role: getTaxonomyBreadcrumbItemRole(index, items.length),
    type: "item",
  }))
}

function getCollapsedTaxonomyPathBreadcrumbEntries(
  items: readonly TaxonomyBreadcrumbItem[]
): readonly TaxonomyPathBreadcrumbEntry[] {
  const currentItem = items[items.length - 1]
  const ancestorItems = items.slice(0, -1)

  if (!currentItem) {
    return []
  }

  if (ancestorItems.length === 0) {
    return [
      {
        item: currentItem,
        role: "current",
        type: "item",
      },
    ]
  }

  return [
    {
      items: ancestorItems,
      role: "ellipsis",
      type: "ellipsis",
    },
    {
      item: currentItem,
      role: "current",
      type: "item",
    },
  ]
}

function getTaxonomyPathBreadcrumbEntries({
  isCollapsed,
  items,
}: {
  isCollapsed: boolean
  items: readonly TaxonomyBreadcrumbItem[]
}): readonly TaxonomyPathBreadcrumbEntry[] {
  return isCollapsed
    ? getCollapsedTaxonomyPathBreadcrumbEntries(items)
    : getFullTaxonomyPathBreadcrumbEntries(items)
}

function getElementLayoutWidth(element: HTMLElement | null) {
  if (!element) {
    return 0
  }

  return (
    element.getBoundingClientRect().width ||
    element.scrollWidth ||
    element.clientWidth
  )
}

function getAncestorMenuLabel(count: number) {
  return `Show ${count} ancestor ${count === 1 ? "node" : "nodes"}`
}

function getTaxonomyBreadcrumbItemClassName(
  entry: TaxonomyPathBreadcrumbEntry,
  mode: TaxonomyBreadcrumbDisplayMode
) {
  if (entry.type === "ellipsis") {
    return "shrink-0"
  }

  if (mode === "full") {
    return "shrink-0"
  }

  if (entry.role === "root") {
    return "shrink-0"
  }

  if (entry.role === "current") {
    return "min-w-0 shrink"
  }

  return "min-w-0 shrink"
}

function getTaxonomyBreadcrumbLabelClassName({
  mode,
  role,
}: {
  mode: TaxonomyBreadcrumbDisplayMode
  role: TaxonomyBreadcrumbItemRole
}) {
  if (mode === "full" || role === "root") {
    return cn(
      taxonomyBreadcrumbBaseLabelClassName,
      "inline-block whitespace-nowrap"
    )
  }

  if (role === "current") {
    return cn(
      taxonomyBreadcrumbBaseLabelClassName,
      "block max-w-[14rem] min-w-0 truncate sm:max-w-[16rem]"
    )
  }

  return cn(
    taxonomyBreadcrumbBaseLabelClassName,
    "block max-w-[8rem] min-w-0 truncate @sm/taxonomy-breadcrumb:max-w-[10rem]"
  )
}

function getTaxonomyBreadcrumbActionClassName(
  mode: TaxonomyBreadcrumbDisplayMode,
  role: TaxonomyBreadcrumbItemRole
) {
  return cn(
    getTaxonomyBreadcrumbLabelClassName({ mode, role }),
    taxonomyBreadcrumbActionClassName
  )
}

function getTaxonomyBreadcrumbSeparatorClassName() {
  return "shrink-0 text-text-muted"
}

function TaxonomyBreadcrumbItemContent({
  isCurrentPage,
  item,
  mode,
  onSelectNode,
  role,
}: {
  isCurrentPage: boolean
  item: TaxonomyBreadcrumbItem
  mode: TaxonomyBreadcrumbDisplayMode
  onSelectNode?: ((nodeId: string) => void) | undefined
  role: TaxonomyBreadcrumbItemRole
}) {
  const labelClassName = getTaxonomyBreadcrumbLabelClassName({ mode, role })

  if (isCurrentPage) {
    return (
      <BreadcrumbPage className={labelClassName} title={item.pathLabel}>
        {item.label}
      </BreadcrumbPage>
    )
  }

  if (onSelectNode) {
    return (
      <BreadcrumbLink
        asChild
        className={getTaxonomyBreadcrumbActionClassName(mode, role)}
      >
        <button
          aria-label={`Go to ${item.pathLabel}`}
          onClick={() => {
            onSelectNode(item.id)
          }}
          title={item.pathLabel}
          type="button"
        >
          {item.label}
        </button>
      </BreadcrumbLink>
    )
  }

  return (
    <span className={labelClassName} title={item.pathLabel}>
      {item.label}
    </span>
  )
}

function TaxonomyBreadcrumbEllipsisMenu({
  items,
  onSelectNode,
}: {
  items: readonly TaxonomyBreadcrumbItem[]
  onSelectNode?: ((nodeId: string) => void) | undefined
}) {
  const triggerLabel = getAncestorMenuLabel(items.length)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label={triggerLabel}
          className="inline-flex size-6 items-center justify-center rounded-sm text-text-muted outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
          title={triggerLabel}
          type="button"
        >
          <BreadcrumbEllipsis className="size-auto" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-auto max-w-[min(24rem,calc(100vw-2rem))] rounded-sm"
      >
        <DropdownMenuGroup>
          {items.map((item) => (
            <DropdownMenuItem
              aria-label={
                onSelectNode ? `Go to ${item.pathLabel}` : item.pathLabel
              }
              className={taxonomyBreadcrumbMenuItemClassName}
              key={item.id}
              onSelect={() => {
                onSelectNode?.(item.id)
              }}
              title={item.pathLabel}
            >
              {item.pathLabel}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function TaxonomyPathBreadcrumb({
  className,
  items,
  onSelectNode,
}: TaxonomyPathBreadcrumbProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const containerRef = useRef<HTMLElement | null>(null)
  const measurementRef = useRef<HTMLElement | null>(null)

  const updateCollapseState = useCallback(() => {
    const containerWidth = getElementLayoutWidth(containerRef.current)
    const fullPathWidth = getElementLayoutWidth(measurementRef.current)
    const nextIsCollapsed =
      items.length > 1 && containerWidth > 0 && fullPathWidth > containerWidth

    setIsCollapsed((currentIsCollapsed) =>
      currentIsCollapsed === nextIsCollapsed
        ? currentIsCollapsed
        : nextIsCollapsed
    )
  }, [items])

  useLayoutEffect(() => {
    updateCollapseState()
  }, [updateCollapseState])

  useLayoutEffect(() => {
    const containerElement = containerRef.current
    const measurementElement = measurementRef.current

    if (
      !containerElement ||
      !measurementElement ||
      typeof ResizeObserver !== "function"
    ) {
      return
    }

    const observer = new ResizeObserver(() => {
      updateCollapseState()
    })

    observer.observe(containerElement)
    observer.observe(measurementElement)

    return () => {
      observer.disconnect()
    }
  }, [updateCollapseState])

  if (items.length === 0) {
    return null
  }

  const mode: TaxonomyBreadcrumbDisplayMode = isCollapsed ? "collapsed" : "full"
  const entries = getTaxonomyPathBreadcrumbEntries({ isCollapsed, items })
  const currentItem = items[items.length - 1]

  return (
    <Breadcrumb
      className={cn(
        "@container/taxonomy-breadcrumb relative min-w-0",
        className
      )}
      data-taxonomy-breadcrumb-container="true"
      ref={containerRef}
      title={currentItem?.pathLabel}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none invisible absolute top-0 left-0 w-max max-w-none text-sm leading-5 whitespace-nowrap text-text-muted"
        data-taxonomy-breadcrumb-measurement="full"
        ref={measurementRef}
      >
        {currentItem?.pathLabel}
      </span>
      <BreadcrumbList
        className="min-w-0 flex-nowrap gap-x-1 gap-y-1 overflow-hidden text-sm leading-5 text-text-muted sm:gap-x-1"
        data-taxonomy-breadcrumb-mode={mode}
      >
        {entries.map((entry, index) => {
          const isCurrentPage = index === entries.length - 1
          const key =
            entry.type === "item"
              ? entry.item.id
              : `ellipsis-${entry.items.map((item) => item.id).join("-")}`

          return (
            <Fragment key={key}>
              <BreadcrumbItem
                className={getTaxonomyBreadcrumbItemClassName(entry, mode)}
                data-taxonomy-breadcrumb-entry={entry.role}
              >
                {entry.type === "ellipsis" ? (
                  <TaxonomyBreadcrumbEllipsisMenu
                    items={entry.items}
                    onSelectNode={onSelectNode}
                  />
                ) : (
                  <TaxonomyBreadcrumbItemContent
                    isCurrentPage={isCurrentPage}
                    item={entry.item}
                    mode={mode}
                    onSelectNode={onSelectNode}
                    role={entry.role}
                  />
                )}
              </BreadcrumbItem>
              {isCurrentPage ? null : (
                <BreadcrumbSeparator
                  className={getTaxonomyBreadcrumbSeparatorClassName()}
                >
                  /
                </BreadcrumbSeparator>
              )}
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

import { useEffect, useRef, type MouseEvent } from "react"
import { ChevronDown, ChevronRight, Search } from "lucide-react"

import type { TaxonomySearchResult } from "@/features/taxonomy/search/taxonomy-search"
import { cn } from "@/lib/utils"

type TaxonomySearchControlProps = {
  expandedResultNodeId: null | string
  isOpen: boolean
  onClose: () => void
  onOpen: () => void
  onQueryChange: (query: string) => void
  onSelectResult: (nodeId: string) => void
  onToggleResultDetails: (nodeId: string) => void
  query: string
  results: readonly TaxonomySearchResult[]
}

type TaxonomySearchResultItemProps = {
  isExpanded: boolean
  onSelect: (nodeId: string) => void
  onToggleDetails: (nodeId: string) => void
  result: TaxonomySearchResult
}

function TaxonomySearchResultItem({
  isExpanded,
  onSelect,
  onToggleDetails,
  result,
}: TaxonomySearchResultItemProps) {
  const ToggleIcon = isExpanded ? ChevronDown : ChevronRight
  const hierarchyContext = result.hierarchyContext || "Root node"

  function handleSelectResult() {
    onSelect(result.nodeId)
  }

  function handleToggleDetails(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation()
    onToggleDetails(result.nodeId)
  }

  return (
    <li className="rounded-md transition-colors hover:bg-muted">
      <div className="flex items-start gap-1 px-2 py-1.5">
        <button
          aria-expanded={isExpanded}
          aria-label={`${isExpanded ? "Hide" : "Show"} match details for ${result.shortLabel}`}
          className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-sm text-foreground/80 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
          onClick={handleToggleDetails}
          type="button"
        >
          <ToggleIcon aria-hidden="true" className="size-3" />
        </button>
        <button
          aria-label={`Select ${result.shortLabel} search result`}
          className="min-w-0 flex-1 rounded-sm text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
          onClick={handleSelectResult}
          type="button"
        >
          <p className="truncate text-xs leading-4 font-medium text-foreground">
            {result.shortLabel}
          </p>
          <p
            className="truncate text-xs leading-4 text-text-muted"
            title={hierarchyContext}
          >
            {hierarchyContext}
          </p>
        </button>
      </div>

      {isExpanded ? (
        <dl className="flex flex-col gap-1 border-t border-border/60 px-2 py-2">
          {result.matches.map((match, index) => (
            <div className="min-w-0" key={`${match.type}-${index}`}>
              <dt className="text-xs leading-4 font-medium text-foreground">
                {match.type}
              </dt>
              <dd
                className="truncate text-xs leading-4 text-text-muted"
                title={match.value}
              >
                {match.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </li>
  )
}

export function TaxonomySearchControl({
  expandedResultNodeId,
  isOpen,
  onClose,
  onOpen,
  onQueryChange,
  onSelectResult,
  onToggleResultDetails,
  query,
  results,
}: TaxonomySearchControlProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const trimmedQuery = query.trim()

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus()
    }
  }, [isOpen])
  useEffect(() => {
    if (!isOpen) {
      return
    }

    function isInsideSearchRoot(event: Event) {
      const target = event.target

      return (
        target instanceof Node &&
        rootRef.current !== null &&
        rootRef.current.contains(target)
      )
    }

    function handlePointerDown(event: PointerEvent) {
      if (!isInsideSearchRoot(event)) {
        onClose()
      }
    }

    function handleFocusIn(event: FocusEvent) {
      if (!isInsideSearchRoot(event)) {
        onClose()
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("focusin", handleFocusIn)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("focusin", handleFocusIn)
    }
  }, [isOpen, onClose])

  if (!isOpen) {
    return (
      <button
        aria-label="Open taxonomy search"
        className="inline-flex size-taxonomy-control items-center justify-center rounded-lg bg-background p-3 text-foreground shadow-floating-control transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30"
        onClick={onOpen}
        type="button"
      >
        <Search aria-hidden="true" className="size-6" />
      </button>
    )
  }

  return (
    <div className="flex flex-col items-end gap-2" ref={rootRef}>
      {trimmedQuery ? (
        <div className="max-h-[min(50svh,24rem)] w-taxonomy-search-width overflow-y-auto rounded-lg bg-background p-2 text-foreground shadow-floating-control">
          {results.length > 0 ? (
            <ul
              aria-label="Taxonomy search results"
              className="flex flex-col gap-1"
            >
              {results.map((result) => (
                <TaxonomySearchResultItem
                  isExpanded={expandedResultNodeId === result.nodeId}
                  key={result.nodeId}
                  onSelect={onSelectResult}
                  onToggleDetails={onToggleResultDetails}
                  result={result}
                />
              ))}
            </ul>
          ) : (
            <p
              className="px-2 py-1 text-xs leading-4 text-text-muted"
              role="status"
            >
              No matching node was found.
            </p>
          )}
        </div>
      ) : null}

      <div
        aria-label="Taxonomy search"
        className="flex h-taxonomy-control w-taxonomy-search-width items-center gap-2 rounded-lg bg-background p-3 text-foreground shadow-floating-control"
        role="search"
      >
        <Search aria-hidden="true" className="size-6 shrink-0" />
        <label className="sr-only" htmlFor="taxonomy-search">
          Search taxonomy
        </label>
        <input
          className={cn(
            "min-w-0 flex-1 bg-transparent text-sm leading-5 font-medium text-foreground outline-none",
            "placeholder:text-text-placeholder"
          )}
          id="taxonomy-search"
          onChange={(event) => {
            onQueryChange(event.target.value)
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault()
              onClose()
            }
          }}
          placeholder="Search nodes"
          ref={inputRef}
          type="search"
          value={query}
        />
      </div>
    </div>
  )
}

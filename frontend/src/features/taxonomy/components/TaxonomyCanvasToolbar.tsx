import { useCallback, type ComponentType } from "react"
import {
  Download,
  Maximize2,
  Minus,
  Plus,
  Upload,
  type LucideProps,
} from "lucide-react"
import { useReactFlow } from "@xyflow/react"

import { cn } from "@/lib/utils"

import {
  TAXONOMY_CANVAS_MAX_ZOOM,
  TAXONOMY_CANVAS_MIN_ZOOM,
  TAXONOMY_CANVAS_ZOOM_FACTOR,
  taxonomyFitViewOptions,
  taxonomyViewportAnimationOptions,
} from "./taxonomy-canvas-viewport"

type ToolbarButtonProps = {
  Icon: ComponentType<LucideProps>
  disabled?: boolean
  label: string
  onClick: () => void
}

type ZoomDirection = "in" | "out"

function getNextZoom(currentZoom: number, direction: ZoomDirection) {
  if (direction === "in") {
    return Math.min(
      currentZoom * TAXONOMY_CANVAS_ZOOM_FACTOR,
      TAXONOMY_CANVAS_MAX_ZOOM
    )
  }

  return Math.max(
    currentZoom / TAXONOMY_CANVAS_ZOOM_FACTOR,
    TAXONOMY_CANVAS_MIN_ZOOM
  )
}

function ToolbarButton({ Icon, disabled, label, onClick }: ToolbarButtonProps) {
  return (
    <button
      aria-label={label}
      className="nodrag nopan nowheel inline-flex size-6 items-center justify-center rounded-sm text-foreground/80 transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <Icon aria-hidden="true" className="size-6" />
    </button>
  )
}

type TaxonomyCanvasToolbarProps = {
  className?: string
  isImportExportDisabled?: boolean
  onExportTaxonomyJson: () => void
  onImportTaxonomyJson: () => void
}

export function TaxonomyCanvasToolbar({
  className,
  isImportExportDisabled = false,
  onExportTaxonomyJson,
  onImportTaxonomyJson,
}: TaxonomyCanvasToolbarProps) {
  const { fitView, getZoom, viewportInitialized, zoomTo } = useReactFlow()
  const controlsDisabled = !viewportInitialized
  const zoomViewport = useCallback(
    (direction: ZoomDirection) => {
      if (!viewportInitialized) {
        return
      }

      void zoomTo(
        getNextZoom(getZoom(), direction),
        taxonomyViewportAnimationOptions
      )
    },
    [getZoom, viewportInitialized, zoomTo]
  )
  const handleZoomIn = useCallback(() => {
    zoomViewport("in")
  }, [zoomViewport])
  const handleZoomOut = useCallback(() => {
    zoomViewport("out")
  }, [zoomViewport])
  const handleFitView = useCallback(() => {
    if (!viewportInitialized) {
      return
    }

    void fitView(taxonomyFitViewOptions)
  }, [fitView, viewportInitialized])

  return (
    <div
      aria-label="Taxonomy workspace controls"
      className={cn(
        "flex h-taxonomy-control w-taxonomy-toolbar-width items-center justify-center gap-2 rounded-lg bg-background px-2 py-3 text-foreground shadow-floating-control",
        className
      )}
      role="toolbar"
    >
      <ToolbarButton
        Icon={Plus}
        disabled={controlsDisabled}
        label="Zoom in"
        onClick={handleZoomIn}
      />
      <ToolbarButton
        Icon={Minus}
        disabled={controlsDisabled}
        label="Zoom out"
        onClick={handleZoomOut}
      />
      <ToolbarButton
        Icon={Maximize2}
        disabled={controlsDisabled}
        label="Fit taxonomy view"
        onClick={handleFitView}
      />
      <ToolbarButton
        Icon={Download}
        disabled={isImportExportDisabled}
        label="Export taxonomy JSON"
        onClick={onExportTaxonomyJson}
      />
      <ToolbarButton
        Icon={Upload}
        disabled={isImportExportDisabled}
        label="Import taxonomy JSON"
        onClick={onImportTaxonomyJson}
      />
    </div>
  )
}

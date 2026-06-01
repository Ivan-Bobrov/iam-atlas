import type { ComponentType, ReactNode } from "react"
import { vi } from "vitest"

type TestNode = {
  data?: Record<string, unknown>
  height?: number
  id: string
  position?: {
    x: number
    y: number
  }
  type?: string
  width?: number
}

type TestNodeComponentProps = {
  data: Record<string, unknown>
  dragging: boolean
  id: string
  isConnectable: boolean
  positionAbsoluteX: number
  positionAbsoluteY: number
  selected: boolean
  type: string
  zIndex: number
}

type TestReactFlowProps = {
  children?: ReactNode
  edges?: readonly unknown[]
  edgeTypes?: Record<string, ComponentType<Record<string, unknown>>>
  fitView?: boolean
  fitViewOptions?: {
    maxZoom?: number
    padding?: number
  }
  maxZoom?: number
  minZoom?: number
  nodeTypes?: Record<string, ComponentType<TestNodeComponentProps>>
  nodes?: readonly TestNode[]
  nodesConnectable?: boolean
  nodesDraggable?: boolean
  proOptions?: {
    hideAttribution?: boolean
  }
}

type TestHandleProps = {
  className?: string
  id?: string
  isConnectable?: boolean
  position: string
  type: string
}

export const reactFlowActions = {
  fitView: vi.fn(() => Promise.resolve(true)),
  getZoom: vi.fn(() => 1),
  zoomTo: vi.fn(() => Promise.resolve(true)),
}

export function createReactFlowTestModule() {
  return {
    Handle({ className, id, isConnectable, position, type }: TestHandleProps) {
      return (
        <span
          className={className}
          data-handle-id={id}
          data-is-connectable={isConnectable}
          data-position={position}
          data-testid={`react-flow-handle-${type}-${position}`}
          data-type={type}
        />
      )
    },
    Position: {
      Bottom: "bottom",
      Left: "left",
      Right: "right",
      Top: "top",
    },
    ReactFlow({
      children,
      edges = [],
      edgeTypes = {},
      fitView = false,
      fitViewOptions,
      maxZoom,
      minZoom,
      nodeTypes = {},
      nodes = [],
      nodesConnectable = true,
      nodesDraggable = true,
      proOptions,
    }: TestReactFlowProps) {
      return (
        <div
          aria-label="React Flow canvas"
          data-edge-count={edges.length}
          data-edge-type-count={Object.keys(edgeTypes).length}
          data-edge-types={Object.keys(edgeTypes).sort().join(",")}
          data-fit-view-max-zoom={fitViewOptions?.maxZoom}
          data-fit-view-padding={fitViewOptions?.padding}
          data-fit-view={fitView}
          data-hide-attribution={proOptions?.hideAttribution ?? false}
          data-max-zoom={maxZoom}
          data-min-zoom={minZoom}
          data-nodes-connectable={nodesConnectable}
          data-nodes-draggable={nodesDraggable}
          data-testid="react-flow"
          role="group"
        >
          {nodes.map((node) => {
            const NodeComponent = node.type ? nodeTypes[node.type] : undefined

            return (
              <div
                data-height={node.height}
                data-node-id={node.id}
                data-testid={`react-flow-node-${node.id}`}
                data-width={node.width}
                key={node.id}
              >
                {NodeComponent ? (
                  <NodeComponent
                    data={node.data ?? {}}
                    dragging={false}
                    id={node.id}
                    isConnectable={false}
                    positionAbsoluteX={node.position?.x ?? 0}
                    positionAbsoluteY={node.position?.y ?? 0}
                    selected={false}
                    type={node.type ?? "default"}
                    zIndex={0}
                  />
                ) : (
                  String(node.data?.label ?? node.id)
                )}
              </div>
            )
          })}
          {children}
        </div>
      )
    },
    ReactFlowProvider({ children }: { children: ReactNode }) {
      return <div data-testid="react-flow-provider">{children}</div>
    },
    useReactFlow() {
      return {
        ...reactFlowActions,
        viewportInitialized: true,
      }
    },
  }
}

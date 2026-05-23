import type { ReactNode } from "react"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { FieldLabel } from "@/components/ui/field"
import { Separator } from "@/components/ui/separator"
import { TaxonomyPathBreadcrumb } from "@/features/taxonomy/components/TaxonomyPathBreadcrumb"
import type { TaxonomyBreadcrumbItem } from "@/features/taxonomy/model/taxonomy-path"
import { cn } from "@/lib/utils"

type TaxonomySidebarPanelProps = {
  "aria-label": string
  actions: ReactNode
  children: ReactNode
  className?: string | undefined
}

type TaxonomySidebarHeaderProps = {
  breadcrumbItems?: readonly TaxonomyBreadcrumbItem[] | undefined
  closeLabel: string
  onClose: () => void
  onSelectBreadcrumbNode?: ((nodeId: string) => void) | undefined
  title: string
}

type TaxonomySidebarSectionLabelProps = {
  action?: ReactNode | undefined
  count?: number | undefined
  htmlFor?: string | undefined
  label: string
  required?: boolean
  size?: "md" | "sm"
}

type TaxonomySidebarActionsProps = {
  children: ReactNode
  className?: string | undefined
}

type TaxonomySidebarSourceListProps = {
  action?: ReactNode | undefined
  children: ReactNode
  count?: number | undefined
  label: string
  required?: boolean
  variant: "editable" | "readonly"
}

export function TaxonomySidebarPanel({
  actions,
  children,
  className,
  ...props
}: TaxonomySidebarPanelProps) {
  return (
    <aside
      className={cn(
        "flex h-full min-h-0 w-full flex-col overflow-hidden border-l border-border bg-background px-6 pt-4 pb-[calc(var(--floating-control-offset)+var(--taxonomy-control-size)+24px)] text-foreground md:pb-4",
        className
      )}
      data-taxonomy-sidebar="panel"
      {...props}
    >
      <div
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain"
        data-taxonomy-sidebar="content"
      >
        {children}
      </div>
      {actions}
    </aside>
  )
}

export function TaxonomySidebarHeader({
  breadcrumbItems,
  closeLabel,
  onClose,
  onSelectBreadcrumbNode,
  title,
}: TaxonomySidebarHeaderProps) {
  return (
    <header className="flex flex-col gap-3" data-taxonomy-sidebar="header">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl leading-7 font-medium">{title}</h2>
        <Button
          aria-label={closeLabel}
          onClick={onClose}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <X aria-hidden="true" data-icon="inline-start" />
        </Button>
      </div>
      {breadcrumbItems && breadcrumbItems.length > 0 ? (
        <TaxonomyPathBreadcrumb
          items={breadcrumbItems}
          onSelectNode={onSelectBreadcrumbNode}
        />
      ) : null}
    </header>
  )
}

export function TaxonomySidebarSectionLabel({
  action,
  count,
  htmlFor,
  label,
  required = false,
  size = "md",
}: TaxonomySidebarSectionLabelProps) {
  const labelContent = (
    <span className="inline-flex min-w-0 items-center gap-1">
      <span className="truncate">
        {count === undefined ? label : `${label} (${count})`}
      </span>
      {required ? (
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      ) : null}
    </span>
  )
  const labelClassName = cn(
    "min-w-0 font-medium text-text-muted",
    size === "sm" ? "text-xs leading-4" : "text-sm leading-5"
  )

  return (
    <div
      className="flex min-h-5 w-full items-center justify-between gap-3"
      data-taxonomy-sidebar="section-label"
    >
      {htmlFor ? (
        <FieldLabel className={labelClassName} htmlFor={htmlFor}>
          {labelContent}
        </FieldLabel>
      ) : (
        <div className={labelClassName}>{labelContent}</div>
      )}
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export function TaxonomySidebarActions({
  children,
  className,
}: TaxonomySidebarActionsProps) {
  return (
    <div
      className={cn("flex shrink-0 flex-col gap-5 pt-5", className)}
      data-taxonomy-sidebar="actions"
    >
      <Separator />
      {children}
    </div>
  )
}

export function TaxonomySidebarSourceList({
  action,
  children,
  count,
  label,
  required = false,
  variant,
}: TaxonomySidebarSourceListProps) {
  return (
    <section
      aria-label={label}
      className="flex w-full flex-col gap-1"
      data-taxonomy-sidebar="source-list"
      data-variant={variant}
    >
      <TaxonomySidebarSectionLabel
        action={action}
        count={count}
        label={label}
        required={required}
      />
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  )
}

import { type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { useViewportPresence } from "../useViewportPresence"

type HomeTextSectionProps = {
  children: ReactNode
  title: string
}

const homeTextSectionClassName = cn(
  "grid w-full max-w-[76rem] grid-cols-1 gap-5 border-t border-border py-5",
  "transition-[opacity,transform] duration-500 ease-out",
  "motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
  "md:grid-cols-[minmax(11rem,22rem)_minmax(0,48rem)] md:items-start md:justify-center",
  "lg:gap-8 xl:py-6"
)

const homeTextSectionTitleClassName =
  "text-[clamp(1.25rem,0.95vw,1.375rem)] leading-[1.4] font-medium text-muted-foreground md:max-w-[22rem]"

const homeTextSectionBodyClassName =
  "max-w-[48rem] text-[clamp(1rem,0.88vw,1.125rem)] leading-[1.65] text-foreground md:text-justify"

function getHomeTextSectionMotionClassName({
  hasEnteredViewport,
  isInViewport,
}: {
  hasEnteredViewport: boolean
  isInViewport: boolean
}) {
  if (isInViewport) {
    return "translate-y-0 opacity-100"
  }

  return cn(
    "motion-safe:opacity-0",
    hasEnteredViewport ? "translate-y-0" : "motion-safe:translate-y-4"
  )
}

export function HomeTextSection({ children, title }: HomeTextSectionProps) {
  const { hasEnteredViewport, isInViewport, ref } =
    useViewportPresence<HTMLElement>()

  return (
    <section
      className={cn(
        homeTextSectionClassName,
        getHomeTextSectionMotionClassName({
          hasEnteredViewport,
          isInViewport,
        })
      )}
      ref={ref}
    >
      <h2 className={homeTextSectionTitleClassName}>{title}</h2>
      <div className={homeTextSectionBodyClassName}>
        {children}
      </div>
    </section>
  )
}

import { type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { useViewportPresence } from "../useViewportPresence"

type HomeTextSectionProps = {
  children: ReactNode
  title: string
}

const homeTextSectionClassName =
  "flex w-full max-w-[930px] flex-col gap-5 border-t border-border py-5 transition-[opacity,transform] duration-500 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none md:flex-row md:items-start md:justify-center"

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
      <h2 className="flex-1 text-xl leading-7 font-medium text-muted-foreground md:max-w-[350px]">
        {title}
      </h2>
      <div className="flex-1 text-base leading-[26px] text-foreground md:max-w-[750px] md:text-justify">
        {children}
      </div>
    </section>
  )
}

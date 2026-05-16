import { type CSSProperties, type Ref } from "react"

import hawHamburgLogoUrl from "@/assets/home/haw-hamburg-logo.png"
import taxonomyPreviewUrl from "@/assets/home/taxonomy-preview.png"
import tessaLogoUrl from "@/assets/home/tessa-logo.png"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { appRoutes } from "@/app/routes"

const taxonomyRoutePath =
  appRoutes.find((route) => route.id === "taxonomy")?.path ?? "/taxonomy"

const taxonomyPreviewStyle = {
  backgroundImage: `url(${taxonomyPreviewUrl})`,
} satisfies CSSProperties

const logoLabelClassName = cn(
  "flex h-[94px] items-center gap-3 rounded-r-xl bg-surface-logo px-6 py-3",
  "transition-[opacity,translate] duration-300 ease-out",
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-8 motion-safe:fill-mode-both",
  "motion-reduce:translate-x-0 motion-reduce:opacity-100 motion-reduce:transition-none"
)

const heroContentClassName = cn(
  "flex flex-1 flex-col items-center justify-center gap-12 px-6 py-8",
  "will-change-[opacity] motion-reduce:opacity-100",
  "lg:flex-row lg:gap-16 lg:px-16 lg:py-5"
)

const heroEntranceClassName = cn(
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3",
  "motion-safe:duration-500 motion-safe:ease-out motion-safe:fill-mode-both"
)

const taxonomyPreviewClassName = cn(
  "aspect-[10/3] w-full max-w-[800px] bg-contain bg-center bg-no-repeat",
  "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:slide-in-from-right-3",
  "motion-safe:duration-500 motion-safe:ease-out motion-safe:fill-mode-both motion-safe:delay-300"
)

type HomeHeroProps = {
  heroContentVisibility: number
  heroRef: Ref<HTMLElement>
  logoLabelVisibility: number
}

export function HomeHero({
  heroContentVisibility,
  heroRef,
  logoLabelVisibility,
}: HomeHeroProps) {
  const logoTranslate = `${(logoLabelVisibility - 1) * 100}%`

  return (
    <section
      aria-labelledby="home-hero-title"
      className="flex min-h-svh w-full flex-col overflow-hidden"
      ref={heroRef}
    >
      <div className="flex flex-1 items-center justify-start">
        <div
          className={logoLabelClassName}
          style={{
            opacity: logoLabelVisibility,
            translate: logoTranslate,
          }}
        >
          <img
            alt="HAW Hamburg"
            className="h-[70px] w-[190px] rounded-xl object-contain"
            decoding="async"
            fetchPriority="high"
            height={70}
            src={hawHamburgLogoUrl}
            width={190}
          />
          <img
            alt="Tessa"
            className="h-[70px] w-[61px] rounded-xl object-contain"
            decoding="async"
            fetchPriority="high"
            height={70}
            src={tessaLogoUrl}
            width={61}
          />
        </div>
      </div>

      <div
        className={heroContentClassName}
        style={{
          opacity: heroContentVisibility,
        }}
      >
        <div className="flex w-full max-w-[400px] flex-col items-center justify-center gap-5 text-center lg:min-w-[400px] lg:flex-1">
          <div className="flex flex-col items-center justify-center gap-5 text-foreground">
            <h1
              id="home-hero-title"
              className={cn(
                "text-5xl leading-[56px] font-medium tracking-normal text-balance",
                heroEntranceClassName,
                "motion-safe:delay-100"
              )}
            >
              IAM ATLAS
            </h1>
            <p
              className={cn(
                "text-lg leading-[30px]",
                heroEntranceClassName,
                "motion-safe:delay-200"
              )}
            >
              A research-oriented application for exploring and maintaining a
              taxonomy of the Identity and Access Management domain.
            </p>
          </div>

          <Button
            asChild
            className={cn(heroEntranceClassName, "motion-safe:delay-300")}
            size="lg"
          >
            <a href={taxonomyRoutePath}>Explore IAM Taxonomy</a>
          </Button>
        </div>

        <div className="hidden w-full justify-center md:flex lg:w-[800px] lg:shrink-0">
          <div
            aria-label="Static IAM taxonomy preview showing IAM branching into Identity Management and Access Management."
            className={taxonomyPreviewClassName}
            role="img"
            style={taxonomyPreviewStyle}
          />
        </div>
      </div>

      <div className="flex-1" />
    </section>
  )
}

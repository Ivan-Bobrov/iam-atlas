import { type CSSProperties, type Ref } from "react"
import { Link } from "react-router"

import hawHamburgLogoUrl from "@/assets/home/haw-hamburg-logo.png"
import taxonomyPreviewUrl from "@/assets/home/taxonomy-preview.png"
import tessaLogoUrl from "@/assets/home/tessa-logo.png"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { getAppRoutePath } from "@/app/routes"

const taxonomyRoutePath = getAppRoutePath("taxonomy")

const taxonomyPreviewStyle = {
  backgroundImage: `url(${taxonomyPreviewUrl})`,
} satisfies CSSProperties

const logoLabelClassName = cn(
  "flex h-[94px] items-center gap-3 rounded-r-xl bg-surface-logo px-6 py-3 2xl:h-[110px] 2xl:gap-4 2xl:px-8 2xl:py-4",
  "transition-[opacity,translate] duration-300 ease-out",
  "motion-safe:animate-in motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-left-8",
  "motion-reduce:translate-x-0 motion-reduce:opacity-100 motion-reduce:transition-none"
)

const heroContentClassName = cn(
  "flex flex-1 items-center justify-center px-6 py-8 sm:px-10 md:py-10",
  "will-change-[opacity] motion-reduce:opacity-100",
  "lg:px-16 lg:py-5 xl:px-20 2xl:px-24"
)

const heroLayoutClassName = cn(
  "mx-auto grid w-full max-w-[116rem] items-center justify-items-center gap-10",
  "[--home-hero-copy-width:clamp(25rem,24vw,32rem)] [--home-hero-preview-width:min(82vw,28rem)]",
  "md:gap-12",
  "lg:w-fit lg:max-w-full lg:grid-cols-[var(--home-hero-copy-width)_var(--home-hero-preview-width)] lg:justify-center lg:gap-12 lg:[--home-hero-copy-width:25rem] lg:[--home-hero-preview-width:clamp(26rem,calc(100vw-36rem),34rem)]",
  "xl:gap-[clamp(3.5rem,5vw,8rem)] xl:[--home-hero-preview-width:clamp(30rem,calc(100vw-40rem),36rem)]",
  "2xl:[--home-hero-copy-width:clamp(25rem,24vw,32rem)] 2xl:[--home-hero-preview-width:clamp(34rem,44vw,44rem)]"
)

const heroTextContentClassName = cn(
  "flex w-full max-w-[var(--home-hero-copy-width)] flex-col items-center justify-center gap-5 text-center",
  "lg:justify-self-end"
)

const heroCopyClassName =
  "flex flex-col items-center justify-center gap-5 text-foreground"

const heroEntranceClassName = cn(
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3",
  "motion-safe:duration-500 motion-safe:ease-out motion-safe:fill-mode-both"
)

const heroTitleClassName = cn(
  "text-[clamp(2.75rem,4.2vw,4rem)] leading-[1.12] font-medium tracking-normal text-balance",
  heroEntranceClassName,
  "motion-safe:delay-100"
)

const heroDescriptionClassName = cn(
  "text-[clamp(1rem,1.35vw,1.25rem)] leading-[1.65]",
  heroEntranceClassName,
  "motion-safe:delay-200"
)

const heroButtonClassName = cn(heroEntranceClassName, "motion-safe:delay-300")

const taxonomyPreviewWrapperClassName =
  "hidden w-full min-w-0 justify-center md:flex lg:justify-start"

const taxonomyPreviewClassName = cn(
  "aspect-[924/817] w-full max-w-full bg-contain bg-center bg-no-repeat",
  "md:w-[var(--home-hero-preview-width)]",
  "motion-safe:animate-in motion-safe:zoom-in-95 motion-safe:fade-in motion-safe:slide-in-from-right-3",
  "motion-safe:delay-300 motion-safe:duration-500 motion-safe:ease-out motion-safe:fill-mode-both"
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
            className="h-[70px] w-[190px] rounded-xl object-contain 2xl:h-[82px] 2xl:w-[223px]"
            decoding="async"
            fetchPriority="high"
            height={70}
            src={hawHamburgLogoUrl}
            width={190}
          />
          <img
            alt="Tessa"
            className="h-[70px] w-[61px] rounded-xl object-contain 2xl:h-[82px] 2xl:w-[72px]"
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
        <div className={heroLayoutClassName}>
          <div className={heroTextContentClassName}>
            <div className={heroCopyClassName}>
              <h1 id="home-hero-title" className={heroTitleClassName}>
                IAM ATLAS
              </h1>
              <p className={heroDescriptionClassName}>
                A research-oriented application for exploring and maintaining a
                taxonomy of the Identity and Access Management domain.
              </p>
            </div>

            <Button asChild className={heroButtonClassName} size="lg">
              <Link to={taxonomyRoutePath}>Explore IAM Taxonomy</Link>
            </Button>
          </div>

          <div className={taxonomyPreviewWrapperClassName}>
            <div
              aria-label="Static IAM taxonomy preview showing IAM branching into Identity Management and Access Management."
              className={taxonomyPreviewClassName}
              role="img"
              style={taxonomyPreviewStyle}
            />
          </div>
        </div>
      </div>

      <div className="flex-1" />
    </section>
  )
}

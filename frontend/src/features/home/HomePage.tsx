import { type Ref } from "react"

import { HomeHero } from "./components/HomeHero"
import { HomeTextSection } from "./components/HomeTextSection"

type HomePageProps = {
  heroContentVisibility: number
  heroRef: Ref<HTMLElement>
  logoLabelVisibility: number
  overviewRef: Ref<HTMLDivElement>
}

const homeOverviewClassName =
  "flex min-h-svh w-full flex-col items-center gap-5 px-6 pt-8 pb-24 sm:px-10 lg:px-16 xl:pt-10 2xl:gap-6 2xl:px-24"

export function HomePage({
  heroContentVisibility,
  heroRef,
  logoLabelVisibility,
  overviewRef,
}: HomePageProps) {
  return (
    <div className="flex w-full flex-col items-center">
      <HomeHero
        heroContentVisibility={heroContentVisibility}
        heroRef={heroRef}
        logoLabelVisibility={logoLabelVisibility}
      />

      <div className={homeOverviewClassName} ref={overviewRef}>
        <HomeTextSection title="PROJECT BACKGROUND">
          <p>
            IAM Atlas emerged from the need to make the Identity and Access
            Management domain more understandable, navigable, and maintainable
            as a structured research artifact. Rather than leaving the taxonomy
            as a static representation, the project transforms it into a
            research-oriented application that supports its exploration,
            management, and continued refinement as a reusable knowledge base
            for ongoing research and future system development.
          </p>
        </HomeTextSection>

        <HomeTextSection title="CORE FEATURES">
          <p>
            IAM Atlas provides the essential functionality required to build,
            inspect, and maintain the IAM taxonomy as a structured knowledge
            base:
          </p>
          <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 text-left md:text-justify">
            <li>
              <strong className="font-medium">Visualize and Navigate:</strong>{" "}
              Explore the taxonomy as a hierarchy, move through its branches,
              and inspect nodes in context to understand how concepts relate to
              one another.
            </li>
            <li>
              <strong className="font-medium">Create Nodes:</strong> Add new
              taxonomy nodes together with their essential metadata to extend
              the structure in a controlled and research-oriented way.
            </li>
            <li>
              <strong className="font-medium">Modify Nodes:</strong> Update
              existing nodes and refine their metadata as the taxonomy evolves
              through ongoing research and review.
            </li>
            <li>
              <strong className="font-medium">Delete Nodes:</strong> Remove
              outdated or unnecessary nodes while keeping the taxonomy
              consistent and aligned with its intended structure.
            </li>
            <li>
              <strong className="font-medium">Import and Export JSON:</strong>{" "}
              Exchange the active taxonomy as JSON so taxonomy content can be
              reviewed outside local browser state, shared with collaborators,
              or promoted into canonical data after maintainer review.
            </li>
          </ul>
        </HomeTextSection>

        <HomeTextSection title="MAINTAINERS">
          <p>
            IAM Atlas is currently maintained by{" "}
            <a
              className="rounded-sm underline outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
              href="https://github.com/Ivan-Bobrov/iam-atlas/blob/main/LICENSE"
              rel="noreferrer"
              target="_blank"
            >
              Ivan&nbsp;Borisovič&nbsp;Bobrov
            </a>
            , who holds the copyright and is responsible for the project&apos;s
            research direction, conceptual development, and implementation.
          </p>
        </HomeTextSection>
      </div>
    </div>
  )
}

import { useEffect, useState } from "react"

import { useAppLayoutOutletContext } from "@/app/AppLayoutContext"

import { TaxonomyPage } from "./TaxonomyPage"

const taxonomyNavigationBoundStart =
  "calc(var(--taxonomy-floating-inline-offset) + var(--taxonomy-toolbar-width))"

function getTaxonomyNavigationBoundEnd({
  isSearchOpen,
  isSidebarOpen,
}: {
  isSearchOpen: boolean
  isSidebarOpen: boolean
}) {
  return `calc(${
    isSidebarOpen ? "var(--taxonomy-sidebar-width)" : "0px"
  } + var(--taxonomy-floating-inline-offset) + ${
    isSearchOpen
      ? "var(--taxonomy-search-width)"
      : "var(--taxonomy-search-collapsed-width)"
  })`
}

export function TaxonomyRoute() {
  const { setNavigationBounds } = useAppLayoutOutletContext()
  const [isDetailsSidebarOpen, setIsDetailsSidebarOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  useEffect(() => {
    setNavigationBounds({
      end: getTaxonomyNavigationBoundEnd({
        isSearchOpen,
        isSidebarOpen: isDetailsSidebarOpen,
      }),
      start: taxonomyNavigationBoundStart,
    })
  }, [isDetailsSidebarOpen, isSearchOpen, setNavigationBounds])

  useEffect(
    () => () => {
      setNavigationBounds(null)
    },
    [setNavigationBounds]
  )

  return (
    <TaxonomyPage
      onDetailsSidebarOpenChange={setIsDetailsSidebarOpen}
      onSearchOpenChange={setIsSearchOpen}
    />
  )
}

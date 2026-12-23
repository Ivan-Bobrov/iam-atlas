import { Buffer } from "node:buffer"
import { readFile } from "node:fs/promises"

import { expect, type Locator, type Page, test } from "@playwright/test"

const taxonomyRegions = {
  canvas: "Taxonomy canvas",
  workspace: "Taxonomy workspace",
} as const

const taxonomyActions = {
  createChildNode: "Create child node",
  deleteNode: "Delete node",
  editNode: "Edit node",
  exportJson: "Export taxonomy JSON",
  importJson: "Import taxonomy JSON",
  openSearch: "Open taxonomy search",
} as const

const identityRetrievalNode = {
  fullLabel: "Identity Retrieval",
  searchResultName: "Select Identity Retrieval search result",
  selectButtonName: "Select Identity Retrieval",
  shortLabel: "Identity Retrieval",
} as const

const importedTaxonomyFixture = {
  authenticationFullLabel: "Imported Authentication",
  authenticationSelectButtonName: "Select Imported Authentication",
  rootFullLabel: "Imported Identity and Access Management",
  rootSelectButtonName: "Select Imported Identity and Access Management",
  rootShortLabel: "Imported IAM",
} as const

const canonicalTaxonomyFile = new URL(
  "../../src/features/taxonomy/data/canonical-taxonomy.json",
  import.meta.url
)

const homeTaxonomyPreview = {
  aspectRatioMaximum: 1.2,
  aspectRatioMinimum: 1.05,
  label:
    "Static IAM taxonomy preview showing IAM branching into Identity Management and Access Management.",
} as const

type RequiredNodeFields = {
  description: string
  fullLabel: string
  shortLabel: string
}

async function expectTaxonomyCanvas(page: Page) {
  await expect(
    page.getByRole("region", { name: taxonomyRegions.canvas })
  ).toBeVisible()
}

async function expectEntireTaxonomyAboveControls(page: Page) {
  const canvasBox = await page
    .getByRole("region", { name: taxonomyRegions.canvas })
    .boundingBox()
  const navigationBox = await page
    .getByRole("navigation", { name: "Primary navigation" })
    .boundingBox()

  if (canvasBox === null || navigationBox === null) {
    throw new Error("Expected the canvas and navigation to have layout boxes.")
  }

  await expect
    .poll(() =>
      page.locator(".react-flow__node").evaluateAll(
        (nodes, { bottom, left, right, top }) => ({
          hasNodes: nodes.length > 0,
          hiddenNodeCount: nodes.filter((node) => {
            const box = node.getBoundingClientRect()

            return (
              box.top < top ||
              box.bottom > bottom ||
              box.left < left ||
              box.right > right
            )
          }).length,
        }),
        {
          bottom: navigationBox.y,
          left: canvasBox.x,
          right: canvasBox.x + canvasBox.width,
          top: canvasBox.y,
        }
      )
    )
    .toEqual({ hasNodes: true, hiddenNodeCount: 0 })
}

async function openTaxonomyWorkspace(page: Page) {
  await page.goto("/taxonomy")
  await expect(
    page.getByRole("region", { name: taxonomyRegions.workspace })
  ).toBeVisible()
  await expectTaxonomyCanvas(page)
}

function getNodeDetailsSidebar(page: Page) {
  return page.getByRole("complementary", {
    name: "Node details",
  })
}

function getHomeTaxonomyPreview(page: Page) {
  return page.locator(`[role="img"][aria-label="${homeTaxonomyPreview.label}"]`)
}

async function expectHomeTaxonomyPreviewAspectRatio(page: Page) {
  const previewBox = await getHomeTaxonomyPreview(page).boundingBox()

  if (previewBox === null) {
    throw new Error("Expected the Home taxonomy preview to have a layout box.")
  }

  const previewAspectRatio = previewBox.width / previewBox.height

  expect(previewAspectRatio).toBeGreaterThan(
    homeTaxonomyPreview.aspectRatioMinimum
  )
  expect(previewAspectRatio).toBeLessThan(
    homeTaxonomyPreview.aspectRatioMaximum
  )
}

async function expectImagesToLoadWithAlternativeText(page: Page) {
  const images = page.locator("img")

  await expect(images).not.toHaveCount(0)

  for (const image of await images.all()) {
    await expect(image).toHaveAttribute("alt", /\S/)
    await expect(image).toBeVisible()
    await expect(image).not.toHaveJSProperty("naturalWidth", 0)
  }
}

async function selectIdentityRetrievalNode(page: Page) {
  const searchbox = await openTaxonomySearch(page)

  await searchbox.fill(identityRetrievalNode.shortLabel)
  await selectSearchResult(page, identityRetrievalNode.searchResultName)

  const sidebar = getNodeDetailsSidebar(page)

  await expect(sidebar).toBeVisible()
  await expect(sidebar).toContainText(identityRetrievalNode.fullLabel)

  return sidebar
}

async function fillRequiredNodeFields({
  description,
  fullLabel,
  page,
  shortLabel,
}: RequiredNodeFields & {
  page: Page
}) {
  await page.getByLabel("Short Label").fill(shortLabel)
  await page.getByLabel("Full Label").fill(fullLabel)
  await page.getByLabel("Description").fill(description)
  await page.getByLabel("Anchor Source Citation").fill("Doe et al., 2026")
  await page
    .getByLabel("Anchor Source URL")
    .fill("https://example.invalid/iam-atlas-browser-ui")
}

async function createChildNodeFromSidebar({
  fields,
  page,
  sidebar,
}: {
  fields: RequiredNodeFields
  page: Page
  sidebar: Locator
}) {
  await sidebar
    .getByRole("button", { name: taxonomyActions.createChildNode })
    .click()

  await expect(
    page.getByRole("complementary", { name: "Create node" })
  ).toBeVisible()

  await fillRequiredNodeFields({ ...fields, page })
  await page.getByRole("button", { exact: true, name: "Create node" }).click()
}

async function openTaxonomySearch(page: Page) {
  await page.getByRole("button", { name: taxonomyActions.openSearch }).click()

  return page.getByRole("searchbox", { name: "Search taxonomy" })
}

async function selectSearchResult(page: Page, name: string) {
  await page
    .getByRole("list", { name: "Taxonomy search results" })
    .getByRole("button", { name })
    .click()
}

function createImportedTaxonomyJson() {
  return JSON.stringify({
    format: "iam-atlas-canonical-taxonomy",
    formatVersion: 1,
    taxonomy: {
      revision: "browser-ui-import-v1",
      rootNodeId: "browser-import-root",
      schemaVersion: 1,
      updatedAt: "2026-05-29T00:00:00.000Z",
      nodes: [
        {
          anchorSource: {
            cite: "IAM Atlas browser UI fixture",
            url: "https://example.invalid/iam-atlas-browser-ui-import",
          },
          description: "Imported taxonomy root for browser UI verification.",
          fullLabel: importedTaxonomyFixture.rootFullLabel,
          id: "browser-import-root",
          parentId: null,
          shortLabel: importedTaxonomyFixture.rootShortLabel,
          supportingSources: [],
        },
        {
          anchorSource: {
            cite: "IAM Atlas browser UI fixture",
            url: "https://example.invalid/iam-atlas-browser-ui-import",
          },
          description:
            "Imported authentication branch for browser UI verification.",
          fullLabel: importedTaxonomyFixture.authenticationFullLabel,
          id: "browser-import-authentication",
          parentId: "browser-import-root",
          shortLabel: "Imported AuthN",
          supportingSources: [],
        },
      ],
    },
  })
}

test("renders the Home route and navigates to the Taxonomy workspace", async ({
  page,
}) => {
  await page.goto("/")

  await expect(
    page.getByRole("heading", { level: 1, name: "IAM ATLAS" })
  ).toBeVisible()
  await expectImagesToLoadWithAlternativeText(page)
  await expect(getHomeTaxonomyPreview(page)).toBeVisible()
  await expectHomeTaxonomyPreviewAspectRatio(page)

  await page.getByRole("link", { name: "Explore IAM Taxonomy" }).click()

  await expect(page).toHaveURL(/\/taxonomy$/)
  await expect(
    page.getByRole("region", { name: taxonomyRegions.workspace })
  ).toBeVisible()
  await expectTaxonomyCanvas(page)
})

test("renders Home-to-Taxonomy navigation in a narrow viewport", async ({
  page,
}) => {
  await page.setViewportSize({ height: 844, width: 390 })
  await page.goto("/")

  await expect(
    page.getByRole("heading", { level: 1, name: "IAM ATLAS" })
  ).toBeVisible()
  await expect(getHomeTaxonomyPreview(page)).toHaveCount(1)
  await expect(getHomeTaxonomyPreview(page)).toBeHidden()

  await page.getByRole("link", { name: "Explore IAM Taxonomy" }).click()

  await expect(page).toHaveURL(/\/taxonomy$/)
  await expectTaxonomyCanvas(page)
  await expect(
    page.getByRole("toolbar", { name: "Taxonomy workspace controls" })
  ).toBeVisible()
})

test("shows every Home overview section in a low window", async ({ page }) => {
  await page.setViewportSize({ height: 390, width: 844 })
  await page.goto("/")

  const overviewSections = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { level: 2 }) })

  await expect(overviewSections).toHaveCount(3)

  for (const section of await overviewSections.all()) {
    await section.evaluate((element) => {
      element.scrollIntoView({ block: "start" })
    })
    await expect(section).toHaveCSS("opacity", "1")
  }
})

test("renders taxonomy search, selection, details, and toolbar affordances", async ({
  page,
}) => {
  await openTaxonomyWorkspace(page)

  await expect(
    page.getByRole("toolbar", { name: "Taxonomy workspace controls" })
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: taxonomyActions.exportJson })
  ).toBeVisible()
  await expect(
    page.getByRole("button", {
      exact: true,
      name: taxonomyActions.importJson,
    })
  ).toBeVisible()

  const searchbox = await openTaxonomySearch(page)

  await searchbox.fill("retrieval")

  const searchResults = page.getByRole("list", {
    name: "Taxonomy search results",
  })

  await expect(searchResults).toBeVisible()
  await expect(
    searchResults.getByRole("button", {
      name: identityRetrievalNode.searchResultName,
    })
  ).toBeVisible()
  await selectSearchResult(page, identityRetrievalNode.searchResultName)

  const sidebar = getNodeDetailsSidebar(page)

  await expect(sidebar).toBeVisible()
  await expect(sidebar).toContainText(identityRetrievalNode.fullLabel)
  await expect(
    sidebar.getByRole("button", { name: taxonomyActions.editNode })
  ).toBeVisible()
  await expect(
    sidebar.getByRole("button", { name: taxonomyActions.createChildNode })
  ).toBeVisible()
  await expect(
    sidebar.getByRole("button", { name: taxonomyActions.deleteNode })
  ).toBeVisible()
})

for (const viewport of [
  { height: 900, width: 1440 },
  { height: 844, width: 390 },
]) {
  test(`shows the entire taxonomy on opening and with fit view at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await openTaxonomyWorkspace(page)
    await expect(page.getByRole("button", { name: /^Expand / })).toHaveCount(0)
    await expectEntireTaxonomyAboveControls(page)

    const toolbar = page.getByRole("toolbar", {
      name: "Taxonomy workspace controls",
    })
    const zoomInButton = toolbar.getByRole("button", { name: "Zoom in" })

    await zoomInButton.click()
    await zoomInButton.click()
    await toolbar.getByRole("button", { name: "Fit taxonomy view" }).click()
    await expectEntireTaxonomyAboveControls(page)
  })
}

test("keeps the canvas light when the device prefers dark mode", async ({
  page,
}) => {
  const canvas = page.locator(".react-flow")

  await openTaxonomyWorkspace(page)

  const lightBackground = await canvas.evaluate(
    (element) => getComputedStyle(element).backgroundColor
  )

  await page.emulateMedia({ colorScheme: "dark" })
  await openTaxonomyWorkspace(page)
  await expect(canvas).toHaveCSS("background-color", lightBackground)
})

test("reports no search results and dismisses search with Escape", async ({
  page,
}) => {
  await openTaxonomyWorkspace(page)

  const searchbox = await openTaxonomySearch(page)

  await searchbox.fill("definitely-not-in-the-taxonomy")
  await expect(page.getByText("No matching node was found.")).toBeVisible()

  await searchbox.press("Escape")

  await expect(
    page.getByRole("search", { name: "Taxonomy search" })
  ).toHaveCount(0)
  await expect(
    page.getByRole("button", { name: taxonomyActions.openSearch })
  ).toBeVisible()
})

test("creates and edits a taxonomy node through the rendered UI", async ({
  page,
}) => {
  await openTaxonomyWorkspace(page)

  const detailsSidebar = await selectIdentityRetrievalNode(page)

  await createChildNodeFromSidebar({
    fields: {
      description: "Created through the browser UI test flow.",
      fullLabel: "Browser Test Node",
      shortLabel: "Browser Test Node",
    },
    page,
    sidebar: detailsSidebar,
  })

  const createdDetailsSidebar = getNodeDetailsSidebar(page)

  await expect(page.getByRole("status")).toContainText(
    "Created node Browser Test Node."
  )
  await expect(createdDetailsSidebar).toContainText("Browser Test Node")

  await createdDetailsSidebar
    .getByRole("button", { name: taxonomyActions.editNode })
    .click()
  await expect(
    page.getByRole("complementary", { name: "Edit node" })
  ).toBeVisible()
  await page.getByLabel("Short Label").fill("Updated Browser Test Node")
  await page.getByLabel("Full Label").fill("Updated Browser Test Node")
  await page
    .getByLabel("Description")
    .fill("Updated through the browser UI test flow.")
  await page.getByRole("button", { name: "Save changes" }).click()

  await expect(page.getByRole("status")).toContainText(
    "Updated node Updated Browser Test Node."
  )
  await expect(getNodeDetailsSidebar(page)).toContainText(
    "Updated Browser Test Node"
  )
})

test("persists a created taxonomy node across reloads", async ({ page }) => {
  await openTaxonomyWorkspace(page)

  const persistedNode = {
    description: "Persists across reloads as a browser UI verification node.",
    fullLabel: "Browser Persisted Retrieval Method",
    searchResultName: "Select Browser Persisted Retrieval search result",
    shortLabel: "Browser Persisted Retrieval",
  }

  await createChildNodeFromSidebar({
    fields: persistedNode,
    page,
    sidebar: await selectIdentityRetrievalNode(page),
  })

  await expect(page.getByRole("status")).toContainText(
    `Created node ${persistedNode.shortLabel}.`
  )

  await page.reload()
  await expectTaxonomyCanvas(page)

  const searchbox = await openTaxonomySearch(page)

  await searchbox.fill(persistedNode.shortLabel)
  await selectSearchResult(page, persistedNode.searchResultName)

  await expect(getNodeDetailsSidebar(page)).toContainText(
    persistedNode.fullLabel
  )
})

test("deletes a taxonomy node through the rendered UI", async ({ page }) => {
  await openTaxonomyWorkspace(page)

  const detailsSidebar = await selectIdentityRetrievalNode(page)
  const dialogMessages: string[] = []

  page.once("dialog", async (dialog) => {
    dialogMessages.push(dialog.message())
    await dialog.accept()
  })

  await detailsSidebar
    .getByRole("button", { name: taxonomyActions.deleteNode })
    .click()
  expect(dialogMessages).toEqual([
    "Delete Identity Retrieval?\n\n" +
      "This will also delete all descendant nodes. This action cannot be undone.",
  ])
  await expect(page.getByRole("status")).toContainText(
    "Deleted node Identity Retrieval."
  )
  await expect(getNodeDetailsSidebar(page)).toContainText(
    "Identity Maintenance"
  )
  await expect(
    page.getByRole("button", { name: identityRetrievalNode.selectButtonName })
  ).toHaveCount(0)
})

test("exports and imports taxonomy JSON through browser affordances", async ({
  page,
}) => {
  await openTaxonomyWorkspace(page)

  const downloadPromise = page.waitForEvent("download")

  await page.getByRole("button", { name: taxonomyActions.exportJson }).click()

  const download = await downloadPromise

  expect(download.suggestedFilename()).toMatch(
    /^iam-atlas-taxonomy-\d{4}-\d{2}-\d{2}T.+\.json$/
  )
  expect(await readFile(await download.path(), "utf8")).toBe(
    await readFile(canonicalTaxonomyFile, "utf8")
  )
  await expect(page.getByRole("status")).toContainText(
    "Exported taxonomy JSON."
  )

  const fileChooserPromise = page.waitForEvent("filechooser")

  await page
    .getByRole("button", {
      exact: true,
      name: taxonomyActions.importJson,
    })
    .click()

  const fileChooser = await fileChooserPromise

  expect(fileChooser.isMultiple()).toBe(false)
  await fileChooser.setFiles({
    buffer: Buffer.from(createImportedTaxonomyJson()),
    mimeType: "application/json",
    name: "iam-atlas-imported-taxonomy.json",
  })

  await expect(page.getByRole("status")).toContainText(
    "Imported taxonomy JSON."
  )
  await expect(
    page.getByRole("button", {
      exact: true,
      name: importedTaxonomyFixture.rootSelectButtonName,
    })
  ).toBeVisible()
  await expect(
    page.getByRole("button", {
      exact: true,
      name: importedTaxonomyFixture.authenticationSelectButtonName,
    })
  ).toBeVisible()
  await expect(
    page.getByRole("button", {
      exact: true,
      name: identityRetrievalNode.selectButtonName,
    })
  ).toHaveCount(0)
})

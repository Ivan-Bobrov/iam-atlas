import { expect, type Page, test } from "@playwright/test"

async function openTaxonomyWorkspace(page: Page) {
  await page.goto("/taxonomy")
  await expect(
    page.getByRole("region", { name: "Taxonomy workspace" })
  ).toBeVisible()
  await expect(
    page.getByRole("region", { name: "Taxonomy canvas" })
  ).toBeVisible()
}

async function selectAuthenticationNode(page: Page) {
  await page.getByRole("button", { name: "Select Authentication" }).click()

  const sidebar = page.getByRole("complementary", {
    name: "Node details",
  })

  await expect(sidebar).toBeVisible()
  await expect(sidebar).toContainText("Authentication")

  return sidebar
}

async function fillRequiredNodeFields({
  description,
  fullLabel,
  page,
  shortLabel,
}: {
  description: string
  fullLabel: string
  page: Page
  shortLabel: string
}) {
  await page.getByLabel("Short Label").fill(shortLabel)
  await page.getByLabel("Full Label").fill(fullLabel)
  await page.getByLabel("Description").fill(description)
  await page.getByLabel("Anchor Source Citation").fill("Doe et al., 2026")
  await page
    .getByLabel("Anchor Source URL")
    .fill("https://example.invalid/iam-atlas-browser-ui")
}

test("renders the Home route and navigates to the Taxonomy workspace", async ({
  page,
}) => {
  await page.goto("/")

  await expect(
    page.getByRole("heading", { level: 1, name: "IAM ATLAS" })
  ).toBeVisible()
  await expect(
    page.getByText(
      "A research-oriented application for exploring and maintaining a taxonomy of the Identity and Access Management domain."
    )
  ).toBeVisible()
  await expect(page.getByRole("img", { name: "HAW Hamburg" })).toBeVisible()
  await expect(page.getByRole("img", { name: "Tessa" })).toBeVisible()

  await page.getByRole("link", { name: "Explore IAM Taxonomy" }).click()

  await expect(page).toHaveURL(/\/taxonomy$/)
  await expect(
    page.getByRole("region", { name: "Taxonomy workspace" })
  ).toBeVisible()
  await expect(
    page.getByRole("region", { name: "Taxonomy canvas" })
  ).toBeVisible()
})

test("renders taxonomy search, selection, details, and toolbar affordances", async ({
  page,
}) => {
  await openTaxonomyWorkspace(page)

  await expect(
    page.getByRole("toolbar", { name: "Taxonomy workspace controls" })
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Export taxonomy JSON" })
  ).toBeVisible()
  await expect(
    page.getByRole("button", { exact: true, name: "Import taxonomy JSON" })
  ).toBeVisible()

  await page.getByRole("button", { name: "Open taxonomy search" }).click()
  await page.getByRole("searchbox", { name: "Search taxonomy" }).fill("auth")

  const searchResults = page.getByRole("list", {
    name: "Taxonomy search results",
  })

  await expect(searchResults).toBeVisible()
  await expect(
    searchResults.getByRole("button", { name: "Select AuthN search result" })
  ).toBeVisible()
  await searchResults
    .getByRole("button", { name: "Select AuthN search result" })
    .click()

  const sidebar = page.getByRole("complementary", {
    name: "Node details",
  })

  await expect(sidebar).toBeVisible()
  await expect(sidebar).toContainText("Authentication")
  await expect(sidebar.getByRole("button", { name: "Edit node" })).toBeVisible()
  await expect(
    sidebar.getByRole("button", { name: "Create child node" })
  ).toBeVisible()
  await expect(
    sidebar.getByRole("button", { name: "Delete node" })
  ).toBeVisible()
})

test("creates and edits a taxonomy node through the rendered UI", async ({
  page,
}) => {
  await openTaxonomyWorkspace(page)

  const detailsSidebar = await selectAuthenticationNode(page)

  await detailsSidebar
    .getByRole("button", { name: "Create child node" })
    .click()

  await expect(
    page.getByRole("complementary", { name: "Create node" })
  ).toBeVisible()

  await fillRequiredNodeFields({
    description: "Uses more than one authentication factor.",
    fullLabel: "Multi-Factor Authentication",
    page,
    shortLabel: "MFA",
  })
  await page.getByRole("button", { exact: true, name: "Create node" }).click()

  const createdDetailsSidebar = page.getByRole("complementary", {
    name: "Node details",
  })

  await expect(page.getByRole("status")).toContainText("Created node MFA.")
  await expect(createdDetailsSidebar).toContainText(
    "Multi-Factor Authentication"
  )

  await createdDetailsSidebar.getByRole("button", { name: "Edit node" }).click()
  await expect(
    page.getByRole("complementary", { name: "Edit node" })
  ).toBeVisible()
  await page.getByLabel("Short Label").fill("MFA Method")
  await page.getByLabel("Full Label").fill("Multi-Factor Authentication Method")
  await page
    .getByLabel("Description")
    .fill("Uses multiple authentication factors in a single sign-in flow.")
  await page.getByRole("button", { name: "Save changes" }).click()

  await expect(page.getByRole("status")).toContainText(
    "Updated node MFA Method."
  )
  await expect(
    page.getByRole("complementary", { name: "Node details" })
  ).toContainText("Multi-Factor Authentication Method")
})

test("exposes taxonomy import and export browser affordances", async ({
  page,
}) => {
  await openTaxonomyWorkspace(page)

  const downloadPromise = page.waitForEvent("download")

  await page.getByRole("button", { name: "Export taxonomy JSON" }).click()

  const download = await downloadPromise

  expect(download.suggestedFilename()).toMatch(
    /^iam-atlas-taxonomy-\d{4}-\d{2}-\d{2}T.+\.json$/
  )
  await expect(page.getByRole("status")).toContainText(
    "Exported taxonomy JSON."
  )

  const fileChooserPromise = page.waitForEvent("filechooser")

  await page
    .getByRole("button", { exact: true, name: "Import taxonomy JSON" })
    .click()

  const fileChooser = await fileChooserPromise

  expect(fileChooser.isMultiple()).toBe(false)
})

import { fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { TaxonomyNodeFormSidebar } from "./TaxonomyNodeFormSidebar"

import {
  createEmptyTaxonomyNodeFormValue,
  createTaxonomyNodeFormValueFromNode,
  type TaxonomyNodeParentOption,
  type TaxonomyNodeFormValue,
} from "@/features/taxonomy/model/taxonomy-node-create"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

const authenticationNode = {
  id: "n-authentication",
  parentId: "n-access-management",
  shortLabel: "AuthN",
  fullLabel: "Authentication",
  description:
    "Authentication verifies a claimed identity before access is granted or evaluated.",
  anchorSource: {
    cite: "Boe et al., 2022",
    url: "https://doi.org/10.1000/authentication",
  },
  notes: "Original terminology was shortened for the taxonomy card.",
  supportingSources: [
    {
      cite: "Coe and Doe, 2018",
      url: "https://doi.org/10.1000/supporting-one",
    },
  ],
} as const satisfies TaxonomyNode

const rootNode = {
  id: "n-iam",
  parentId: null,
  shortLabel: "IAM",
  fullLabel: "Identity and Access Management",
  description: "Root IAM taxonomy concept.",
  anchorSource: {
    cite: "IAM Atlas project documentation",
    url: "https://example.invalid/iam-atlas",
  },
  supportingSources: [],
} as const satisfies TaxonomyNode

function renderCreateSidebar(
  props: Partial<{
    initialValue: TaxonomyNodeFormValue
    isSubmitting: boolean
    submitError: string
  }> = {}
) {
  const handleCancel = vi.fn()
  const handleClose = vi.fn()
  const handleSubmit = vi.fn()

  render(
    <TaxonomyNodeFormSidebar
      initialValue={
        props.initialValue ??
        createEmptyTaxonomyNodeFormValue("n-authentication")
      }
      isSubmitting={props.isSubmitting ?? false}
      mode="create"
      onCancel={handleCancel}
      onClose={handleClose}
      onSubmit={handleSubmit}
      parentLabel="AuthN"
      submitError={props.submitError}
    />
  )

  return {
    handleCancel,
    handleClose,
    handleSubmit,
  }
}

function renderEditSidebar(
  props: Partial<{
    initialValue: TaxonomyNodeFormValue
    isSubmitting: boolean
    parentOptions: readonly TaxonomyNodeParentOption[]
    submitError: string
  }> = {}
) {
  const handleCancel = vi.fn()
  const handleClose = vi.fn()
  const handleSubmit = vi.fn()

  render(
    <TaxonomyNodeFormSidebar
      initialValue={
        props.initialValue ??
        createTaxonomyNodeFormValueFromNode(authenticationNode)
      }
      isSubmitting={props.isSubmitting ?? false}
      mode="edit"
      onCancel={handleCancel}
      onClose={handleClose}
      onSubmit={handleSubmit}
      parentLabel="Access Management"
      parentOptions={
        props.parentOptions ?? [
          {
            breadcrumbLabels: ["IAM", "Access Management"],
            id: "n-access-management",
            label: "IAM / Access Management",
          },
          {
            breadcrumbLabels: ["IAM", "Identity Management"],
            id: "n-identity-management",
            label: "IAM / Identity Management",
          },
        ]
      }
      submitError={props.submitError}
    />
  )

  return {
    handleCancel,
    handleClose,
    handleSubmit,
  }
}

async function chooseParentNodeOption(optionName: string) {
  const parentSelect = screen.getByRole("combobox", {
    name: /Parent Node/,
  })

  fireEvent.pointerDown(parentSelect, {
    button: 0,
    ctrlKey: false,
    pointerType: "mouse",
  })
  fireEvent.click(await screen.findByRole("option", { name: optionName }))
}

function expectFormFieldGroupAllowsFocusRingPaint(sidebar: HTMLElement) {
  const fieldGroup = sidebar.querySelector<HTMLElement>(
    '[data-slot="field-group"]'
  )

  expect(fieldGroup).toBeInTheDocument()
  expect(fieldGroup).toHaveClass("px-1")
  expect(fieldGroup).toHaveClass("pb-1")
}

function fillRequiredCreateNodeFields() {
  fireEvent.change(screen.getByLabelText("Short Label"), {
    target: { value: " MFA " },
  })
  fireEvent.change(screen.getByLabelText("Full Label"), {
    target: { value: " Multi-Factor Authentication " },
  })
  fireEvent.change(screen.getByLabelText("Description"), {
    target: { value: " Uses more than one authentication factor. " },
  })
  fireEvent.change(screen.getByLabelText("Anchor Source Citation"), {
    target: { value: " Doe et al., 2020 " },
  })
  fireEvent.change(screen.getByLabelText("Anchor Source URL"), {
    target: { value: " https://example.invalid/mfa " },
  })
}

describe("TaxonomyNodeFormSidebar", () => {
  it("renders the create-node form with shared sidebar structure and controls", () => {
    const { handleCancel, handleClose } = renderCreateSidebar()

    const sidebar = screen.getByRole("complementary", {
      name: "Create node",
    })

    expect(sidebar).toBeVisible()
    expect(sidebar).toHaveAttribute("data-taxonomy-sidebar", "panel")
    expectFormFieldGroupAllowsFocusRingPaint(sidebar)
    expect(
      screen.getByRole("heading", { level: 2, name: "Create Node" })
    ).toBeVisible()
    expect(
      within(sidebar).queryByRole("navigation", { name: /breadcrumb/i })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: "Go to IAM / Access Management" })
    ).not.toBeInTheDocument()
    expect(screen.getByLabelText("Parent Node")).toHaveValue("AuthN")
    expect(screen.getByLabelText("Parent Node")).toHaveAttribute("readonly")
    expect(screen.getByLabelText("Short Label")).toHaveAttribute(
      "aria-required",
      "true"
    )
    expect(screen.getByLabelText("Full Label")).toHaveAttribute(
      "aria-required",
      "true"
    )
    expect(screen.getByLabelText("Description")).toHaveAttribute(
      "aria-required",
      "true"
    )
    expect(
      within(screen.getByRole("group", { name: "Anchor Source" })).getAllByText(
        "*"
      ).length
    ).toBeGreaterThan(0)
    expect(screen.getByRole("button", { name: "Add source" })).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Remove supporting source 1" })
    ).toBeVisible()
    expect(screen.getByRole("button", { name: "Create node" })).toBeVisible()
    expect(screen.getByRole("button", { name: "Cancel" })).toBeVisible()

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }))
    fireEvent.click(screen.getByRole("button", { name: "Close create node" }))

    expect(handleCancel).toHaveBeenCalledTimes(1)
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  it("renders the edit-node form with prefilled values and valid parent choices", async () => {
    const { handleCancel, handleClose, handleSubmit } = renderEditSidebar()

    const sidebar = screen.getByRole("complementary", {
      name: "Edit node",
    })
    const parentSelect = screen.getByRole("combobox", {
      name: /Parent Node/,
    })

    expect(sidebar).toBeVisible()
    expectFormFieldGroupAllowsFocusRingPaint(sidebar)
    expect(
      screen.getByRole("heading", { level: 2, name: "Edit Node" })
    ).toBeVisible()
    expect(
      within(sidebar).queryByRole("navigation", { name: /breadcrumb/i })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: "Go to IAM / Access Management" })
    ).not.toBeInTheDocument()
    expect(parentSelect).toHaveAttribute("data-slot", "select-trigger")
    expect(parentSelect).toHaveAccessibleName(
      "Parent Node: IAM / Access Management"
    )
    expect(parentSelect).toHaveAttribute("title", "IAM / Access Management")
    expect(parentSelect).toHaveTextContent("Access Management")
    expect(parentSelect).not.toHaveTextContent("IAM /")

    fireEvent.pointerDown(parentSelect, {
      button: 0,
      ctrlKey: false,
      pointerType: "mouse",
    })

    expect(
      await screen.findByRole("option", { name: "IAM / Access Management" })
    ).toBeVisible()
    const identityManagementOption = screen.getByRole("option", {
      name: "IAM / Identity Management",
    })

    expect(identityManagementOption).toBeVisible()
    expect(identityManagementOption).toHaveClass("hover:bg-primary/10")
    expect(identityManagementOption).toHaveClass("hover:text-foreground")
    expect(identityManagementOption).toHaveClass(
      "data-[highlighted]:bg-primary/10"
    )
    expect(identityManagementOption).toHaveClass(
      "data-[highlighted]:text-foreground"
    )
    expect(
      screen.queryByRole("option", { name: "IAM / Access Management / AuthN" })
    ).not.toBeInTheDocument()
    fireEvent.click(identityManagementOption)
    expect(parentSelect).toHaveAccessibleName(
      "Parent Node: IAM / Identity Management"
    )
    expect(parentSelect).toHaveAttribute("title", "IAM / Identity Management")
    expect(parentSelect).toHaveTextContent("Identity Management")
    expect(parentSelect).not.toHaveTextContent("IAM /")

    expect(screen.getByLabelText("Short Label")).toHaveValue("AuthN")
    expect(screen.getByLabelText("Full Label")).toHaveValue("Authentication")
    expect(screen.getByLabelText("Description")).toHaveValue(
      authenticationNode.description
    )
    expect(screen.getByLabelText("Anchor Source Citation")).toHaveValue(
      "Boe et al., 2022"
    )
    expect(screen.getByLabelText("Supporting Source 1 Citation")).toHaveValue(
      "Coe and Doe, 2018"
    )
    expect(screen.getByLabelText("Notes")).toHaveValue(authenticationNode.notes)
    expect(screen.getByRole("button", { name: "Add source" })).toBeVisible()
    expect(screen.getByRole("button", { name: "Save changes" })).toBeVisible()
    expect(screen.getByRole("button", { name: "Cancel" })).toBeVisible()

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }))
    fireEvent.click(screen.getByRole("button", { name: "Close edit node" }))

    expect(handleSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        parentId: "n-identity-management",
        shortLabel: "AuthN",
      })
    )
    expect(handleCancel).toHaveBeenCalledTimes(1)
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  it("renders the root-node edit parent field as read-only", () => {
    renderEditSidebar({
      initialValue: createTaxonomyNodeFormValueFromNode(rootNode),
      parentOptions: [],
    })

    const parentInput = screen.getByLabelText("Parent Node")

    expect(parentInput).toHaveValue("-")
    expect(parentInput).toHaveAttribute("readonly")
    expect(
      screen.queryByRole("navigation", { name: /breadcrumb/i })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("combobox", { name: /Parent Node/ })
    ).not.toBeInTheDocument()
  })

  it("shows only the selected parent name while preserving full accessible option text", async () => {
    const fullParentPath =
      "IAM / Identity Management / Identity Maintenance / Access Management"

    renderEditSidebar({
      parentOptions: [
        {
          breadcrumbLabels: [
            "IAM",
            "Identity Management",
            "Identity Maintenance",
            "Access Management",
          ],
          id: "n-access-management",
          label: fullParentPath,
        },
        {
          breadcrumbLabels: ["IAM", "Identity Management"],
          id: "n-identity-management",
          label: "IAM / Identity Management",
        },
      ],
    })

    const parentSelect = screen.getByRole("combobox", {
      name: /Parent Node/,
    })

    expect(parentSelect).toHaveAttribute("title", fullParentPath)
    expect(parentSelect).toHaveAccessibleName(`Parent Node: ${fullParentPath}`)
    expect(parentSelect).toHaveTextContent("Access Management")
    expect(parentSelect).not.toHaveTextContent("IAM /")
    expect(parentSelect).not.toHaveTextContent("Identity Maintenance")

    fireEvent.pointerDown(parentSelect, {
      button: 0,
      ctrlKey: false,
      pointerType: "mouse",
    })

    const fullPathOption = await screen.findByRole("option", {
      name: fullParentPath,
    })

    expect(fullPathOption).toHaveTextContent(fullParentPath)
    expect(fullPathOption).toHaveClass("whitespace-normal")
    expect(fullPathOption).toHaveClass("line-clamp-2")
    expect(fullPathOption).toHaveClass("hover:bg-primary/10")
    expect(fullPathOption).toHaveClass("hover:text-foreground")
    expect(fullPathOption).toHaveClass("data-[highlighted]:bg-primary/10")
    expect(fullPathOption).toHaveClass("data-[highlighted]:text-foreground")
  })

  it("updates the edit parent with the shadcn select interaction path", async () => {
    const { handleSubmit } = renderEditSidebar()

    await chooseParentNodeOption("IAM / Identity Management")
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

    expect(handleSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        parentId: "n-identity-management",
      })
    )
  })

  it("blocks invalid submissions with accessible validation state", () => {
    const { handleSubmit } = renderCreateSidebar()

    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(handleSubmit).not.toHaveBeenCalled()
    expect(screen.getByLabelText("Short Label")).toHaveAttribute(
      "aria-invalid",
      "true"
    )
    expect(screen.getByLabelText("Full Label")).toHaveAttribute(
      "aria-invalid",
      "true"
    )
    expect(screen.getByLabelText("Description")).toHaveAttribute(
      "aria-invalid",
      "true"
    )
    expect(screen.getByText("Short label is required.")).toBeVisible()
    expect(screen.getByText("Full label is required.")).toBeVisible()
    expect(screen.getByText("Description is required.")).toBeVisible()
    expect(
      screen.getByText("Anchor source citation is required.")
    ).toBeVisible()
    expect(screen.getByText("Anchor source URL is required.")).toBeVisible()
  })

  it("updates validation hints as the user edits after an invalid submit", () => {
    renderCreateSidebar()

    expect(
      screen.queryByText("Short label is required.")
    ).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(screen.getByText("Short label is required.")).toBeVisible()

    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "MFA" },
    })

    expect(
      screen.queryByText("Short label is required.")
    ).not.toBeInTheDocument()
    expect(screen.getByLabelText("Short Label")).toHaveAttribute(
      "aria-invalid",
      "false"
    )

    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "" },
    })

    expect(screen.getByText("Short label is required.")).toBeVisible()
    expect(screen.getByLabelText("Short Label")).toHaveAttribute(
      "aria-invalid",
      "true"
    )
  })

  it("updates source validation hints while preserving blank supporting source rows", () => {
    renderCreateSidebar()

    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(screen.getByText("Anchor source URL is required.")).toBeVisible()
    expect(
      screen.queryByText(
        "Supporting source citation is required when a URL is provided."
      )
    ).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Anchor Source URL"), {
      target: { value: "not-a-url" },
    })

    expect(
      screen.queryByText("Anchor source URL is required.")
    ).not.toBeInTheDocument()
    expect(
      screen.getByText("Anchor source URL must start with http:// or https://.")
    ).toBeVisible()

    fireEvent.change(screen.getByLabelText("Anchor Source URL"), {
      target: { value: "https://example.invalid/anchor" },
    })

    expect(
      screen.queryByText(
        "Anchor source URL must start with http:// or https://."
      )
    ).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Supporting Source 1 URL"), {
      target: { value: "https://example.invalid/support" },
    })

    expect(
      screen.getByText(
        "Supporting source citation is required when a URL is provided."
      )
    ).toBeVisible()

    fireEvent.change(screen.getByLabelText("Supporting Source 1 Citation"), {
      target: { value: "Alpha Research, 2020" },
    })

    expect(
      screen.queryByText(
        "Supporting source citation is required when a URL is provided."
      )
    ).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Supporting Source 1 Citation"), {
      target: { value: "" },
    })

    expect(
      screen.getByText(
        "Supporting source citation is required when a URL is provided."
      )
    ).toBeVisible()

    fireEvent.change(screen.getByLabelText("Supporting Source 1 URL"), {
      target: { value: "" },
    })

    expect(
      screen.queryByText(
        "Supporting source citation is required when a URL is provided."
      )
    ).not.toBeInTheDocument()
  })

  it("submits sanitized values and disables actions while saving", () => {
    renderCreateSidebar({
      isSubmitting: true,
      submitError: "Node creation could not be saved.",
    })

    expect(screen.getByRole("button", { name: "Create node" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled()
    expect(screen.getByText("Node creation could not be saved.")).toBeVisible()
  })

  it("submits edited supporting sources and notes after adding and removing source rows", () => {
    const { handleSubmit } = renderCreateSidebar()

    fillRequiredCreateNodeFields()
    fireEvent.change(screen.getByLabelText("Supporting Source 1 Citation"), {
      target: { value: " Source to remove " },
    })
    fireEvent.change(screen.getByLabelText("Supporting Source 1 URL"), {
      target: { value: " https://example.invalid/remove-me " },
    })

    fireEvent.click(screen.getByRole("button", { name: "Add source" }))
    fireEvent.change(screen.getByLabelText("Supporting Source 2 Citation"), {
      target: { value: " ISO/IEC 24760, 2019 " },
    })
    fireEvent.change(screen.getByLabelText("Supporting Source 2 URL"), {
      target: { value: " https://example.invalid/identity-reference " },
    })
    fireEvent.click(
      screen.getByRole("button", { name: "Remove supporting source 1" })
    )
    fireEvent.change(screen.getByLabelText("Notes"), {
      target: { value: " Reviewed during taxonomy refinement. " },
    })
    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(
      screen.queryByLabelText("Supporting Source 2 Citation")
    ).not.toBeInTheDocument()
    expect(screen.getByLabelText("Supporting Source 1 Citation")).toHaveValue(
      " ISO/IEC 24760, 2019 "
    )
    expect(screen.getByLabelText("Supporting Source 1 URL")).toHaveValue(
      " https://example.invalid/identity-reference "
    )
    expect(
      screen.queryByDisplayValue("Source to remove")
    ).not.toBeInTheDocument()
    expect(handleSubmit).toHaveBeenCalledWith({
      anchorSource: {
        cite: "Doe et al., 2020",
        url: "https://example.invalid/mfa",
      },
      description: "Uses more than one authentication factor.",
      fullLabel: "Multi-Factor Authentication",
      notes: "Reviewed during taxonomy refinement.",
      parentId: "n-authentication",
      shortLabel: "MFA",
      supportingSources: [
        {
          cite: "ISO/IEC 24760, 2019",
          url: "https://example.invalid/identity-reference",
        },
      ],
    })
  })

  it("submits sanitized values from an enabled form", () => {
    const { handleSubmit } = renderCreateSidebar()

    fillRequiredCreateNodeFields()
    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(handleSubmit).toHaveBeenCalledWith({
      anchorSource: {
        cite: "Doe et al., 2020",
        url: "https://example.invalid/mfa",
      },
      description: "Uses more than one authentication factor.",
      fullLabel: "Multi-Factor Authentication",
      notes: "",
      parentId: "n-authentication",
      shortLabel: "MFA",
      supportingSources: [],
    })
  })
})

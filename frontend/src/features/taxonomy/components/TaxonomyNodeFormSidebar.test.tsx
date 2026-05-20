import { fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { TaxonomyNodeFormSidebar } from "./TaxonomyNodeFormSidebar"

import {
  createEmptyTaxonomyNodeFormValue,
  type TaxonomyNodeFormValue,
} from "@/features/taxonomy/model/taxonomy-node-create"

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
      breadcrumbLabels={["IAM", "Access Management", "AuthN"]}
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

describe("TaxonomyNodeFormSidebar", () => {
  it("renders the create-node form with shared sidebar structure and controls", () => {
    const { handleCancel, handleClose } = renderCreateSidebar()

    const sidebar = screen.getByRole("complementary", {
      name: "Create node",
    })

    expect(sidebar).toBeVisible()
    expect(sidebar).toHaveAttribute("data-taxonomy-sidebar", "panel")
    expect(
      screen.getByRole("heading", { level: 2, name: "Create Node" })
    ).toBeVisible()
    expect(screen.getByText("IAM/Access Management/AuthN")).toBeVisible()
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
      screen.getByText("Anchor source URL must be an absolute URL.")
    ).toBeVisible()

    fireEvent.change(screen.getByLabelText("Anchor Source URL"), {
      target: { value: "https://example.invalid/anchor" },
    })

    expect(
      screen.queryByText("Anchor source URL must be an absolute URL.")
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

  it("submits sanitized values from an enabled form", () => {
    const { handleSubmit } = renderCreateSidebar()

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

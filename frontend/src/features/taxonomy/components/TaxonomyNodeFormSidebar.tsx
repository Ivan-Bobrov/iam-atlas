import {
  useId,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react"
import { Plus, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  TaxonomySidebarActions,
  TaxonomySidebarHeader,
  TaxonomySidebarPanel,
  TaxonomySidebarSectionLabel,
  TaxonomySidebarSourceList,
} from "@/features/taxonomy/components/TaxonomySidebar"
import {
  validateTaxonomyNodeFormValue,
  type SanitizedTaxonomyNodeFormValue,
  type TaxonomyNodeFormMode,
  type TaxonomyNodeParentOption,
  type TaxonomyNodeFormValue,
  type TaxonomySourceDraft,
  type TaxonomySourceFormErrors,
} from "@/features/taxonomy/model/taxonomy-node-create"

type TaxonomyNodeFormSidebarProps = {
  className?: string | undefined
  initialValue: TaxonomyNodeFormValue
  isSubmitting: boolean
  mode: TaxonomyNodeFormMode
  onCancel: () => void
  onClose: () => void
  onSubmit: (value: SanitizedTaxonomyNodeFormValue) => void
  parentLabel: string
  parentOptions?: readonly TaxonomyNodeParentOption[] | undefined
  submitError?: string | undefined
}

type TaxonomyNodeFormTextFieldProps = {
  error?: string | undefined
  id: string
  label: string
  onChange: (value: string) => void
  placeholder?: string | undefined
  required?: boolean
  value: string
}

type TaxonomyNodeFormTextareaFieldProps = TaxonomyNodeFormTextFieldProps & {
  minRows?: number
}

type TaxonomySourceFormItemProps = {
  errors?: TaxonomySourceFormErrors | undefined
  index?: number | undefined
  isSubmitting: boolean
  label: string
  onChange: (source: TaxonomySourceDraft) => void
  onRemove?: (() => void) | undefined
  source: TaxonomySourceDraft
}

const taxonomyNodeFormInputClassName =
  "h-[30px] rounded-sm border-border bg-background px-3 py-1 text-sm leading-[22px] text-foreground placeholder:text-text-placeholder"

const taxonomyNodeFormSelectTriggerClassName =
  "h-[30px] w-full min-w-0 rounded-sm border-border bg-background px-3 py-1 text-sm leading-[22px] text-foreground"

const taxonomyNodeFormSelectContentClassName =
  "max-w-[min(28rem,calc(100vw-2rem))] rounded-sm"

const taxonomyNodeFormSelectItemClassName =
  "line-clamp-2 whitespace-normal rounded-sm break-words leading-snug transition-colors hover:bg-primary/10 hover:text-foreground data-[highlighted]:bg-primary/10 data-[highlighted]:text-foreground"

const taxonomyNodeFormTextareaClassName =
  "min-h-20 rounded-sm border-border bg-background px-3 py-2 text-sm leading-[22px] text-foreground placeholder:text-text-placeholder"

function getTaxonomyParentOptionNodeLabel(
  parentOption: TaxonomyNodeParentOption
) {
  return (
    parentOption.breadcrumbLabels[parentOption.breadcrumbLabels.length - 1] ??
    parentOption.label
  )
}

function TaxonomyNodeFormTextField({
  error,
  id,
  label,
  onChange,
  placeholder,
  required = false,
  value,
}: TaxonomyNodeFormTextFieldProps) {
  const errorId = `${id}-error`

  return (
    <Field className="gap-1" data-invalid={Boolean(error)}>
      <TaxonomySidebarSectionLabel
        htmlFor={id}
        label={label}
        required={required}
      />
      <Input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        aria-label={label}
        aria-required={required}
        className={taxonomyNodeFormInputClassName}
        id={id}
        onChange={(event) => {
          onChange(event.target.value)
        }}
        placeholder={placeholder}
        value={value}
      />
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  )
}

function TaxonomyNodeFormTextareaField({
  error,
  id,
  label,
  minRows = 3,
  onChange,
  placeholder,
  required = false,
  value,
}: TaxonomyNodeFormTextareaFieldProps) {
  const errorId = `${id}-error`

  return (
    <Field className="gap-1" data-invalid={Boolean(error)}>
      <TaxonomySidebarSectionLabel
        htmlFor={id}
        label={label}
        required={required}
      />
      <Textarea
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        aria-label={label}
        aria-required={required}
        className={taxonomyNodeFormTextareaClassName}
        id={id}
        onChange={(event) => {
          onChange(event.target.value)
        }}
        placeholder={placeholder}
        rows={minRows}
        value={value}
      />
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  )
}

function TaxonomySourceFormItem({
  errors,
  index,
  isSubmitting,
  label,
  onChange,
  onRemove,
  source,
}: TaxonomySourceFormItemProps) {
  const sourceId = useId()
  const citeId = `${sourceId}-cite`
  const urlId = `${sourceId}-url`
  const citeErrorId = `${citeId}-error`
  const urlErrorId = `${urlId}-error`
  const removeLabel =
    index === undefined ? undefined : `Remove supporting source ${index + 1}`

  function handleCitationChange(event: ChangeEvent<HTMLInputElement>) {
    onChange({
      ...source,
      cite: event.target.value,
    })
  }

  function handleUrlChange(event: ChangeEvent<HTMLInputElement>) {
    onChange({
      ...source,
      url: event.target.value,
    })
  }

  return (
    <fieldset
      aria-label={label}
      className="flex w-full flex-col gap-3 rounded-sm border border-border px-4 py-3"
    >
      <Field className="gap-1" data-invalid={Boolean(errors?.cite)}>
        <div className="flex items-center justify-between gap-3">
          <TaxonomySidebarSectionLabel
            htmlFor={citeId}
            label="Citation"
            required
            size="sm"
          />
          {onRemove && removeLabel ? (
            <Button
              aria-label={removeLabel}
              disabled={isSubmitting}
              onClick={onRemove}
              size="icon-xs"
              type="button"
              variant="ghost"
            >
              <X aria-hidden="true" data-icon="inline-start" />
            </Button>
          ) : null}
        </div>
        <Input
          aria-describedby={errors?.cite ? citeErrorId : undefined}
          aria-invalid={Boolean(errors?.cite)}
          aria-label={`${label} Citation`}
          aria-required="true"
          className={taxonomyNodeFormInputClassName}
          id={citeId}
          onChange={handleCitationChange}
          placeholder="Doe et al., 2020"
          value={source.cite}
        />
        <FieldError id={citeErrorId}>{errors?.cite}</FieldError>
      </Field>

      <Field className="gap-1" data-invalid={Boolean(errors?.url)}>
        <TaxonomySidebarSectionLabel
          htmlFor={urlId}
          label="URL"
          required
          size="sm"
        />
        <Input
          aria-describedby={errors?.url ? urlErrorId : undefined}
          aria-invalid={Boolean(errors?.url)}
          aria-label={`${label} URL`}
          aria-required="true"
          className={taxonomyNodeFormInputClassName}
          id={urlId}
          onChange={handleUrlChange}
          placeholder="https://..."
          value={source.url}
        />
        <FieldError id={urlErrorId}>{errors?.url}</FieldError>
      </Field>
    </fieldset>
  )
}

export function TaxonomyNodeFormSidebar({
  className,
  initialValue,
  isSubmitting,
  mode,
  onCancel,
  onClose,
  onSubmit,
  parentLabel,
  parentOptions,
  submitError,
}: TaxonomyNodeFormSidebarProps) {
  const [value, setValue] = useState(initialValue)
  const [isValidationActive, setIsValidationActive] = useState(false)
  const title = mode === "create" ? "Create Node" : "Edit Node"
  const submitLabel = mode === "create" ? "Create node" : "Save changes"
  const closeLabel = mode === "create" ? "Close create node" : "Close edit node"
  const parentFieldId = useId()
  const shortLabelId = useId()
  const fullLabelId = useId()
  const descriptionId = useId()
  const notesId = useId()
  const parentDisplayLabel =
    value.parentId === null && mode === "edit" ? "-" : parentLabel
  const selectedParentOption =
    value.parentId === null
      ? undefined
      : parentOptions?.find(
          (parentOption) => parentOption.id === value.parentId
        )
  const selectedParentPathLabel =
    selectedParentOption?.label ?? parentDisplayLabel
  const selectedParentNodeLabel = selectedParentOption
    ? getTaxonomyParentOptionNodeLabel(selectedParentOption)
    : parentDisplayLabel
  const errors = useMemo(
    () =>
      isValidationActive ? validateTaxonomyNodeFormValue(value).errors : {},
    [isValidationActive, value]
  )

  function updateValue(nextValue: Partial<TaxonomyNodeFormValue>) {
    setValue((currentValue) => ({
      ...currentValue,
      ...nextValue,
    }))
  }

  function updateSupportingSource(index: number, source: TaxonomySourceDraft) {
    setValue((currentValue) => ({
      ...currentValue,
      supportingSources: currentValue.supportingSources.map(
        (currentSource, currentIndex) =>
          currentIndex === index ? source : currentSource
      ),
    }))
  }

  function addSupportingSource() {
    setValue((currentValue) => ({
      ...currentValue,
      supportingSources: [
        ...currentValue.supportingSources,
        {
          cite: "",
          url: "",
        },
      ],
    }))
  }

  function removeSupportingSource(index: number) {
    setValue((currentValue) => ({
      ...currentValue,
      supportingSources: currentValue.supportingSources.filter(
        (_source, currentIndex) => currentIndex !== index
      ),
    }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const validation = validateTaxonomyNodeFormValue(value)

    if (!validation.isValid) {
      setIsValidationActive(true)
      return
    }

    onSubmit(validation.value)
  }

  return (
    <TaxonomySidebarPanel
      aria-label={mode === "create" ? "Create node" : "Edit node"}
      className={className}
      actions={
        <TaxonomySidebarActions>
          <div className="flex gap-3">
            <Button
              className="min-w-0 flex-1"
              disabled={isSubmitting}
              form="taxonomy-node-form"
              type="submit"
            >
              {submitLabel}
            </Button>
            <Button
              className="min-w-0 flex-1"
              disabled={isSubmitting}
              onClick={onCancel}
              type="button"
              variant="secondary"
            >
              Cancel
            </Button>
          </div>
        </TaxonomySidebarActions>
      }
    >
      <TaxonomySidebarHeader
        closeLabel={closeLabel}
        onClose={onClose}
        title={title}
      />

      <form
        className="flex flex-col gap-5"
        id="taxonomy-node-form"
        noValidate
        onSubmit={handleSubmit}
      >
        {submitError ? (
          <p
            className="rounded-sm border border-destructive-border bg-destructive-hover px-3 py-2 text-sm text-destructive"
            role="alert"
          >
            {submitError}
          </p>
        ) : null}

        <FieldGroup className="gap-5 px-1 pb-1">
          <Field className="gap-1">
            <TaxonomySidebarSectionLabel
              htmlFor={parentFieldId}
              label="Parent Node"
            />
            {value.parentId !== null &&
            parentOptions &&
            parentOptions.length > 0 ? (
              <Select
                disabled={isSubmitting}
                onValueChange={(parentId) => {
                  updateValue({ parentId })
                }}
                value={value.parentId}
              >
                <SelectTrigger
                  aria-label={`Parent Node: ${selectedParentPathLabel}`}
                  className={taxonomyNodeFormSelectTriggerClassName}
                  id={parentFieldId}
                  size="sm"
                  title={selectedParentPathLabel}
                >
                  <SelectValue
                    className="min-w-0 flex-1 truncate text-left"
                    placeholder={parentDisplayLabel}
                  >
                    {selectedParentNodeLabel}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent
                  align="start"
                  className={taxonomyNodeFormSelectContentClassName}
                  position="popper"
                >
                  <SelectGroup>
                    {parentOptions.map((parentOption) => (
                      <SelectItem
                        className={taxonomyNodeFormSelectItemClassName}
                        key={parentOption.id}
                        title={parentOption.label}
                        value={parentOption.id}
                      >
                        <span className="line-clamp-2 break-words whitespace-normal">
                          {parentOption.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            ) : (
              <Input
                className={taxonomyNodeFormInputClassName}
                id={parentFieldId}
                readOnly
                value={parentDisplayLabel}
              />
            )}
          </Field>

          <TaxonomyNodeFormTextField
            error={errors.shortLabel}
            id={shortLabelId}
            label="Short Label"
            onChange={(shortLabel) => {
              updateValue({ shortLabel })
            }}
            required
            value={value.shortLabel}
          />
          <TaxonomyNodeFormTextField
            error={errors.fullLabel}
            id={fullLabelId}
            label="Full Label"
            onChange={(fullLabel) => {
              updateValue({ fullLabel })
            }}
            required
            value={value.fullLabel}
          />
          <TaxonomyNodeFormTextareaField
            error={errors.description}
            id={descriptionId}
            label="Description"
            onChange={(description) => {
              updateValue({ description })
            }}
            placeholder="Describe the concept..."
            required
            value={value.description}
          />

          <TaxonomySidebarSourceList
            label="Anchor Source"
            required
            variant="editable"
          >
            <TaxonomySourceFormItem
              errors={errors.anchorSource}
              isSubmitting={isSubmitting}
              label="Anchor Source"
              onChange={(anchorSource) => {
                updateValue({ anchorSource })
              }}
              source={value.anchorSource}
            />
          </TaxonomySidebarSourceList>

          <TaxonomySidebarSourceList
            action={
              <Button
                className="h-auto px-0 text-sm leading-5"
                disabled={isSubmitting}
                onClick={addSupportingSource}
                type="button"
                variant="ghost"
              >
                <Plus aria-hidden="true" data-icon="inline-start" />
                Add source
              </Button>
            }
            count={value.supportingSources.length}
            label="Supporting Sources"
            variant="editable"
          >
            {value.supportingSources.map((source, index) => (
              <TaxonomySourceFormItem
                errors={errors.supportingSources?.[index]}
                index={index}
                isSubmitting={isSubmitting}
                key={index}
                label={`Supporting Source ${index + 1}`}
                onChange={(nextSource) => {
                  updateSupportingSource(index, nextSource)
                }}
                onRemove={() => {
                  removeSupportingSource(index)
                }}
                source={source}
              />
            ))}
          </TaxonomySidebarSourceList>

          <TaxonomyNodeFormTextareaField
            id={notesId}
            label="Notes"
            minRows={3}
            onChange={(notes) => {
              updateValue({ notes })
            }}
            placeholder="Optional notes..."
            value={value.notes}
          />
        </FieldGroup>
      </form>
    </TaxonomySidebarPanel>
  )
}

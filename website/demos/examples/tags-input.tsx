import { normalizeProps, useMachine } from "@zag-js/react"
import * as field from "@zag-js/field"
import * as tagsInput from "@zag-js/tags-input"
import { useId, useState } from "react"
import { LuCheck, LuCopy, LuX } from "react-icons/lu"
import styles from "../../styles/machines/tags-input.module.css"
import { Button, Ghost, Log, Logs, Row, Stack, show } from "./shared"

function useTagsInput(props: Partial<tagsInput.Props> = {}) {
  const service = useMachine(tagsInput.machine, {
    id: useId(),
    ...props,
  })
  return tagsInput.connect(service, normalizeProps)
}

interface FieldProps {
  api: tagsInput.Api
  /** Takes the label from a surrounding field */
  fieldApi?: field.Api
  label: string
  clearable?: boolean
  hint?: React.ReactNode
  children?: React.ReactNode
}

function Field(props: FieldProps) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label
        className={styles.Label}
        {...(props.fieldApi?.getLabelProps() ?? api.getLabelProps())}
      >
        {props.label}
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        {api.value.map((value, index) => {
          const item = { index, value }
          return (
            <span
              key={`${value}-${index}`}
              className={styles.Item}
              {...api.getItemProps(item)}
            >
              <span
                className={styles.ItemPreview}
                {...api.getItemPreviewProps(item)}
              >
                <span {...api.getItemTextProps(item)}>{value}</span>
                <button
                  className={styles.ItemRemoveTrigger}
                  {...api.getItemRemoveTriggerProps(item)}
                >
                  <LuX />
                </button>
              </span>
              <input
                className={styles.ItemInput}
                {...api.getItemInputProps(item)}
              />
            </span>
          )
        })}
        <input className={styles.Input} {...api.getInputProps()} />
        {props.clearable && (
          <button
            className={styles.ClearTrigger}
            {...api.getClearTriggerProps()}
          >
            <LuX />
          </button>
        )}
      </div>
      {props.hint && <span className={styles.Hint}>{props.hint}</span>}
      {props.children}
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Value
 * -----------------------------------------------------------------------------*/

export function TagsInputInitialValue() {
  const api = useTagsInput({
    defaultValue: ["design systems", "accessibility"],
    placeholder: "Add a topic",
  })
  return <Field api={api} label="Topics" />
}

export function TagsInputControlled() {
  const [value, setValue] = useState(["design systems", "accessibility"])
  const [reason, setReason] = useState<string>()
  const api = useTagsInput({
    value,
    placeholder: "Add a topic",
    onValueChange(details) {
      setValue(details.value)
      setReason(details.reason)
    },
  })
  return (
    <Stack>
      <Field api={api} label="Topics" />
      <Logs>
        <Log label="value" value={show(value)} />
        <Log label="reason" value={show(reason)} />
      </Logs>
    </Stack>
  )
}

const skills = [
  "React",
  "Vue",
  "Svelte",
  "Solid",
  "TypeScript",
  "GraphQL",
  "Rust",
  "Go",
]

export function TagsInputSuggestions() {
  const [inputValue, setInputValue] = useState("")
  const api = useTagsInput({
    defaultValue: ["React"],
    placeholder: "Add a skill",
    inputValue,
    onInputValueChange: (details) => setInputValue(details.inputValue),
  })
  const query = inputValue.trim().toLowerCase()
  const suggestions = skills
    .filter((skill) => !api.value.includes(skill))
    .filter((skill) => skill.toLowerCase().includes(query))
    .slice(0, 4)
  return (
    <Field api={api} label="Skills">
      <div className={styles.Suggestions}>
        {suggestions.map((skill) => (
          <button
            key={skill}
            type="button"
            className={styles.Suggestion}
            onClick={() => {
              api.addValue(skill)
              api.setInputValue("")
            }}
          >
            + {skill}
          </button>
        ))}
      </div>
    </Field>
  )
}

export function TagsInputClear() {
  const api = useTagsInput({
    defaultValue: ["shoes", "running", "trail"],
    placeholder: "Filter by keyword",
  })
  return <Field api={api} label="Search filters" clearable />
}

/* -----------------------------------------------------------------------------
 * Rules
 * -----------------------------------------------------------------------------*/

export function TagsInputMax() {
  const api = useTagsInput({
    max: 3,
    defaultValue: ["Hiking", "Cooking"],
    placeholder: "Add an interest",
  })
  return (
    <Field
      api={api}
      label="Interests"
      hint={
        api.isAtMax
          ? "You've picked 3. Remove one to change it."
          : `${api.count} of 3`
      }
    />
  )
}

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

export function TagsInputValidate() {
  const [error, setError] = useState<string | null>(null)
  const api = useTagsInput({
    defaultValue: ["maya@acme.co"],
    placeholder: "name@company.com",
    addOnPaste: true,
    validate: (details) => isEmail(details.inputValue),
    onValueInvalid(details) {
      const [tag] = details.values ?? []
      if (details.reason === "invalid-tag")
        setError(`${tag} isn't an email address`)
      if (details.reason === "duplicate") setError(`${tag} is already invited`)
    },
    onInputValueChange: () => setError(null),
  })
  return (
    <Field
      api={api}
      label="Invite people"
      hint={
        error ? (
          <span className={styles.Error}>{error}</span>
        ) : (
          "Press Enter or comma after each email"
        )
      }
    />
  )
}

export function TagsInputNormalize() {
  const api = useTagsInput({
    defaultValue: ["frontend"],
    placeholder: "#tag",
    delimiter: /[\s,]/,
    // "#Design Systems" becomes "designsystems"
    normalizeValue: (value) => value.trim().replace(/^#+/, "").toLowerCase(),
  })
  return (
    <Field
      api={api}
      label="Hashtags"
      hint="Spaces and commas split tags. # and capitals are dropped."
    />
  )
}

export function TagsInputDuplicates() {
  const api = useTagsInput({
    allowDuplicates: true,
    defaultValue: ["Coffee", "Coffee", "Tea"],
    placeholder: "Add a drink",
  })
  return <Field api={api} label="Team order" hint={`${api.count} drinks`} />
}

/* -----------------------------------------------------------------------------
 * Input behavior
 * -----------------------------------------------------------------------------*/

export function TagsInputBlur() {
  const api = useTagsInput({
    blurBehavior: "add",
    placeholder: "Type, then click away",
  })
  return <Field api={api} label="Labels" />
}

const pasteSample = "seo, marketing, launch"

export function TagsInputPaste() {
  const [copied, setCopied] = useState(false)
  const api = useTagsInput({
    addOnPaste: true,
    placeholder: "Paste a list",
  })
  return (
    <Stack>
      <Field api={api} label="Keywords" />
      <div className={styles.CopySample}>
        <code>{pasteSample}</code>
        <button
          type="button"
          className={styles.CopyButton}
          aria-label={copied ? "Copied" : "Copy list"}
          onClick={async () => {
            await navigator.clipboard.writeText(pasteSample)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
            api.focus()
          }}
        >
          {copied ? <LuCheck /> : <LuCopy />}
        </button>
      </div>
    </Stack>
  )
}

export function TagsInputEditable() {
  const api = useTagsInput({
    editable: true,
    defaultValue: ["Q3 roadmap", "Hiring"],
    placeholder: "Add a label",
  })
  return (
    <Field api={api} label="Labels" hint="Double-click a tag to rename it" />
  )
}

export function TagsInputDisabled() {
  const [mode, setMode] = useState<"disabled" | "readOnly">("readOnly")
  const api = useTagsInput({
    defaultValue: ["billing", "urgent"],
    disabled: mode === "disabled",
    readOnly: mode === "readOnly",
  })
  return (
    <Stack>
      <Field api={api} label="Ticket labels" />
      <Row>
        <Ghost
          onClick={() => setMode("readOnly")}
          aria-pressed={mode === "readOnly"}
        >
          Read-only
        </Ghost>
        <Ghost
          onClick={() => setMode("disabled")}
          aria-pressed={mode === "disabled"}
        >
          Disabled
        </Ghost>
      </Row>
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Forms and control
 * -----------------------------------------------------------------------------*/

export function TagsInputForm() {
  const [submitted, setSubmitted] = useState<string[] | null>(null)
  const fieldService = useMachine(field.machine, {
    id: useId(),
    required: true,
  })
  const fieldApi = field.connect(fieldService, normalizeProps)
  const api = useTagsInput({
    name: "tags",
    field: fieldApi,
    defaultValue: ["react", "forms"],
    placeholder: "Add a tag",
  })
  return (
    <form
      className={styles.Form}
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setSubmitted(data.getAll("tags") as string[])
      }}
    >
      <div {...fieldApi.getRootProps()}>
        <Field api={api} fieldApi={fieldApi} label="Tags">
          {api.value.map((value, index) => (
            <input key={index} {...api.getHiddenInputProps({ value })} />
          ))}
          <span
            className={styles.Error}
            {...fieldApi.getErrorTextProps({ match: "valueMissing" })}
          >
            Add at least one tag.
          </span>
        </Field>
      </div>
      <Row>
        <Button type="submit">Save</Button>
        <Ghost type="reset">Reset</Ghost>
      </Row>
      <Log label='getAll("tags")' value={submitted ? show(submitted) : "—"} />
    </form>
  )
}

export function TagsInputProgrammatic() {
  const api = useTagsInput({
    defaultValue: ["Paris", "Lisbon"],
    placeholder: "Add a city",
  })
  return (
    <Stack>
      <Field api={api} label="Trip" />
      <Row>
        <Ghost onClick={() => api.addValue("Kyoto")}>Add Kyoto</Ghost>
        <Ghost onClick={() => api.removeValue("Paris")}>Remove Paris</Ghost>
        <Ghost onClick={() => api.clearValue()}>Clear all</Ghost>
        <Ghost onClick={() => api.focus()}>Focus</Ghost>
      </Row>
    </Stack>
  )
}

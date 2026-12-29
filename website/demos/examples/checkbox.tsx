import * as checkbox from "@zag-js/checkbox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { LuCheck, LuMinus } from "react-icons/lu"
import styles from "../../styles/machines/checkbox.module.css"
import { Button, Ghost, Log, Row, Stack, show } from "./shared"

function useCheckbox(props: Partial<checkbox.Props> = {}) {
  const service = useMachine(checkbox.machine, { id: useId(), ...props })
  return checkbox.connect(service, normalizeProps)
}

interface CheckboxViewProps {
  api: checkbox.Api
  label: string
  descriptionId?: string
}

function CheckboxView(props: CheckboxViewProps) {
  const { api, label, descriptionId } = props
  return (
    <label className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Control} {...api.getControlProps()}>
        <span {...api.getIndicatorProps()}>
          {api.indeterminate ? <LuMinus /> : <LuCheck />}
        </span>
      </div>
      <span {...api.getLabelProps()}>{label}</span>
      <input {...api.getHiddenInputProps()} aria-describedby={descriptionId} />
    </label>
  )
}

function Checkbox(props: Partial<checkbox.Props> & { label: string }) {
  const { label, ...machineProps } = props
  const api = useCheckbox(machineProps)
  return <CheckboxView api={api} label={label} />
}

function Option(props: { label: string; description: string }) {
  const api = useCheckbox({ defaultChecked: true })
  const descriptionId = useId()
  return (
    <label
      className={`${styles.Root} ${styles.Option}`}
      {...api.getRootProps()}
    >
      <div className={styles.Control} {...api.getControlProps()}>
        <span {...api.getIndicatorProps()}>
          <LuCheck />
        </span>
      </div>
      <span className={styles.Text}>
        <span {...api.getLabelProps()}>{props.label}</span>
        <span id={descriptionId} className={styles.Description}>
          {props.description}
        </span>
      </span>
      <input {...api.getHiddenInputProps()} aria-describedby={descriptionId} />
    </label>
  )
}

export function CheckboxDescription() {
  return (
    <Option
      label="Email notifications"
      description="Get an email when someone mentions you"
    />
  )
}

export function CheckboxIndeterminate() {
  return <Checkbox label="Select all" defaultChecked="indeterminate" />
}

export function CheckboxControlled() {
  const [checked, setChecked] = useState<checkbox.CheckedState>(false)
  return (
    <Stack align="center">
      <Checkbox
        label="Accept terms"
        checked={checked}
        onCheckedChange={(details) => setChecked(details.checked)}
      />
      <Row>
        <Button onClick={() => setChecked((value) => value !== true)}>
          Toggle
        </Button>
        <Button onClick={() => setChecked("indeterminate")}>
          Indeterminate
        </Button>
      </Row>
      <Log label="checked" value={show(checked)} />
    </Stack>
  )
}

const toppings = [
  { label: "Cheese", value: "cheese" },
  { label: "Mushrooms", value: "mushrooms" },
  { label: "Olives", value: "olives" },
]

export function CheckboxParent() {
  const [value, setValue] = useState<string[]>(["cheese"])
  const all = value.length === toppings.length
  const parent: checkbox.CheckedState = all
    ? true
    : value.length
      ? "indeterminate"
      : false
  return (
    <div className={styles.Group}>
      <Checkbox
        label="All toppings"
        checked={parent}
        onCheckedChange={() =>
          setValue(all ? [] : toppings.map((item) => item.value))
        }
      />
      <div className={styles.Children}>
        {toppings.map((item) => (
          <Checkbox
            key={item.value}
            label={item.label}
            checked={value.includes(item.value)}
            onCheckedChange={(details) =>
              setValue((prev) =>
                details.checked
                  ? [...prev, item.value]
                  : prev.filter((v) => v !== item.value),
              )
            }
          />
        ))}
      </div>
    </div>
  )
}

export function CheckboxProgrammatic() {
  const api = useCheckbox()
  return (
    <Stack align="center">
      <CheckboxView api={api} label="Remember me" />
      <Row>
        <Ghost onClick={() => api.setChecked(true)}>setChecked(true)</Ghost>
        <Ghost onClick={() => api.toggleChecked()}>toggleChecked()</Ghost>
      </Row>
    </Stack>
  )
}

export function CheckboxDisabledReadOnly() {
  const [disabled, setDisabled] = useState(true)
  const [readOnly, setReadOnly] = useState(false)
  return (
    <Stack align="center">
      <Checkbox
        label="Include source maps"
        defaultChecked
        disabled={disabled}
        readOnly={readOnly}
      />
      <Row>
        <Ghost aria-pressed={disabled} onClick={() => setDisabled((v) => !v)}>
          disabled
        </Ghost>
        <Ghost aria-pressed={readOnly} onClick={() => setReadOnly((v) => !v)}>
          readOnly
        </Ghost>
      </Row>
    </Stack>
  )
}

export function CheckboxForm() {
  const [submitted, setSubmitted] = useState("—")
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const value = new FormData(event.currentTarget).get("newsletter")
        setSubmitted(value === null ? "not sent" : String(value))
      }}
      onReset={() => setSubmitted("—")}
    >
      <Stack align="center">
        <Checkbox
          label="Send me the newsletter"
          name="newsletter"
          value="subscribed"
        />
        <Row>
          <Button type="submit">Submit</Button>
          <Button type="reset">Reset</Button>
        </Row>
        <Log label="newsletter" value={submitted} />
      </Stack>
    </form>
  )
}

const channels = [
  { label: "Email", value: "email" },
  { label: "SMS", value: "sms" },
  { label: "Push", value: "push" },
]

export function CheckboxMultiple() {
  const [submitted, setSubmitted] = useState<FormDataEntryValue[]>([])
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(new FormData(event.currentTarget).getAll("channel"))
      }}
    >
      <Stack align="center">
        <fieldset className={styles.Fieldset}>
          <legend className={styles.Legend}>Notify me by</legend>
          {channels.map((item) => (
            <Checkbox
              key={item.value}
              name="channel"
              value={item.value}
              label={item.label}
              defaultChecked={item.value === "email"}
            />
          ))}
        </fieldset>
        <Button type="submit">Submit</Button>
        <Log label="channel" value={submitted.join(", ") || "—"} />
      </Stack>
    </form>
  )
}

export function CheckboxInvalid() {
  const [checked, setChecked] = useState<checkbox.CheckedState>(false)
  const [submitted, setSubmitted] = useState(false)
  const errorId = useId()
  const invalid = submitted && checked !== true
  const api = useCheckbox({
    name: "terms",
    required: true,
    invalid,
    checked,
    onCheckedChange: (details) => setChecked(details.checked),
  })
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
      }}
    >
      <Stack align="center">
        <CheckboxView
          api={api}
          label="I agree to the terms"
          descriptionId={invalid ? errorId : undefined}
        />
        <span id={errorId} className={styles.Error}>
          {invalid && "Agree to the terms to continue"}
        </span>
        <Button type="submit">Create account</Button>
      </Stack>
    </form>
  )
}

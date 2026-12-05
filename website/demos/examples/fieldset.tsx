import * as checkbox from "@zag-js/checkbox"
import * as field from "@zag-js/field"
import * as fieldset from "@zag-js/fieldset"
import * as radio from "@zag-js/radio-group"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { LuCheck } from "react-icons/lu"
import checkboxStyles from "../../styles/machines/checkbox.module.css"
import styles from "../../styles/machines/fieldset.module.css"
import radioStyles from "../../styles/machines/radio.module.css"
import { Button, Ghost, Stack } from "./shared"

function useFieldset(props: Partial<fieldset.Props> = {}) {
  const service = useMachine(fieldset.machine, { id: useId(), ...props })
  return fieldset.connect(service, normalizeProps)
}

function useField(props: Partial<field.Props> = {}) {
  const service = useMachine(field.machine, { id: useId(), ...props })
  return field.connect(service, normalizeProps)
}

function TextField(
  props: { label: string; required?: boolean } & React.ComponentProps<"input">,
) {
  const { label, required, ...rest } = props
  const api = useField({ required })
  return (
    <div className={styles.Field} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        {label}
        <span
          className={styles.Required}
          {...api.getIndicatorProps({ type: "required" })}
        >
          *
        </span>
      </label>
      <input
        {...mergeProps(api.getInputProps(), { className: styles.Input }, rest)}
      />
      <span className={styles.FieldError} {...api.getErrorTextProps()}>
        {api.errors[0]}
      </span>
    </div>
  )
}

function Checkbox(props: Partial<checkbox.Props> & { label: string }) {
  const { label, ...machineProps } = props
  const service = useMachine(checkbox.machine, { id: useId(), ...machineProps })
  const api = checkbox.connect(service, normalizeProps)
  return (
    <label className={checkboxStyles.Root} {...api.getRootProps()}>
      <div className={checkboxStyles.Control} {...api.getControlProps()}>
        <span {...api.getIndicatorProps()}>
          <LuCheck />
        </span>
      </div>
      <span {...api.getLabelProps()}>{label}</span>
      <input {...api.getHiddenInputProps()} />
    </label>
  )
}

export function FieldsetDisabled() {
  const [sameAsShipping, setSameAsShipping] = useState(true)
  const api = useFieldset({ disabled: sameAsShipping })
  return (
    <Stack>
      <Checkbox
        label="Billing address same as shipping"
        checked={sameAsShipping}
        onCheckedChange={(details) => setSameAsShipping(!!details.checked)}
      />
      <fieldset className={styles.Root} {...api.getRootProps()}>
        <legend className={styles.Legend} {...api.getLegendProps()}>
          Billing address
        </legend>
        <TextField label="Street" name="street" placeholder="12 Main St" />
        <TextField label="City" name="city" placeholder="Lagos" />
      </fieldset>
    </Stack>
  )
}

export function FieldsetFields() {
  const [invalid, setInvalid] = useState(false)
  const api = useFieldset({ invalid })
  return (
    <form
      className={styles.Form}
      onInvalidCapture={() => setInvalid(true)}
      onInput={(event) => {
        if (invalid) setInvalid(!event.currentTarget.checkValidity())
      }}
      onSubmit={(event) => event.preventDefault()}
    >
      <fieldset className={styles.Root} {...api.getRootProps()}>
        <legend className={styles.Legend} {...api.getLegendProps()}>
          Contact details
        </legend>
        <span className={styles.HelperText} {...api.getHelperTextProps()}>
          How can we reach you?
        </span>
        <TextField label="Name" name="name" required placeholder="Jane Doe" />
        <TextField
          label="Email"
          name="email"
          type="email"
          required
          placeholder="jane@company.com"
        />
        <span className={styles.ErrorText} {...api.getErrorTextProps()}>
          Contact details are incomplete
        </span>
        <button className={styles.Submit} type="submit">
          Save contact
        </button>
      </fieldset>
    </form>
  )
}

function Channel(props: {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const fieldApi = useField()
  return (
    <div {...fieldApi.getRootProps()}>
      <Checkbox
        label={props.label}
        name="channels"
        value={props.label}
        field={fieldApi}
        checked={props.checked}
        onCheckedChange={(details) => props.onCheckedChange(!!details.checked)}
      />
    </div>
  )
}

const channels = ["Email", "SMS", "Push"]

export function FieldsetInvalid() {
  const [selected, setSelected] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const api = useFieldset({ invalid: submitted && selected.length === 0 })
  return (
    <form
      className={styles.Form}
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
      }}
    >
      <fieldset className={styles.Root} {...api.getRootProps()}>
        <legend className={styles.Legend} {...api.getLegendProps()}>
          Notifications
        </legend>
        {channels.map((channel) => (
          <Channel
            key={channel}
            label={channel}
            checked={selected.includes(channel)}
            onCheckedChange={(checked) =>
              setSelected((prev) =>
                checked
                  ? [...prev, channel]
                  : prev.filter((c) => c !== channel),
              )
            }
          />
        ))}
        <span className={styles.ErrorText} {...api.getErrorTextProps()}>
          Select at least one channel
        </span>
        <button className={styles.Submit} type="submit">
          Save
        </button>
      </fieldset>
    </form>
  )
}

const schedules = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
]

export function FieldsetRadioGroup() {
  const [invalid, setInvalid] = useState(false)
  const api = useFieldset({ invalid })
  const fieldApi = useField({ required: true })
  const radioService = useMachine(radio.machine, {
    id: useId(),
    name: "backup",
    orientation: "horizontal",
    field: fieldApi,
    onValueChange: () => setInvalid(false),
  })
  const radioApi = radio.connect(radioService, normalizeProps)
  return (
    <form
      className={styles.Form}
      onInvalidCapture={() => setInvalid(true)}
      onSubmit={(event) => event.preventDefault()}
    >
      <fieldset className={styles.Root} {...api.getRootProps()}>
        <legend className={styles.Legend} {...api.getLegendProps()}>
          Backup schedule
        </legend>
        <span className={styles.HelperText} {...api.getHelperTextProps()}>
          How often we save a copy
        </span>
        <div {...fieldApi.getRootProps()}>
          <div className={radioStyles.Root} {...radioApi.getRootProps()}>
            <div className={radioStyles.ItemsGroup}>
              {schedules.map((item) => (
                <label
                  key={item.value}
                  className={radioStyles.Item}
                  {...radioApi.getItemProps({ value: item.value })}
                >
                  <span
                    className={radioStyles.ItemText}
                    {...radioApi.getItemTextProps({ value: item.value })}
                  >
                    {item.label}
                  </span>
                  <input
                    {...radioApi.getItemHiddenInputProps({ value: item.value })}
                  />
                  <div
                    className={radioStyles.ItemControl}
                    {...radioApi.getItemControlProps({ value: item.value })}
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
        <span className={styles.ErrorText} {...api.getErrorTextProps()}>
          Pick a schedule
        </span>
        <button className={styles.Submit} type="submit">
          Save
        </button>
      </fieldset>
    </form>
  )
}

export function FieldsetNested() {
  const [locked, setLocked] = useState(false)
  const account = useFieldset({ disabled: locked })
  const address = useFieldset()
  return (
    <Stack>
      <fieldset className={styles.Root} {...account.getRootProps()}>
        <legend className={styles.Legend} {...account.getLegendProps()}>
          Account
        </legend>
        <TextField label="Username" name="username" placeholder="jane" />
        <fieldset className={styles.Root} {...address.getRootProps()}>
          <legend className={styles.Legend} {...address.getLegendProps()}>
            Address
          </legend>
          <TextField label="City" name="city" placeholder="Lagos" />
        </fieldset>
      </fieldset>
      <Ghost onClick={() => setLocked((value) => !value)}>
        {locked ? "Unlock" : "Lock"} the account
      </Ghost>
    </Stack>
  )
}

export function FieldsetFormLibrary() {
  const [submitting, setSubmitting] = useState(false)
  const api = useFieldset({ disabled: submitting })
  return (
    <form
      className={styles.Form}
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitting(true)
        setTimeout(() => setSubmitting(false), 1500)
      }}
    >
      <Stack>
        <fieldset className={styles.Root} {...api.getRootProps()}>
          <legend className={styles.Legend} {...api.getLegendProps()}>
            Profile
          </legend>
          <TextField label="Name" name="name" placeholder="Jane Doe" />
        </fieldset>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Save"}
        </Button>
      </Stack>
    </form>
  )
}

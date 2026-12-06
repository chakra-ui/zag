import * as field from "@zag-js/field"
import * as radio from "@zag-js/radio-group"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import fieldStyles from "../../styles/machines/field.module.css"
import styles from "../../styles/machines/radio.module.css"
import { Button, Ghost, Log, Row, Stack, show } from "./shared"

interface Item {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

function useRadio(props: Partial<radio.Props> = {}) {
  const service = useMachine(radio.machine, { id: useId(), ...props })
  return radio.connect(service, normalizeProps)
}

function RadioGroup(props: { api: radio.Api; label?: string; items: Item[] }) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      {props.label && (
        <span className={styles.Label} {...api.getLabelProps()}>
          {props.label}
        </span>
      )}
      <div className={styles.ItemsGroup}>
        {props.items.map((item) => (
          <label
            key={item.value}
            className={styles.Item}
            {...api.getItemProps({
              value: item.value,
              disabled: item.disabled,
            })}
          >
            <span
              className={styles.ItemText}
              {...api.getItemTextProps({ value: item.value })}
            >
              {item.label}
              {item.description && (
                <span className={styles.ItemDescription}>
                  {item.description}
                </span>
              )}
            </span>
            <input
              {...api.getItemHiddenInputProps({
                value: item.value,
                disabled: item.disabled,
              })}
            />
            <div
              className={styles.ItemControl}
              {...api.getItemControlProps({ value: item.value })}
            />
          </label>
        ))}
      </div>
    </div>
  )
}

const shipping: Item[] = [
  { value: "standard", label: "Standard", description: "4–6 business days" },
  { value: "express", label: "Express", description: "2–3 business days" },
  { value: "overnight", label: "Overnight", description: "Next business day" },
]

const shippingCost: Record<string, number> = {
  standard: 0,
  express: 9,
  overnight: 24,
}

export function RadioGroupControlled() {
  const [value, setValue] = useState<string | null>("standard")
  const api = useRadio({
    value,
    onValueChange: (details) => setValue(details.value),
  })
  const cost = value ? shippingCost[value] : 0
  return (
    <Stack>
      <RadioGroup api={api} label="Shipping" items={shipping} />
      <Log label="shipping" value={cost === 0 ? "Free" : `$${cost}`} />
      <Ghost onClick={() => setValue("standard")}>Reset to standard</Ghost>
    </Stack>
  )
}

const sizes: Item[] = [
  { value: "s", label: "Small" },
  { value: "m", label: "Medium" },
  { value: "l", label: "Large" },
]

export function RadioGroupValueChange() {
  const [value, setValue] = useState<string | null>(null)
  const api = useRadio({
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <RadioGroup api={api} label="Size" items={sizes} />
      <Log label="onValueChange" value={show(value)} />
    </Stack>
  )
}

const plans: Item[] = [
  { value: "hobby", label: "Hobby", description: "Free, for side projects" },
  { value: "pro", label: "Pro", description: "$20 a month, for one team" },
  {
    value: "enterprise",
    label: "Enterprise",
    description: "Custom pricing, with SSO and audit logs",
  },
]

export function RadioGroupCards() {
  const api = useRadio({ defaultValue: "pro" })
  return (
    <div className={styles.Cards}>
      <RadioGroup api={api} label="Plan" items={plans} />
    </div>
  )
}

const delivery: Item[] = [
  { value: "pickup", label: "Pick up in store" },
  { value: "standard", label: "Standard delivery" },
  { value: "same-day", label: "Same-day delivery", disabled: true },
]

export function RadioGroupDisabledItem() {
  const api = useRadio({ defaultValue: "standard" })
  return <RadioGroup api={api} label="Delivery" items={delivery} />
}

const regions: Item[] = [
  { value: "us", label: "United States" },
  { value: "eu", label: "European Union" },
  { value: "apac", label: "Asia Pacific" },
]

export function RadioGroupReadOnly() {
  const api = useRadio({ readOnly: true, defaultValue: "eu" })
  return <RadioGroup api={api} label="Data region" items={regions} />
}

const billing: Item[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly", description: "Two months free" },
]

export function RadioGroupForm() {
  const [submitted, setSubmitted] = useState<string | null>(null)
  const api = useRadio({ name: "billing", defaultValue: "monthly" })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setSubmitted(String(data.get("billing")))
      }}
      onReset={() => setSubmitted(null)}
    >
      <Stack>
        <RadioGroup api={api} label="Billing" items={billing} />
        <Row>
          <Button type="submit">Submit</Button>
          <Ghost type="reset">Reset</Ghost>
        </Row>
        <Log label="billing" value={show(submitted)} />
      </Stack>
    </form>
  )
}

const contact: Item[] = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "none", label: "Don't contact me" },
]

export function RadioGroupField() {
  const fieldService = useMachine(field.machine, {
    id: useId(),
    required: true,
  })
  const fieldApi = field.connect(fieldService, normalizeProps)
  const api = useRadio({ name: "contact", field: fieldApi })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
      }}
    >
      <Stack>
        <div className={fieldStyles.Root} {...fieldApi.getRootProps()}>
          <label className={fieldStyles.Label} {...fieldApi.getLabelProps()}>
            Contact preference
          </label>
          <RadioGroup api={api} items={contact} />
          <span
            className={fieldStyles.ErrorText}
            {...fieldApi.getErrorTextProps()}
          >
            {fieldApi.errors[0]}
          </span>
        </div>
        <Button type="submit">Save</Button>
      </Stack>
    </form>
  )
}

const alignment: Item[] = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
]

export function RadioGroupHorizontal() {
  const api = useRadio({ orientation: "horizontal", defaultValue: "left" })
  return <RadioGroup api={api} label="Text alignment" items={alignment} />
}

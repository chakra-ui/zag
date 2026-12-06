import * as numberInput from "@zag-js/number-input"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { LuMinus, LuPlus } from "react-icons/lu"
import { RxDragHandleDots2 } from "react-icons/rx"
import styles from "../../styles/machines/number-input.module.css"
import { Ghost, Log, Row, Stack, show } from "./shared"

function useNumberInput(props: Partial<numberInput.Props> = {}) {
  const service = useMachine(numberInput.machine, { id: useId(), ...props })
  return numberInput.connect(service, normalizeProps)
}

function NumberInput(props: {
  api: numberInput.Api
  label?: string
  scrubber?: boolean
}) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label {...api.getLabelProps()}>{props.label ?? "Quantity"}</label>
      <div className={styles.Control}>
        {props.scrubber && (
          <div className={styles.Scrubber} {...api.getScrubberProps()}>
            <RxDragHandleDots2 />
          </div>
        )}
        <button
          className={styles.DecrementTrigger}
          {...api.getDecrementTriggerProps()}
        >
          <LuMinus />
        </button>
        <input className={styles.Input} {...api.getInputProps()} />
        <button
          className={styles.IncrementTrigger}
          {...api.getIncrementTriggerProps()}
        >
          <LuPlus />
        </button>
      </div>
    </div>
  )
}

export function NumberInputDefaultValue() {
  const api = useNumberInput({ defaultValue: 13 })
  return <NumberInput api={api} />
}

export function NumberInputControlled() {
  const [value, setValue] = useState<number | null>(null)
  const api = useNumberInput({
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <NumberInput api={api} />
      <Row>
        <Ghost onClick={() => setValue(42)}>Set to 42</Ghost>
        <Ghost onClick={() => setValue(null)}>Clear</Ghost>
      </Row>
    </Stack>
  )
}

export function NumberInputMinMax() {
  const api = useNumberInput({
    min: 10,
    max: 200,
    defaultValue: 195,
    step: 5,
  })
  return <NumberInput api={api} label="Between 10 and 200" />
}

export function NumberInputValueInvalid() {
  const [reason, setReason] = useState("—")
  const api = useNumberInput({
    min: 0,
    max: 10,
    defaultValue: 9,
    allowOutOfRange: true,
    onValueInvalid: (details) => setReason(details.reason),
    onValueChange: (details) => {
      const n = details.value
      if (n == null || (n >= 0 && n <= 10)) setReason("—")
    },
  })
  return (
    <Stack>
      <NumberInput api={api} label="Between 0 and 10" />
      <Log label="onValueInvalid" value={reason} />
    </Stack>
  )
}

export function NumberInputScrubber() {
  const api = useNumberInput({ defaultValue: 20 })
  return (
    <Stack>
      <NumberInput api={api} scrubber />
      <Log label="try" value="Drag the handle left or right" />
    </Stack>
  )
}

export function NumberInputMouseWheel() {
  const api = useNumberInput({ allowMouseWheel: true, defaultValue: 5 })
  return (
    <Stack>
      <NumberInput api={api} />
      <Log label="try" value="Focus, then scroll over the input" />
    </Stack>
  )
}

export function NumberInputNoClamp() {
  const api = useNumberInput({
    allowOutOfRange: true,
    max: 10,
    defaultValue: 8,
  })
  return (
    <Stack>
      <NumberInput api={api} label="Max 10" />
      <Log label="try" value="Type 25, then blur" />
    </Stack>
  )
}

export function NumberInputValueChange() {
  const [details, setDetails] = useState<numberInput.ValueChangeDetails>()
  const api = useNumberInput({ defaultValue: 1, onValueChange: setDetails })
  return (
    <Stack>
      <NumberInput api={api} />
      <Log
        label="onValueChange"
        value={details ? `${show(details.value)} via ${details.reason}` : "—"}
      />
    </Stack>
  )
}

export function NumberInputValueCommit() {
  const [details, setDetails] = useState<numberInput.ValueChangeDetails>()
  const api = useNumberInput({ defaultValue: 1, onValueCommit: setDetails })
  return (
    <Stack>
      <NumberInput api={api} />
      <Log
        label="committed"
        value={details ? `${show(details.value)} via ${details.reason}` : "—"}
      />
    </Stack>
  )
}

export function NumberInputFocusChange() {
  const [focused, setFocused] = useState(false)
  const api = useNumberInput({
    onFocusChange: (details) => setFocused(details.focused),
  })
  return (
    <Stack>
      <NumberInput api={api} />
      <Log label="focused" value={String(focused)} />
    </Stack>
  )
}

export function NumberInputPrecision() {
  const api = useNumberInput({
    defaultValue: 1.5,
    step: 0.25,
    formatOptions: { maximumFractionDigits: 4, minimumFractionDigits: 2 },
  })
  return <NumberInput api={api} label="Weight (kg)" />
}

export function NumberInputNoSpin() {
  const api = useNumberInput({ spinOnPress: false, defaultValue: 0 })
  return (
    <Stack>
      <NumberInput api={api} />
      <Log label="try" value="Hold a stepper: it moves one step" />
    </Stack>
  )
}

export function NumberInputCurrency() {
  const api = useNumberInput({
    defaultValue: 1250,
    step: 50,
    formatOptions: { style: "currency", currency: "USD" },
  })
  return <NumberInput api={api} label="Price" />
}

export function NumberInputStep() {
  const api = useNumberInput({
    defaultValue: 8,
    min: 0,
    max: 24,
    step: 0.25,
    smallStep: 0.05,
    largeStep: 1,
    formatOptions: { minimumFractionDigits: 2 },
  })
  return (
    <Stack>
      <NumberInput api={api} label="Hours" />
      <Log label="try" value="↑, Shift+↑ and Alt+↑" />
    </Stack>
  )
}

export function NumberInputSnapOnStep() {
  const api = useNumberInput({ defaultValue: 1.3, step: 1, snapOnStep: true })
  return (
    <Stack>
      <NumberInput api={api} label="Seats" />
      <Log label="try" value="Press +: 1.3 goes to 2" />
    </Stack>
  )
}

export function NumberInputLocale() {
  const euro = useNumberInput({
    defaultValue: 1250.5,
    locale: "de-DE",
    formatOptions: { style: "currency", currency: "EUR" },
  })
  const percent = useNumberInput({
    defaultValue: 0.15,
    step: 0.01,
    formatOptions: { style: "percent" },
  })
  const weight = useNumberInput({
    defaultValue: 2.5,
    step: 0.5,
    formatOptions: { style: "unit", unit: "kilogram" },
  })
  return (
    <Stack>
      <NumberInput api={euro} label="Preis" />
      <NumberInput api={percent} label="Discount" />
      <NumberInput api={weight} label="Weight" />
    </Stack>
  )
}

export function NumberInputDisabled() {
  const disabled = useNumberInput({ defaultValue: 3, disabled: true })
  const readOnly = useNumberInput({ defaultValue: 3, readOnly: true })
  return (
    <Stack>
      <NumberInput api={disabled} label="Disabled" />
      <NumberInput api={readOnly} label="Read-only" />
    </Stack>
  )
}

export function NumberInputValidation() {
  const [value, setValue] = useState<number | null>(16)
  const invalid = value != null && value < 18
  const api = useNumberInput({
    value,
    onValueChange: (details) => setValue(details.value),
    required: true,
    invalid,
    allowOutOfRange: true,
  })
  return (
    <Stack>
      <NumberInput api={api} label="Age" />
      {invalid && <span className={styles.Error}>You must be 18 or older</span>}
    </Stack>
  )
}

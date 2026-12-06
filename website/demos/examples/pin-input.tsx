import * as pinInput from "@zag-js/pin-input"
import { normalizeProps, useMachine } from "@zag-js/react"
import { Fragment, useId, useState } from "react"
import styles from "../../styles/machines/pin-input.module.css"
import { Button, Ghost, Log, Row, Stack, show } from "./shared"

function usePinInput(props: Partial<pinInput.Props> = {}) {
  const service = useMachine(pinInput.machine, {
    id: useId(),
    count: 4,
    ...props,
  })
  return pinInput.connect(service, normalizeProps)
}

interface PinInputProps {
  api: pinInput.Api
  label?: string
  /** Puts a separator after every `groupSize` inputs */
  groupSize?: number
  placeholder?: string
  children?: React.ReactNode
}

function PinInput(props: PinInputProps) {
  const { api, label = "Code", groupSize } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        {label}
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        {api.items.map((index) => (
          <Fragment key={index}>
            {groupSize && index > 0 && index % groupSize === 0 && (
              <span className={styles.Separator} aria-hidden />
            )}
            <input
              className={styles.Input}
              placeholder={props.placeholder}
              {...api.getInputProps({ index })}
            />
          </Fragment>
        ))}
      </div>
      <input {...api.getHiddenInputProps()} />
      {props.children}
    </div>
  )
}

export function PinInputDefaultValue() {
  const api = usePinInput({ count: 3, defaultValue: ["1", "2", ""] })
  return <PinInput api={api} />
}

export function PinInputControlled() {
  const [value, setValue] = useState(["", "", "", ""])
  const [reason, setReason] = useState<string>()
  const api = usePinInput({
    value,
    onValueChange(details) {
      setValue(details.value)
      setReason(details.reason)
    },
  })
  return (
    <Stack>
      <PinInput api={api} />
      <Row>
        <Ghost onClick={() => setValue(["1", "9", "8", "4"])}>Fill 1984</Ghost>
        <Ghost onClick={() => setValue(["", "", "", ""])}>Clear</Ghost>
      </Row>
      <Log label="reason" value={show(reason)} />
    </Stack>
  )
}

export function PinInputCount() {
  const api = usePinInput({ count: 6 })
  return <PinInput api={api} label="Verification code" />
}

export function PinInputGrouped() {
  const api = usePinInput({ count: 6, otp: true })
  return <PinInput api={api} label="Verification code" groupSize={3} />
}

export function PinInputInvalid() {
  const [invalid, setInvalid] = useState(true)
  const api = usePinInput({
    count: 6,
    invalid,
    defaultValue: ["4", "8", "1", "5", "1", "6"],
    onValueChange: () => setInvalid(false),
  })
  return (
    <PinInput api={api} label="Verification code" groupSize={3}>
      {invalid && (
        <p className={styles.Error}>
          That code has expired. Request a new one.
        </p>
      )}
    </PinInput>
  )
}

export function PinInputDisabled() {
  const api = usePinInput({
    disabled: true,
    defaultValue: ["1", "2", "3", "4"],
  })
  return <PinInput api={api} label="PIN" />
}

export function PinInputPlaceholder() {
  const api = usePinInput()
  return <PinInput api={api} placeholder="○" />
}

export function PinInputAutoSubmit() {
  const [submitted, setSubmitted] = useState("—")
  const api = usePinInput({ autoSubmit: true, name: "code" })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setSubmitted(show(data.get("code")))
      }}
    >
      <Stack>
        <PinInput api={api} />
        <Log label="submitted" value={submitted} />
      </Stack>
    </form>
  )
}

export function PinInputForm() {
  const [submitted, setSubmitted] = useState("—")
  const api = usePinInput({ count: 6, name: "code", required: true })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setSubmitted(show(data.get("code")))
      }}
      onReset={() => setSubmitted("—")}
    >
      <Stack>
        <PinInput api={api} label="Verification code" groupSize={3} />
        <Row>
          <Button type="submit">Verify</Button>
          <Ghost type="reset">Reset</Ghost>
        </Row>
        <Log label="submitted" value={submitted} />
      </Stack>
    </form>
  )
}

export function PinInputAlphanumeric() {
  const api = usePinInput({ validationType: "alphanumeric" })
  return (
    <Stack>
      <PinInput api={api} />
      <Log label="accepts" value="letters and digits" />
    </Stack>
  )
}

export function PinInputPattern() {
  const api = usePinInput({ pattern: "[0-9a-fA-F]" })
  return (
    <Stack>
      <PinInput api={api} />
      <Log label="accepts" value="hex characters" />
    </Stack>
  )
}

export function PinInputMask() {
  const api = usePinInput({ mask: true })
  return <PinInput api={api} label="PIN" />
}

export function PinInputValueChange() {
  const [value, setValue] = useState("—")
  const [complete, setComplete] = useState("—")
  const [invalid, setInvalid] = useState("—")
  const api = usePinInput({
    onValueChange: (details) => setValue(show(details.valueAsString)),
    onValueComplete: (details) => setComplete(details.valueAsString),
    onValueInvalid: (details) =>
      setInvalid(`"${details.value}" at ${details.index}`),
  })
  return (
    <Stack>
      <PinInput api={api} />
      <Log label="onValueChange" value={value} />
      <Log label="onValueComplete" value={complete} />
      <Log label="onValueInvalid" value={invalid} />
    </Stack>
  )
}

export function PinInputNormalize() {
  const [value, setValue] = useState("—")
  const api = usePinInput({
    count: 6,
    validationType: "alphanumeric",
    normalizeValue: (value) => value.toUpperCase(),
    onValueChange: (details) => setValue(show(details.valueAsString)),
  })
  return (
    <Stack>
      <PinInput api={api} />
      <Log label="try typing or pasting" value="ab-12c" />
      <Log label="value" value={value} />
    </Stack>
  )
}

export function PinInputRtl() {
  const api = usePinInput({ dir: "rtl", defaultValue: ["1", "2", "", ""] })
  return <PinInput api={api} />
}

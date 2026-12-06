import { normalizeProps, useMachine } from "@zag-js/react"
import * as zagSwitch from "@zag-js/switch"
import { useId, useState } from "react"
import styles from "../../styles/machines/switch.module.css"
import { Button, Ghost, Log, Row, Stack } from "./shared"

function useSwitch(props: Partial<zagSwitch.Props> = {}) {
  const service = useMachine(zagSwitch.machine, { id: useId(), ...props })
  return zagSwitch.connect(service, normalizeProps)
}

function Switch(props: { api: zagSwitch.Api; label: string }) {
  const { api } = props
  return (
    <label className={styles.Root} {...api.getRootProps()}>
      <input {...api.getHiddenInputProps()} />
      <span className={styles.Control} {...api.getControlProps()}>
        <span className={styles.Thumb} {...api.getThumbProps()} />
      </span>
      <span className={styles.Label} {...api.getLabelProps()}>
        {props.label}
      </span>
    </label>
  )
}

interface SettingProps {
  api: zagSwitch.Api
  label: string
  description: string
}

function Setting(props: SettingProps) {
  const { api } = props
  const descriptionId = useId()
  return (
    <label
      className={`${styles.Root} ${styles.Setting}`}
      {...api.getRootProps()}
    >
      <span className={styles.Text}>
        <span className={styles.Label} {...api.getLabelProps()}>
          {props.label}
        </span>
        <span id={descriptionId} className={styles.Description}>
          {props.description}
        </span>
      </span>
      <input {...api.getHiddenInputProps()} aria-describedby={descriptionId} />
      <span className={styles.Control} {...api.getControlProps()}>
        <span className={styles.Thumb} {...api.getThumbProps()} />
      </span>
    </label>
  )
}

export function SwitchDefaultChecked() {
  const api = useSwitch({ defaultChecked: true })
  return <Switch api={api} label="Wi-Fi" />
}

export function SwitchDescription() {
  const wifi = useSwitch({ defaultChecked: true })
  const bluetooth = useSwitch()
  return (
    <div className={styles.Settings}>
      <Setting api={wifi} label="Wi-Fi" description="Join known networks" />
      <Setting
        api={bluetooth}
        label="Bluetooth"
        description="Connect to nearby devices"
      />
    </div>
  )
}

export function SwitchControlled() {
  const [email, setEmail] = useState(true)
  const [digest, setDigest] = useState(false)
  const emailApi = useSwitch({
    checked: email,
    onCheckedChange: (details) => setEmail(details.checked),
  })
  const digestApi = useSwitch({
    checked: email && digest,
    disabled: !email,
    onCheckedChange: (details) => setDigest(details.checked),
  })
  return (
    <div className={styles.Settings}>
      <Setting
        api={emailApi}
        label="Email notifications"
        description="Mentions, replies and invites"
      />
      <Setting
        api={digestApi}
        label="Weekly digest"
        description="Needs email notifications"
      />
    </div>
  )
}

export function SwitchCheckedChange() {
  const [status, setStatus] = useState("—")
  const api = useSwitch({
    onCheckedChange(details) {
      setStatus("saving…")
      setTimeout(() => setStatus(`saved: ${details.checked}`), 600)
    },
  })
  return (
    <Stack>
      <Switch api={api} label="Dark mode" />
      <Log label="preference" value={status} />
    </Stack>
  )
}

export function SwitchProgrammatic() {
  const api = useSwitch()
  return (
    <Stack>
      <Switch api={api} label="Do not disturb" />
      <Row>
        <Ghost onClick={() => api.setChecked(true)}>setChecked(true)</Ghost>
        <Ghost onClick={() => api.toggleChecked()}>toggleChecked()</Ghost>
      </Row>
    </Stack>
  )
}

export function SwitchForm() {
  const [submitted, setSubmitted] = useState("—")
  const api = useSwitch({ name: "notifications", value: "enabled" })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const value = new FormData(event.currentTarget).get("notifications")
        setSubmitted(value === null ? "not sent" : String(value))
      }}
    >
      <Stack>
        <Switch api={api} label="Notifications" />
        <Row>
          <Button type="submit">Submit</Button>
          <Button type="reset">Reset</Button>
        </Row>
        <Log label="notifications" value={submitted} />
      </Stack>
    </form>
  )
}

export function SwitchDisabledReadOnly() {
  const [disabled, setDisabled] = useState(true)
  const [readOnly, setReadOnly] = useState(false)
  const api = useSwitch({ defaultChecked: true, disabled, readOnly })
  return (
    <Stack>
      <Switch api={api} label="Auto-update" />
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

export function SwitchInvalid() {
  const [checked, setChecked] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const invalid = submitted && !checked
  const api = useSwitch({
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
      <Stack>
        <Switch api={api} label="Accept the terms" />
        {invalid && (
          <span className={styles.Hint}>Accept the terms to continue</span>
        )}
        <Button type="submit">Continue</Button>
      </Stack>
    </form>
  )
}

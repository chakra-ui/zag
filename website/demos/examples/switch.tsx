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
  return <Switch api={api} label="Auto-save" />
}

export function SwitchDescription() {
  const sync = useSwitch({ defaultChecked: true })
  const crashReports = useSwitch()
  return (
    <div className={styles.Settings}>
      <Setting
        api={sync}
        label="Sync settings"
        description="Keep your preferences the same on every device"
      />
      <Setting
        api={crashReports}
        label="Crash reports"
        description="Send an anonymous report when the app crashes"
      />
    </div>
  )
}

export function SwitchControlled() {
  const [location, setLocation] = useState(true)
  const [precise, setPrecise] = useState(false)
  const locationApi = useSwitch({
    checked: location,
    onCheckedChange: (details) => setLocation(details.checked),
  })
  const preciseApi = useSwitch({
    checked: location && precise,
    disabled: !location,
    onCheckedChange: (details) => setPrecise(details.checked),
  })
  return (
    <div className={styles.Settings}>
      <Setting
        api={locationApi}
        label="Location services"
        description="Used for maps and local weather"
      />
      <Setting
        api={preciseApi}
        label="Precise location"
        description="Needs location services"
      />
    </div>
  )
}

export function SwitchCheckedChange() {
  const [status, setStatus] = useState("site live")
  const api = useSwitch({
    onCheckedChange(details) {
      setStatus(
        details.checked
          ? "taking the site offline…"
          : "bringing the site back…",
      )
      setTimeout(
        () => setStatus(details.checked ? "site offline" : "site live"),
        600,
      )
    },
  })
  return (
    <Stack>
      <Switch api={api} label="Maintenance mode" />
      <Log label="status" value={status} />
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
    name: "backup",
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
        <Switch api={api} label="Back up before migrating" />
        {invalid && (
          <span className={styles.Hint}>
            Turn on the backup to start the migration
          </span>
        )}
        <Button type="submit">Start migration</Button>
      </Stack>
    </form>
  )
}

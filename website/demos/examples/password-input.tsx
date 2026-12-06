import * as passwordInput from "@zag-js/password-input"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import {
  LuCheck,
  LuEye,
  LuEyeOff,
  LuMinus,
  LuTriangleAlert,
} from "react-icons/lu"
import styles from "../../styles/machines/password-input.module.css"
import { Log, Stack } from "./shared"

function usePasswordInput(props: Partial<passwordInput.Props> = {}) {
  const service = useMachine(passwordInput.machine, { id: useId(), ...props })
  return passwordInput.connect(service, normalizeProps)
}

interface FieldProps {
  api: passwordInput.Api
  label?: string
  defaultValue?: string
  placeholder?: string
  onValueChange?: (value: string) => void
  children?: React.ReactNode
}

function Field(props: FieldProps) {
  const { api, label = "Password" } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        {label}
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        <input
          className={styles.Input}
          defaultValue={props.defaultValue}
          placeholder={props.placeholder}
          onChange={(event) => props.onValueChange?.(event.currentTarget.value)}
          {...api.getInputProps()}
        />
        <button
          className={styles.VisibilityTrigger}
          {...api.getVisibilityTriggerProps()}
        >
          <span {...api.getIndicatorProps()}>
            {api.visible ? <LuEye /> : <LuEyeOff />}
          </span>
        </button>
      </div>
      {props.children}
    </div>
  )
}

export function PasswordInputDefaultVisible() {
  const api = usePasswordInput({ defaultVisible: true })
  return (
    <Field api={api} label="Wi-Fi password" defaultValue="sunny-otter-42" />
  )
}

export function PasswordInputControlled() {
  const [visible, setVisible] = useState(false)
  const [reason, setReason] = useState<string>()
  const api = usePasswordInput({
    visible,
    onVisibilityChange(details) {
      setVisible(details.visible)
      setReason(details.reason)
    },
  })
  return (
    <Stack>
      <Field api={api} defaultValue="correct-horse" />
      <label className={styles.Checkbox}>
        <input
          type="checkbox"
          checked={visible}
          onChange={(event) => {
            setVisible(event.currentTarget.checked)
            setReason(undefined)
          }}
        />
        Show passwords
      </label>
      <Log
        label="visible"
        value={`${visible}${reason ? ` via ${reason}` : ""}`}
      />
    </Stack>
  )
}

export function PasswordInputCapsLock() {
  const api = usePasswordInput()
  return (
    <Field api={api} placeholder="Turn on Caps Lock and type">
      {api.capsLock && (
        <p className={`${styles.Hint} ${styles.CapsLock}`}>
          <LuTriangleAlert /> Caps Lock is on
        </p>
      )}
    </Field>
  )
}

const rules = [
  {
    label: "At least 8 characters",
    test: (value: string) => value.length >= 8,
  },
  { label: "A number", test: (value: string) => /\d/.test(value) },
  {
    label: "Upper and lower case",
    test: (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value),
  },
]

export function PasswordInputNewPassword() {
  const [value, setValue] = useState("")
  const api = usePasswordInput({ autoComplete: "new-password" })
  return (
    <Field api={api} label="Create a password" onValueChange={setValue}>
      <ul className={styles.Rules}>
        {rules.map((rule) => {
          const met = rule.test(value)
          return (
            <li key={rule.label} data-met={met || undefined}>
              {met ? <LuCheck /> : <LuMinus />} {rule.label}
            </li>
          )
        })}
      </ul>
    </Field>
  )
}

export function PasswordInputReadOnly() {
  const api = usePasswordInput({ readOnly: true })
  return <Field api={api} label="Recovery key" defaultValue="7KQ2-M9XD-4TPA" />
}

export function PasswordInputDisabled() {
  const api = usePasswordInput({ disabled: true })
  return <Field api={api} defaultValue="correct-horse" />
}

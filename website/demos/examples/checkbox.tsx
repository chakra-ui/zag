import * as checkbox from "@zag-js/checkbox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { LuCheck, LuMinus } from "react-icons/lu"
import styles from "../../styles/machines/checkbox.module.css"
import { Button, Log, Row, Stack, show } from "./shared"

function Checkbox(props: Partial<checkbox.Props> & { label: string }) {
  const { label, ...machineProps } = props
  const service = useMachine(checkbox.machine, { id: useId(), ...machineProps })
  const api = checkbox.connect(service, normalizeProps)
  return (
    <label className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Control} {...api.getControlProps()}>
        <span {...api.getIndicatorProps()}>
          {api.indeterminate ? <LuMinus /> : <LuCheck />}
        </span>
      </div>
      <span {...api.getLabelProps()}>{label}</span>
      <input {...api.getHiddenInputProps()} />
    </label>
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

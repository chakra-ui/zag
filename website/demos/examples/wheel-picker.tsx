import { normalizeProps, useMachine } from "@zag-js/react"
import * as wheelPicker from "@zag-js/wheel-picker"
import { useId, useState } from "react"
import styles from "../../styles/machines/wheel-picker.module.css"
import { Button, Log, Row, Stack, show } from "./shared"

const pad = (n: number) => String(n).padStart(2, "0")

const fruits = wheelPicker.collection({
  items: [
    "Apple",
    "Banana",
    "Cherry",
    "Grape",
    "Lemon",
    "Mango",
    "Orange",
    "Peach",
    "Pear",
    "Plum",
  ],
})

const hours = wheelPicker.collection({
  items: Array.from({ length: 12 }, (_, i) => pad(i + 1)),
})

const minutes = wheelPicker.collection({
  items: Array.from({ length: 60 }, (_, i) => pad(i)),
})

const periods = wheelPicker.collection({ items: ["AM", "PM"] })

const months = wheelPicker.collection({
  items: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ].map((label, index) => ({
    value: String(index + 1),
    label,
    disabled: index >= 5 && index <= 7,
  })),
  isItemDisabled: (item) => item.disabled,
})

function useWheelPicker(
  props: Partial<wheelPicker.Props> & Pick<wheelPicker.Props, "collection">,
) {
  const service = useMachine(wheelPicker.machine, { id: useId(), ...props })
  return wheelPicker.connect(service, normalizeProps)
}

interface WheelProps {
  api: wheelPicker.Api
  label?: string
}

function Wheel(props: WheelProps) {
  const { api, label } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      {label && (
        <label className={styles.Label} {...api.getLabelProps()}>
          {label}
        </label>
      )}
      <div className={styles.Control} {...api.getControlProps()}>
        <div className={styles.Viewport} {...api.getViewportProps()}>
          <div {...api.getItemGroupProps()}>
            {api.items.map((row) => {
              const item = row.item as string | { label: string }
              return (
                <div
                  key={row.index}
                  className={styles.Item}
                  {...api.getItemProps(row)}
                >
                  {typeof item === "string" ? item : item.label}
                </div>
              )
            })}
          </div>
        </div>
        <div className={styles.Highlight} {...api.getHighlightProps()} />
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

export function WheelPickerControlled() {
  const [value, setValue] = useState<string | null>("Mango")
  const api = useWheelPicker({
    collection: fruits,
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <Wheel api={api} label="Fruit" />
      <Row>
        <Button onClick={() => setValue("Apple")}>Apple</Button>
        <Button onClick={() => setValue("Plum")}>Plum</Button>
      </Row>
    </Stack>
  )
}

export function WheelPickerValueChange() {
  const [details, setDetails] = useState<wheelPicker.ValueChangeDetails | null>(
    null,
  )
  const api = useWheelPicker({
    collection: fruits,
    defaultValue: "Lemon",
    onValueChange: setDetails,
  })
  return (
    <Stack>
      <Wheel api={api} label="Fruit" />
      <Log
        label="onValueChange"
        value={show(
          details && { value: details.value, reason: details.reason },
        )}
      />
    </Stack>
  )
}

export function WheelPickerLoop() {
  const api = useWheelPicker({
    collection: hours,
    defaultValue: "09",
    loop: true,
  })
  return <Wheel api={api} label="Hour" />
}

export function WheelPickerTime() {
  const hourApi = useWheelPicker({
    collection: hours,
    defaultValue: "09",
    loop: true,
    "aria-label": "Hour",
  })
  const minuteApi = useWheelPicker({
    collection: minutes,
    defaultValue: "30",
    loop: true,
    "aria-label": "Minute",
  })
  const periodApi = useWheelPicker({
    collection: periods,
    defaultValue: "AM",
    "aria-label": "AM or PM",
  })
  return (
    <Stack>
      <fieldset className={styles.Group}>
        <Wheel api={hourApi} />
        <Wheel api={minuteApi} />
        <Wheel api={periodApi} />
      </fieldset>
      <Log
        label="Time"
        value={`${hourApi.value}:${minuteApi.value} ${periodApi.value}`}
      />
    </Stack>
  )
}

export function WheelPickerDisabledItems() {
  const api = useWheelPicker({ collection: months, defaultValue: "5" })
  return <Wheel api={api} label="Month" />
}

export function WheelPickerSize() {
  const api = useWheelPicker({
    collection: fruits,
    defaultValue: "Grape",
    itemHeight: 44,
    visibleCount: 3,
  })
  return <Wheel api={api} label="Fruit" />
}

export function WheelPickerReadOnly() {
  const readOnlyApi = useWheelPicker({
    collection: fruits,
    defaultValue: "Cherry",
    readOnly: true,
  })
  const disabledApi = useWheelPicker({
    collection: fruits,
    defaultValue: "Peach",
    disabled: true,
  })
  return (
    <Row>
      <Wheel api={readOnlyApi} label="Read-only" />
      <Wheel api={disabledApi} label="Disabled" />
    </Row>
  )
}

export function WheelPickerForm() {
  const [data, setData] = useState<Record<string, FormDataEntryValue>>({
    fruit: "Banana",
  })
  const api = useWheelPicker({
    collection: fruits,
    defaultValue: "Banana",
    name: "fruit",
  })
  return (
    <form
      onChange={(event) =>
        setData(Object.fromEntries(new FormData(event.currentTarget)))
      }
    >
      <Stack>
        <Wheel api={api} label="Fruit" />
        <Row>
          <Button type="reset">Reset</Button>
        </Row>
        <Log label="Form data" value={show(data)} />
      </Stack>
    </form>
  )
}

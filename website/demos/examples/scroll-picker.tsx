import { normalizeProps, useMachine } from "@zag-js/react"
import * as scrollPicker from "@zag-js/scroll-picker"
import { useId, useState } from "react"
import styles from "../../styles/machines/scroll-picker.module.css"
import { Button, Log, Logs, Row, Stack, show } from "./shared"

function Demo(props: { children: React.ReactNode }) {
  return (
    <div className={styles.Demo}>
      <Stack align="center">{props.children}</Stack>
    </div>
  )
}

const pad = (n: number) => String(n).padStart(2, "0")

const fruits = scrollPicker.collection({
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

const hours = scrollPicker.collection({
  items: Array.from({ length: 12 }, (_, i) => pad(i + 1)),
})

const minutes = scrollPicker.collection({
  items: Array.from({ length: 60 }, (_, i) => pad(i)),
})

const periods = scrollPicker.collection({ items: ["AM", "PM"] })

const months = scrollPicker.collection({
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

function useScrollPicker(
  props: Partial<scrollPicker.Props> & Pick<scrollPicker.Props, "collection">,
) {
  const service = useMachine(scrollPicker.machine, { id: useId(), ...props })
  return scrollPicker.connect(service, normalizeProps)
}

interface PickerProps {
  api: scrollPicker.Api
  label?: string
}

function Picker(props: PickerProps) {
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
          {api.collection.items.map((item) => {
            const { collection } = api
            return (
              <div
                key={collection.getItemValue(item)}
                className={styles.Item}
                {...api.getItemProps({ item })}
              >
                <span>{collection.stringifyItem(item)}</span>
              </div>
            )
          })}
        </div>
        <div className={styles.Indicator} {...api.getIndicatorProps()} />
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

export function ScrollPickerControlled() {
  const [value, setValue] = useState<string | null>("Mango")
  const api = useScrollPicker({
    collection: fruits,
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Demo>
      <Picker api={api} label="Fruit" />
      <Row>
        <Button onClick={() => setValue("Apple")}>Apple</Button>
        <Button onClick={() => setValue("Plum")}>Plum</Button>
      </Row>
    </Demo>
  )
}

export function ScrollPickerValueChange() {
  const [details, setDetails] =
    useState<scrollPicker.ValueChangeDetails | null>(null)
  const api = useScrollPicker({
    collection: fruits,
    defaultValue: "Lemon",
    onValueChange: setDetails,
  })
  return (
    <Demo>
      <Picker api={api} label="Fruit" />
      <Logs>
        <Log label="value" value={show(details?.value)} />
        <Log label="reason" value={show(details?.reason)} />
      </Logs>
    </Demo>
  )
}

export function ScrollPickerTime() {
  const hourApi = useScrollPicker({
    collection: hours,
    defaultValue: "09",
    "aria-label": "Hour",
  })
  const minuteApi = useScrollPicker({
    collection: minutes,
    defaultValue: "30",
    "aria-label": "Minute",
  })
  const periodApi = useScrollPicker({
    collection: periods,
    defaultValue: "AM",
    "aria-label": "AM or PM",
  })
  return (
    <Demo>
      <fieldset className={styles.Group}>
        <Picker api={hourApi} />
        <Picker api={minuteApi} />
        <Picker api={periodApi} />
      </fieldset>
      <Log
        label="Time"
        value={`${hourApi.value}:${minuteApi.value} ${periodApi.value}`}
      />
    </Demo>
  )
}

export function ScrollPickerDisabledItems() {
  const api = useScrollPicker({ collection: months, defaultValue: "5" })
  return <Picker api={api} label="Month" />
}

export function ScrollPickerSize() {
  const api = useScrollPicker({
    collection: fruits,
    defaultValue: "Grape",
    itemHeight: 44,
    visibleCount: 3,
  })
  return <Picker api={api} label="Fruit" />
}

export function ScrollPickerReadOnly() {
  const readOnlyApi = useScrollPicker({
    collection: fruits,
    defaultValue: "Cherry",
    readOnly: true,
  })
  const disabledApi = useScrollPicker({
    collection: fruits,
    defaultValue: "Peach",
    disabled: true,
  })
  return (
    <Row>
      <Picker api={readOnlyApi} label="Read-only" />
      <Picker api={disabledApi} label="Disabled" />
    </Row>
  )
}

export function ScrollPickerForm() {
  const [data, setData] = useState<Record<string, FormDataEntryValue>>({
    fruit: "Banana",
  })
  const api = useScrollPicker({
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
      <Demo>
        <Picker api={api} label="Fruit" />
        <Row>
          <Button type="reset">Reset</Button>
        </Row>
        <Log label="Form data" value={show(data)} />
      </Demo>
    </form>
  )
}

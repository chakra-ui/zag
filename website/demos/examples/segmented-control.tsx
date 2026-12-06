import * as segmentedControl from "@zag-js/segmented-control"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { LuCalendar, LuKanban, LuList } from "react-icons/lu"
import styles from "../../styles/machines/segmented-control.module.css"
import { Button, Ghost, Log, Row, Stack, show } from "./shared"

interface Item {
  value: string
  label: string
  icon?: React.ReactNode
  disabled?: boolean
}

function useSegmentedControl(props: Partial<segmentedControl.Props> = {}) {
  const service = useMachine(segmentedControl.machine, {
    id: useId(),
    ...props,
  })
  return segmentedControl.connect(service, normalizeProps)
}

function Segmented(props: {
  api: segmentedControl.Api
  label: string
  items: Item[]
}) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <span className={styles.Label} {...api.getLabelProps()}>
        {props.label}
      </span>
      <div className={styles.Indicator} {...api.getIndicatorProps()} />
      {props.items.map((item) => (
        <button
          key={item.value}
          className={styles.Item}
          {...api.getItemProps({ value: item.value, disabled: item.disabled })}
        >
          {item.icon}
          <span {...api.getItemTextProps({ value: item.value })}>
            {item.label}
          </span>
        </button>
      ))}
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

const views: Item[] = [
  { value: "list", label: "List", icon: <LuList /> },
  { value: "board", label: "Board", icon: <LuKanban /> },
  { value: "calendar", label: "Calendar", icon: <LuCalendar /> },
]

const ranges: Item[] = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
]

const sales: Record<string, number[]> = {
  "7d": [4, 6, 5, 8, 7, 9, 6],
  "30d": [12, 15, 11, 18, 21, 17, 24],
  "90d": [40, 52, 47, 61, 58, 66, 72],
}

export function SegmentedControlControlled() {
  const [value, setValue] = useState<string | null>("30d")
  const api = useSegmentedControl({
    value,
    onValueChange: (details) => setValue(details.value),
  })
  const bars = sales[value ?? "30d"]
  const max = Math.max(...bars)
  return (
    <Stack>
      <Segmented api={api} label="Time range" items={ranges} />
      <div className={styles.Chart} aria-hidden>
        {bars.map((bar, index) => (
          <span
            key={index}
            className={styles.Bar}
            style={{ height: `${(bar / max) * 100}%` }}
          />
        ))}
      </div>
      <Ghost onClick={() => setValue("7d")}>Reset to 7 days</Ghost>
    </Stack>
  )
}

export function SegmentedControlValueChange() {
  const [value, setValue] = useState<string | null>("list")
  const api = useSegmentedControl({
    defaultValue: "list",
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <Segmented api={api} label="View" items={views} />
      <Log label="onValueChange" value={show(value)} />
    </Stack>
  )
}

const sections: Item[] = [
  { value: "overview", label: "Overview" },
  { value: "activity", label: "Activity" },
  { value: "members", label: "Members" },
  { value: "settings", label: "Settings" },
]

export function SegmentedControlPreviewOnHover() {
  const [previewOnHover, setPreviewOnHover] = useState(true)
  const api = useSegmentedControl({ defaultValue: "overview", previewOnHover })
  return (
    <Stack>
      <Segmented api={api} label="Section" items={sections} />
      <label className={styles.Checkbox}>
        <input
          type="checkbox"
          checked={previewOnHover}
          onChange={(event) => setPreviewOnHover(event.target.checked)}
        />
        previewOnHover
      </label>
    </Stack>
  )
}

const billing: Item[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
  { value: "lifetime", label: "Lifetime", disabled: true },
]

const frequency: Item[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
]

export function SegmentedControlForm() {
  const [submitted, setSubmitted] = useState<string | null>(null)
  const api = useSegmentedControl({ name: "digest", defaultValue: "weekly" })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setSubmitted(String(data.get("digest")))
      }}
      onReset={() => setSubmitted(null)}
    >
      <Stack>
        <Segmented api={api} label="Email digest" items={frequency} />
        <Row>
          <Button type="submit">Save</Button>
          <Ghost type="reset">Reset</Ghost>
        </Row>
        <Log label="digest" value={show(submitted)} />
      </Stack>
    </form>
  )
}

export function SegmentedControlDisabledItem() {
  const api = useSegmentedControl({ defaultValue: "yearly" })
  return <Segmented api={api} label="Billing" items={billing} />
}

const settings: (Item & { description: string })[] = [
  {
    value: "profile",
    label: "Profile",
    description: "Your name, photo and the email people see.",
  },
  {
    value: "security",
    label: "Security",
    description: "Password, passkeys and two-factor sign-in.",
  },
  {
    value: "notifications",
    label: "Notifications",
    description: "Which emails and alerts you get, and how often.",
  },
]

export function SegmentedControlVertical() {
  const [value, setValue] = useState<string | null>("profile")
  const api = useSegmentedControl({
    orientation: "vertical",
    value,
    onValueChange: (details) => setValue(details.value),
  })
  const section = settings.find((item) => item.value === value)
  return (
    <div className={styles.Settings}>
      <Segmented api={api} label="Settings" items={settings} />
      <div className={styles.Panel} role="region" aria-label={section?.label}>
        <p className={styles.PanelTitle}>{section?.label}</p>
        <p className={styles.PanelText}>{section?.description}</p>
      </div>
    </div>
  )
}

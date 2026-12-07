import { normalizeProps, useMachine } from "@zag-js/react"
import * as toggleGroup from "@zag-js/toggle-group"
import { useId, useState } from "react"
import type { IconType } from "react-icons"
import {
  LuAlignCenter,
  LuAlignLeft,
  LuAlignRight,
  LuBold,
  LuItalic,
  LuUnderline,
} from "react-icons/lu"
import styles from "../../styles/machines/toggle-group.module.css"
import { Button, Log, Row, Stack, show } from "./shared"

/* -----------------------------------------------------------------------------
 * Shared parts
 * -----------------------------------------------------------------------------*/

interface Item {
  value: string
  label: string
  icon: IconType
  disabled?: boolean
}

const formatItems: Item[] = [
  { value: "bold", label: "Bold", icon: LuBold },
  { value: "italic", label: "Italic", icon: LuItalic },
  { value: "underline", label: "Underline", icon: LuUnderline },
]

const alignItems: Item[] = [
  { value: "left", label: "Align left", icon: LuAlignLeft },
  { value: "center", label: "Align center", icon: LuAlignCenter },
  { value: "right", label: "Align right", icon: LuAlignRight },
]

function useToggleGroup(props: Partial<toggleGroup.Props> = {}) {
  const service = useMachine(toggleGroup.machine, { id: useId(), ...props })
  return toggleGroup.connect(service, normalizeProps)
}

interface ToggleGroupProps {
  api: toggleGroup.Api
  label: string
  items?: Item[]
}

function ToggleGroup(props: ToggleGroupProps) {
  const { api, label, items = formatItems } = props
  return (
    <div className={styles.Root} aria-label={label} {...api.getRootProps()}>
      {items.map((item) => (
        <button
          key={item.value}
          className={styles.Item}
          aria-label={item.label}
          {...api.getItemProps({ value: item.value, disabled: item.disabled })}
        >
          <item.icon />
        </button>
      ))}
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Demos
 * -----------------------------------------------------------------------------*/

export function ToggleGroupControlled() {
  const [value, setValue] = useState<string[]>(["left"])
  const api = useToggleGroup({
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <ToggleGroup api={api} label="Alignment" items={alignItems} />
      <Log label="value" value={show(value)} />
      <Button onClick={() => setValue(["left"])}>Reset</Button>
    </Stack>
  )
}

export function ToggleGroupValueChange() {
  const [value, setValue] = useState<string[]>()
  const api = useToggleGroup({
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <ToggleGroup api={api} label="Alignment" items={alignItems} />
      <Log label="onValueChange" value={show(value)} />
    </Stack>
  )
}

export function ToggleGroupMultiple() {
  const [value, setValue] = useState<string[]>(["bold"])
  const api = useToggleGroup({
    multiple: true,
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <ToggleGroup api={api} label="Text style" />
      <Log label="value" value={show(value)} />
    </Stack>
  )
}

export function ToggleGroupDeselectable() {
  const [value, setValue] = useState<string[]>(["left"])
  const api = useToggleGroup({
    deselectable: false,
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <ToggleGroup api={api} label="Alignment" items={alignItems} />
      <Log label="value" value={show(value)} />
    </Stack>
  )
}

export function ToggleGroupDisabledItem() {
  const api = useToggleGroup()
  const items = formatItems.map((item) =>
    item.value === "underline" ? { ...item, disabled: true } : item,
  )
  return <ToggleGroup api={api} label="Text style" items={items} />
}

export function ToggleGroupVertical() {
  const api = useToggleGroup({
    orientation: "vertical",
    defaultValue: ["left"],
  })
  return <ToggleGroup api={api} label="Alignment" items={alignItems} />
}

export function ToggleGroupNoLoop() {
  const api = useToggleGroup({ loopFocus: false })
  return <ToggleGroup api={api} label="Text style" />
}

export function ToggleGroupNoRovingFocus() {
  const api = useToggleGroup({ rovingFocus: false })
  return <ToggleGroup api={api} label="Text style" />
}

export function ToggleGroupProgrammatic() {
  const api = useToggleGroup({ multiple: true })
  return (
    <Stack>
      <ToggleGroup api={api} label="Text style" />
      <Row>
        <Button onClick={() => api.setValue(["bold", "italic"])}>
          Bold and italic
        </Button>
        <Button onClick={() => api.setValue([])}>Clear</Button>
      </Row>
    </Stack>
  )
}

export const toggleGroupExamples = {
  ToggleGroupControlled,
  ToggleGroupValueChange,
  ToggleGroupMultiple,
  ToggleGroupDeselectable,
  ToggleGroupDisabledItem,
  ToggleGroupVertical,
  ToggleGroupNoLoop,
  ToggleGroupNoRovingFocus,
  ToggleGroupProgrammatic,
}

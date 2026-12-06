import * as segmentedControl from "@zag-js/segmented-control"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import { LuCalendar, LuKanban, LuList } from "react-icons/lu"
import styles from "../styles/machines/segmented-control.module.css"

interface SegmentedControlProps extends Omit<segmentedControl.Props, "id"> {}

export function SegmentedControl(props: SegmentedControlProps) {
  const service = useMachine(segmentedControl.machine, {
    id: useId(),
    defaultValue: "board",
    ...props,
  })

  const api = segmentedControl.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <span className={styles.Label} {...api.getLabelProps()}>
        View
      </span>
      <div className={styles.Indicator} {...api.getIndicatorProps()} />
      {items.map((item) => (
        <button
          className={styles.Item}
          key={item.value}
          {...api.getItemProps({ value: item.value })}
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

const items = [
  { value: "list", label: "List", icon: <LuList /> },
  { value: "board", label: "Board", icon: <LuKanban /> },
  { value: "calendar", label: "Calendar", icon: <LuCalendar /> },
]

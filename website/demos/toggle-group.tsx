import { normalizeProps, useMachine } from "@zag-js/react"
import * as toggle from "@zag-js/toggle-group"
import { useId } from "react"
import { LuBold, LuItalic, LuUnderline } from "react-icons/lu"
import styles from "../styles/machines/toggle-group.module.css"

interface ToggleGroupProps extends Omit<toggle.Props, "id"> {}

const items = [
  { value: "bold", label: "Bold", icon: LuBold },
  { value: "italic", label: "Italic", icon: LuItalic },
  { value: "underline", label: "Underline", icon: LuUnderline },
]

export function ToggleGroup(props: ToggleGroupProps) {
  const service = useMachine(toggle.machine, {
    id: useId(),
    ...props,
  })

  const api = toggle.connect(service, normalizeProps)

  return (
    <div
      className={styles.Root}
      aria-label="Text style"
      {...api.getRootProps()}
    >
      {items.map((item) => (
        <button
          key={item.value}
          className={styles.Item}
          aria-label={item.label}
          {...api.getItemProps({ value: item.value })}
        >
          <item.icon />
        </button>
      ))}
    </div>
  )
}

import { normalizeProps, useMachine } from "@zag-js/react"
import * as toggle from "@zag-js/toggle"
import { useId } from "react"
import { LuBold } from "react-icons/lu"
import styles from "../styles/machines/toggle.module.css"

interface ToggleProps extends Omit<toggle.Props, "id"> {}

export function Toggle(props: ToggleProps) {
  const service = useMachine(toggle.machine, {
    id: useId(),
    ...props,
  })

  const api = toggle.connect(service, normalizeProps)

  return (
    <button
      className={`${styles.Root} ${styles.IconOnly}`}
      aria-label="Bold"
      {...api.getRootProps()}
    >
      <span className={styles.Indicator} {...api.getIndicatorProps()}>
        <LuBold />
      </span>
    </button>
  )
}

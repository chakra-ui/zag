import * as checkbox from "@zag-js/checkbox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import { LuCheck, LuMinus } from "react-icons/lu"
import styles from "../styles/machines/checkbox.module.css"

interface CheckboxProps extends Omit<checkbox.Props, "id"> {}

export function Checkbox(props: CheckboxProps) {
  const service = useMachine(checkbox.machine, {
    id: useId(),
    ...props,
  })

  const api = checkbox.connect(service, normalizeProps)

  return (
    <label className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Control} {...api.getControlProps()}>
        <span {...api.getIndicatorProps()}>
          {api.indeterminate ? <LuMinus /> : <LuCheck />}
        </span>
      </div>
      <span {...api.getLabelProps()}>Accept terms and conditions</span>
      <input {...api.getHiddenInputProps()} />
    </label>
  )
}

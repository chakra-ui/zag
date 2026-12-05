import * as numberInput from "@zag-js/number-input"
import { normalizeProps, useMachine } from "@zag-js/react"
import { LuMinus, LuPlus } from "react-icons/lu"
import { useId } from "react"
import styles from "../styles/machines/number-input.module.css"

interface NumberInputProps extends Omit<numberInput.Props, "id"> {}

export function NumberInput(props: NumberInputProps) {
  const service = useMachine(numberInput.machine, {
    id: useId(),
    ...props,
  })

  const api = numberInput.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label {...api.getLabelProps()}>Enter number:</label>
      <div className={styles.Control}>
        <button
          className={styles.DecrementTrigger}
          {...api.getDecrementTriggerProps()}
        >
          <LuMinus />
        </button>
        <input className={styles.Input} {...api.getInputProps()} />
        <button
          className={styles.IncrementTrigger}
          {...api.getIncrementTriggerProps()}
        >
          <LuPlus />
        </button>
      </div>
    </div>
  )
}

import * as pinInput from "@zag-js/pin-input"
import { normalizeProps, useMachine } from "@zag-js/react"
import { Fragment, useId } from "react"
import styles from "../styles/machines/pin-input.module.css"

interface PinInputProps extends Omit<pinInput.Props, "id" | "count"> {
  count?: number
}

export function PinInput(props: PinInputProps) {
  const service = useMachine(pinInput.machine, {
    id: useId(),
    count: 6,
    otp: true,
    ...props,
  })

  const api = pinInput.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Verification code
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        {api.items.map((index) => (
          <Fragment key={index}>
            {index === 3 && <span className={styles.Separator} aria-hidden />}
            <input className={styles.Input} {...api.getInputProps({ index })} />
          </Fragment>
        ))}
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

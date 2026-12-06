import * as meter from "@zag-js/meter"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import styles from "../styles/machines/meter.module.css"

interface MeterProps extends Omit<meter.Props, "id"> {}

export function Meter(props: MeterProps) {
  const service = useMachine(meter.machine, {
    id: useId(),
    value: 68,
    ...props,
  })

  const api = meter.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <span className={styles.Label} {...api.getLabelProps()}>
        Storage used
      </span>
      <span className={styles.ValueText} {...api.getValueTextProps()}>
        {api.valueAsString}
      </span>
      <div className={styles.Track} {...api.getTrackProps()}>
        <div className={styles.Indicator} {...api.getIndicatorProps()} />
      </div>
    </div>
  )
}

import * as angleSlider from "@zag-js/angle-slider"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import styles from "../styles/machines/angle-slider.module.css"

type AngleSliderProps = Omit<angleSlider.Props, "id">

export function AngleSlider(props: AngleSliderProps) {
  const service = useMachine(angleSlider.machine, {
    id: useId(),
    ...props,
  })

  const api = angleSlider.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Wind direction
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        <div className={styles.Thumb} {...api.getThumbProps()}></div>
        <div className={styles.MarkerGroup} {...api.getMarkerGroupProps()}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((value) => (
            <div
              key={value}
              className={styles.Marker}
              {...api.getMarkerProps({ value })}
            ></div>
          ))}
        </div>
      </div>
      <div className={styles.ValueText} {...api.getValueTextProps()}>
        {api.valueAsDegree}
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

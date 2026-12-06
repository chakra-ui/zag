import * as rating from "@zag-js/rating-group"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import styles from "../styles/machines/rating-group.module.css"

interface RatingProps extends Omit<rating.Props, "id"> {}

export function Rating(props: RatingProps) {
  const service = useMachine(rating.machine, {
    id: useId(),
    name: "service",
    defaultValue: 3,
    ...props,
  })

  const api = rating.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Rate our service
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        {api.items.map((index) => (
          <span
            className={styles.Item}
            key={index}
            {...api.getItemProps({ index })}
          >
            <Star />
          </span>
        ))}
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

function Star() {
  const d =
    "M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z"
  return (
    <svg viewBox="0 0 24 24" className={styles.Star} aria-hidden>
      <path d={d} className={styles.StarTrack} />
      <path d={d} className={styles.StarFill} />
    </svg>
  )
}

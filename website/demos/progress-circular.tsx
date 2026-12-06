import * as progress from "@zag-js/progress"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import styles from "../styles/machines/progress.module.css"
import { Button, Row, Stack } from "./examples/shared"

interface ProgressCircularProps extends Omit<progress.Props, "id" | "value"> {}

export function ProgressCircular(props: ProgressCircularProps) {
  const [value, setValue] = useState<number | null>(40)

  const service = useMachine(progress.machine, {
    id: useId(),
    ...props,
    value,
  })

  const api = progress.connect(service, normalizeProps)

  return (
    <Stack align="center">
      <div className={styles.CircleRoot} {...api.getRootProps()}>
        <div className={styles.CircleBody}>
          <svg className={styles.Circle} {...(api.getCircleProps() as any)}>
            <circle
              className={styles.CircleTrack}
              {...(api.getCircleTrackProps() as any)}
            />
            <circle
              className={styles.CircleRange}
              {...(api.getCircleRangeProps() as any)}
            />
          </svg>
          <span className={styles.ValueText} {...api.getValueTextProps()}>
            {api.valueAsString}
          </span>
        </div>
        <span className={styles.Label} {...api.getLabelProps()}>
          Upload progress
        </span>
      </div>

      <Row>
        <Button onClick={() => setValue((v) => Math.max((v ?? 0) - 20, 0))}>
          −20
        </Button>
        <Button onClick={() => setValue((v) => Math.min((v ?? 0) + 20, 100))}>
          +20
        </Button>
        <Button onClick={() => setValue(null)}>Indeterminate</Button>
      </Row>
    </Stack>
  )
}

import * as numberFlow from "@zag-js/number-flow"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useEffect, useId, useState } from "react"
import styles from "../styles/machines/number-flow.module.css"
import { Ghost, Row, Stack } from "./examples/shared"

interface NumberFlowProps extends Omit<numberFlow.Props, "id" | "value"> {}

/** A live count that drifts up and down, like visitors on a site */
function useLiveCount(initial: number) {
  const [value, setValue] = useState(initial)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => {
      setValue((v) => Math.max(v + Math.round((Math.random() - 0.4) * 400), 0))
    }, 1600)
    return () => clearInterval(id)
  }, [paused])

  return { value, paused, toggle: () => setPaused((p) => !p) }
}

export function NumberFlow(props: NumberFlowProps) {
  const live = useLiveCount(12480)

  const service = useMachine(numberFlow.machine, {
    id: useId(),
    ...props,
    value: live.value,
  })

  const api = numberFlow.connect(service, normalizeProps)

  return (
    <Stack align="center">
      <div className={styles.Group}>
        <span className={styles.Caption}>Visitors right now</span>
        <div className={styles.Root} {...api.getRootProps()}>
          {api.segments.map((segment) =>
            segment.kind === "digit" ? (
              <span
                key={segment.key}
                className={styles.Digit}
                {...api.getDigitProps({ segment })}
              >
                <span {...api.getDigitTrackProps({ segment })}>
                  {api.digitCells.map((cell) => (
                    <span
                      key={cell.index}
                      className={styles.Cell}
                      {...api.getDigitCellProps({ segment, cell })}
                    >
                      {cell.glyph}
                    </span>
                  ))}
                </span>
              </span>
            ) : (
              <span
                key={segment.key}
                className={styles.Symbol}
                {...api.getSymbolProps({ segment })}
              >
                {segment.value}
              </span>
            ),
          )}
          <span {...api.getValueTextProps()}>{api.announcedValueText}</span>
        </div>
      </div>

      <Row>
        <Ghost aria-pressed={live.paused} onClick={live.toggle}>
          {live.paused ? "Resume" : "Pause"}
        </Ghost>
      </Row>
    </Stack>
  )
}

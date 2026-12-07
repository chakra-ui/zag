import * as timer from "@zag-js/timer"
import styles from "../styles/machines/timer.module.css"
import { Controls, Display, useTimer } from "./examples/timer"

interface TimerCountdownProps extends Omit<timer.Props, "id"> {}

export function TimerCountdown(props: TimerCountdownProps) {
  const api = useTimer({
    countdown: true,
    autoStart: true,
    startMs: timer.parse({ days: 2, hours: 4, minutes: 30 }),
    ...props,
  })

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Display
        api={api}
        parts={["days", "hours", "minutes", "seconds"]}
        labels
      />
      <Controls api={api} actions={["pause", "resume", "restart"]} />
    </div>
  )
}

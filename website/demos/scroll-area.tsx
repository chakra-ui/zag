import * as scrollArea from "@zag-js/scroll-area"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import styles from "../styles/machines/scroll-area.module.css"

const tags = Array.from({ length: 40 }, (_, index) => `v1.${40 - index}.0`)

export function ScrollArea() {
  const service = useMachine(scrollArea.machine, {
    id: useId(),
    orientation: "vertical",
  })

  const api = scrollArea.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Viewport} {...api.getViewportProps()}>
        <div className={styles.Prose} {...api.getContentProps()}>
          <strong>Tags</strong>
          {tags.map((tag) => (
            <p key={tag}>{tag}</p>
          ))}
        </div>
      </div>
      <div
        className={styles.Scrollbar}
        {...api.getScrollbarProps({ orientation: "vertical" })}
      >
        <div
          className={styles.Thumb}
          {...api.getThumbProps({ orientation: "vertical" })}
        />
      </div>
    </div>
  )
}

import * as marquee from "@zag-js/marquee"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import styles from "../styles/machines/marquee.module.css"
import { logos } from "./examples/marquee-logos"

interface MarqueeProps extends Omit<marquee.Props, "id"> {}

export function Marquee(props: MarqueeProps) {
  const service = useMachine(marquee.machine, {
    id: useId(),
    spacing: "3rem",
    speed: 40,
    autoFill: true,
    pauseOnInteraction: true,
    ...props,
  })

  const api = marquee.connect(service, normalizeProps)

  const isVertical = api.orientation === "vertical"
  const startSide = isVertical ? "top" : "start"
  const endSide = isVertical ? "bottom" : "end"

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Edge} {...api.getEdgeProps({ side: startSide })} />

      <div {...api.getViewportProps()}>
        {Array.from({ length: api.contentCount }).map((_, index) => (
          <div
            className={styles.Content}
            key={index}
            {...api.getContentProps({ index })}
          >
            {logos.map((Logo, i) => (
              <div className={styles.Logo} key={i} {...api.getItemProps()}>
                <Logo role="img" aria-label="Logoipsum" />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className={styles.Edge} {...api.getEdgeProps({ side: endSide })} />
    </div>
  )
}

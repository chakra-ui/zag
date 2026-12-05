import * as hoverCard from "@zag-js/hover-card"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId } from "react"
import styles from "../styles/machines/hover-card.module.css"

interface HoverCardProps extends Omit<hoverCard.Props, "id"> {}

export function HoverCard(props: HoverCardProps) {
  const service = useMachine(hoverCard.machine, {
    id: useId(),
    ...props,
  })

  const api = hoverCard.connect(service, normalizeProps)

  return (
    <>
      <p className={styles.Text}>
        Zag is built and maintained by{" "}
        <a
          className={styles.Trigger}
          href="https://x.com/zag_js"
          target="_blank"
          rel="noreferrer noopener"
          {...api.getTriggerProps()}
        >
          @zag_js
        </a>
        .
      </p>

      {api.open && (
        <Portal>
          <div className={styles.Positioner} {...api.getPositionerProps()}>
            <div className={styles.Content} {...api.getContentProps()}>
              <div className={styles.Arrow} {...api.getArrowProps()}>
                <div className={styles.ArrowTip} {...api.getArrowTipProps()} />
              </div>

              <div className={styles.Profile}>
                <div className={styles.Identity}>
                  <span className={styles.Avatar}>
                    <img alt="" src="/favicon/apple-touch-icon.png" />
                  </span>
                  <div className={styles.Name}>
                    <strong>Zag JS</strong>
                    <span>@zag_js</span>
                  </div>
                </div>

                <p className={styles.Bio}>
                  UI components powered by finite state machines, for every
                  framework.
                </p>

                <div className={styles.Stats}>
                  <span>
                    <strong>2</strong> Following
                  </span>
                  <span>
                    <strong>4,000</strong> Followers
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  )
}

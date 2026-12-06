import * as popover from "@zag-js/popover"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId } from "react"
import { HiX } from "react-icons/hi"
import styles from "../styles/machines/popover.module.css"

interface PopoverProps extends Omit<popover.Props, "id"> {}

export function Popover(props: PopoverProps) {
  const service = useMachine(popover.machine, {
    id: useId(),
    ...props,
  })

  const api = popover.connect(service, normalizeProps)

  return (
    <>
      <button className={styles.Trigger} {...api.getTriggerProps()}>
        Share
      </button>
      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <div className={styles.Arrow} {...api.getArrowProps()}>
              <div className={styles.ArrowTip} {...api.getArrowTipProps()} />
            </div>
            <div className={styles.Header}>
              <div className={styles.Title} {...api.getTitleProps()}>
                Share this page
              </div>
              <p className={styles.Description} {...api.getDescriptionProps()}>
                Anyone with the link can view it.
              </p>
            </div>
            <div className={styles.InputRow}>
              <input
                className={styles.Input}
                aria-label="Link"
                readOnly
                defaultValue="zagjs.com/components/popover"
              />
              <button className={styles.Button} data-variant="solid">
                Copy
              </button>
            </div>
            <button
              className={styles.CloseTrigger}
              {...api.getCloseTriggerProps()}
            >
              <HiX />
            </button>
          </div>
        </div>
      </Portal>
    </>
  )
}

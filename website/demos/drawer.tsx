import * as drawer from "@zag-js/drawer"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import { LuX } from "react-icons/lu"
import { Presence } from "../components/docs/presence"
import styles from "../styles/machines/drawer.module.css"

type DrawerProps = Partial<drawer.Props>

export function Drawer(props: DrawerProps) {
  const service = useMachine(drawer.machine, {
    id: useId(),
    ...props,
    snapPoints: [1],
    defaultSnapPoint: 1,
  })

  const api = drawer.connect(service, normalizeProps)

  return (
    <>
      <button className={styles.trigger} {...api.getTriggerProps()}>
        Add address
      </button>
      <Presence className={styles.backdrop} {...api.getBackdropProps()} />
      <div className={styles.positioner} {...api.getPositionerProps()}>
        <Presence className={styles.content} {...api.getContentProps()}>
          <div className={styles.grabber} {...api.getGrabberProps()}>
            <div
              className={styles.grabberIndicator}
              {...api.getGrabberIndicatorProps()}
            />
          </div>
          <div className={styles.contentInner}>
            <div className={styles.header}>
              <h2 className={styles.title} {...api.getTitleProps()}>
                Delivery address
              </h2>
              <p className={styles.description} {...api.getDescriptionProps()}>
                Where should we send your order?
              </p>
            </div>
            <div className={styles.fields}>
              <label className={styles.field}>
                <span className={styles.label}>Street</span>
                <input className={styles.input} defaultValue="12 Harbor Lane" />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>City</span>
                <input className={styles.input} defaultValue="Lagos" />
              </label>
            </div>
            <div className={styles.footer}>
              <button
                className={styles.button}
                onClick={() => api.setOpen(false)}
              >
                Cancel
              </button>
              <button
                className={styles.button}
                data-variant="solid"
                onClick={() => api.setOpen(false)}
              >
                Save
              </button>
            </div>
          </div>
          <button
            className={styles.closeTrigger}
            aria-label="Close"
            {...api.getCloseTriggerProps()}
          >
            <LuX />
          </button>
        </Presence>
      </div>
    </>
  )
}

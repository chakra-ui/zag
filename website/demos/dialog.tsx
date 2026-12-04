import * as dialog from "@zag-js/dialog"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId } from "react"
import { LuX } from "react-icons/lu"
import styles from "../styles/machines/dialog.module.css"

interface DialogProps extends Omit<dialog.Props, "id"> {}

export function Dialog(props: DialogProps) {
  const service = useMachine(dialog.machine, {
    id: useId(),
    ...props,
  })

  const api = dialog.connect(service, normalizeProps)

  return (
    <>
      <button className={styles.Trigger} {...api.getTriggerProps()}>
        Edit profile
      </button>
      <Portal>
        <div className={styles.Backdrop} {...api.getBackdropProps()} />
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <div className={styles.Header}>
              <h2 className={styles.Title} {...api.getTitleProps()}>
                Edit profile
              </h2>
              <p className={styles.Description} {...api.getDescriptionProps()}>
                Changes show on your public profile.
              </p>
            </div>
            <div className={styles.Fields}>
              <label className={styles.Field}>
                <span className={styles.Label}>Name</span>
                <input className={styles.Input} defaultValue="Ada Lovelace" />
              </label>
              <label className={styles.Field}>
                <span className={styles.Label}>Username</span>
                <input className={styles.Input} defaultValue="ada" />
              </label>
            </div>
            <div className={styles.Footer}>
              <button
                className={styles.Button}
                onClick={() => api.setOpen(false)}
              >
                Cancel
              </button>
              <button
                className={styles.Button}
                data-variant="solid"
                onClick={() => api.setOpen(false)}
              >
                Save
              </button>
            </div>
            <button
              className={styles.CloseTrigger}
              aria-label="Close"
              {...api.getCloseTriggerProps()}
            >
              <LuX />
            </button>
          </div>
        </div>
      </Portal>
    </>
  )
}

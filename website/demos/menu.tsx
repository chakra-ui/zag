import * as menu from "@zag-js/menu"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId } from "react"
import {
  LuArchive,
  LuChevronDown,
  LuCopy,
  LuPencil,
  LuShare2,
  LuTrash2,
} from "react-icons/lu"
import styles from "../styles/machines/menu.module.css"

interface MenuProps extends Omit<menu.Props, "id"> {}

export function Menu(props: MenuProps) {
  const service = useMachine(menu.machine, { id: useId(), ...props })
  const api = menu.connect(service, normalizeProps)

  return (
    <>
      <button className={styles.Trigger} {...api.getTriggerProps()}>
        Actions
        <span className={styles.Indicator} {...api.getIndicatorProps()}>
          <LuChevronDown />
        </span>
      </button>
      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <div {...api.getListProps()}>
              <div
                className={styles.Item}
                {...api.getItemProps({ value: "edit" })}
              >
                <LuPencil />
                Edit
                <kbd className={styles.Shortcut}>⌘E</kbd>
              </div>
              <div
                className={styles.Item}
                {...api.getItemProps({ value: "duplicate" })}
              >
                <LuCopy />
                Duplicate
                <kbd className={styles.Shortcut}>⌘D</kbd>
              </div>
              <div
                className={styles.Item}
                {...api.getItemProps({ value: "share", disabled: true })}
              >
                <LuShare2 />
                Share
              </div>
              <hr className={styles.Separator} {...api.getSeparatorProps()} />
              <div
                className={styles.Item}
                {...api.getItemProps({ value: "archive" })}
              >
                <LuArchive />
                Archive
              </div>
              <div
                className={styles.Item}
                data-tone="danger"
                {...api.getItemProps({ value: "delete" })}
              >
                <LuTrash2 />
                Delete
                <kbd className={styles.Shortcut}>⌫</kbd>
              </div>
            </div>
          </div>
        </div>
      </Portal>
    </>
  )
}

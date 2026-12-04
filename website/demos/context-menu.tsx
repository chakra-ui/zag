import * as menu from "@zag-js/menu"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useEffect, useId } from "react"
import {
  LuChevronRight,
  LuClipboard,
  LuCopy,
  LuMouse,
  LuScissors,
  LuShare2,
  LuTrash2,
} from "react-icons/lu"
import styles from "../styles/machines/context-menu.module.css"

interface ContextMenuProps extends Omit<menu.Props, "id"> {}

const shareItems = ["Copy link", "Email", "Messages"]

export function ContextMenu(props: ContextMenuProps) {
  const service = useMachine(menu.machine, { id: useId(), ...props })
  const api = menu.connect(service, normalizeProps)

  const shareService = useMachine(menu.machine, { id: useId() })
  const share = menu.connect(shareService, normalizeProps)

  useEffect(() => {
    api.setChild(shareService)
    share.setParent(service)
  }, [])

  return (
    <>
      <div
        className={styles.Area}
        tabIndex={0}
        {...api.getContextTriggerProps()}
      >
        <LuMouse />
        Right-click or long-press here
      </div>

      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <div {...api.getListProps()}>
              <div
                className={styles.Item}
                {...api.getItemProps({ value: "cut" })}
              >
                <LuScissors />
                Cut
                <kbd className={styles.Shortcut}>⌘X</kbd>
              </div>
              <div
                className={styles.Item}
                {...api.getItemProps({ value: "copy" })}
              >
                <LuCopy />
                Copy
                <kbd className={styles.Shortcut}>⌘C</kbd>
              </div>
              <div
                className={styles.Item}
                {...api.getItemProps({ value: "paste", disabled: true })}
              >
                <LuClipboard />
                Paste
                <kbd className={styles.Shortcut}>⌘V</kbd>
              </div>
              <hr className={styles.Separator} {...api.getSeparatorProps()} />
              <div className={styles.Item} {...api.getTriggerItemProps(share)}>
                <LuShare2 />
                Share
                <LuChevronRight className={styles.Chevron} />
              </div>
              <hr className={styles.Separator} {...api.getSeparatorProps()} />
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

      <Portal>
        <div className={styles.Positioner} {...share.getPositionerProps()}>
          <div className={styles.Content} {...share.getContentProps()}>
            <div {...share.getListProps()}>
              {shareItems.map((label) => (
                <div
                  key={label}
                  className={styles.Item}
                  {...share.getItemProps({ value: label.toLowerCase() })}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Portal>
    </>
  )
}

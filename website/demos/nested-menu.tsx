import * as menu from "@zag-js/menu"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useEffect, useId } from "react"
import { LuChevronDown, LuChevronRight } from "react-icons/lu"
import styles from "../styles/machines/menu.module.css"

const fileItems = [
  { label: "New tab", value: "new-tab" },
  { label: "New window", value: "new-window" },
  { label: "Print…", value: "print" },
]

const shareItems = [
  { label: "Copy link", value: "copy-link" },
  { label: "Email", value: "email" },
  { label: "Messages", value: "messages" },
]

export function NestedMenu() {
  const fileService = useMachine(menu.machine, { id: useId() })
  const file = menu.connect(fileService, normalizeProps)

  const shareService = useMachine(menu.machine, { id: useId() })
  const share = menu.connect(shareService, normalizeProps)

  useEffect(() => {
    file.setChild(shareService)
    share.setParent(fileService)
  }, [])

  return (
    <>
      <button className={styles.Trigger} {...file.getTriggerProps()}>
        File
        <span className={styles.Indicator} {...file.getIndicatorProps()}>
          <LuChevronDown />
        </span>
      </button>

      <Portal>
        <div className={styles.Positioner} {...file.getPositionerProps()}>
          <div className={styles.Content} {...file.getContentProps()}>
            <div {...file.getListProps()}>
              {fileItems.map((item) => (
                <div
                  key={item.value}
                  className={styles.Item}
                  {...file.getItemProps({ value: item.value })}
                >
                  {item.label}
                </div>
              ))}
              <div
                className={styles.TriggerItem}
                {...file.getTriggerItemProps(share)}
              >
                Share
                <LuChevronRight className={styles.Chevron} />
              </div>
            </div>
          </div>
        </div>
      </Portal>

      <Portal>
        <div className={styles.Positioner} {...share.getPositionerProps()}>
          <div className={styles.Content} {...share.getContentProps()}>
            <div {...share.getListProps()}>
              {shareItems.map((item) => (
                <div
                  key={item.value}
                  className={styles.Item}
                  {...share.getItemProps({ value: item.value })}
                >
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Portal>
    </>
  )
}

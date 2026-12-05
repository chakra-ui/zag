import * as floating from "@zag-js/floating-panel"
import { normalizeProps, useMachine, Portal } from "@zag-js/react"
import { LuMaximize2, LuMinimize2, LuMinus, LuX } from "react-icons/lu"
import { useId } from "react"
import styles from "../styles/machines/floating-panel.module.css"

const placements = ["n", "e", "w", "s", "ne", "se", "sw", "nw"] as const

interface FloatingPanelProps extends Omit<floating.Props, "id"> {}

export function FloatingPanel(props: FloatingPanelProps) {
  const service = useMachine(floating.machine, {
    id: useId(),
    defaultSize: { width: 280, height: 220 },
    defaultPosition: ({ triggerRect }) =>
      triggerRect
        ? { x: triggerRect.right + 8, y: triggerRect.top }
        : { x: 0, y: 0 },
    ...props,
  })

  const api = floating.connect(service, normalizeProps)

  return (
    <>
      <button className={styles.Trigger} {...api.getTriggerProps()}>
        Text settings
      </button>
      {api.open && (
        <Portal>
          <div className={styles.Positioner} {...api.getPositionerProps()}>
            <div className={styles.Content} {...api.getContentProps()}>
              <div {...api.getDragTriggerProps()}>
                <div className={styles.Header} {...api.getHeaderProps()}>
                  <p className={styles.Title} {...api.getTitleProps()}>
                    Text
                  </p>
                  <div className={styles.Control} {...api.getControlProps()}>
                    <button
                      {...api.getStageTriggerProps({ stage: "minimized" })}
                    >
                      <LuMinus />
                    </button>
                    <button
                      {...api.getStageTriggerProps({ stage: "maximized" })}
                    >
                      <LuMaximize2 />
                    </button>
                    <button {...api.getStageTriggerProps({ stage: "default" })}>
                      <LuMinimize2 />
                    </button>
                    <button {...api.getCloseTriggerProps()}>
                      <LuX />
                    </button>
                  </div>
                </div>
              </div>
              <div className={styles.Body} {...api.getBodyProps()}>
                <div className={styles.Fields}>
                  <label>
                    Font
                    <select defaultValue="sans-serif">
                      <option value="sans-serif">Sans serif</option>
                      <option value="serif">Serif</option>
                      <option value="monospace">Monospace</option>
                    </select>
                  </label>
                  <label>
                    Size
                    <input type="number" defaultValue={16} />
                  </label>
                </div>
              </div>
              {placements.map((placement) => (
                <div
                  key={placement}
                  className={styles.ResizeTrigger}
                  {...api.getResizeTriggerProps({ placement })}
                />
              ))}
            </div>
          </div>
        </Portal>
      )}
    </>
  )
}

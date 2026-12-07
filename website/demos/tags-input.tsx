import { normalizeProps, useMachine } from "@zag-js/react"
import * as tagsInput from "@zag-js/tags-input"
import { useId } from "react"
import { LuX } from "react-icons/lu"
import styles from "../styles/machines/tags-input.module.css"

interface TagsInputProps extends Omit<tagsInput.Props, "id"> {}

export function TagsInput(props: TagsInputProps) {
  const service = useMachine(tagsInput.machine, {
    id: useId(),
    defaultValue: ["design systems", "accessibility"],
    placeholder: "Add a topic",
    ...props,
  })

  const api = tagsInput.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Topics
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        {api.value.map((value, index) => {
          const item = { index, value }
          return (
            <span
              key={`${value}-${index}`}
              className={styles.Item}
              {...api.getItemProps(item)}
            >
              <span
                className={styles.ItemPreview}
                {...api.getItemPreviewProps(item)}
              >
                <span {...api.getItemTextProps(item)}>{value}</span>
                <button
                  className={styles.ItemRemoveTrigger}
                  {...api.getItemRemoveTriggerProps(item)}
                >
                  <LuX />
                </button>
              </span>
              <input
                className={styles.ItemInput}
                {...api.getItemInputProps(item)}
              />
            </span>
          )
        })}
        <input className={styles.Input} {...api.getInputProps()} />
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}

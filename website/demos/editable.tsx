import * as editable from "@zag-js/editable"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import styles from "../styles/machines/editable.module.css"

interface EditableProps extends Omit<editable.Props, "id" | "getValueText"> {}

const initialItems: Record<string, string> = {
  title: "Launch checklist",
  "1": "Write the release notes",
  "2": "Record the demo video",
  "3": "Schedule the announcement",
}

const tasks = ["1", "2", "3"]

/** One editable for the card's title and each of its tasks */
export function Editable(props: EditableProps) {
  const [items, setItems] = useState(initialItems)

  const service = useMachine(editable.machine, {
    id: useId(),
    getValueText: (value) => items[value],
    validate: ({ text }) => text.trim() !== "",
    onCommit: ({ value, text }) =>
      setItems((prev) => ({ ...prev, [value]: text.trim() })),
    ...props,
  })
  const api = editable.connect(service, normalizeProps)

  return (
    <section className={styles.Showcase}>
      <div className={styles.Area} data-size="heading">
        {api.isEditing("title") ? (
          <input
            className={styles.Input}
            {...api.getInputProps()}
            aria-label="Checklist title"
          />
        ) : (
          <h3 className={styles.Heading}>
            <span {...api.getPreviewProps({ value: "title" })}>
              {items.title}
            </span>
          </h3>
        )}
      </div>
      <ol>
        {tasks.map((id) => (
          <li key={id}>
            <div className={styles.Area}>
              {api.isEditing(id) ? (
                <input
                  className={styles.Input}
                  {...api.getInputProps()}
                  aria-label="Task"
                />
              ) : (
                <span {...api.getPreviewProps({ value: id })}>{items[id]}</span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

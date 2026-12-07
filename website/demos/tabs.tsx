import { normalizeProps, useMachine } from "@zag-js/react"
import * as tabs from "@zag-js/tabs"
import { useId } from "react"
import styles from "../styles/machines/tabs.module.css"
import { Details, Reviews, Shipping } from "./examples/tabs"

interface TabsProps extends Omit<tabs.Props, "id"> {}

export function Tabs(props: TabsProps) {
  const service = useMachine(tabs.machine, {
    id: useId(),
    defaultValue: "details",
    ...props,
  })

  const api = tabs.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.List} aria-label="Product" {...api.getListProps()}>
        {data.map((item) => (
          <button
            key={item.value}
            className={styles.Trigger}
            {...api.getTriggerProps({ value: item.value })}
          >
            {item.label}
          </button>
        ))}
        <div className={styles.Indicator} {...api.getIndicatorProps()} />
      </div>
      {data.map((item) => (
        <div
          key={item.value}
          className={styles.Content}
          {...api.getContentProps({ value: item.value })}
        >
          {item.content}
        </div>
      ))}
    </div>
  )
}

const data = [
  { value: "details", label: "Details", content: <Details /> },
  { value: "shipping", label: "Shipping", content: <Shipping /> },
  { value: "reviews", label: "Reviews", content: <Reviews /> },
]

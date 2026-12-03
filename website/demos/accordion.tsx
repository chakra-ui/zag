import * as accordion from "@zag-js/accordion"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import { LuChevronDown } from "react-icons/lu"
import styles from "../styles/machines/accordion.module.css"

const items = [
  {
    value: "shipping",
    title: "How long does shipping take?",
    content:
      "Orders leave our warehouse within two business days. Standard delivery takes 3 to 5 days after that.",
  },
  {
    value: "returns",
    title: "Can I return an item?",
    content:
      "Return any unused item within 30 days for a full refund. The return label is free.",
  },
  {
    value: "warranty",
    title: "What does the warranty cover?",
    content:
      "Every product has a two year warranty against defects in materials and workmanship.",
  },
]

type AccordionProps = Omit<accordion.Props, "id">

export function Accordion(props: AccordionProps) {
  const service = useMachine(accordion.machine, {
    id: useId(),
    defaultValue: ["shipping"],
    ...props,
  })

  const api = accordion.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      {items.map((item) => (
        <div
          key={item.value}
          className={styles.Item}
          {...api.getItemProps({ value: item.value })}
        >
          <h3 {...api.getItemHeaderProps({ value: item.value })}>
            <button
              className={styles.ItemTrigger}
              {...api.getItemTriggerProps({ value: item.value })}
            >
              {item.title}
              <span
                className={styles.ItemIndicator}
                {...api.getItemIndicatorProps({ value: item.value })}
              >
                <LuChevronDown />
              </span>
            </button>
          </h3>
          <div
            className={styles.ItemContent}
            {...api.getItemContentProps({ value: item.value })}
          >
            {item.content}
          </div>
        </div>
      ))}
    </div>
  )
}

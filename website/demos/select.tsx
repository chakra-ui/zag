import * as select from "@zag-js/select"
import { normalizeProps, useMachine, Portal } from "@zag-js/react"
import { useId } from "react"
import { LuCheck, LuChevronDown } from "react-icons/lu"
import styles from "../styles/machines/select.module.css"

interface SelectProps extends Omit<select.Props, "id" | "collection"> {}

export function Select(props: SelectProps) {
  const service = useMachine(select.machine, {
    id: useId(),
    collection: select.collection({
      items: data,
    }),
    ...props,
  })

  const api = select.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Country
      </label>
      <div {...api.getControlProps()}>
        <button className={styles.Trigger} {...api.getTriggerProps()}>
          <span {...api.getValueTextProps()}>
            {api.valueAsString || "Select a country"}
          </span>
          <span className={styles.Indicator} {...api.getIndicatorProps()}>
            <LuChevronDown />
          </span>
        </button>
      </div>
      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <ul className={styles.List} {...api.getListProps()}>
              {data.map((item) => (
                <li
                  className={styles.Item}
                  key={item.value}
                  {...api.getItemProps({ item })}
                >
                  <span
                    className={styles.ItemText}
                    {...api.getItemTextProps({ item })}
                  >
                    {item.label}
                  </span>
                  <span
                    className={styles.ItemIndicator}
                    {...api.getItemIndicatorProps({ item })}
                  >
                    <LuCheck />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Portal>
    </div>
  )
}

const data = [
  { label: "Nigeria", value: "NG" },
  { label: "Japan", value: "JP" },
  { label: "Korea", value: "KO" },
  { label: "Kenya", value: "KE" },
  { label: "United Kingdom", value: "UK" },
]

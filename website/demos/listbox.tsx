import * as listbox from "@zag-js/listbox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import { LuCheck } from "react-icons/lu"
import styles from "../styles/machines/listbox.module.css"

interface ListboxProps extends Omit<listbox.Props, "id" | "collection"> {}

interface Person {
  name: string
  username: string
}

const people: Person[] = [
  { name: "Ada Okafor", username: "ada" },
  { name: "Mei Tanaka", username: "mei" },
  { name: "Priya Shah", username: "priya" },
  { name: "Jonas Weber", username: "jonas" },
  { name: "Omar Haddad", username: "omar" },
]

const collection = listbox.collection({
  items: people,
  itemToValue: (item) => item.username,
  itemToString: (item) => item.name,
})

export function Listbox(props: ListboxProps) {
  const service = useMachine(listbox.machine as listbox.Machine<Person>, {
    collection,
    id: useId(),
    ...props,
  })

  const api = listbox.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Reviewers
      </label>
      <div className={styles.Content} {...api.getContentProps()}>
        <div className={styles.List} {...api.getListProps()}>
          {collection.items.map((item) => (
            <div
              key={item.username}
              className={styles.Item}
              {...api.getItemProps({ item })}
            >
              <span
                className={styles.ItemText}
                {...api.getItemTextProps({ item })}
              >
                {item.name}
              </span>
              <span
                className={styles.ItemIndicator}
                {...api.getItemIndicatorProps({ item })}
              >
                <LuCheck />
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

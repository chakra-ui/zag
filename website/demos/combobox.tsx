import * as combobox from "@zag-js/combobox"
import { Portal, normalizeProps, useMachine } from "@zag-js/react"
import { createFilter } from "@zag-js/utils/search"
import { useId, useState } from "react"
import { LuCheck, LuChevronDown, LuX } from "react-icons/lu"
import styles from "../styles/machines/combobox.module.css"

const { contains } = createFilter({ sensitivity: "base" })

interface ComboboxProps extends Omit<combobox.Props, "id" | "collection"> {}

export function Combobox(props: ComboboxProps) {
  // Filter only while typing, so the trigger shows every option
  const [query, setQuery] = useState("")
  const items = frameworks.filter((item) => contains(item.label, query))

  const service = useMachine(combobox.machine, {
    id: useId(),
    collection: combobox.collection({
      items,
      itemToValue: (item) => item.value,
      itemToString: (item) => item.label,
    }),
    placeholder: "Pick a framework",
    defaultValue: ["next"],
    onInputValueChange: (details) => {
      setQuery(details.reason === "input-change" ? details.inputValue : "")
    },
    onOpenChange: (details) => {
      if (!details.open) setQuery("")
    },
    ...props,
  })

  const api = combobox.connect(service, normalizeProps)

  return (
    <>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Framework
        </label>
        <div className={styles.Control} {...api.getControlProps()}>
          <input className={styles.Input} {...api.getInputProps()} />
          <button {...api.getClearTriggerProps()}>
            <LuX />
          </button>
          <button className={styles.Trigger} {...api.getTriggerProps()}>
            <LuChevronDown />
          </button>
        </div>
        <p className={styles.Hint}>
          {api.hasSelectedItems ? (
            <>
              Selected <strong>{api.valueAsString}</strong>
            </>
          ) : (
            "Nothing selected"
          )}
        </p>
      </div>
      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <div {...api.getEmptyProps()}>
              {items.length === 0 && (
                <div className={styles.Empty}>No frameworks match</div>
              )}
            </div>
            <ul className={styles.List} {...api.getListProps()}>
              {items.map((item) => (
                <li
                  className={styles.Item}
                  key={item.value}
                  {...api.getItemProps({ item })}
                >
                  <span className={styles.ItemText}>{item.label}</span>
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
    </>
  )
}

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Nuxt", value: "nuxt" },
  { label: "SvelteKit", value: "sveltekit" },
  { label: "Remix", value: "remix" },
  { label: "Astro", value: "astro" },
  { label: "SolidStart", value: "solidstart" },
  { label: "Qwik City", value: "qwik" },
  { label: "Analog", value: "analog" },
  { label: "TanStack Start", value: "tanstack-start" },
]

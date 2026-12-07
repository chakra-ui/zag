import * as autocomplete from "@zag-js/autocomplete"
import { createFilter } from "@zag-js/utils/search"
import { Portal, normalizeProps, useMachine } from "@zag-js/react"
import { useId, useMemo, useState } from "react"
import { LuSearch, LuX } from "react-icons/lu"
import styles from "../styles/machines/autocomplete.module.css"

interface AutocompleteProps extends Omit<
  autocomplete.Props,
  "id" | "collection"
> {}

const filter = createFilter({ sensitivity: "base" })

export function Autocomplete(props: AutocompleteProps) {
  const [value, setValue] = useState("")

  // `list` and `both` show suggestions that match the text
  const filtered = !props.mode || props.mode === "list" || props.mode === "both"

  const collection = useMemo(
    () =>
      autocomplete.collection({
        items: filtered
          ? suggestions.filter((item) => filter.contains(item, value))
          : suggestions,
      }),
    [filtered, value],
  )

  const service = useMachine(autocomplete.machine, {
    id: useId(),
    collection,
    placeholder: "Search the docs",
    value,
    onValueChange: (details) => setValue(details.value),
    ...props,
  })

  const api = autocomplete.connect(service, normalizeProps)

  return (
    <>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Search
        </label>
        <div className={styles.Control} {...api.getControlProps()}>
          <LuSearch className={styles.SearchIcon} aria-hidden />
          <input className={styles.Input} {...api.getInputProps()} />
          <button
            className={styles.ClearTrigger}
            {...api.getClearTriggerProps()}
          >
            <LuX />
          </button>
        </div>
        <p className={styles.Hint}>
          {value ? (
            <>
              Searching for <strong>“{value}”</strong>
            </>
          ) : (
            "Type anything. Suggestions are optional."
          )}
        </p>
      </div>
      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <ul className={styles.List} {...api.getListProps()}>
              {collection.items.map((item) => (
                <li
                  key={item}
                  className={styles.Item}
                  {...api.getItemProps({ item })}
                >
                  <LuSearch className={styles.ItemIcon} aria-hidden />
                  <span
                    className={styles.ItemText}
                    {...api.getItemTextProps({ item })}
                  >
                    <Completion text={item} query={value} />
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

// The typed part stays plain and the completion is bold
function Completion(props: { text: string; query: string }) {
  const { text, query } = props
  const index = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1
  if (index === -1) return <>{text}</>
  const end = index + query.length
  return (
    <>
      {index > 0 && <b>{text.slice(0, index)}</b>}
      {text.slice(index, end)}
      <b>{text.slice(end)}</b>
    </>
  )
}

const suggestions = [
  "react hooks",
  "react server components",
  "react router",
  "react testing library",
  "css grid",
  "css container queries",
  "css nesting",
  "typescript generics",
  "typescript satisfies",
  "accessibility checklist",
  "aria live regions",
  "focus management",
  "keyboard navigation",
  "form validation",
  "state machines",
  "server actions",
  "web components",
  "view transitions",
]

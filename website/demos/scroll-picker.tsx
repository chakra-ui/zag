import { normalizeProps, useMachine } from "@zag-js/react"
import * as scrollPicker from "@zag-js/scroll-picker"
import { useId } from "react"
import styles from "../styles/machines/scroll-picker.module.css"

const frameworks = scrollPicker.collection({
  items: [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "svelte", label: "Svelte" },
    { value: "solid", label: "Solid" },
    { value: "angular", label: "Angular", disabled: true },
    { value: "preact", label: "Preact" },
    { value: "lit", label: "Lit" },
  ],
  isItemDisabled: (item) => !!item.disabled,
})

interface ScrollPickerProps extends Omit<
  scrollPicker.Props,
  "id" | "collection"
> {}

export function ScrollPicker(props: ScrollPickerProps) {
  const service = useMachine(scrollPicker.machine, {
    id: useId(),
    collection: frameworks,
    defaultValue: "svelte",
    ...props,
  })

  const api = scrollPicker.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Framework
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        <div className={styles.Viewport} {...api.getViewportProps()}>
          {api.collection.items.map((item) => (
            <div
              key={item.value}
              className={styles.Item}
              {...api.getItemProps({ item })}
            >
              <span>{item.label}</span>
            </div>
          ))}
        </div>
        <div className={styles.Indicator} {...api.getIndicatorProps()} />
      </div>
    </div>
  )
}

import { normalizeProps, useMachine } from "@zag-js/react"
import * as wheelPicker from "@zag-js/wheel-picker"
import { useId } from "react"
import styles from "../styles/machines/wheel-picker.module.css"

const frameworks = wheelPicker.collection({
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

interface WheelPickerProps extends Omit<
  wheelPicker.Props,
  "id" | "collection"
> {}

export function WheelPicker(props: WheelPickerProps) {
  const service = useMachine(wheelPicker.machine, {
    id: useId(),
    collection: frameworks,
    defaultValue: "svelte",
    ...props,
  })

  const api = wheelPicker.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Framework
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        <div className={styles.Viewport} {...api.getViewportProps()}>
          <div {...api.getItemGroupProps()}>
            {api.items.map((row) => (
              <div
                key={row.index}
                className={styles.Item}
                {...api.getItemProps(row)}
              >
                {row.item.label}
              </div>
            ))}
          </div>
        </div>
        <div className={styles.Highlight} {...api.getHighlightProps()} />
      </div>
    </div>
  )
}

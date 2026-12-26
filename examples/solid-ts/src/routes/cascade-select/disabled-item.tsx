import * as cascadeSelect from "@zag-js/cascade-select"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { Index, createMemo, createSignal, createUniqueId } from "solid-js"
import { Portal } from "solid-js/web"

const rootNode = {
  label: "World",
  value: "world",
  children: [
    {
      label: "Africa",
      value: "africa",
      children: [
        { label: "Kenya", value: "kenya" },
        { label: "Ghana", value: "ghana" },
      ],
    },
    { label: "Asia", value: "asia", children: [{ label: "Japan", value: "japan" }] },
  ],
}

export default function Page() {
  // Ghana is unavailable from the start, Kenya becomes unavailable while it's highlighted
  const [unavailable, setUnavailable] = createSignal(["ghana"])

  const collection = createMemo(() => {
    const values = unavailable()
    return cascadeSelect.collection({ rootNode, isNodeDisabled: (node) => values.includes(node.value) })
  })

  const id = createUniqueId()
  const service = useMachine(cascadeSelect.machine, () => ({
    id,
    collection: collection(),
    defaultValue: [["africa", "ghana"]],
    onHighlightChange({ highlightedValue }: { highlightedValue: string[] }) {
      if (highlightedValue.includes("kenya")) setUnavailable(["ghana", "kenya"])
    },
  }))

  const api = createMemo(() => cascadeSelect.connect(service, normalizeProps))

  const lists = createMemo(() => {
    const root = { indexPath: [] as number[], value: [] as string[], item: collection().rootNode }
    const { highlightedChild, highlightedIndex } = api().getItemState(root)
    if (!highlightedChild) return [root]
    return [root, { indexPath: [highlightedIndex], value: [highlightedChild.value], item: highlightedChild }]
  })

  return (
    <main class="cascade-select">
      <div {...api().getRootProps()}>
        <label {...api().getLabelProps()}>Location</label>
        <div {...api().getControlProps()}>
          <button {...api().getTriggerProps()}>
            <span {...api().getValueTextProps()}>{api().valueAsString || "Select a location"}</span>
            <span {...api().getIndicatorProps()}>▼</span>
          </button>
        </div>
        <Portal>
          <div {...api().getPositionerProps()}>
            <div {...api().getContentProps()}>
              <Index each={lists()}>
                {(list) => (
                  <ul {...api().getListProps(list())}>
                    <Index each={collection().getNodeChildren(list().item)}>
                      {(item, index) => {
                        const itemProps = () => ({
                          indexPath: [...list().indexPath, index],
                          value: [...list().value, item().value],
                          item: item(),
                        })
                        return (
                          <li {...api().getItemProps(itemProps())}>
                            <span {...api().getItemTextProps(itemProps())}>{item().label}</span>
                            <span {...api().getItemIndicatorProps(itemProps())}>✓</span>
                          </li>
                        )
                      }}
                    </Index>
                  </ul>
                )}
              </Index>
            </div>
          </div>
        </Portal>
      </div>
    </main>
  )
}

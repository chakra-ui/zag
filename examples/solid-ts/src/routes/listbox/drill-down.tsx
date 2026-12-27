import * as listbox from "@zag-js/listbox"
import * as popover from "@zag-js/popover"
import { locationData, type LocationNode } from "@zag-js/shared"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/solid"
import { Portal } from "@solidjs/web"
import { ChevronLeftIcon, ChevronRightIcon, ChevronsUpDownIcon } from "lucide-solid"
import { createMemo, createSignal, createUniqueId, For, Show } from "solid-js"
import "@styles/listbox.css"
import "@styles/popover.css"
import "@styles/listbox-drill-down.css"

export default function Page() {
  // The branches the user has opened, and the path of the picked item
  const [path, setPath] = createSignal<LocationNode[]>([])
  const [selected, setSelected] = createSignal<LocationNode[]>([])
  const [highlightedValue, setHighlightedValue] = createSignal<string | null>(null)

  const parent = createMemo(() => path().at(-1))
  const items = createMemo(() => parent()?.children ?? locationData)

  const popoverService = useMachine(popover.machine, {
    id: createUniqueId(),
    initialFocusEl: () => document.querySelector<HTMLElement>("[data-popover-content] [data-listbox-list]"),
    onOpenChange({ open }) {
      if (!open) return
      setPath(selected().slice(0, -1))
      setHighlightedValue(selected().at(-1)?.value ?? locationData[0].value)
    },
  })
  const popoverApi = createMemo(() => popover.connect(popoverService, normalizeProps))

  const goForward = (node: LocationNode) => {
    if (!node.children) return
    setPath([...path(), node])
    setHighlightedValue(node.children[0].value)
  }

  const goBack = () => {
    const current = parent()
    if (!current) return
    setPath(path().slice(0, -1))
    setHighlightedValue(current.value)
  }

  const listboxId = createUniqueId()
  const listboxService = useMachine(listbox.machine as listbox.Machine<LocationNode>, () => ({
    id: listboxId,
    collection: listbox.collection({ items: items() }),
    value: selected().map((node) => node.value),
    highlightedValue: highlightedValue(),
    onHighlightChange: (details) => setHighlightedValue(details.highlightedValue),
    deselectable: true,
    onValueChange({ value }) {
      const node = items().find((item) => value.includes(item.value))
      if (node?.children) return goForward(node)
      // Empty when the user picks the selected item again: keep it and close
      if (node) setSelected([...path(), node])
      popoverApi().setOpen(false)
    },
  }))
  const listboxApi = createMemo(() => listbox.connect(listboxService, normalizeProps))

  const onKeyDown = (event: KeyboardEvent) => {
    const { highlightedItem } = listboxApi()
    if (event.key === "ArrowRight" && highlightedItem) goForward(highlightedItem)
    if (event.key === "ArrowLeft") goBack()
  }

  return (
    <main class="listbox">
      <button {...popoverApi().getTriggerProps()}>
        {selected()
          .map((node) => node.label)
          .join(" / ") || "Select a location"}
        <ChevronsUpDownIcon size={16} />
      </button>

      <Portal>
        <div {...popoverApi().getPositionerProps()}>
          <div class="listbox-drill-down" {...popoverApi().getContentProps()}>
            <div class="listbox-drill-down-header">
              <Show when={parent()}>
                <button
                  type="button"
                  aria-label="Back"
                  onClick={() => {
                    goBack()
                    listboxApi().focus()
                  }}
                >
                  <ChevronLeftIcon size={16} />
                </button>
              </Show>
              <label {...listboxApi().getLabelProps()}>{parent()?.label ?? "Location"}</label>
            </div>

            <div {...listboxApi().getRootProps()}>
              <div {...listboxApi().getContentProps()}>
                <ul {...mergeProps(listboxApi().getListProps(), { onKeyDown })}>
                  <For each={items()}>
                    {(item) => (
                      <li {...listboxApi().getItemProps({ item })}>
                        <span {...listboxApi().getItemTextProps({ item })}>{item.label}</span>
                        <span {...listboxApi().getItemIndicatorProps({ item })}>✓</span>
                        <Show when={item.children}>
                          <ChevronRightIcon size={16} />
                        </Show>
                      </li>
                    )}
                  </For>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Portal>
    </main>
  )
}

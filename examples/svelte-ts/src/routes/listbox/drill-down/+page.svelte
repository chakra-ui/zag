<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import * as listbox from "@zag-js/listbox"
  import * as popover from "@zag-js/popover"
  import { locationData, type LocationNode } from "@zag-js/shared"
  import { mergeProps, normalizeProps, useMachine } from "@zag-js/svelte"
  import { ChevronLeftIcon, ChevronRightIcon, ChevronsUpDownIcon } from "lucide-svelte"
  import "@styles/listbox.css"
  import "@styles/popover.css"
  import "@styles/listbox-drill-down.css"

  // The branches the user has opened, and the path of the picked item
  let path = $state.raw<LocationNode[]>([])
  let selected = $state.raw<LocationNode[]>([])
  let highlightedValue = $state<string | null>(null)

  const parent = $derived(path.at(-1))
  const items = $derived(parent?.children ?? locationData)

  const id = $props.id()
  const popoverService = useMachine(popover.machine, {
    id: `${id}-popover`,
    initialFocusEl: () => document.querySelector<HTMLElement>("[data-popover-content] [data-listbox-list]"),
    onOpenChange({ open }) {
      if (!open) return
      path = selected.slice(0, -1)
      highlightedValue = selected.at(-1)?.value ?? locationData[0].value
    },
  })
  const popoverApi = $derived(popover.connect(popoverService, normalizeProps))

  const goForward = (node: LocationNode) => {
    if (!node.children) return
    path = [...path, node]
    highlightedValue = node.children[0].value
  }

  const goBack = () => {
    if (!parent) return
    highlightedValue = parent.value
    path = path.slice(0, -1)
  }

  const listboxService = useMachine(listbox.machine as listbox.Machine<LocationNode>, () => ({
    id: `${id}-listbox`,
    collection: listbox.collection({ items }),
    value: selected.map((node) => node.value),
    highlightedValue,
    onHighlightChange(details: listbox.HighlightChangeDetails<LocationNode>) {
      highlightedValue = details.highlightedValue
    },
    deselectable: true,
    onValueChange({ value }: listbox.ValueChangeDetails<LocationNode>) {
      const node = items.find((item) => value.includes(item.value))
      if (node?.children) return goForward(node)
      // Empty when the user picks the selected item again: keep it and close
      if (node) selected = [...path, node]
      popoverApi.setOpen(false)
    },
  }))
  const listboxApi = $derived(listbox.connect(listboxService, normalizeProps))

  const onkeydown = (event: KeyboardEvent) => {
    const { highlightedItem } = listboxApi
    if (event.key === "ArrowRight" && highlightedItem) goForward(highlightedItem)
    if (event.key === "ArrowLeft") goBack()
  }
</script>

<main class="listbox">
  <button {...popoverApi.getTriggerProps()}>
    {selected.map((node) => node.label).join(" / ") || "Select a location"}
    <ChevronsUpDownIcon size={16} />
  </button>

  <Portal>
    <div {...popoverApi.getPositionerProps()}>
      <div class="listbox-drill-down" {...popoverApi.getContentProps()}>
        <div class="listbox-drill-down-header">
          {#if parent}
            <button
              type="button"
              aria-label="Back"
              onclick={() => {
                goBack()
                listboxApi.focus()
              }}
            >
              <ChevronLeftIcon size={16} />
            </button>
          {/if}
          <!-- svelte-ignore a11y_label_has_associated_control -->
          <label {...listboxApi.getLabelProps()}>{parent?.label ?? "Location"}</label>
        </div>

        <div {...listboxApi.getRootProps()}>
          <div {...listboxApi.getContentProps()}>
            <ul {...mergeProps(listboxApi.getListProps(), { onkeydown })}>
              {#each items as item (item.value)}
                <li {...listboxApi.getItemProps({ item })}>
                  <span {...listboxApi.getItemTextProps({ item })}>{item.label}</span>
                  <span {...listboxApi.getItemIndicatorProps({ item })}>✓</span>
                  {#if item.children}
                    <ChevronRightIcon size={16} />
                  {/if}
                </li>
              {/each}
            </ul>
          </div>
        </div>
      </div>
    </div>
  </Portal>
</main>

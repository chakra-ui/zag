<script setup lang="ts">
import * as listbox from "@zag-js/listbox"
import * as popover from "@zag-js/popover"
import { locationData, type LocationNode } from "@zag-js/shared"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/vue"
import { ChevronLeftIcon, ChevronRightIcon, ChevronsUpDownIcon } from "lucide-vue-next"
import "@styles/listbox.css"
import "@styles/popover.css"
import "@styles/listbox-drill-down.css"

// The branches the user has opened, and the path of the picked item
const path = ref<LocationNode[]>([])
const selected = ref<LocationNode[]>([])
const highlightedValue = ref<string | null>(null)

const parent = computed(() => path.value.at(-1))
const items = computed(() => parent.value?.children ?? locationData)

const popoverService = useMachine(popover.machine, {
  id: useId(),
  initialFocusEl: () => document.querySelector<HTMLElement>("[data-popover-content] [data-listbox-list]"),
  onOpenChange({ open }) {
    if (!open) return
    path.value = selected.value.slice(0, -1)
    highlightedValue.value = selected.value.at(-1)?.value ?? locationData[0]!.value
  },
})
const popoverApi = computed(() => popover.connect(popoverService, normalizeProps))

const goForward = (node: LocationNode) => {
  if (!node.children) return
  path.value = [...path.value, node]
  highlightedValue.value = node.children[0]!.value
}

const goBack = () => {
  if (!parent.value) return
  highlightedValue.value = parent.value.value
  path.value = path.value.slice(0, -1)
}

const listboxId = useId()
const listboxService = useMachine(
  listbox.machine,
  computed<listbox.Props<LocationNode>>(() => ({
    id: listboxId,
    collection: listbox.collection({ items: items.value }),
    value: selected.value.map((node) => node.value),
    highlightedValue: highlightedValue.value,
    onHighlightChange(details) {
      highlightedValue.value = details.highlightedValue
    },
    deselectable: true,
    onValueChange({ value }) {
      const node = items.value.find((item) => value.includes(item.value))
      if (node?.children) return goForward(node)
      // Empty when the user picks the selected item again: keep it and close
      if (node) selected.value = [...path.value, node]
      popoverApi.value.setOpen(false)
    },
  })),
)
const listboxApi = computed(() => listbox.connect(listboxService, normalizeProps))

const onKeydown = (event: KeyboardEvent) => {
  const { highlightedItem } = listboxApi.value
  if (event.key === "ArrowRight" && highlightedItem) goForward(highlightedItem)
  if (event.key === "ArrowLeft") goBack()
}

const onBackClick = () => {
  goBack()
  listboxApi.value.focus()
}
</script>

<template>
  <main class="listbox">
    <button v-bind="popoverApi.getTriggerProps()">
      {{ selected.map((node) => node.label).join(" / ") || "Select a location" }}
      <ChevronsUpDownIcon :size="16" />
    </button>

    <Teleport to="#teleports">
      <div v-bind="popoverApi.getPositionerProps()">
        <div class="listbox-drill-down" v-bind="popoverApi.getContentProps()">
          <div class="listbox-drill-down-header">
            <button v-if="parent" type="button" aria-label="Back" @click="onBackClick">
              <ChevronLeftIcon :size="16" />
            </button>
            <label v-bind="listboxApi.getLabelProps()">{{ parent?.label ?? "Location" }}</label>
          </div>

          <div v-bind="listboxApi.getRootProps()">
            <div v-bind="listboxApi.getContentProps()">
              <ul v-bind="mergeProps(listboxApi.getListProps() as Record<string, any>, { onKeydown })">
                <li v-for="item in items" :key="item.value" v-bind="listboxApi.getItemProps({ item })">
                  <span v-bind="listboxApi.getItemTextProps({ item })">{{ item.label }}</span>
                  <span v-bind="listboxApi.getItemIndicatorProps({ item })">✓</span>
                  <ChevronRightIcon v-if="item.children" :size="16" />
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </main>
</template>

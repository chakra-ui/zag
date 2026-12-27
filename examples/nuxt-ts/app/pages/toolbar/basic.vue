<script setup lang="ts">
import * as select from "@zag-js/select"
import { toolbarControls, toolbarData } from "@zag-js/shared"
import * as toggleGroup from "@zag-js/toggle-group"
import * as toolbar from "@zag-js/toolbar"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/vue"
import { AlignLeftIcon, AlignRightIcon, ChevronDownIcon } from "lucide-vue-next"
import "@styles/toolbar.css"
import "@styles/toggle-group.css"
import "@styles/select.css"

interface Font {
  label: string
  value: string
}

const fonts: Font[] = [
  { label: "Helvetica", value: "helvetica" },
  { label: "Arial", value: "arial" },
  { label: "Georgia", value: "georgia" },
]

const controls = useControls(toolbarControls)

const service = useMachine(
  toolbar.machine,
  controls.mergeProps<toolbar.Props>({
    id: useId(),
  }),
)
const api = computed(() => toolbar.connect(service, normalizeProps))

const alignmentId = useId()
const alignmentService = useMachine(
  toggleGroup.machine,
  computed(() => ({
    id: alignmentId,
    toolbar: api.value,
    defaultValue: ["left"],
  })),
)
const alignmentApi = computed(() => toggleGroup.connect(alignmentService, normalizeProps))

const fontId = useId()
const fontService = useMachine(
  select.machine as select.Machine<Font>,
  computed(() => ({
    id: fontId,
    collection: select.collection({ items: fonts }),
    disabled: api.value.disabled,
    defaultValue: ["helvetica"],
  })),
)
const fontApi = computed(() => select.connect(fontService, normalizeProps))
</script>

<template>
  <main class="toolbar">
    <div v-bind="api.getRootProps()">
      <div v-bind="alignmentApi.getRootProps()">
        <button
          v-bind="mergeProps(alignmentApi.getItemProps({ value: 'left' }), api.getItemProps({ value: 'left' }))"
          aria-label="Align left"
        >
          <AlignLeftIcon />
        </button>
        <button
          v-bind="mergeProps(alignmentApi.getItemProps({ value: 'right' }), api.getItemProps({ value: 'right' }))"
          aria-label="Align right"
        >
          <AlignRightIcon />
        </button>
      </div>

      <div v-bind="api.getSeparatorProps()" />

      <div v-bind="api.getGroupProps({ value: 'clipboard' })">
        <button v-for="item in toolbarData" :key="item.id" v-bind="api.getItemProps({ value: item.id })">
          {{ item.label }}
        </button>
      </div>

      <div v-bind="api.getSeparatorProps()" />

      <!-- the trigger points aria-labelledby at this, so it has to be rendered even though the toolbar shows no label -->
      <label v-bind="fontApi.getLabelProps()" class="sr-only">Font</label>
      <button v-bind="mergeProps(fontApi.getTriggerProps(), api.getItemProps({ value: 'font' }))">
        <span>{{ fontApi.valueAsString || "Font" }}</span>
        <ChevronDownIcon aria-hidden="true" />
      </button>
      <Teleport to="#teleports">
        <div v-bind="fontApi.getPositionerProps()">
          <div v-bind="fontApi.getContentProps()">
            <ul v-bind="fontApi.getListProps()">
              <li v-for="item in fonts" :key="item.value" v-bind="fontApi.getItemProps({ item })">
                <span v-bind="fontApi.getItemTextProps({ item })">{{ item.label }}</span>
              </li>
            </ul>
          </div>
        </div>
      </Teleport>

      <div v-bind="api.getSeparatorProps()" />

      <a v-bind="api.getLinkProps({ value: 'edited' })" href="https://zagjs.com" target="_blank" rel="noreferrer">
        Edited 51m ago
      </a>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" :context="['focusedValue']" />
    <template #controls>
      <Controls :control="controls" />
    </template>
  </Toolbar>
</template>

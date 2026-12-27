<script setup lang="ts">
import * as numberInput from "@zag-js/number-input"
import * as select from "@zag-js/select"
import * as toggleGroup from "@zag-js/toggle-group"
import * as toolbar from "@zag-js/toolbar"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/vue"
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ChevronDownIcon,
  ItalicIcon,
  MinusIcon,
  PlusIcon,
  UnderlineIcon,
} from "lucide-vue-next"
import "@styles/toolbar.css"
import "@styles/toggle-group.css"
import "@styles/select.css"

interface Font {
  label: string
  value: string
}

const fonts: Font[] = [
  { label: "Sans-serif", value: "sans-serif" },
  { label: "Serif", value: "serif" },
  { label: "Monospace", value: "monospace" },
]

const format = ref<string[]>([])
const align = ref("left")
const font = ref("sans-serif")
const fontSize = ref("16")

const service = useMachine(toolbar.machine, { id: useId() })
const api = computed(() => toolbar.connect(service, normalizeProps))

const fontId = useId()
const fontService = useMachine(
  select.machine as select.Machine<Font>,
  computed(() => ({
    id: fontId,
    collection: select.collection({ items: fonts }),
    disabled: api.value.disabled,
    defaultValue: ["sans-serif"],
    onValueChange(details) {
      if (details.value[0]) font.value = details.value[0]
    },
  })),
)
const fontApi = computed(() => select.connect(fontService, normalizeProps))

const sizeId = useId()
const sizeService = useMachine(
  numberInput.machine,
  computed(() => ({
    id: sizeId,
    disabled: api.value.disabled,
    defaultValue: 16,
    min: 8,
    max: 96,
    onValueChange(details) {
      if (details.value != null) fontSize.value = String(details.value)
    },
  })),
)
const sizeApi = computed(() => numberInput.connect(sizeService, normalizeProps))

const formatId = useId()
const formatService = useMachine(
  toggleGroup.machine,
  computed(() => ({
    id: formatId,
    toolbar: api.value,
    multiple: true,
    defaultValue: [],
    onValueChange(details) {
      format.value = details.value
    },
  })),
)
const formatApi = computed(() => toggleGroup.connect(formatService, normalizeProps))

const alignId = useId()
const alignService = useMachine(
  toggleGroup.machine,
  computed(() => ({
    id: alignId,
    toolbar: api.value,
    defaultValue: ["left"],
    onValueChange(details: toggleGroup.ValueChangeDetails) {
      if (details.value[0]) align.value = details.value[0]
    },
  })),
)
const alignApi = computed(() => toggleGroup.connect(alignService, normalizeProps))
</script>

<template>
  <main class="toolbar">
    <div class="toolbar-editor">
      <div v-bind="api.getRootProps()">
        <button v-bind="mergeProps(fontApi.getTriggerProps(), api.getItemProps({ value: 'font' }))">
          <span>{{ fontApi.valueAsString }}</span>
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

        <div v-bind="sizeApi.getControlProps()">
          <button v-bind="sizeApi.getDecrementTriggerProps()" aria-label="Decrease font size"><MinusIcon /></button>
          <input
            class="toolbar-number-input"
            v-bind="mergeProps(sizeApi.getInputProps(), api.getInputProps({ value: 'font-size' }))"
          />
          <button v-bind="sizeApi.getIncrementTriggerProps()" aria-label="Increase font size"><PlusIcon /></button>
        </div>

        <div v-bind="api.getSeparatorProps()" />

        <div v-bind="formatApi.getRootProps()">
          <button
            v-bind="mergeProps(formatApi.getItemProps({ value: 'bold' }), api.getItemProps({ value: 'bold' }))"
            aria-label="Bold"
          >
            <BoldIcon />
          </button>
          <button
            v-bind="mergeProps(formatApi.getItemProps({ value: 'italic' }), api.getItemProps({ value: 'italic' }))"
            aria-label="Italic"
          >
            <ItalicIcon />
          </button>
          <button
            v-bind="
              mergeProps(formatApi.getItemProps({ value: 'underline' }), api.getItemProps({ value: 'underline' }))
            "
            aria-label="Underline"
          >
            <UnderlineIcon />
          </button>
        </div>

        <div v-bind="api.getSeparatorProps()" />

        <div v-bind="alignApi.getRootProps()">
          <button
            v-bind="mergeProps(alignApi.getItemProps({ value: 'left' }), api.getItemProps({ value: 'left' }))"
            aria-label="Align left"
          >
            <AlignLeftIcon />
          </button>
          <button
            v-bind="mergeProps(alignApi.getItemProps({ value: 'center' }), api.getItemProps({ value: 'center' }))"
            aria-label="Align center"
          >
            <AlignCenterIcon />
          </button>
          <button
            v-bind="mergeProps(alignApi.getItemProps({ value: 'right' }), api.getItemProps({ value: 'right' }))"
            aria-label="Align right"
          >
            <AlignRightIcon />
          </button>
        </div>
      </div>

      <div
        class="toolbar-editor-preview"
        :style="{
          fontWeight: format.includes('bold') ? 'bold' : 'normal',
          fontStyle: format.includes('italic') ? 'italic' : 'normal',
          textDecoration: format.includes('underline') ? 'underline' : 'none',
          textAlign: align as 'left' | 'center' | 'right',
          fontFamily: font,
          fontSize: `${fontSize}px`,
        }"
      >
        The quick brown fox jumps over the lazy dog.
      </div>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>

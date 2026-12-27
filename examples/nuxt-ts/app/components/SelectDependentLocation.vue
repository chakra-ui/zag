<script setup lang="ts">
import * as select from "@zag-js/select"
import type { LocationNode } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { ChevronsUpDownIcon } from "lucide-vue-next"

const props = defineProps<{
  label: string
  name: string
  items: LocationNode[]
  value: string | null
}>()

const emit = defineEmits<{ valueChange: [value: string | null] }>()

const id = useId()
const service = useMachine(
  select.machine,
  computed<select.Props<LocationNode>>(() => ({
    id,
    collection: select.collection({ items: props.items }),
    name: props.name,
    disabled: props.items.length === 0,
    value: props.value ? [props.value] : [],
    onValueChange: (details) => emit("valueChange", details.value[0] ?? null),
  })),
)

const api = computed(() => select.connect(service, normalizeProps))
</script>

<template>
  <div v-bind="api.getRootProps()">
    <label v-bind="api.getLabelProps()">{{ label }}</label>
    <div v-bind="api.getControlProps()">
      <button type="button" v-bind="api.getTriggerProps()">
        <span>{{ api.valueAsString || "Select option" }}</span>
        <span v-bind="api.getIndicatorProps()">
          <ChevronsUpDownIcon />
        </span>
      </button>
    </div>

    <select v-bind="api.getHiddenSelectProps()">
      <option v-if="api.empty" value="" />
      <option v-for="item in items" :key="item.value" :value="item.value">{{ item.label }}</option>
    </select>

    <Teleport to="#teleports">
      <div v-bind="api.getPositionerProps()">
        <div v-bind="api.getContentProps()">
          <div v-bind="api.getListProps()">
            <div v-for="item in items" :key="item.value" v-bind="api.getItemProps({ item })">
              <span v-bind="api.getItemTextProps({ item })">{{ item.label }}</span>
              <span v-bind="api.getItemIndicatorProps({ item })">✓</span>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

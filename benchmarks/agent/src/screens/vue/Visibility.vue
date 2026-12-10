<script setup lang="ts">
import * as select from "@zag-js/select"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { computed, useId } from "vue"
import { visibilities } from "../../settings"

const props = defineProps<{ value: string }>()
const emit = defineEmits<{ change: [value: string] }>()

const id = useId()
const collection = select.collection({ items: visibilities })
const service = useMachine(
  select.machine,
  computed(() => ({
    id,
    collection,
    value: [props.value],
    onValueChange: (details: select.ValueChangeDetails) => emit("change", details.value[0]),
  })),
)
const api = computed(() => select.connect(service, normalizeProps))
</script>

<template>
  <div v-bind="api.getRootProps()" class="field">
    <label v-bind="api.getLabelProps()">Visibility</label>
    <div v-bind="api.getControlProps()">
      <button v-bind="api.getTriggerProps()" class="trigger">{{ api.valueAsString }}</button>
    </div>
    <Teleport to="body">
      <div v-bind="api.getPositionerProps()">
        <ul v-bind="api.getContentProps()" class="popup">
          <li v-for="item in collection.items" :key="item.value" v-bind="api.getItemProps({ item })" class="item">
            <span v-bind="api.getItemTextProps({ item })">{{ item.label }}</span>
          </li>
        </ul>
      </div>
    </Teleport>
    <select v-bind="api.getHiddenSelectProps()" />
  </div>
</template>

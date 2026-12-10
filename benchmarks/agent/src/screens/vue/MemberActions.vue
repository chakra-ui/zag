<script setup lang="ts">
import * as menu from "@zag-js/menu"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { computed, useId } from "vue"
import type { Member } from "../../settings"

const props = defineProps<{ member: Member }>()
const emit = defineEmits<{ toggleRole: []; remove: [] }>()

const service = useMachine(menu.machine, {
  id: useId(),
  onSelect: (details) => (details.value === "remove" ? emit("remove") : emit("toggleRole")),
})
const api = computed(() => menu.connect(service, normalizeProps))
</script>

<template>
  <button v-bind="api.getTriggerProps()" class="button" :aria-label="`Actions for ${props.member.name}`">⋯</button>
  <Teleport to="body">
    <div v-bind="api.getPositionerProps()">
      <ul v-bind="api.getContentProps()" class="popup">
        <li v-bind="api.getItemProps({ value: 'role' })" class="item">
          {{ props.member.role === "admin" ? "Make member" : "Make admin" }}
        </li>
        <li v-bind="api.getItemProps({ value: 'remove' })" class="item">Remove</li>
      </ul>
    </div>
  </Teleport>
</template>

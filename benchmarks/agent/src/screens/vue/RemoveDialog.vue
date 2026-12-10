<script setup lang="ts">
import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { computed, useId } from "vue"
import type { Member } from "../../settings"

const props = defineProps<{ member: Member | null }>()
const emit = defineEmits<{ close: []; confirm: [] }>()

const id = useId()
const service = useMachine(
  dialog.machine,
  computed(() => ({
    id,
    role: "alertdialog" as const,
    open: props.member !== null,
    onOpenChange: (details: dialog.OpenChangeDetails) => !details.open && emit("close"),
  })),
)
const api = computed(() => dialog.connect(service, normalizeProps))

function confirm() {
  emit("confirm")
  api.value.setOpen(false)
}
</script>

<template>
  <Teleport to="body">
    <template v-if="api.open">
      <div v-bind="api.getBackdropProps()" class="backdrop" />
      <div v-bind="api.getPositionerProps()">
        <div v-bind="api.getContentProps()" class="dialog">
          <h2 v-bind="api.getTitleProps()">Remove {{ props.member?.name }}?</h2>
          <p v-bind="api.getDescriptionProps()">They lose access to this project right away.</p>
          <div class="row">
            <button v-bind="api.getCloseTriggerProps()" class="button">Cancel</button>
            <button type="button" class="button" @click="confirm">Remove</button>
          </div>
        </div>
      </div>
    </template>
  </Teleport>
</template>

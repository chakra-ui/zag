<script setup lang="ts">
import * as editable from "@zag-js/editable"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/editable.css"

const id = useId()
const text = ref("Hello World")
const editingValue = ref<string | null>(null)

const service = useMachine(
  editable.machine,
  computed<editable.Props>(() => ({
    id,
    getValueText: () => text.value,
    // Save and Cancel keep the edit open until pressed
    onInteractOutside(details) {
      if (details.target instanceof Element && details.target.closest(".editable-actions")) {
        details.preventDefault()
      }
    },
    onCommit: (details) => {
      text.value = details.text
    },
    editingValue: editingValue.value,
    onEditingValueChange(details) {
      editingValue.value = details.editingValue
    },
  })),
)

const api = computed(() => editable.connect(service, normalizeProps))
</script>

<template>
  <main class="editable">
    <div>
      <div>
        <input data-testid="input" v-bind="api.getInputProps()" />
        <span data-testid="preview" v-bind="api.getPreviewProps()">{{ text }}</span>
      </div>
      <div class="editable-actions">
        <button v-if="!api.editing" data-testid="edit-button" type="button" @click="api.edit()">Edit</button>
        <template v-else>
          <button data-testid="save-button" type="button" @click="api.commit()">Save</button>
          <button data-testid="cancel-button" type="button" @click="api.cancel()">Cancel</button>
        </template>
      </div>
    </div>
  </main>
</template>

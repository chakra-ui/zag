<script setup lang="ts">
import * as editable from "@zag-js/editable"
import { editableControls } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/editable.css"

const controls = useControls(editableControls)
const text = ref("Hello World")

const service = useMachine(
  editable.machine,
  controls.mergeProps<editable.Props>({
    id: useId(),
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
  }),
)

const api = computed(() => editable.connect(service, normalizeProps))
</script>

<template>
  <main class="editable">
    <div>
      <div>
        <input data-testid="input" v-bind="api.getInputProps()" aria-label="Display name" />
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

  <Toolbar>
    <StateVisualizer :state="service" />
    <template #controls>
      <Controls :control="controls" />
    </template>
  </Toolbar>
</template>

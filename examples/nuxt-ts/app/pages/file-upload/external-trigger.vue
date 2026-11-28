<script setup lang="ts">
import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { XIcon } from "lucide-vue-next"
import "@styles/file-upload.css"

const sample = () => new File(["hello"], "sample.txt", { type: "text/plain" })

const service = useMachine(fileUpload.machine, { id: useId(), multiple: true })
const api = computed(() => fileUpload.connect(service, normalizeProps))
</script>

<template>
  <main class="file-upload">
    <div class="hstack">
      <button @click="api.openFilePicker()">Open picker</button>
      <button @click="api.addFiles([sample()])">Add sample</button>
      <button @click="api.clearFiles()">Clear</button>
      <button @click="api.focus()">Focus</button>
    </div>

    <div v-bind="api.getRootProps()">
      <input data-testid="input" v-bind="api.getHiddenInputProps()" />
      <button v-bind="api.getTriggerProps()">Choose Files</button>

      <ul v-bind="api.getItemGroupProps()">
        <li v-for="file in api.acceptedFiles" :key="file.name" v-bind="api.getItemProps({ file })">
          <span v-bind="api.getItemNameProps({ file })">{{ file.name }}</span>
          <button v-bind="api.getItemRemoveTriggerProps({ file })" data-variant="ghost" data-size="sm">
            <XIcon class="size-4" />
          </button>
        </li>
      </ul>
    </div>
  </main>
</template>

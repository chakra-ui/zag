<script setup lang="ts">
import * as field from "@zag-js/field"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/field.css"

const TAKEN_USERNAMES = ["admin"]

const VISIBILITY_NOTES = {
  public: "Shown on your public profile.",
  private: "Only you can see this.",
}

type Visibility = keyof typeof VISIBILITY_NOTES

const visibility = ref<Visibility>("public")
const showNote = ref(true)

const service = useMachine(field.machine, {
  id: useId(),
  required: true,
  validationMode: "onChange",
  validate({ value }) {
    if (TAKEN_USERNAMES.includes(value)) return "This username is taken."
  },
})

const api = computed(() => field.connect(service, normalizeProps))
</script>

<template>
  <main class="field-page">
    <h1>Field — Helper Text</h1>
    <div class="options">
      <label>
        Visibility
        <select v-model="visibility">
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>
      </label>
      <label> <input v-model="showNote" type="checkbox" /> Show visibility note </label>
    </div>
    <form @submit.prevent>
      <div v-bind="api.getRootProps()">
        <label v-bind="api.getLabelProps()">Username</label>
        <input v-bind="api.getInputProps()" minlength="3" placeholder="admin is taken" />
        <span v-bind="api.getHelperTextProps()">Use at least 3 characters.</span>
        <span v-if="showNote" v-bind="api.getHelperTextProps({ value: visibility })">
          {{ VISIBILITY_NOTES[visibility] }}
        </span>
        <span v-if="api.valid" v-bind="api.getHelperTextProps({ value: 'success' })">Username is available.</span>
        <span v-bind="api.getErrorTextProps()">{{ api.errors[0] }}</span>
      </div>
      <div class="actions">
        <button type="submit">Submit</button>
        <button type="reset">Reset</button>
      </div>
    </form>
  </main>

  <Toolbar viz>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>

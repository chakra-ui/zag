<script setup lang="ts">
import type { CheckedState } from "@zag-js/checkbox"
import { serializeForm } from "@zag-js/dom-query/form"
import "@styles/checkbox.css"

// Required by the workspace: unchecking is refused
const usage = true
// Answers every change with "indeterminate", like a select-all whose items can't all be selected
const all = ref<CheckedState>(false)
const output = ref<string | null>(null)

function onSubmit(e: Event) {
  const params = new URLSearchParams(serializeForm(e.currentTarget as HTMLFormElement) as Record<string, string>)
  output.value = params.toString() || "(no fields sent)"
}
</script>

<template>
  <main class="checkbox">
    <form class="vstack gap-4" @submit.prevent="onSubmit">
      <CheckboxItem
        name="usage"
        label="Share usage data"
        description="Required by your workspace: the parent refuses to uncheck it."
        :checked="usage"
        @checked-change="() => {}"
      />
      <CheckboxItem
        name="all"
        label="Select all files"
        description="One file is locked: the parent answers with indeterminate."
        :checked="all"
        @checked-change="() => (all = 'indeterminate')"
      />
      <div class="hstack">
        <button type="submit">Submit</button>
        <span class="checkbox-description">usage: {{ String(usage) }}, all: {{ String(all) }}</span>
      </div>
      <pre v-if="output" class="output" data-testid="form-output">{{ output }}</pre>
    </form>
  </main>
</template>

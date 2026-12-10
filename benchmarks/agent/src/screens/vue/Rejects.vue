<script setup lang="ts">
import { ref } from "vue"
import ControlledCheckbox from "./ControlledCheckbox.vue"
import ControlledSwitch from "./ControlledSwitch.vue"

// Takes true and refuses false
const onlyOn = ref(false)
// Answers any change with "indeterminate"
const coerced = ref<boolean | "indeterminate">(false)
</script>

<template>
  <main class="screen">
    <h1>Refused changes</h1>
    <!-- Refuses every change: checked never moves -->
    <ControlledSwitch label="Always off" :checked="false" @request="() => {}" />
    <ControlledSwitch label="Only on" :checked="onlyOn" @request="(next) => next && (onlyOn = true)" />
    <ControlledCheckbox label="Coerced" :checked="coerced" @request="() => (coerced = 'indeterminate')" />
  </main>
</template>

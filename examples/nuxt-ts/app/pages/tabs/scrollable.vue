<script setup lang="ts">
import * as tabs from "@zag-js/tabs"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/tabs.css"

const items = [
  "Overview",
  "Activity",
  "Members",
  "Projects",
  "Billing",
  "Usage",
  "Integrations",
  "Security",
  "Notifications",
  "Webhooks",
  "Audit log",
  "Settings",
]

const service = useMachine(tabs.machine, {
  id: useId(),
  defaultValue: "Settings",
})

const api = computed(() => tabs.connect(service, normalizeProps))
</script>

<template>
  <main class="tabs">
    <div v-bind="api.getRootProps()">
      <div v-bind="api.getIndicatorProps()" />
      <div data-scrollable="" v-bind="api.getListProps()">
        <button v-for="item in items" v-bind="api.getTriggerProps({ value: item })" :key="item">
          {{ item }}
        </button>
      </div>

      <div v-for="item in items" v-bind="api.getContentProps({ value: item })" :key="item">
        <p>{{ item }} panel</p>
      </div>
    </div>

    <div class="tabs-actions">
      <button @click="api.setValue('Overview')">Select Overview</button>
      <button @click="api.setValue('Settings')">Select Settings</button>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>

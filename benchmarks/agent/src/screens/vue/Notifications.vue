<script setup lang="ts">
import * as accordion from "@zag-js/accordion"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { computed, useId } from "vue"
import { channels, keepPanels, type Settings } from "../../settings"
import NotificationSwitch from "./NotificationSwitch.vue"

const props = defineProps<{ settings: Settings }>()
const emit = defineEmits<{ change: [channel: "email" | "slack", value: string, on: boolean] }>()

const service = useMachine(accordion.machine, { id: useId(), collapsible: true })
const api = computed(() => accordion.connect(service, normalizeProps))
</script>

<template>
  <div v-bind="api.getRootProps()">
    <div v-for="channel in channels" :key="channel.value" v-bind="api.getItemProps({ value: channel.value })">
      <button v-bind="api.getItemTriggerProps({ value: channel.value })" class="button">{{ channel.label }}</button>
      <div
        v-if="keepPanels || api.value.includes(channel.value)"
        v-bind="api.getItemContentProps({ value: channel.value })"
        class="screen"
      >
        <NotificationSwitch
          v-for="item in channel.notifications"
          :key="item.value"
          :label="item.label"
          :checked="props.settings[channel.value][item.value]"
          @change="(on) => emit('change', channel.value, item.value, on)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import * as tooltip from "@zag-js/tooltip"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/tooltip.css"

const rowService = useMachine(tooltip.machine, { id: useId() })
const downloadService = useMachine(tooltip.machine, { id: useId() })

const row = computed(() => tooltip.connect(rowService, normalizeProps))
const download = computed(() => tooltip.connect(downloadService, normalizeProps))
</script>

<template>
  <main class="tooltip">
    <div class="root">
      <div
        role="group"
        aria-label="Report.pdf"
        tabindex="0"
        style="width: 320px; padding: 12px; display: flex; justify-content: space-between"
        v-bind="row.getTriggerProps()"
      >
        Report.pdf
        <button v-bind="download.getTriggerProps()">Download</button>
        <Teleport v-if="download.open" to="#teleports">
          <div v-bind="download.getPositionerProps()">
            <div class="tooltip-content" v-bind="download.getContentProps()">Save a copy</div>
          </div>
        </Teleport>
      </div>
      <button>Share</button>
      <Teleport v-if="row.open" to="#teleports">
        <div v-bind="row.getPositionerProps()">
          <div class="tooltip-content" v-bind="row.getContentProps()">Edited yesterday</div>
        </div>
      </Teleport>
    </div>
  </main>
</template>

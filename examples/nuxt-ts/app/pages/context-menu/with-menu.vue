<script setup lang="ts">
import * as menu from "@zag-js/menu"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/menu.css"

const menuService = useMachine(menu.machine, { id: useId() })
const contextService = useMachine(menu.machine, { id: useId() })

const menuApi = computed(() => menu.connect(menuService, normalizeProps))
const contextApi = computed(() => menu.connect(contextService, normalizeProps))
</script>

<template>
  <main class="context-menu">
    <button v-bind="menuApi.getTriggerProps()">Actions</button>
    <Teleport to="#teleports">
      <div v-bind="menuApi.getPositionerProps()">
        <div v-bind="menuApi.getContentProps()">
          <ul v-bind="menuApi.getListProps()">
            <li v-bind="menuApi.getItemProps({ value: 'edit' })">Edit</li>
            <li v-bind="menuApi.getItemProps({ value: 'delete' })">Delete</li>
          </ul>
        </div>
      </div>
    </Teleport>

    <div v-bind="contextApi.getContextTriggerProps()">Right Click here</div>
    <Teleport to="#teleports">
      <div v-bind="contextApi.getPositionerProps()">
        <div v-bind="contextApi.getContentProps()">
          <ul v-bind="contextApi.getListProps()">
            <li v-bind="contextApi.getItemProps({ value: 'copy' })">Copy</li>
            <li v-bind="contextApi.getItemProps({ value: 'paste' })">Paste</li>
          </ul>
        </div>
      </div>
    </Teleport>
  </main>

  <Toolbar>
    <StateVisualizer :state="contextService" />
  </Toolbar>
</template>

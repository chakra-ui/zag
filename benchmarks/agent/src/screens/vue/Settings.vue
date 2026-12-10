<script setup lang="ts">
import * as tabs from "@zag-js/tabs"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { computed, ref, useId } from "vue"
import { initialSettings, keepPanels, type Member, save, type Settings } from "../../settings"
import MemberActions from "./MemberActions.vue"
import Notifications from "./Notifications.vue"
import RemoveDialog from "./RemoveDialog.vue"
import Visibility from "./Visibility.vue"

const settings = ref<Settings>(initialSettings())
const removing = ref<Member | null>(null)

const update = (patch: Partial<Settings>) => (settings.value = { ...settings.value, ...patch })

function toggleRole(id: string) {
  update({
    members: settings.value.members.map((member) =>
      member.id === id ? { ...member, role: member.role === "admin" ? "member" : "admin" } : member,
    ),
  })
}

function setNotification(channel: "email" | "slack", value: string, on: boolean) {
  update({ [channel]: { ...settings.value[channel], [value]: on } })
}

function removeMember() {
  update({ members: settings.value.members.filter((member) => member.id !== removing.value?.id) })
}

const tabsService = useMachine(tabs.machine, { id: useId(), defaultValue: "general" })
const tabsApi = computed(() => tabs.connect(tabsService, normalizeProps))
const nameId = useId()
</script>

<template>
  <main class="screen">
    <h1>Project settings</h1>
    <div v-bind="tabsApi.getRootProps()">
      <div v-bind="tabsApi.getListProps()" class="row" aria-label="Settings">
        <button v-bind="tabsApi.getTriggerProps({ value: 'general' })">General</button>
        <button v-bind="tabsApi.getTriggerProps({ value: 'members' })">Members</button>
        <button v-bind="tabsApi.getTriggerProps({ value: 'notifications' })">Notifications</button>
      </div>

      <div
        v-if="keepPanels || tabsApi.value === 'general'"
        v-bind="tabsApi.getContentProps({ value: 'general' })"
        class="screen"
      >
        <div class="field">
          <label :for="nameId">Project name</label>
          <input
            :id="nameId"
            :value="settings.name"
            @input="(event) => update({ name: (event.target as HTMLInputElement).value })"
          />
        </div>
        <Visibility :value="settings.visibility" @change="(visibility) => update({ visibility })" />
      </div>

      <div v-if="keepPanels || tabsApi.value === 'members'" v-bind="tabsApi.getContentProps({ value: 'members' })">
        <ul class="members">
          <li v-for="member in settings.members" :key="member.id" class="row">
            <span class="name">{{ member.name }}</span>
            <span>{{ member.role === "admin" ? "Admin" : "Member" }}</span>
            <MemberActions :member="member" @toggle-role="toggleRole(member.id)" @remove="removing = member" />
          </li>
        </ul>
      </div>

      <div
        v-if="keepPanels || tabsApi.value === 'notifications'"
        v-bind="tabsApi.getContentProps({ value: 'notifications' })"
      >
        <Notifications :settings="settings" @change="setNotification" />
      </div>
    </div>

    <RemoveDialog :member="removing" @close="removing = null" @confirm="removeMember" />

    <button type="button" class="button" @click="save(settings)">Save settings</button>
  </main>
</template>

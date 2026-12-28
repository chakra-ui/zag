<script lang="ts" setup>
import * as toast from "@zag-js/toast"
import { normalizeProps, useMachine } from "@zag-js/vue"
import ToastItem from "../../components/ToastItem.vue"

const startToaster = toast.createStore({ placement: "bottom-start", duration: Infinity })
const endToaster = toast.createStore({ placement: "bottom-end", duration: Infinity })

const dir = ref<"ltr" | "rtl">("rtl")
const message = { title: "تم الحفظ", description: "تم حفظ التغييرات بنجاح" }

const startId = useId()
const startService = useMachine(
  toast.group.machine,
  computed(() => ({ id: startId, store: startToaster, dir: dir.value })),
)
const startApi = computed(() => toast.group.connect(startService, normalizeProps))

const endId = useId()
const endService = useMachine(
  toast.group.machine,
  computed(() => ({ id: endId, store: endToaster, dir: dir.value })),
)
const endApi = computed(() => toast.group.connect(endService, normalizeProps))
</script>

<template>
  <main :dir="dir">
    <label>
      <input
        type="checkbox"
        :checked="dir === 'rtl'"
        @change="dir = ($event.target as HTMLInputElement).checked ? 'rtl' : 'ltr'"
      />
      RTL
    </label>
    <div style="display: flex; gap: 8px">
      <button @click="startToaster.create(message)">Show at start</button>
      <button @click="endToaster.create(message)">Show at end</button>
    </div>
    <Teleport to="#teleports">
      <div v-bind="startApi.getGroupProps()">
        <ToastItem
          v-for="(actor, index) in startApi.getToasts()"
          :key="actor.id"
          :actor="actor"
          :index="index"
          :parent="startService"
        />
      </div>
    </Teleport>
    <Teleport to="#teleports">
      <div v-bind="endApi.getGroupProps()">
        <ToastItem
          v-for="(actor, index) in endApi.getToasts()"
          :key="actor.id"
          :actor="actor"
          :index="index"
          :parent="endService"
        />
      </div>
    </Teleport>
  </main>
</template>

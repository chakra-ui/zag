<script setup lang="ts">
import * as gridlist from "@zag-js/gridlist"
import { gridListData } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/gridlist.css"

type Mailbox = (typeof gridListData)[number]

const mailboxes = ref(gridListData)
const query = ref("")

const collection = computed(() =>
  gridlist.collection<Mailbox>({
    items: mailboxes.value.filter((item) => item.name.toLowerCase().includes(query.value.toLowerCase())),
    itemToValue: (item) => item.id,
    itemToString: (item) => item.name,
    isItemDisabled: (item) => item.id === "DRAFTS",
  }),
)

const id = useId()
const service = useMachine(
  gridlist.machine as gridlist.Machine<Mailbox>,
  computed(() => ({
    id,
    collection: collection.value,
  })),
)

const api = computed(() => gridlist.connect(service, normalizeProps))

function remove(id: string) {
  mailboxes.value = mailboxes.value.filter((mailbox) => mailbox.id !== id)
}
</script>

<template>
  <main>
    <div class="gridlist">
      <input v-model="query" aria-label="Filter mailboxes" placeholder="Filter mailboxes" />
      <div v-bind="api.getRootProps()">
        <label v-bind="api.getLabelProps()">Mailboxes</label>
        <div v-bind="api.getContentProps()">
          <div v-for="item in collection.items" :key="item.id" v-bind="api.getItemProps({ item })">
            <div v-bind="api.getCellProps()">
              <div class="gridlist-item-body">
                <span v-bind="api.getItemTextProps({ item })" class="gridlist-item-title">{{ item.name }}</span>
              </div>
              <div class="gridlist-actions">
                <button type="button" @click="remove(item.id)">Delete</button>
              </div>
            </div>
          </div>
          <div v-bind="api.getEmptyProps()">No mailboxes</div>
        </div>
      </div>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" :context="['focusedValue', 'value']" />
  </Toolbar>
</template>

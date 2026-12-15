<script setup lang="ts">
import * as query from "@zag-js/query-input"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { XIcon } from "lucide-vue-next"
import "@styles/query-input.css"

const grammar = query.grammar({
  filters: {
    is: { type: "enum", values: ["open", "closed", "merged", "draft"], description: "Filter by state" },
    author: { type: "text", values: ["ada", "grace", "linus"], description: "Filter by author" },
  },
})

const items = shallowRef<query.Suggestion[]>([])
const value = ref("")

const collection = computed(() => query.collection({ items: items.value }))

const id = useId()

const service = useMachine(
  query.machine as query.Machine<query.Suggestion>,
  computed(() => ({
    id,
    placeholder: "Filter issues",
    tokenize: grammar.tokenize,
    collection: collection.value,
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context) {
      items.value = grammar.getSuggestions(context)
    },
    value: value.value,
    onValueChange(details) {
      value.value = details.value
    },
  })),
)

const api = computed(() => query.connect(service, normalizeProps))
</script>

<template>
  <main class="query-input">
    <div class="hstack">
      <button @click="value = ''">Reset</button>
      <button @click="value = 'is:open'">Set to is:open</button>
    </div>
    <div v-bind="api.getRootProps()">
      <label v-bind="api.getLabelProps()">Search issues</label>
      <div v-bind="api.getControlProps()">
        <div v-bind="api.getHighlightProps()">
          <span v-for="token in api.tokens" :key="token.start" v-bind="api.getTokenProps({ token })">{{
            token.value
          }}</span>
        </div>
        <input v-bind="api.getInputProps()" />
        <button v-bind="api.getClearTriggerProps()">
          <XIcon />
        </button>
      </div>
      <div v-bind="api.getPositionerProps()">
        <div v-bind="api.getContentProps()">
          <div v-bind="api.getListProps()">
            <div v-for="item in api.collection.items" :key="item.value" v-bind="api.getItemProps({ item })">
              <span v-bind="api.getItemTextProps({ item })">{{ item.label }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <output>value: {{ JSON.stringify(value) }}</output>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>

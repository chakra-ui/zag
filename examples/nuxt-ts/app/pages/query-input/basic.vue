<script setup lang="ts">
import * as queryInput from "@zag-js/query-input"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { XIcon } from "lucide-vue-next"
import "@styles/query-input.css"

const groupLabels: Record<string, string> = {
  key: "Filters",
  value: "Values",
  operator: "Comparisons",
  logical: "Combine",
}

const grammar = queryInput.createGrammar({
  filters: {
    is: { type: "enum", values: ["open", "closed", "merged", "draft"], description: "Filter by state" },
    author: { type: "text", values: ["ada", "grace", "linus"], description: "Filter by author" },
    label: { type: "text", values: ["bug", "docs", "a11y"], repeatable: true, description: "Filter by label" },
    comments: { type: "number", description: "Filter by comment count" },
    created: { type: "date", description: "Filter by creation date" },
    draft: { type: "boolean", description: "Only drafts" },
  },
  logicalOperators: ["AND", "OR"],
})

const items = shallowRef<queryInput.Suggestion[]>([])
const submitted = ref("")

const collection = computed(() => queryInput.collection({ items: items.value, groupBy: (item) => item.type }))

const id = useId()

const service = useMachine(
  queryInput.machine as queryInput.Machine<queryInput.Suggestion>,
  computed(() => ({
    id,
    placeholder: "Filter issues",
    tokenize: grammar.tokenize,
    collection: collection.value,
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context) {
      items.value = grammar.getSuggestions(context)
    },
    onSubmit({ value }) {
      submitted.value = value
    },
  })),
)

const api = computed(() => queryInput.connect(service, normalizeProps))
</script>

<template>
  <main class="query-input">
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
            <div
              v-for="[group, groupItems] in api.collection.group()"
              :key="group"
              v-bind="api.getItemGroupProps({ id: group })"
            >
              <div v-bind="api.getItemGroupLabelProps({ htmlFor: group })">{{ groupLabels[group] ?? group }}</div>
              <div v-for="item in groupItems" :key="item.value" v-bind="api.getItemProps({ item })">
                <span v-bind="api.getItemTextProps({ item })">{{ item.label }}</span>
                <span v-if="item.description" v-bind="api.getItemDescriptionProps({ item })">{{
                  item.description
                }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <output data-testid="submitted">{{ submitted }}</output>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>

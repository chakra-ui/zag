<script setup lang="ts">
import * as query from "@zag-js/query-input"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/query-input.css"

const grammar = query.grammar({
  filters: {
    is: { type: "enum", values: ["open", "closed"], description: "Filter by state" },
    author: { type: "text", values: ["ada", "grace"], description: "Filter by author" },
    draft: { type: "boolean", description: "Unavailable on this plan" },
  },
})

const items = shallowRef<query.Suggestion[]>([])
const submissions = ref<string[]>([])

const collection = computed(() =>
  query.collection({ items: items.value, isItemDisabled: (item) => item.label === "draft" }),
)

const id = useId()

const service = useMachine(
  query.machine as query.Machine<query.Suggestion>,
  computed(() => ({
    id,
    name: "q",
    defaultValue: "bug ",
    placeholder: "Filter issues",
    tokenize: grammar.tokenize,
    collection: collection.value,
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context) {
      items.value = grammar.getSuggestions(context)
    },
  })),
)

const api = computed(() => query.connect(service, normalizeProps))

const onSubmit = (event: Event) => {
  const form = event.currentTarget as HTMLFormElement
  submissions.value.push(String(new FormData(form).get("q")))
}
</script>

<template>
  <main class="query-input">
    <form @submit.prevent="onSubmit">
      <div v-bind="api.getRootProps()">
        <label v-bind="api.getLabelProps()">Search issues</label>
        <div v-bind="api.getControlProps()">
          <div v-bind="api.getHighlightProps()">
            <span v-for="token in api.tokens" :key="token.start" v-bind="api.getTokenProps({ token })">{{
              token.value
            }}</span>
          </div>
          <input v-bind="api.getInputProps()" />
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
      <div class="hstack">
        <button type="submit">Search</button>
        <button type="reset">Reset</button>
      </div>
    </form>
    <output>submitted: {{ JSON.stringify(submissions) }}</output>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
  </Toolbar>
</template>

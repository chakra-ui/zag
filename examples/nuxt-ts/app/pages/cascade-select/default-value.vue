<script setup lang="ts">
import * as cascadeSelect from "@zag-js/cascade-select"
import { cascadeSelectControls, cascadeSelectData } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { serializeForm } from "@zag-js/dom-query/form"
import { ChevronsUpDownIcon, XIcon } from "lucide-vue-next"
import "@styles/cascade-select.css"

interface Node {
  label: string
  value: string
  continents?: Node[]
  countries?: Node[]
  code?: string
  states?: Node[]
}

const collection = cascadeSelect.collection<Node>({
  nodeToValue: (node) => node.value,
  nodeToString: (node) => node.label,
  nodeToChildren: (node) => node.continents ?? node.countries ?? node.states,
  rootNode: cascadeSelectData,
})

const controls = useControls(cascadeSelectControls)

const service = useMachine(
  cascadeSelect.machine,
  controls.mergeProps<cascadeSelect.Props>({
    id: useId(),
    collection,
    name: "location",
    defaultValue: [["north-america", "united-states", "new-york:NY"]],
    onHighlightChange(details) {
      console.log("onHighlightChange", details)
    },
    onValueChange(details) {
      console.log("onChange", details)
    },
    onOpenChange(details) {
      console.log("onOpenChange", details)
    },
  }),
)

const api = computed(() => cascadeSelect.connect(service, normalizeProps))

const onFormChange = (e: Event) => {
  const formData = serializeForm(e.currentTarget as HTMLFormElement)
  console.log(formData)
}
</script>

<template>
  <main class="cascade-select">
    <div v-bind="api.getRootProps()">
      <label v-bind="api.getLabelProps()">Select a location</label>

      <div v-bind="api.getControlProps()">
        <button v-bind="api.getTriggerProps()">
          <span v-bind="api.getValueTextProps()">{{ api.valueAsString || "Select a location" }}</span>
        </button>
        <div class="cascade-select-indicator-group">
          <button v-bind="api.getClearTriggerProps()">
            <XIcon :size="16" />
          </button>
          <span v-bind="api.getIndicatorProps()">
            <ChevronsUpDownIcon />
          </span>
        </div>
      </div>

      <form @change="onFormChange">
        <input v-bind="api.getHiddenInputProps()" />
      </form>

      <Teleport to="#teleports">
        <div v-bind="api.getPositionerProps()">
          <div v-bind="api.getContentProps()">
            <CascadeSelectNode
              :node="collection.rootNode"
              :api="api"
              :collection="collection"
              :index-path="[]"
              :value="[]"
            />
          </div>
        </div>
      </Teleport>
    </div>

    <div style="margin-top: 350px">
      <h3>Highlighted Value:</h3>
      <pre>{{ JSON.stringify(api.highlightedValue, null, 2) }}</pre>
    </div>
    <div style="margin-top: 20px">
      <h3>Selected Value:</h3>
      <pre>{{ JSON.stringify(api.value, null, 2) }}</pre>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" :omit="['collection']" />
    <template #controls>
      <Controls :control="controls" />
    </template>
  </Toolbar>
</template>

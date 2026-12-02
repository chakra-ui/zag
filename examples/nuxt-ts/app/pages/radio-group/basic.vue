<script setup lang="ts">
import * as radio from "@zag-js/radio-group"
import { radioControls, radioData } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/vue"
import { serializeForm } from "@zag-js/dom-query/form"
import "@styles/radio-group.css"

const controls = useControls(radioControls)

const service = useMachine(
  radio.machine,
  controls.mergeProps<radio.Props>({
    id: useId(),
    name: "fruit",
  }),
)

const api = computed(() => radio.connect(service, normalizeProps))
</script>

<template>
  <main class="radio">
    <form
      @change="
        (e) => {
          const result = serializeForm(e.currentTarget as HTMLFormElement)
          console.log(result)
        }
      "
    >
      <fieldset class="vstack gap-5" :disabled="false">
        <div v-bind="api.getRootProps()">
          <h3 v-bind="api.getLabelProps()">Fruits</h3>
          <div v-bind="api.getIndicatorProps()" />

          <label
            v-for="opt in radioData"
            :key="opt.id"
            :data-testid="`radio-${opt.id}`"
            v-bind="api.getItemProps({ value: opt.id })"
          >
            <div :data-testid="`control-${opt.id}`" v-bind="api.getItemControlProps({ value: opt.id })" />
            <span :data-testid="`label-${opt.id}`" v-bind="api.getItemTextProps({ value: opt.id })">
              {{ opt.label }}
            </span>
            <input :data-testid="`input-${opt.id}`" v-bind="api.getItemHiddenInputProps({ value: opt.id })" />
          </label>
        </div>

        <div class="hstack">
          <button type="reset">Reset</button>
          <button type="button" @click="api.clearValue()">Clear</button>
          <button type="button" @click="api.setValue('mango')">Set to Mangoes</button>
          <button type="button" @click="api.focus()">Focus</button>
        </div>
      </fieldset>
    </form>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" />
    <template #controls>
      <Controls :control="controls" />
    </template>
  </Toolbar>
</template>

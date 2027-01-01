<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import { useControls } from "#lib/use-controls.svelte.ts"
  import { CalendarDate } from "@internationalized/date"
  import * as dateInput from "@zag-js/date-input"
  import { serializeForm } from "@zag-js/dom-query/form"
  import { dateInputControls } from "@zag-js/shared"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/date-input.css"

  const controls = useControls(dateInputControls)
  let submitted = $state("-")

  const id = $props.id()
  const service = useMachine(
    dateInput.machine,
    controls.mergeProps<dateInput.Props>({
      id,
      name: "arrival",
      defaultValue: [new CalendarDate(2026, 11, 2)],
    }),
  )

  const api = $derived(dateInput.connect(service, normalizeProps))
</script>

<main class="date-input">
  <form
    class="date-input-form"
    onsubmit={(event) => {
      event.preventDefault()
      submitted = JSON.stringify(serializeForm(event.currentTarget))
    }}
  >
    <div {...api.getRootProps()}>
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label {...api.getLabelProps()}>Arrival date</label>

      <div {...api.getControlProps()}>
        <div {...api.getSegmentGroupProps()}>
          {#each api.getSegments() as segment, i (i)}
            <span {...api.getSegmentProps({ segment })}>
              {segment.text}
            </span>
          {/each}
        </div>
      </div>

      <input {...api.getHiddenInputProps()} />
    </div>
    <button type="submit">Book</button>
    <button type="reset">Reset</button>
  </form>

  <output class="date-output">Submitted: {submitted}</output>
</main>

<Toolbar {controls} viz>
  <StateVisualizer state={service} />
</Toolbar>

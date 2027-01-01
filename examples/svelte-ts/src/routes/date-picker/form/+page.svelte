<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import { useControls } from "#lib/use-controls.svelte.ts"
  import { CalendarDate } from "@internationalized/date"
  import * as datePicker from "@zag-js/date-picker"
  import { serializeForm } from "@zag-js/dom-query/form"
  import { datePickerControls } from "@zag-js/shared"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/date-picker.css"

  const id = $props.id()
  const controls = useControls(datePickerControls)
  let submitted = $state("-")

  const service = useMachine(
    datePicker.machine,
    controls.mergeProps<datePicker.Props>({
      id,
      name: "arrival",
      locale: "en",
      selectionMode: "single",
      inline: true,
      defaultValue: [new CalendarDate(2026, 11, 2)],
    }),
  )

  const api = $derived(datePicker.connect(service, normalizeProps))
</script>

<main class="date-picker">
  <form
    onsubmit={(event) => {
      event.preventDefault()
      submitted = JSON.stringify(serializeForm(event.currentTarget))
    }}
  >
    <div {...api.getRootProps()}>
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label {...api.getLabelProps()}>Arrival date</label>
      <div {...api.getControlProps()}>
        <input {...api.getInputProps()} />
      </div>
      <input {...api.getHiddenInputProps()} />
      <div {...api.getContentProps()}>
        <div {...api.getViewControlProps()}>
          <button type="button" {...api.getPreviousTriggerProps()}>Prev</button>
          <span>{api.visibleRangeText.start}</span>
          <button type="button" {...api.getNextTriggerProps()}>Next</button>
        </div>
        <table {...api.getTableProps({ view: "day" })}>
          <thead {...api.getTableHeaderProps({ view: "day" })}>
            <tr {...api.getTableRowProps({ view: "day" })}>
              {#each api.weekDays as day, i (i)}
                <th scope="col" aria-label={day.long}>{day.narrow}</th>
              {/each}
            </tr>
          </thead>
          <tbody {...api.getTableBodyProps({ view: "day" })}>
            {#each api.weeks as week, i (i)}
              <tr {...api.getTableRowProps({ view: "day" })}>
                {#each week as value, i (i)}
                  <td {...api.getDayTableCellProps({ value })}>
                    <div {...api.getDayTableCellTriggerProps({ value })}>{value.day}</div>
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
    <div style="display: flex; gap: 8px; margin-top: 12px">
      <button type="submit">Book</button>
      <button type="reset">Reset</button>
    </div>
  </form>

  <output class="date-output">Submitted: {submitted}</output>
</main>
<Toolbar viz {controls}>
  <StateVisualizer state={service} omit={["weeks"]} />
</Toolbar>

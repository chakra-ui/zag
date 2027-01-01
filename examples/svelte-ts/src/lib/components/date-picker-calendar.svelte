<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import type * as datePicker from "@zag-js/date-picker"

  const { api }: { api: datePicker.Api } = $props()
</script>

<Portal>
  <div {...api.getPositionerProps()}>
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
</Portal>

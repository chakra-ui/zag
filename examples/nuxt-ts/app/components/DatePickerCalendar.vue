<script setup lang="ts">
import type * as datePicker from "@zag-js/date-picker"

defineProps<{ api: datePicker.Api }>()
</script>

<template>
  <Teleport to="#teleports">
    <div v-bind="api.getPositionerProps()">
      <div v-bind="api.getContentProps()">
        <div v-bind="api.getViewControlProps()">
          <button type="button" v-bind="api.getPreviousTriggerProps()">Prev</button>
          <span>{{ api.visibleRangeText.start }}</span>
          <button type="button" v-bind="api.getNextTriggerProps()">Next</button>
        </div>
        <table v-bind="api.getTableProps({ view: 'day' })">
          <thead v-bind="api.getTableHeaderProps({ view: 'day' })">
            <tr v-bind="api.getTableRowProps({ view: 'day' })">
              <th v-for="(day, i) in api.weekDays" :key="i" scope="col" :aria-label="day.long">{{ day.narrow }}</th>
            </tr>
          </thead>
          <tbody v-bind="api.getTableBodyProps({ view: 'day' })">
            <tr v-for="(week, i) in api.weeks" :key="i" v-bind="api.getTableRowProps({ view: 'day' })">
              <td v-for="(value, i) in week" :key="i" v-bind="api.getDayTableCellProps({ value })">
                <div v-bind="api.getDayTableCellTriggerProps({ value })">{{ value.day }}</div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </Teleport>
</template>

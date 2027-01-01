<script lang="ts">
  import Calendar from "#lib/components/date-picker-calendar.svelte"
  import * as datePicker from "@zag-js/date-picker"
  import { serializeForm } from "@zag-js/dom-query/form"
  import * as field from "@zag-js/field"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/date-picker.css"
  import "@styles/field.css"

  const min = datePicker.parse("2026-11-02")
  const max = datePicker.parse("2026-12-18")
  const id = $props.id()

  const arrivalService = useMachine(datePicker.machine, {
    id: `${id}-arrival`,
    name: "arrival",
    locale: "en-US",
    min,
    max,
    unavailable: { weekday: [0, 6] },
  })
  const arrival = $derived(datePicker.connect(arrivalService, normalizeProps))

  const stayService = useMachine(datePicker.machine, {
    id: `${id}-stay`,
    locale: "en-US",
    selectionMode: "range",
    min,
    max,
  })
  const stay = $derived(datePicker.connect(stayService, normalizeProps))

  const fieldService = useMachine(field.machine, { id: `${id}-field`, validationMode: "onBlur" })
  const fieldApi = $derived(field.connect(fieldService, normalizeProps))

  const dinnerService = useMachine(datePicker.machine, () => ({
    id: `${id}-dinner`,
    name: "dinner",
    locale: "en-US",
    min,
    max,
    field: fieldApi,
  }))
  const dinner = $derived(datePicker.connect(dinnerService, normalizeProps))

  let submitted = $state("-")
</script>

<main class="date-picker">
  <form
    onsubmit={(event) => {
      event.preventDefault()
      submitted = JSON.stringify(serializeForm(event.currentTarget))
    }}
  >
    <div {...arrival.getRootProps()}>
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label {...arrival.getLabelProps()}>Arrival</label>
      <div {...arrival.getControlProps()}>
        <input {...arrival.getInputProps()} aria-describedby="arrival-hint arrival-error" />
        <button type="button" {...arrival.getTriggerProps()}>🗓</button>
      </div>
      <input {...arrival.getHiddenInputProps()} />
      <p id="arrival-hint">Weekdays only, as {arrival.getFormatHint()}</p>
      <p id="arrival-error">{arrival.getInputError()}</p>
      <Calendar api={arrival} />
    </div>

    <div {...stay.getRootProps()}>
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label {...stay.getLabelProps({ index: 0 })}>Check-in</label>
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label {...stay.getLabelProps({ index: 1 })}>Check-out</label>
      <div {...stay.getControlProps()}>
        <input {...stay.getInputProps({ index: 0 })} aria-describedby="check-in-error" />
        <input {...stay.getInputProps({ index: 1 })} aria-describedby="check-out-error" />
        <button type="button" {...stay.getTriggerProps()}>🗓</button>
      </div>
      <input {...stay.getHiddenInputProps({ index: 0, name: "checkIn" })} />
      <input {...stay.getHiddenInputProps({ index: 1, name: "checkOut" })} />
      <p id="check-in-error">{stay.getInputError({ index: 0 })}</p>
      <p id="check-out-error">{stay.getInputError({ index: 1 })}</p>
      <Calendar api={stay} />
    </div>

    <div {...fieldApi.getRootProps()}>
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label {...fieldApi.getLabelProps()}>Dinner</label>
      <div {...dinner.getRootProps()}>
        <div {...dinner.getControlProps()}>
          <input {...dinner.getInputProps()} />
          <button type="button" {...dinner.getTriggerProps()}>🗓</button>
        </div>
        <input {...dinner.getHiddenInputProps()} />
      </div>
      <span {...fieldApi.getHelperTextProps()}>{dinner.getFormatHint()}</span>
      <span {...fieldApi.getErrorTextProps()}>{fieldApi.errors[0]}</span>
      <Calendar api={dinner} />
    </div>

    <button type="submit">Book</button>
    <button type="reset">Reset</button>
  </form>
  <output class="date-output">Submitted: {submitted}</output>
</main>

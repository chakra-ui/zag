<script lang="ts">
  import ControlledCheckbox from "./ControlledCheckbox.svelte"
  import ControlledSwitch from "./ControlledSwitch.svelte"

  // Takes true and refuses false
  let onlyOn = $state(false)
  // Answers any change with "indeterminate"
  let coerced = $state<boolean | "indeterminate">(false)
</script>

<main class="screen">
  <h1>Refused changes</h1>
  <!-- Refuses every change: checked never moves -->
  <ControlledSwitch label="Always off" checked={false} onRequest={() => {}} />
  <ControlledSwitch label="Only on" checked={onlyOn} onRequest={(next) => next && (onlyOn = true)} />
  <ControlledCheckbox label="Coerced" checked={coerced} onRequest={() => (coerced = "indeterminate")} />
</main>

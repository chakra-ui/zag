<script lang="ts">
  import * as checkbox from "@zag-js/checkbox"
  import { normalizeProps, useMachine } from "@zag-js/svelte"

  type Checked = boolean | "indeterminate"

  const { label, checked, onRequest }: { label: string; checked: Checked; onRequest: (checked: Checked) => void } =
    $props()

  const id = $props.id()
  const service = useMachine(checkbox.machine, () => ({
    id,
    checked,
    onCheckedChange: (details: checkbox.CheckedChangeDetails) => onRequest(details.checked),
  }))
  const api = $derived(checkbox.connect(service, normalizeProps))
</script>

<label {...api.getRootProps()} class="choice">
  <input {...api.getHiddenInputProps()} />
  <span {...api.getControlProps()} class="switch"></span>
  <span {...api.getLabelProps()}>{label}</span>
</label>

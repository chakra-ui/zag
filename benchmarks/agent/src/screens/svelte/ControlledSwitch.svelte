<script lang="ts">
  import * as zagSwitch from "@zag-js/switch"
  import { normalizeProps, useMachine } from "@zag-js/svelte"

  const { label, checked, onRequest }: { label: string; checked: boolean; onRequest: (checked: boolean) => void } =
    $props()

  const id = $props.id()
  const service = useMachine(zagSwitch.machine, () => ({
    id,
    checked,
    onCheckedChange: (details: zagSwitch.CheckedChangeDetails) => onRequest(details.checked),
  }))
  const api = $derived(zagSwitch.connect(service, normalizeProps))
</script>

<label {...api.getRootProps()} class="choice">
  <input {...api.getHiddenInputProps()} />
  <span {...api.getControlProps()} class="switch">
    <span {...api.getThumbProps()} class="switch-thumb"></span>
  </span>
  <span {...api.getLabelProps()}>{label}</span>
</label>

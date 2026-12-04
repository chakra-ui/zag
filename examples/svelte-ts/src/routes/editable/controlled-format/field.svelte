<script lang="ts">
  import * as editable from "@zag-js/editable"
  import { normalizeProps, useMachine } from "@zag-js/svelte"

  interface Props {
    name: string
    format: (value: string) => string
  }

  const { name, format }: Props = $props()

  let value = $state("abc")

  const id = $props.id()
  const service = useMachine(editable.machine, () => ({
    id,
    getValueText: () => value,
    onCommit(details) {
      value = format(details.text)
    },
  }))

  const api = $derived(editable.connect(service, normalizeProps))
</script>

<div data-testid={name}>
  <div>
    <input data-testid="input" {...api.getInputProps()} aria-label={name} />
    <span data-testid="preview" {...api.getPreviewProps()}>{value}</span>
  </div>
  <output data-testid="value">{value}</output>
</div>

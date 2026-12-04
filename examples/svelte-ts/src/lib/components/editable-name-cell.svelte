<script lang="ts">
  import * as editable from "@zag-js/editable"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { untrack } from "svelte"

  interface Props {
    row: number
    defaultName: string
    onLog: (entry: string) => void
  }

  const { row, defaultName, onLog }: Props = $props()

  let name = $state(untrack(() => defaultName))

  const id = $props.id()
  const service = useMachine(editable.machine, (): editable.Props => ({
    id,
    getValueText: () => name,
    activationMode: "dblclick",
    onCommit: (details) => {
      onLog(`Renamed ${name} to ${details.text}`)
      name = details.text
    },
    onCancel: () => onLog(`Kept ${name}`),
  }))
  const api = $derived(editable.connect(service, normalizeProps))
</script>

<div>
  <!-- svelte-ignore a11y_label_has_associated_control -->
  <div>
    <input {...api.getInputProps()} aria-label="Name, row {row}" />
    <span {...api.getPreviewProps()}>{name}</span>
  </div>
</div>

<script lang="ts">
  import { useMachine } from "../src"

  let { machine, onReady }: { machine: any; onReady: (service: any) => void } = $props()

  // svelte-ignore state_referenced_locally
  const service = useMachine<any>(machine, () => ({}))

  // svelte-ignore state_referenced_locally
  onReady(service)

  // Runs before the machine starts in `onMount`
  function focus(node: HTMLInputElement) {
    node.focus()
    service.send({ type: "TYPE" })
  }
</script>

<input {@attach focus} onfocus={() => service.send({ type: "FOCUS" })} />

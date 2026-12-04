<script lang="ts">
  import { useMachine } from "../src"

  let { machine, onReady }: { machine: any; onReady: (controls: { setCount: (next: number) => void }) => void } = $props()

  let count = $state(0)
  const doubled = $derived(count * 2)

  // svelte-ignore state_referenced_locally
  useMachine(machine, () => ({ value: doubled }))

  // svelte-ignore state_referenced_locally
  onReady({
    setCount: (next: number) => {
      count = next
    },
  })
</script>

<script lang="ts">
  import { useMachine } from "../src"

  let { machine, onReady }: { machine: any; onReady: (api: any) => void } = $props()

  let count = $state(0)
  const id = $derived(`id-${count}`)
  const value = $derived(count * 2)

  // svelte-ignore state_referenced_locally
  useMachine(machine, () => ({ id, value }))

  // svelte-ignore state_referenced_locally
  onReady({ setCount: (next: number) => (count = next) })
</script>

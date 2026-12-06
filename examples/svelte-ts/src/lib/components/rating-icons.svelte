<script module lang="ts">
  export { Star }

  const STAR =
    "M136.5 0L177.83 86.614L272.977 99.1561L203.374 165.229L220.847 259.594L136.5 213.815L52.1528 259.594L69.6265 165.229L0.0233917 99.1561L95.1699 86.614L136.5 0Z"
</script>

{#snippet Star()}
  <svg viewBox="0 0 273 260" data-part="star">
    <path d={STAR} class="star-track" />
    <path d={STAR} class="star-fill" />
  </svg>
{/snippet}

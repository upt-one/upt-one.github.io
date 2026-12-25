<script>
  import { track } from './telemetry.js'
  export let text = 'Details'
  export let show = false
  // what it opens, for the usage count: { kpi, level }
  export let opens
</script>

<button
  class="btn btn-sm btn-primary"
  on:click={() => {
    show = !show
    if (show) track('drilldown', opens)
  }}>
  {text}
</button>

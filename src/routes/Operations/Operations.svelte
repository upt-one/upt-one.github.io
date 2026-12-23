<script>
  import DriverCountPerDay from './DriverCountPerDay.svelte'
  import RunoutsPerDay from './RunoutsPerDay.svelte'
  import LoadForecast from './LoadForecast.svelte'
  import LoadHistory from './LoadHistory.svelte'
  import AverageLoadsByMonth from './AverageLoadsByMonth.svelte'
  import DriversByFleetByTerminal from './DriversByFleetByTerminal.svelte'
  import Tractors from './Tractors.svelte'
  import LoadsByType from './LoadsByType.svelte'
  import LoadHistoryVsTarget from './LoadHistoryVsTarget.svelte'
  import LoadsByBillToByTerminal from './LoadsByBillToByTerminal.svelte'
  import LoadCharts from './LoadCharts.svelte'
  import MixLoadsChart from './MixLoadsChart.svelte'
  import FirjacLastSevenDays from './FirjacLastSevenDays.svelte'
  import Card from '$lib/Card.svelte'
  import CardError from '$lib/CardError.svelte'
  import { data } from '$lib/data.js'

  // these two read their table while they are created, and a throw there breaks every page that
  // follows. so they are only created when it is there (#141). the others show their own error.
  const missing = (table) => Array.isArray($data.OperationsV1?.[table]) ? '' : `no ${table}`
</script>

<LoadsByBillToByTerminal />
<DriversByFleetByTerminal />
<Tractors />
<LoadsByType />
<AverageLoadsByMonth />
{#if missing('DriverCountPerDayV1')}
  <Card size={12} title={['Driver/Day (Gas+WHI)', 'Scheduled in TMW']} tds={null}>
    <CardError error={missing('DriverCountPerDayV1')} />
  </Card>
{:else}
<DriverCountPerDay />
{/if}
<LoadForecast />
<LoadHistory />
<LoadHistoryVsTarget />
{#if missing('RunoutsPerDayV1')}
  <Card size={12} title={['Low Level Alarms', 'BSTK < 12']} tds={null}>
    <CardError error={missing('RunoutsPerDayV1')} />
  </Card>
{:else}
<RunoutsPerDay />
{/if}
<LoadCharts />
<MixLoadsChart />
<FirjacLastSevenDays />

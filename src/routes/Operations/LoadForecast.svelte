<script>
  import Card from '$lib/Card.svelte'
  import CardError from '$lib/CardError.svelte'
  import CardLoading from '$lib/CardLoading.svelte'
  import { writable } from 'svelte/store'
  const tds = writable(new Date())
  import { data } from '$lib/data.js'
  import card from '$lib/kpis/operations/load-forecast.js'
  import Table from '$lib/Table.svelte'

  const { size, title } = card
  const _getConfig = async (d) => {
    const json = d
    const ds0 = json.OperationsV1
    const retval = await card.compute(d)
    tds.set(ds0.tds) //don't update tds until retval is returned without errors
    return retval
  }
</script>

<Card {size} {title} tds={$tds}>
  {#await _getConfig($data)}
    <CardLoading />
  {:then rows}
    <Table {rows} twist={false} showTotals={true} />
  {:catch error}
    <CardError {error} />
  {/await}
</Card>



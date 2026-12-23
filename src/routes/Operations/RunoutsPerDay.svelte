<script>
  import RunoutsPerDayRow from './RunoutsPerDayRow.svelte'
  import Card from '$lib/Card.svelte'
  import CardError from '$lib/CardError.svelte'
  import CardLoading from '$lib/CardLoading.svelte'
  import { writable } from 'svelte/store'
  const tds = writable(null)
  import { data } from '$lib/data.js'
  import card from '$lib/kpis/operations/low-level-alarms.js'

  const { size, title } = card
  const _getConfig = async (d) => {
    const retval = await card.compute(d)
    tds.set(d.OperationsV1.tds) //don't update tds until retval is returned without errors
    return retval
  }
</script>

<Card {size} {title} tds={$tds}>
  {#await _getConfig($data)}
    <CardLoading />
  {:then rows}
    <div class="table-responsive m-0 mt-2 m-lg-4 p-1">
      <table class="table table-hover table-borderless table-sm align-middle">
        <thead>
          <tr class="text-end table-light">
            <th width="20%" class="text-start">Terminal</th>
            <th width="20%" >Current</th>
            <th width="20%" >Day -1</th>
            <th width="20%" >Day -2</th>
            <th width="20%" >Day -3</th>
          </tr>
        </thead>
        <tbody>
          <!-- the last row is the total -->
          {#each rows as row, i}
            <RunoutsPerDayRow {row} totalrow={i === rows.length - 1} />
          {/each}
        </tbody>
      </table>
    </div>
  {:catch error}
    <CardError {error} />
  {/await}
</Card>

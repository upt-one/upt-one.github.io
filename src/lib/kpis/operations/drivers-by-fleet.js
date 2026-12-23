import { FleetColors } from '../../chart-shared.js'
import { bar, barOptions, barTotal } from '../charts.js'

// the tooltip adds the lease operator (IC) count for the terminal
const footer = (ctx) => [
  `Total: ${barTotal(ctx)}`,
  '',
  `IC Drivers: ${ctx[0].chart.config._config.data.ICDrivers[ctx[0].dataIndex]}`,
]

export default {
  id: 'drivers-by-fleet',
  title: 'Drivers/Fleet by Terminal',
  size: 12,
  total: (chart) => chart.total,
  compute: ({ OperationsV1: { DriversByFleetByTerminalV1: rows, ICDriversByTerminalV1: ic } }) => {
    const terminals = [...new Set(rows.map((x) => x.Terminal))].sort()
    const fleets = [...new Set(rows.map((x) => x.Fleet))].sort()
    const drivers = (terminal, fleet) => rows
      .filter((x) => x.Terminal === terminal && x.Fleet === fleet)
      .reduce((a, b) => a + b.Cnt, 0)
    const datasets = fleets.map((fleet) => ({
      label: fleet,
      backgroundColor: FleetColors[fleet],
      data: terminals.map((terminal) => drivers(terminal, fleet)),
    }))
    return bar(terminals, datasets, barOptions({ everyTick: true, footer }), {
      data: { ICDrivers: terminals.map((t) => ic.find((x) => x.Terminal === t)?.Cnt ?? 0) },
      total: rows.reduce((a, b) => a + b.Cnt, 0),
    })
  },
}

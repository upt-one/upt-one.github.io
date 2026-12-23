import { TerminalColors } from '../../chart-shared.js'
import { bar, barOptions } from '../charts.js'

// company drivers per truck: every driver at the terminal less the lease operators
const footer = ([bar0]) => {
  const { dc, ic } = bar0.chart.config._config
  const company = (dc[bar0.label] ?? 0) - (ic.find((x) => x.Terminal === bar0.label)?.Cnt ?? 0)
  const ratio = bar0.raw === 0 || company === 0 ? 0 : company / bar0.raw
  return [`Drivers/Truck: ${ratio.toFixed(2)}`]
}

export default {
  id: 'tractors',
  title: 'Tractors/Terminal',
  size: 12,
  total: (chart) => chart.data.datasets[0].data.reduce((a, b) => a + b, 0),
  compute: ({ OperationsV1: { TractorsV1: rows, DriversByFleetByTerminalV1: drivers, ICDriversByTerminalV1: ic } }) =>
    bar(
      rows.map((x) => x.Terminal),
      [{
        label: 'Tractors',
        backgroundColor: TerminalColors,
        borderColor: TerminalColors,
        data: rows.map((x) => x.Cnt),
      }],
      barOptions({ stacked: false, everyTick: true, atLeast15: true, footer }),
      {
        dc: drivers.reduce((a, { Terminal, Cnt }) => ({ ...a, [Terminal]: (a[Terminal] || 0) + Cnt }), {}),
        ic,
      },
    ),
}

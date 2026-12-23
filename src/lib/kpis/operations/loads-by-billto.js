import { UniqueColors } from '../../chart-shared.js'
import { bar, barOptions, labelUnlessZero } from '../charts.js'
import { shortDay } from '../format.js'

const sorted = (rows, key) => [...new Set(rows.map((x) => x[key]))].sort()

// one chart per day, all on the same terminals and billto colors
export default {
  id: 'loads-by-billto',
  title: 'Loads/BillTo by Terminal',
  size: 12,
  compute: ({ OperationsV1: { LoadsByBillToByTerminalV1: rows } }) => {
    const terminals = sorted(rows, 'Terminal')
    const billtos = sorted(rows, 'BillTo')
    const options = barOptions({ everyTick: true, label: labelUnlessZero('') })
    return sorted(rows, 'Date').map((date) => {
      const today = rows.filter((x) => x.Date === date)
      const loads = (terminal, billto) =>
        today.find((x) => x.Terminal === terminal && x.BillTo === billto)?.Cnt ?? 0
      const datasets = billtos.map((billto, i) => ({
        label: billto,
        backgroundColor: UniqueColors[i],
        data: terminals.map((terminal) => loads(terminal, billto)),
      }))
      return bar(terminals, datasets, options, {
        title: [
          `Loads/BillTo by Terminal - ${shortDay(date)}`,
          `Total: ${today.reduce((a, b) => a + b.Cnt, 0)}`,
        ],
      })
    })
  },
}

import { LoadStatusColors, UniqueColors } from '../../chart-shared.js'
import { bar, barOptions, labelUnlessZero, plainLabel } from '../charts.js'
import { shortDay } from '../format.js'

const statuses = ['CMP', 'STD', 'DSP', 'PLN', 'AVL']
const isDry = (name) => /^dry/i.test(name)
const unique = (rows, key) => [...new Set(rows.map((x) => x[key]))]

// one chart per ChartName. a dry chart stacks by billto (the feed puts it in Status), any other
// stacks by order status.
export default {
  id: 'load-charts',
  title: 'Firjac - Last 10 Days', // only while loading or on an error, each chart has its own
  size: 6,
  compute: ({ OperationsV1: { tds, LoadChartsV2: rows } }) => {
    const names = unique(rows, 'ChartName')
      .sort((a, b) => b.toUpperCase() > a.toUpperCase() ? 1 : -1)
    const dates = unique(rows, 'Date').sort()
    const dryBilltos = unique(rows.filter((x) => isDry(x.ChartName)), 'Status')
      .sort((a, b) => b.localeCompare(a))
    // the charts share one options object, so a dry chart drops zeros from every tooltip
    const options = barOptions({
      everyTick: true,
      atLeast15: true,
      topDown: true,
      label: names.some(isDry) ? labelUnlessZero(null) : plainLabel,
    })
    return names.map((name) => {
      const mine = rows.filter((x) => x.ChartName === name)
      const datasets = (isDry(name) ? dryBilltos : statuses).map((status, i) => ({
        label: status,
        backgroundColor: isDry(name) ? UniqueColors[6 + i * 2] : LoadStatusColors[status],
        data: dates.map((date) => mine.find((x) => x.Status === status && x.Date === date)?.Loads ?? 0),
      }))
      return {
        chartID: `FirjacLastSevenDaysChart${name}`,
        chartConfig: bar(dates.map(shortDay), datasets, options),
        title: name,
        tds,
      }
    })
  },
}

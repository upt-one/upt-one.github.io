// each row is the terminal, four day counts, then the billtos behind each count. the last row
// is the total: counts summed, billtos merged.
const counts = [1, 2, 3, 4]
const billtos = [5, 6, 7, 8]

const merged = (rows, i) =>
  [...new Set(rows.map((row) => row[i]).filter((x) => x !== '').join(',').split(','))].join(',')

export default {
  id: 'low-level-alarms',
  title: ['Low Level Alarms', 'BSTK < 12'],
  size: 12,
  compute: ({ OperationsV1: { RunoutsPerDayV1 } }) => {
    const rows = RunoutsPerDayV1.map((row) => Object.values(row))
    return [...rows, [
      'Total',
      // no start value, so an empty table fails the card. every terminal with an order has a row,
      // alarm or not, so no rows means a bad read
      ...counts.map((i) => rows.map((row) => row[i]).reduce((a, b) => a + b)),
      ...billtos.map((i) => merged(rows, i)),
    ]]
  },
}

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
      ...counts.map((i) => rows.reduce((a, row) => a + row[i], 0)),
      ...billtos.map((i) => merged(rows, i)),
    ]]
  },
}

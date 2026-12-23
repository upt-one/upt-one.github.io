import { dayColumns, onDay } from '../terminal-days.js'

const todayAnd10 = [...Array(11).keys()]

export default {
  id: 'drivers-per-day',
  title: ['Driver/Day (Gas+WHI)', 'Scheduled in TMW'],
  size: 12,
  compute: ({ OperationsV1: { tds, DriverCountPerDayV1: rows } }) => rows.map((row) => ({
    Terminal: row.Terminal,
    // the feed sends today twice, as 'Day 0' and as 'Current'
    ...dayColumns(tds, todayAnd10, (offset) => onDay(row, offset) ?? (offset === 0 ? row.Current : undefined)),
  })),
}

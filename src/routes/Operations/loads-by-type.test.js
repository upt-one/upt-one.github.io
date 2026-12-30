// the feed names the weeks (#73). the page has to print its labels as they are, in date order, and
// line every count up under its own week, whatever day or time zone the viewer is in.
import { it, expect } from 'vitest'
import loadsByType from '$lib/kpis/operations/loads-by-type.js'

const row = (cat, WeekStart, WeekLabel, Cnt) => ({ cat, WeekStart, WeekLabel, Cnt })
const chart = (rows, tds) => {
  const { labels, datasets } = loadsByType.compute({ OperationsV1: { tds, LoadsByTypeV3: rows } }).data
  return { labels, data: Object.fromEntries(datasets.map((x) => [x.label, x.data])) }
}

it('weeks run oldest first across the new year', () => {
  const rows = [
    row('GAS', '2027-01-04', '1/4', 30),
    row('GAS', '2026-12-21', '12/21', 10),
    row('GAS', '2026-12-28', '12/28', 20),
  ]
  expect(chart(rows)).toEqual({ labels: ['12/21', '12/28', '1/4'], data: { GAS: [10, 20, 30] } })
})

it('a category with no loads one week shows zero there, not the next week\'s count', () => {
  const rows = [
    row('CHM', '2026-12-14', '12/14', 5),
    row('GAS', '2026-12-07', '12/7', 10),
    row('GAS', '2026-12-14', '12/14', 20),
  ]
  expect(chart(rows)).toEqual({ labels: ['12/7', '12/14'], data: { CHM: [0, 5], GAS: [10, 20] } })
})

it('the feed\'s timestamp does not move a label', () => {
  const rows = [row('GAS', '2026-12-14', '12/14', 1)]
  const days = ['2026-12-20T00:30:00-05:00', '2026-12-20T23:59:00-05:00', '2026-12-21T00:01:00-05:00']
  for (const tds of days) expect(chart(rows, tds).labels).toEqual(['12/14'])
})

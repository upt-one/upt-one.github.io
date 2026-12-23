// Mix Loads names the last twelve months whatever day it is (#150). the expected names come from
// a plain list of months, not from the code's own date math.
import { describe, it, expect } from 'vitest'
import mixLoads from '$lib/kpis/operations/mix-loads.js'

const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const lengths = (year) => [31, year % 4 ? 28 : 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
// the feed's columns: '-11' is eleven months back, 'c' is this month
const row = Object.fromEntries([['terminal', 'TEST'], ...[...Array(11)].map((_, i) => [`${i - 11}`, i + 1]), ['c', 12]])

const monthEnds = [2026, 2027, 2028].flatMap((year) => lengths(year).map((last, month) => [year, month, last]))

describe('mix loads months', () => {
  it.each([...monthEnds, [2026, 11, 29], [2026, 11, 30], [2027, 0, 1], [2027, 2, 15]])('%i, month %i, day %i', (year, month, day) => {
    const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const chart = mixLoads.compute({ OperationsV1: { tds: `${date}T12:00:00.0000000-05:00`, MixLoadsV1: [row] } })
    const expected = [...names.slice(month + 1), ...names.slice(0, month + 1)]
    expect(chart.data.labels).toEqual(expected)
    expect(chart.data.datasets[0].data).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    // the download: a column per month, in order, none lost
    expect(Object.entries(chart.rows[0])).toEqual([['Terminal', 'TEST'], ...expected.map((m, i) => [m, i + 1])])
  })
})

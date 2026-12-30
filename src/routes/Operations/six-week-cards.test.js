// the three gas cards that lean on the six week averages have to read the monday week tables (#73).
// each old table is here too with numbers of its own, so reading the wrong one shows.
import { it, expect } from 'vitest'
import loadHistory from '$lib/kpis/operations/load-history.js'
import loadHistoryVsTarget from '$lib/kpis/operations/load-history-vs-target.js'
import loadForecast from '$lib/kpis/operations/load-forecast.js'

const days = (from, to, n) => Object.fromEntries([...Array(to - from + 1)].map((_, i) => {
  const offset = from + i
  return [`Day ${offset > 0 ? '+' : ''}${offset}`, n]
}))
const history = (n) => [{ Terminal: 'JAC', 'M-F': n, 'S+S': n / 2, ALC: 2, ...days(-10, -1, 40) }]
const data = {
  OperationsV1: {
    tds: '2026-12-23T10:00:00-05:00', // a wednesday
    DriverCountPerDayV1: [{ Terminal: 'JAC', ...days(-10, 10, 15) }],
    LoadHistoryV1: history(1000),
    LoadHistoryV2: history(30),
    TargetsV1: [{ Terminal: 'JAC', Targets: '900,900,900,900,900,900,900' }],
    TargetsV2: [{ Terminal: 'JAC', Targets: '10,20,30,40,50,60,70' }],
  },
}

it('load history shows the new averages', () => {
  expect(loadHistory.compute(data)[0]).toMatchObject({ 'M-F': '30', 'S+S': '15', ALC: '2.0' })
})

it('load forecast colors against the new averages, weekend apart', () => {
  const [row] = loadForecast.compute(data)
  expect(row).toMatchObject({ 'M-F': 30, 'S+S': 15 })
  expect(row['12/23'].cellclass).toContain('success') // 15 drivers x 2 = 30, right on it
})

it('each day is held to its own weekday\'s target, sunday first in the list', () => {
  const [row] = loadHistoryVsTarget.compute(data)
  expect(row['12/20'].cellvalue).toBe('40(+30)') // sunday, 10
  expect(row['12/21'].cellvalue).toBe('40(+20)') // monday, 20
  expect(row['12/19'].cellvalue).toBe('40(-30)') // saturday, 70
})

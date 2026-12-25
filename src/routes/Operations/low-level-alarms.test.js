// the total row names every customer behind its counts, once, with the terminals added up (#177)
import { it, expect } from 'vitest'
import alarms from '$lib/kpis/operations/low-level-alarms.js'

const row = (Terminal, today, billtos) => ({
  Terminal, Current: today, 'Day -1': 0, 'Day -2': 0, 'Day -3': 0,
  'Current BillTo': billtos, 'Day -1 BillTo': '', 'Day -2 BillTo': '', 'Day -3 BillTo': '',
})
const total = (rows) => alarms.compute({ OperationsV1: { RunoutsPerDayV1: rows } }).at(-1)

it('adds up a customer two terminals share, same count or not', () => {
  const rows = [row('JAC', 4, 'QT(3),MURPHY(1)'), row('PHO', 5, 'QT(3),CIRPHO01(2)'), row('ELP', 1, 'MURPHY(1)')]
  expect(total(rows)).toEqual(['Total', 10, 0, 0, 0, 'QT(6),MURPHY(2),CIRPHO01(2)', '', '', ''])
})

it('says nothing for a day with no alarms', () => {
  expect(total([row('JAC', 0, ''), row('PHO', 0, '')])).toEqual(['Total', 0, 0, 0, 0, '', '', '', ''])
})

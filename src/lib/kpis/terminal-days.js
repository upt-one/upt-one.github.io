// the gas tables are one row per terminal and one column per day, read off three feed tables
// that name their columns alike: 'Day -1', 'Day 0', 'Day +1'
import { addDays, feedDay } from '../frtl-utility.js'
import { shortDay } from './format.js'

const signed = new Intl.NumberFormat('en-US', { signDisplay: 'exceptZero' })

// the feed's value for a day, counted from today
export const onDay = (row, offset) => row?.[`Day ${signed.format(offset)}`]

export const byTerminal = (rows, terminal) => rows.find((x) => x.Terminal === terminal)

// { '12/22': cell(-1, date), '12/21': cell(-2, date), ... }
export const dayColumns = (tds, offsets, cell) => {
  const today = feedDay(tds)
  return Object.fromEntries(offsets.map((offset) => {
    const date = addDays(today, offset)
    return [shortDay(date), cell(offset, date)]
  }))
}

export const last10 = [...Array(10)].map((_, i) => -(i + 1))
export const next10 = [...Array(10).keys()]

const colored = (good, cellvalue) => ({
  cellclass: `text-light bg-${good ? 'success' : 'danger'}`,
  cellvalue,
})

// green at or above target
export const reaches = (value, target) => colored(Number(value) >= target, value)

// loads with the distance from target beside them: 44(+4)
export const against = (loads, target) => {
  const diff = Number((loads - target).toFixed(0))
  return colored(diff >= 0, `${loads.toFixed(0)}(${signed.format(diff)})`)
}

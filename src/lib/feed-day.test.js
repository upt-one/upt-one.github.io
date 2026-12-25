import { describe, it, expect } from 'vitest'
import { feedDay, date_diff_indays } from './frtl-utility.js'

// vitest.config.mjs runs every test in central time, one hour west of the feed's eastern
// stamps (#30). the first test fails if that ever stops holding.
const stamp = '2026-05-16T00:30:00-04:00'

describe('feed dates for a viewer west of eastern time', () => {
  it('runs in a zone where Date() lands on the day before', () => {
    expect(new Date(stamp).getDate()).toBe(15)
  })

  it('feedDay keeps the feed day', () => {
    const d = feedDay(stamp)
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 4, 16])
  })

  // the file's stamp is utc. until midnight eastern it is still today, whatever utc says (#159)
  it.each([
    ['7:15pm in winter', '2026-12-24T00:15:00.0000000+00:00', '2026-12-23'],
    ['11:59pm in winter', '2026-12-24T04:59:59.0000000+00:00', '2026-12-23'],
    ['midnight in winter', '2026-12-24T05:00:00.0000000+00:00', '2026-12-24'],
    ['11:59pm in summer', '2026-07-26T03:59:59.0000000+00:00', '2026-07-25'],
    ['midnight in summer', '2026-07-26T04:00:00.0000000+00:00', '2026-07-26'],
    ['new year\'s eve, evening', '2027-01-01T00:15:00.0000000+00:00', '2026-12-31'],
    ['noon', '2026-12-23T17:00:00Z', '2026-12-23'],
  ])('a utc stamp gives the eastern day: %s', (_, tds, want) => {
    const d = feedDay(tds)
    expect([d.getFullYear(), d.getMonth() + 1, d.getDate()]).toEqual(want.split('-').map(Number))
    expect(d.getHours()).toBe(0)
  })

  it('an age does not change between 6:59pm and 7:01pm', () => {
    const delivered = '2026-12-15T00:00:00.0000000-05:00'
    expect(date_diff_indays(delivered, '2026-12-23T23:59:00.0000000+00:00')).toBe(8)
    expect(date_diff_indays(delivered, '2026-12-24T00:01:00.0000000+00:00')).toBe(8)
  })

  it('feedDay passes a Date through as the same moment', () => {
    const d = new Date(2026, 4, 16, 9)
    expect(feedDay(d).getTime()).toBe(d.getTime())
  })

  it('date_diff_indays counts from the feed day', () => {
    expect(date_diff_indays(stamp, new Date(2026, 4, 17, 12))).toBe(1)
  })
})

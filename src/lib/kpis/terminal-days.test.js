// a day far under target once showed green: the old card read '-1,960' back as text, and the comma
// made it not a number (#135)
import { it, expect } from 'vitest'
import { against } from './terminal-days.js'

it('a day 1,000 or more loads under target is red', () => {
  expect(against(40, 2000)).toEqual({ cellvalue: '40(-1,960)', cellclass: 'text-light bg-danger' })
})

it('a day right on target is green', () => {
  expect(against(40, 40)).toEqual({ cellvalue: '40(0)', cellclass: 'text-light bg-success' })
})

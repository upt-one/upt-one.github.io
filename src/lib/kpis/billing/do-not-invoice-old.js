import total from './do-not-invoice-total.js'

export default {
  ...total,
  id: 'do-not-invoice-old',
  title: 'Do Not Invoice > 3 Days',
  goal: '= 0',
  where: (row, age) => age(row.ord_completiondate) > 3,
}

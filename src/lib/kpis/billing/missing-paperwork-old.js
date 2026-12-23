import total from './missing-paperwork-total.js'

export default {
  ...total,
  id: 'missing-paperwork-old',
  title: 'Missing Paperwork > 3 Days',
  goal: '< 50',
  where: (row, age) => age(row.ord_completiondate) > 3,
}

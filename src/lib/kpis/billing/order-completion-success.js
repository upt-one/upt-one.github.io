import { total } from '../format.js'
import { driverRate } from '../details.js'

// a manual completion is an order billingaudit put on hold, so success is everything else
export default {
  id: 'order-completion-success',
  title: 'Order Completion Success',
  goal: '95%',
  set: 'manualCompletions',
  // a division filter can empty the set, and nothing to count is not 100%
  current: (rows) => (rows.length
    ? `${100 - (total(rows, 'ManualCompletionCount') * 100.0 / total(rows, 'TotalCount')).toFixed(0)}%`
    : 'n/a'),
  detail: driverRate({
    field: 'ManualCompletionCount',
    success: (row) => row.TotalCount - row.ManualCompletionCount,
    thdr: 'Order Completion Success',
    sumv: (tt) => `(${tt.SuccessCount}/${tt.TotalCount}) ${tt.SuccessRate.toFixed(0)}%`,
  }),
}

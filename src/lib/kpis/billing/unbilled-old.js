import { countAndThousands } from '../format.js'
import total, { isUnbilled } from './unbilled-total.js'

// today does not count, so more than 7 days old is an age above 8
export default {
  ...total,
  id: 'unbilled-old',
  title: 'Unbilled older than 1 week',
  goal: '< 60',
  where: (row, age) => isUnbilled(row) && age(row.ivh_deliverydate) > 8,
  current: countAndThousands('ivh_totalcharge'),
}

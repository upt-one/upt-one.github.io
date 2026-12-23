import { countAndThousands } from '../format.js'
import total, { isUnbilled } from './unbilled-total.js'

// today does not count, so 4 to 7 days old is an age of 5 to 8
export default {
  ...total,
  id: 'unbilled-young',
  title: 'Unbilled 4-7 Days Old',
  goal: '< 250',
  where: (row, age) => {
    if (!isUnbilled(row)) return false
    const days = age(row.ivh_deliverydate)
    return days >= 5 && days <= 8
  },
  current: countAndThousands('ivh_totalcharge'),
}

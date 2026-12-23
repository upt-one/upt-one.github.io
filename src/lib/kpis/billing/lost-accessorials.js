import { countAndThousands } from '../format.js'
import { lostAccessorials } from '../details.js'

// grouped by bill date rather than terminal, so each row gets a plain yyyy-mm-dd Date
export default {
  id: 'lost-accessorials',
  title: 'Lost Accessorials',
  goal: '0',
  set: 'lostAccessorials',
  add: (row) => ({ Date: row.ivh_billdate.substring(0, 10) }),
  current: countAndThousands('pyd_amount'),
  detail: lostAccessorials,
}

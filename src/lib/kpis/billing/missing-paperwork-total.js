import { count } from '../format.js'
import { missingPaperwork } from '../details.js'

// one row per missing document, not per load, so an order missing two counts twice (#52)
export default {
  id: 'missing-paperwork-total',
  title: 'Missing Paperwork - Total',
  goal: '< 350',
  set: 'missingPaperwork',
  current: count,
  detail: missingPaperwork,
}

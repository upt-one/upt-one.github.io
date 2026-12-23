import { count } from '../format.js'
import { unrateable } from '../details.js'

export default {
  id: 'unable-to-be-rated',
  title: 'Unable to be Rated',
  goal: '',
  set: 'unrateable',
  current: count,
  detail: unrateable,
}

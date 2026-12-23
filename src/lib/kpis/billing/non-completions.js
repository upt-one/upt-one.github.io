import { count } from '../format.js'
import { nonCompletions } from '../details.js'

// the feed already cuts this to a year back and more than 24 hours past completion
export default {
  id: 'non-completions',
  title: 'Non-Completions (1 year)',
  goal: '20',
  set: 'nonCompletions',
  current: count,
  detail: nonCompletions,
}

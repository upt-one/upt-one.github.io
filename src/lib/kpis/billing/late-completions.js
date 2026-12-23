import { count } from '../format.js'
import { lateCompletions } from '../details.js'

// the feed already cuts this to 45 days and more than 24 hours late
export default {
  id: 'late-completions',
  title: 'Late Completions (45 days)',
  goal: '350',
  set: 'lateCompletions',
  current: count,
  detail: lateCompletions,
}

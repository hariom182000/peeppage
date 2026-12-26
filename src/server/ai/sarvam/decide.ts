import { record } from '../record.ts'
import { call } from './client.ts'

export async function decide(key: string, state: object, questions: object) {
  const body = { model: 'sarvam-prism', state, questions }
  return record(record(await call('/v2/systemone', key, body, 6_000)).answers)
}

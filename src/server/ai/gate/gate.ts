import type { GateRequest, GateResponse, TriggerAction } from '../../../shared/types.ts'
import { record } from '../record.ts'
import { decide } from '../sarvam/decide.ts'
import { attentionState, INTERRUPT_QUESTION } from './prism-request.ts'
import { nothingWrong } from './rules.ts'

const THRESHOLD = 0.7 // on the option's probability, not Prism's rescaled `confidence`

export async function gate(key: string, request: GateRequest): Promise<GateResponse> {
  if (nothingWrong(request)) return { action: 'none', confidence: 1 }
  try {
    const answers = await decide(key, attentionState(request), INTERRUPT_QUESTION)
    const probabilities = record(record(answers.action).probabilities)
    const probability = (action: TriggerAction) => {
      const p = probabilities[action]
      return typeof p === 'number' && p >= 0 && p <= 1 ? p : 0
    }
    // THRESHOLD > 0.5, so at most one option can pass.
    for (const action of ['voice_check_in', 'left_panel_assist'] as const) {
      if (probability(action) >= THRESHOLD) return { action, confidence: probability(action) }
    }
    return { action: 'none', confidence: probability('none') }
  } catch {
    return { action: 'none', confidence: 0 }
  }
}

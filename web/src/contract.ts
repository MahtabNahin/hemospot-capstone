import type { EngineResult, Explanation, TopFeature } from './types'

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

/** The same readable case number the full system generates. */
export function makeCaseNumber(now = new Date()): string {
  let suffix = ''
  for (let i = 0; i < 4; i += 1) suffix += ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
  return `HSP-${now.getFullYear()}-${suffix}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isTopFeature(value: unknown): value is TopFeature {
  if (!isRecord(value)) return false
  return (
    typeof value.feature === 'string' &&
    typeof value.plain_name === 'string' &&
    typeof value.importance === 'number' &&
    (value.measured_value === null || typeof value.measured_value === 'number')
  )
}

function isExplanation(value: unknown): value is Explanation {
  if (!isRecord(value)) return false
  return (
    typeof value.summary === 'string' &&
    Array.isArray(value.top_features) &&
    value.top_features.every(isTopFeature)
  )
}

/** The lite app trusts nothing from the engine until it passes this shape check. */
export function validateResult(value: unknown): { ok: true; result: EngineResult } | { ok: false; error: string } {
  if (!isRecord(value)) return { ok: false, error: 'Engine returned no result.' }
  if (typeof value.verdict !== 'string') return { ok: false, error: 'Result has no verdict.' }
  if (typeof value.confidence !== 'number') return { ok: false, error: 'Result has no confidence.' }
  if (!isRecord(value.probabilities)) return { ok: false, error: 'Result has no probabilities.' }
  if (typeof value.stain_count !== 'number') return { ok: false, error: 'Result has no stain count.' }
  if (!isRecord(value.features)) return { ok: false, error: 'Result has no measured features.' }
  if (!isExplanation(value.explanation)) return { ok: false, error: 'Result has no usable explanation.' }
  if (typeof value.timing_ms !== 'number') return { ok: false, error: 'Result has no timing.' }
  if (typeof value.model_sha256 !== 'string') return { ok: false, error: 'Result has no model hash.' }
  if (typeof value.model_version !== 'string') return { ok: false, error: 'Result has no model version.' }
  return { ok: true, result: value as unknown as EngineResult }
}
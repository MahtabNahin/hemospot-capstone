export type TopFeature = {
  feature: string
  plain_name: string
  importance: number
  measured_value: number | null
}

export type Explanation = {
  top_features: TopFeature[]
  summary: string
}

export type EngineResult = {
  verdict: string
  confidence: number
  probabilities: Record<string, number>
  stain_count: number
  features: Record<string, number | null>
  explanation: Explanation
  timing_ms: number
  model_sha256: string
  model_version: string
  reason?: string
}
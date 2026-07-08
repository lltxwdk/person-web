export type TaskStatus = "pending" | "running" | "success" | "failed" | "cancelled"

// 诊断模块仅支持国内主流大模型
export type ModelProvider =
  | "kimi"
  | "zhipu"
  | "deepseek"
  | "doubao"
  | "qianwen"
  | "hunyuan"
  | "xiaomi"

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role: "admin" | "operator" | "viewer"
}

export interface DiagnosisTask {
  id: string
  name: string
  query: string
  providers: ModelProvider[]
  locale: string
  language: string
  device: "desktop" | "mobile"
  status: TaskStatus
  progress: number
  createdAt: string
  updatedAt: string
  error?: string
}

export interface Entity {
  name: string
  type: "brand" | "competitor" | "location" | "product" | "other"
  start: number
  end: number
}

export interface SearchResult {
  rank: number
  title: string
  url: string
  snippet: string
  features?: string[]
}

export interface ModelResult {
  provider: ModelProvider
  status: TaskStatus
  results: SearchResult[]
  entities: Entity[]
  visibilityScore: number
  semanticGap: number
  latencyMs: number
}

export interface DiagnosisReport {
  taskId: string
  query: string
  completedAt: string
  modelResults: ModelResult[]
  entitySummary: Record<string, number>
  recommendation: string
}

export interface AgentNode {
  id: "probe" | "diagnosis" | "strategy"
  label: string
  status: TaskStatus
  progress: number
  logs: string[]
}

export interface StrategySuggestion {
  id: string
  title: string
  description: string
  impact: "high" | "medium" | "low"
  category: "content" | "entity" | "structure" | "authority"
}

export interface RewriteOutput {
  original: string
  rewritten: string
  structuredData: string
  suggestions: StrategySuggestion[]
}

export interface StructuredContent {
  overview: string
  details: string[]
  conclusion: string
}

export interface FaqPair {
  question: string
  answer: string
}

export interface ComparisonRow {
  dimension: string
  item_a: string
  item_b: string
  summary: string
}

export interface ContentTransformResult {
  dehydrated: string
  structured: StructuredContent
  faq: FaqPair[]
  comparison_table: ComparisonRow[]
}

export interface SemanticDistanceResult {
  score: number
  distance: number
  similarity: number
  suggestions: string[]
  missing_keywords: string[]
}

export interface AuthoritySuggestion {
  trigger: string[]
  suggestion: string
  formula: string | null
}

export interface AuthorityInjectionResult {
  suggestions: AuthoritySuggestion[]
  injected_text: string
  count: number
}

export interface SemanticGapResult {
  missing_score: number
  distance: number
  similarity: number
  missing_keywords: string[]
  suggestions: string[]
}

export interface BrandExposurePlatform {
  provider: ModelProvider
  label: string
  queries: number
  mentions: number
  visibility: number
  citationRate: number
  recommendationRate: number
  answerCount: number
  avgRank: number | null
  score: number
}

export interface BrandExposureTrendPoint {
  date: string
  score: number | null
}

export interface BrandExposureHeatmapRow {
  keyword: string
  hits: Record<ModelProvider, number>
}

export interface BrandExposureSummary {
  brand: string
  score: number
  visibility: number
  citationRate: number
  recommendationRate: number
  answerCount: number
  avgRank: number | null
  platforms: BrandExposurePlatform[]
  trend: BrandExposureTrendPoint[]
  heatmap: BrandExposureHeatmapRow[]
}

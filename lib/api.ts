import axios from "axios"
import {
  DiagnosisTask,
  DiagnosisReport,
  AgentNode,
  RewriteOutput,
  ModelProvider,
  ContentTransformResult,
  SemanticDistanceResult,
  AuthorityInjectionResult,
  SemanticGapResult,
  BrandExposureSummary,
} from "./types"
import { mockTasks, mockReport, mockAgentNodes, mockRewrite } from "./mock-data"

const isMock = process.env.NEXT_PUBLIC_MOCK_API === "true"

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
})

api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("geo-token")
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("geo-token")
        window.location.href = "/login"
      }
    }
    return Promise.reject(error)
  }
)

export interface CreateTaskPayload {
  name: string
  brand: string
  industry?: string
  keywords: string[]
  providers: ModelProvider[]
  rounds: number
}

function mapBackendTask(t: any): DiagnosisTask {
  return {
    id: t.id,
    name: t.name,
    query: t.brand,
    providers: t.providers,
    locale: "cn",
    language: "zh",
    device: "mobile",
    status: t.status,
    progress: t.progress,
    createdAt: t.created_at,
    updatedAt: t.updated_at,
  }
}

export async function createTask(payload: CreateTaskPayload): Promise<DiagnosisTask> {
  if (isMock) {
    const task: DiagnosisTask = {
      id: `task-${Date.now()}`,
      name: payload.name,
      query: payload.brand,
      providers: payload.providers,
      locale: "cn",
      language: "zh",
      device: "mobile",
      status: "pending",
      progress: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    mockTasks.unshift(task)
    return Promise.resolve(task)
  }
  const { data } = await api.post<any>("/diagnosis/tasks", payload)
  return mapBackendTask(data)
}

export async function getTasks(): Promise<DiagnosisTask[]> {
  if (isMock) {
    return Promise.resolve([...mockTasks])
  }
  const { data } = await api.get<any[]>("/diagnosis/tasks")
  return data.map(mapBackendTask)
}

export async function getTask(id: string): Promise<DiagnosisTask> {
  if (isMock) {
    const task = mockTasks.find((t) => t.id === id)
    if (!task) throw new Error("Task not found")
    return Promise.resolve(task)
  }
  const { data } = await api.get<any>(`/diagnosis/tasks/${id}`)
  return mapBackendTask(data)
}

export async function getDiagnosisReport(taskId: string): Promise<DiagnosisReport> {
  if (isMock) {
    return Promise.resolve(mockReport(taskId))
  }
  const { data } = await api.get<DiagnosisReport>(`/diagnosis/tasks/${taskId}/report`)
  return data
}

export async function getAgentNodes(): Promise<AgentNode[]> {
  if (isMock) {
    return Promise.resolve([...mockAgentNodes])
  }
  const { data } = await api.get<AgentNode[]>("/agents/nodes")
  return data
}

export async function getRewriteResult(): Promise<RewriteOutput> {
  if (isMock) {
    return Promise.resolve(mockRewrite)
  }
  const { data } = await api.get<RewriteOutput>("/agents/rewrite")
  return data
}


export interface TransformContentPayload {
  title: string
  original: string
}

export async function transformContent(
  payload: TransformContentPayload
): Promise<ContentTransformResult> {
  const { data } = await api.post<ContentTransformResult>("/content/transform", payload)
  return data
}

export interface SemanticDistancePayload {
  content: string
  intent: string
}

export async function calculateSemanticDistance(
  payload: SemanticDistancePayload
): Promise<SemanticDistanceResult> {
  const { data } = await api.post<SemanticDistanceResult>("/content/semantic-distance", payload)
  return data
}

export async function injectAuthority(
  payload: TransformContentPayload
): Promise<AuthorityInjectionResult> {
  const { data } = await api.post<AuthorityInjectionResult>("/content/authority-injection", payload)
  return data
}


export interface SemanticGapPayload {
  standard_query: string
  website_url?: string
  website_content?: string
}

export async function calculateSemanticGap(
  payload: SemanticGapPayload
): Promise<SemanticGapResult> {
  const { data } = await api.post<SemanticGapResult>("/diagnosis/reports/semantic-gap", payload)
  return data
}

export async function getBrandExposure(taskId: string): Promise<BrandExposureSummary> {
  const { data } = await api.get<BrandExposureSummary>("/geo/brand-exposure", {
    params: { task_id: taskId },
  })
  return data
}

import {
  DiagnosisTask,
  DiagnosisReport,
  AgentNode,
  RewriteOutput,
  ModelProvider,
} from "./types"

const now = new Date().toISOString()

export const mockTasks: DiagnosisTask[] = [
  {
    id: "task-1",
    name: "海底捞火锅 GEO 诊断",
    query: "北京最好吃的火锅店",
    providers: ["doubao", "kimi"],
    locale: "cn",
    language: "zh",
    device: "mobile",
    status: "success",
    progress: 100,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "task-2",
    name: "深圳海边酒店曝光分析",
    query: "深圳大梅沙海景酒店",
    providers: ["deepseek", "hunyuan"],
    locale: "cn",
    language: "zh",
    device: "desktop",
    status: "running",
    progress: 45,
    createdAt: now,
    updatedAt: now,
  },
]

export const mockProviders: ModelProvider[] = [
  "kimi",
  "zhipu",
  "deepseek",
  "doubao",
  "qianwen",
  "hunyuan",
  "xiaomi",
]

export function mockReport(taskId: string): DiagnosisReport {
  return {
    taskId,
    query: "北京最好吃的火锅店",
    completedAt: now,
    modelResults: [
      {
        provider: "doubao",
        status: "success",
        visibilityScore: 72,
        semanticGap: 0.34,
        latencyMs: 1200,
        entities: [
          { name: "海底捞", type: "brand", start: 0, end: 3 },
          { name: "巴奴", type: "competitor", start: 10, end: 12 },
        ],
        results: [
          {
            rank: 1,
            title: "海底捞火锅官网",
            url: "https://www.haidilao.com",
            snippet: "海底捞火锅，服务至上...",
            features: ["提及", "追问2轮"],
          },
          {
            rank: 2,
            title: "北京火锅店排行榜",
            url: "https://example.com/top-beijing-hotpot",
            snippet: "2025 北京最受欢迎的火锅店...",
            features: ["未提及"],
          },
        ],
      },
      {
        provider: "kimi",
        status: "success",
        visibilityScore: 64,
        semanticGap: 0.38,
        latencyMs: 1100,
        entities: [{ name: "小龙坎", type: "competitor", start: 0, end: 3 }],
        results: [
          {
            rank: 1,
            title: "北京火锅推荐",
            url: "https://example.com/beijing-hotpot",
            snippet: "Best hotpot restaurants in Beijing...",
            features: ["提及", "追问2轮"],
          },
        ],
      },
    ],
    entitySummary: {
      品牌: 1,
      竞品: 2,
      技术硬核: 1,
    },
    recommendation:
      "建议在页面标题与首段自然融入‘北京’‘火锅’‘排名’等地域与品类实体，并补充本地商家结构化数据。",
  }
}

export const mockAgentNodes: AgentNode[] = [
  {
    id: "probe",
    label: "探针 Agent",
    status: "success",
    progress: 100,
    logs: ["已调度 7 个模型", "Kimi API 响应 820ms", "DeepSeek API 响应 1100ms"],
  },
  {
    id: "diagnosis",
    label: "诊断 Agent",
    status: "success",
    progress: 100,
    logs: ["提取 5 个实体", "语义间距计算完成", "生成实体摘要"],
  },
  {
    id: "strategy",
    label: "策略 Agent",
    status: "running",
    progress: 60,
    logs: ["加载改写模板", "生成结构化数据...", "等待最终校验"],
  },
]

export const mockRewrite: RewriteOutput = {
  original:
    "我们的火锅店位于北京市中心，提供正宗四川火锅，欢迎品尝。",
  rewritten:
    "【北京·王府井】正宗四川老火锅 | 市中心人气火锅餐厅推荐，麻辣鲜香，到店即享。",
  structuredData: JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "Restaurant",
      name: "四川老火锅",
      address: {
        "@type": "PostalAddress",
        addressLocality: "北京",
        streetAddress: "王府井大街 88 号",
      },
      servesCuisine: "四川火锅",
    },
    null,
    2
  ),
  suggestions: [
    {
      id: "s1",
      title: "标题融入地域词",
      description: "在标题前添加‘北京·王府井’，提升本地搜索相关性。",
      impact: "high",
      category: "content",
    },
    {
      id: "s2",
      title: "补充商家 Schema",
      description: "添加 Restaurant 结构化数据，便于搜索引擎展示评分与地址。",
      impact: "high",
      category: "structure",
    },
    {
      id: "s3",
      title: "增加竞品对比词",
      description: "在正文中自然提及与海底捞、小龙坎的差异化卖点。",
      impact: "medium",
      category: "entity",
    },
  ],
}

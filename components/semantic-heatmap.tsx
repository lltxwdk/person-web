"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts"
import { DiagnosisReport, ModelProvider } from "@/lib/types"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const providerLabels: Record<ModelProvider, string> = {
  kimi: "Kimi",
  zhipu: "智谱",
  deepseek: "DeepSeek",
  doubao: "豆包",
  qianwen: "千问",
  hunyuan: "腾讯混元",
  xiaomi: "小米",
}

export function SemanticHeatmap({ report }: { report: DiagnosisReport }) {
  const chartData = report.modelResults.map((mr) => ({
    name: providerLabels[mr.provider],
    visibility: mr.visibilityScore,
    gap: Math.round(mr.semanticGap * 100),
  }))

  const maxGap = Math.max(...report.modelResults.map((m) => m.semanticGap), 0.01)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>模型表现对比</CardTitle>
          <CardDescription>可见度得分与语义间距（×100）</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="visibility" name="可见度" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="gap" name="语义间距 ×100" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>语义间距热力图</CardTitle>
          <CardDescription>颜色越深表示与目标查询的语义偏离越大</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {report.modelResults.map((mr) => {
              const intensity = Math.min(mr.semanticGap / maxGap, 1)
              const bg = `hsl(0 84% 60% / ${0.15 + intensity * 0.45})`
              return (
                <div
                  key={mr.provider}
                  className="rounded-lg border p-4"
                  style={{ backgroundColor: bg }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{providerLabels[mr.provider]}</span>
                    <span className="text-sm font-semibold">
                      {mr.semanticGap.toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-background/50">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${intensity * 100}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

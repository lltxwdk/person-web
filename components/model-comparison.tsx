"use client"

import { DiagnosisReport } from "@/lib/types"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { SearchResult, ModelProvider } from "@/lib/types"

const providerLabels: Record<ModelProvider, string> = {
  kimi: "Kimi",
  zhipu: "智谱",
  deepseek: "DeepSeek",
  doubao: "豆包",
  qianwen: "千问",
  hunyuan: "腾讯混元",
  xiaomi: "小米",
}

export function ModelComparison({ report }: { report: DiagnosisReport }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="平均可见度"
          value={Math.round(
            report.modelResults.reduce((s, m) => s + m.visibilityScore, 0) /
              report.modelResults.length
          )}
        />
        <MetricCard
          label="平均语义间距"
          value={(
            report.modelResults.reduce((s, m) => s + m.semanticGap, 0) /
            report.modelResults.length
          ).toFixed(2)}
        />
        <MetricCard
          label="完成模型数"
          value={report.modelResults.length}
        />
      </div>

      <Tabs defaultValue={report.modelResults[0]?.provider}>
        <TabsList>
          {report.modelResults.map((mr) => (
            <TabsTrigger key={mr.provider} value={mr.provider}>
              {providerLabels[mr.provider]}
            </TabsTrigger>
          ))}
        </TabsList>
        {report.modelResults.map((mr) => (
          <TabsContent key={mr.provider} value={mr.provider}>
            <ModelResultCard result={mr} />
          </TabsContent>
        ))}
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>实体提取摘要</CardTitle>
          <CardDescription>跨模型识别的品牌、POI、竞品等实体</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {Object.entries(report.entitySummary).map(([type, count]) => (
              <Badge key={type} variant="secondary">
                {type}: {count}
              </Badge>
            ))}
          </div>
          <Separator className="my-4" />
          <div className="space-y-3">
            {report.modelResults.map((mr) => (
              <div key={mr.provider} className="text-sm">
                <span className="font-medium">{providerLabels[mr.provider]}：</span>
                {mr.entities.length === 0 ? (
                  <span className="text-muted-foreground">无实体</span>
                ) : (
                  mr.entities.map((e) => (
                    <Badge key={e.name} variant="outline" className="mr-1">
                      {e.name}
                    </Badge>
                  ))
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>智能诊断建议</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">{report.recommendation}</p>
        </CardContent>
      </Card>
    </div>
  )
}

function MetricCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="p-6">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-3xl font-bold">{value}</p>
      </CardContent>
    </Card>
  )
}

function ModelResultCard({ result }: { result: SearchResultModel }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>{providerLabels[result.provider]}</CardTitle>
          <CardDescription>
            耗时 {result.latencyMs}ms · 语义间距 {result.semanticGap}
          </CardDescription>
        </div>
        <Badge variant="outline">可见度 {result.visibilityScore}</Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        {result.results.map((r, idx) => (
          <div
            key={idx}
            className="rounded-lg border p-3 transition-colors hover:bg-muted/50"
          >
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                {r.rank}
              </span>
              <a
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-primary hover:underline"
              >
                {r.title}
              </a>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{r.snippet}</p>
            {r.features && r.features.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {r.features.map((f) => (
                  <Badge key={f} variant="secondary" className="text-[10px]">
                    {f}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

type SearchResultModel = {
  provider: ModelProvider
  status: import("@/lib/types").TaskStatus
  results: SearchResult[]
  entities: import("@/lib/types").Entity[]
  visibilityScore: number
  semanticGap: number
  latencyMs: number
}

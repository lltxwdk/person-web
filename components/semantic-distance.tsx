"use client"

import { useState } from "react"
import { calculateSemanticDistance } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Activity } from "lucide-react"

export function SemanticDistance() {
  const [content, setContent] = useState("")
  const [intent, setIntent] = useState("")
  const [result, setResult] = useState<Awaited<ReturnType<typeof calculateSemanticDistance>> | null>(null)
  const [loading, setLoading] = useState(false)

  const handleCalculate = async () => {
    if (!content.trim() || !intent.trim()) {
      toast.error("请填写内容和目标意图")
      return
    }
    setLoading(true)
    try {
      const data = await calculateSemanticDistance({ content, intent })
      setResult(data)
      toast.success("计算完成")
    } catch {
      toast.error("计算失败")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="size-5 text-primary" />
            语义距离计算器（Embedding Distance）
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="content">企业产出内容</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="输入需要测试的文章、段落或产品描述..."
              rows={6}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="intent">大模型推荐意图 / 目标 query</Label>
            <Textarea
              id="intent"
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
              placeholder="例如：一站式数据治理 SaaS 平台，支持清洗、标注、分析、可视化..."
              rows={4}
            />
          </div>
          <Button onClick={handleCalculate} disabled={loading}>
            {loading ? "计算中..." : "计算语义接近度"}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardContent className="space-y-5 pt-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">接近度得分</span>
                <span className="text-2xl font-bold">{result.score}/100</span>
              </div>
              <Progress value={result.score} className="mt-2" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">余弦相似度</p>
                <p className="text-lg font-semibold">{result.similarity}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">语义距离</p>
                <p className="text-lg font-semibold">{result.distance}</p>
              </div>
            </div>

            <div>
              <h4 className="mb-2 font-medium">修改建议</h4>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {result.suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            {result.missing_keywords.length > 0 && (
              <div>
                <h4 className="mb-2 font-medium">缺失关键词</h4>
                <div className="flex flex-wrap gap-2">
                  {result.missing_keywords.map((k) => (
                    <Badge key={k} variant="secondary">
                      {k}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

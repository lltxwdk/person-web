"use client"

import { useState } from "react"
import { calculateSemanticGap } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Radar, AlertCircle } from "lucide-react"

export function SemanticGapReport() {
  const [standardQuery, setStandardQuery] = useState("好 WMS 的标准是什么")
  const [websiteUrl, setWebsiteUrl] = useState("")
  const [websiteContent, setWebsiteContent] = useState("")
  const [result, setResult] = useState<Awaited<ReturnType<typeof calculateSemanticGap>> | null>(null)
  const [loading, setLoading] = useState(false)

  const handleAnalyze = async () => {
    if (!standardQuery.trim()) {
      toast.error("请输入大模型推荐标准")
      return
    }
    if (!websiteUrl.trim() && !websiteContent.trim()) {
      toast.error("请输入官网 URL 或粘贴官网内容")
      return
    }
    setLoading(true)
    try {
      const data = await calculateSemanticGap({
        standard_query: standardQuery,
        website_url: websiteUrl || undefined,
        website_content: websiteContent || undefined,
      })
      setResult(data)
      toast.success("语义差距分析完成")
    } catch {
      toast.error("分析失败，请检查后端服务或 URL 可访问性")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Radar className="size-5 text-primary" />
            语义差距逆向工程
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="standard">大模型推荐标准 / 用户问题</Label>
            <Input
              id="standard"
              value={standardQuery}
              onChange={(e) => setStandardQuery(e.target.value)}
              placeholder="例如：好 WMS 的标准是什么"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="url">企业官网 URL（可选）</Label>
            <Input
              id="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://www.example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">企业官网内容（若未填 URL 则必填）</Label>
            <Textarea
              id="content"
              value={websiteContent}
              onChange={(e) => setWebsiteContent(e.target.value)}
              placeholder="粘贴官网首页或产品页正文..."
              rows={8}
            />
          </div>

          <Button onClick={handleAnalyze} disabled={loading}>
            {loading ? "分析中..." : "计算内容缺失值"}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>缺失值评分</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <p className="text-5xl font-bold text-primary">{result.missing_score}</p>
                <p className="text-sm text-muted-foreground">内容缺失值 / 100</p>
              </div>
              <Progress value={result.missing_score} />
              <div className="grid grid-cols-2 gap-2 text-center text-sm">
                <div className="rounded-lg border p-2">
                  <p className="text-muted-foreground">距离</p>
                  <p className="font-semibold">{result.distance}</p>
                </div>
                <div className="rounded-lg border p-2">
                  <p className="text-muted-foreground">相似度</p>
                  <p className="font-semibold">{result.similarity}</p>
                </div>
              </div>
              {result.missing_keywords.length > 0 ? (
                <div>
                  <p className="mb-2 text-sm font-medium">缺失关键词</p>
                  <div className="flex flex-wrap gap-2">
                    {result.missing_keywords.map((k) => (
                      <Badge key={k} variant="destructive">
                        {k}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-md bg-muted p-2 text-sm text-muted-foreground">
                  <AlertCircle className="size-4" />
                  未检出明显缺失关键词
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>品牌可见度优化建议</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {result.suggestions.map((s, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-lg border p-3 text-sm"
                  >
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                      {i + 1}
                    </span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

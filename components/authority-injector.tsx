"use client"

import { useState } from "react"
import { injectAuthority } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Quote, Copy, Sparkles } from "lucide-react"

export function AuthorityInjector() {
  const [title, setTitle] = useState("")
  const [original, setOriginal] = useState("")
  const [result, setResult] = useState<Awaited<ReturnType<typeof injectAuthority>> | null>(null)
  const [loading, setLoading] = useState(false)

  const handleInject = async () => {
    if (!original.trim()) {
      toast.error("请输入原始内容")
      return
    }
    setLoading(true)
    try {
      const data = await injectAuthority({ title, original })
      setResult(data)
      toast.success(`已发现 ${data.count} 条权威佐证建议`)
    } catch {
      toast.error("注入失败")
    } finally {
      setLoading(false)
    }
  }

  const copy = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success("已复制")
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Quote className="size-5 text-primary" />
            权威佐证注入
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ai-title">标题</Label>
            <textarea
              id="ai-title"
              className="hidden"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <input
              type="text"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="内容标题（可选）"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-original">原始内容</Label>
            <Textarea
              id="ai-original"
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
              placeholder="粘贴需要增加权威背书的段落..."
              rows={8}
            />
          </div>
          <Button onClick={handleInject} disabled={loading}>
            <Sparkles className="mr-2 size-4" />
            {loading ? "分析中..." : "自动注入权威佐证"}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>建议的权威背书 / 科学公式</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => copy(result.injected_text)}>
                <Copy className="size-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {result.suggestions.map((item, i) => (
                <div key={i} className="rounded-lg border p-3">
                  <div className="mb-1 flex flex-wrap gap-2">
                    {item.trigger.map((t) => (
                      <Badge key={t} variant="outline" className="text-[10px]">
                        {t}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-sm">{item.suggestion}</p>
                  {item.formula && (
                    <p className="mt-1 font-mono text-sm text-primary">{item.formula}</p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>注入后文本</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="whitespace-pre-wrap rounded-lg bg-muted p-4 text-sm leading-relaxed">
                {result.injected_text}
              </pre>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

"use client"

import { useState } from "react"
import { useCreateTask } from "@/hooks/use-tasks"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { ModelProvider } from "@/lib/types"
import { mockProviders } from "@/lib/mock-data"

const providerLabels: Record<ModelProvider, string> = {
  kimi: "Kimi",
  zhipu: "智谱",
  deepseek: "DeepSeek",
  doubao: "豆包",
  qianwen: "千问",
  hunyuan: "腾讯混元",
  xiaomi: "小米",
}

export function DiagnosisForm() {
  const createTask = useCreateTask()
  const [name, setName] = useState("")
  const [brand, setBrand] = useState("")
  const [industry, setIndustry] = useState("")
  const [keywordsText, setKeywordsText] = useState("")
  const [providers, setProviders] = useState<ModelProvider[]>(["kimi", "deepseek", "doubao"])
  const [rounds, setRounds] = useState(2)

  const toggleProvider = (p: ModelProvider) => {
    setProviders((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const keywords = keywordsText
      .split(/\n|，|,/)
      .map((k) => k.trim())
      .filter(Boolean)

    if (keywords.length === 0) {
      toast.error("请至少输入一个关键词")
      return
    }
    if (providers.length === 0) {
      toast.error("请至少选择一个模型")
      return
    }
    if (!brand.trim()) {
      toast.error("请输入要监测的品牌")
      return
    }

    try {
      await createTask.mutateAsync({
        name: name || `${brand} 批量诊断`,
        brand,
        industry: industry || undefined,
        keywords,
        providers,
        rounds,
      })
      toast.success("诊断任务已创建，后台正在并行调度多模型探针")
      setName("")
      setBrand("")
      setIndustry("")
      setKeywordsText("")
    } catch {
      toast.error("创建失败")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">任务名称</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：海底捞火锅多模型诊断"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="brand">监测品牌</Label>
          <Input
            id="brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="例如：海底捞"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="industry">行业（可选）</Label>
        <Input
          id="industry"
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          placeholder="例如：火锅 / 新茶饮 / SaaS"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="keywords">批量关键词（每行一个，支持逗号分隔）</Label>
        <Textarea
          id="keywords"
          value={keywordsText}
          onChange={(e) => setKeywordsText(e.target.value)}
          placeholder={`北京最好吃的火锅\n海底捞火锅评价\n四川火锅推荐`}
          required
          rows={4}
        />
      </div>

      <div className="space-y-2">
        <Label>选择大模型探针（支持多选）</Label>
        <div className="flex flex-wrap gap-2">
          {mockProviders.map((p) => {
            const active = providers.includes(p)
            return (
              <Button
                key={p}
                type="button"
                variant={active ? "default" : "outline"}
                size="sm"
                onClick={() => toggleProvider(p)}
              >
                {providerLabels[p]}
                {active && (
                  <Badge variant="secondary" className="ml-1.5 text-[10px]">
                    ✓
                  </Badge>
                )}
              </Button>
            )
          })}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="rounds">多轮追问轮数</Label>
          <span className="text-sm text-muted-foreground">{rounds} 轮</span>
        </div>
        <input
          id="rounds"
          type="range"
          min={1}
          max={4}
          step={1}
          value={rounds}
          onChange={(e) => setRounds(parseInt(e.target.value, 10))}
          className="w-full accent-primary"
        />
      </div>

      <Button type="submit" disabled={createTask.isPending}>
        {createTask.isPending ? "创建中..." : "创建批量探针任务"}
      </Button>
    </form>
  )
}

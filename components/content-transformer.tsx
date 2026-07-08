"use client"

import { useState } from "react"
import { transformContent } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"
import { Wand2, Copy } from "lucide-react"

export function ContentTransformer() {
  const [title, setTitle] = useState("企业级 SaaS 数据治理平台")
  const [original, setOriginal] = useState("")
  const [result, setResult] = useState<Awaited<ReturnType<typeof transformContent>> | null>(null)
  const [loading, setLoading] = useState(false)

  const handleTransform = async () => {
    if (!original.trim()) {
      toast.error("请输入原始内容")
      return
    }
    setLoading(true)
    try {
      const data = await transformContent({ title, original })
      setResult(data)
      toast.success("转换完成")
    } catch {
      toast.error("转换失败")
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
          <CardTitle>文本脱水与信息密度提升</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">标题</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="内容标题"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="original">原始软文 / 白皮书内容</Label>
            <Textarea
              id="original"
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
              placeholder="粘贴需要转化的原文..."
              rows={8}
            />
          </div>
          <Button onClick={handleTransform} disabled={loading}>
            <Wand2 className="mr-2 size-4" />
            {loading ? "转换中..." : "AI 原生转化"}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Tabs defaultValue="structured">
          <TabsList>
            <TabsTrigger value="structured">总-分-总结构</TabsTrigger>
            <TabsTrigger value="dehydrated">脱水精简版</TabsTrigger>
            <TabsTrigger value="faq">FAQ 问答对</TabsTrigger>
            <TabsTrigger value="table">对比表格</TabsTrigger>
          </TabsList>

          <TabsContent value="structured" className="space-y-3">
            <Card>
              <CardContent className="space-y-4 pt-6">
                <div>
                  <h4 className="font-medium">总</h4>
                  <p className="text-sm text-muted-foreground">{result.structured.overview}</p>
                </div>
                <div>
                  <h4 className="font-medium">分</h4>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                    {result.structured.details.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium">总</h4>
                  <p className="text-sm text-muted-foreground">{result.structured.conclusion}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dehydrated">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>脱水后内容</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => copy(result.dehydrated)}>
                  <Copy className="size-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{result.dehydrated}</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="faq">
            <div className="space-y-3">
              {result.faq.map((item, i) => (
                <Card key={i}>
                  <CardContent className="pt-6">
                    <p className="font-medium">Q：{item.question}</p>
                    <p className="text-sm text-muted-foreground">A：{item.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="table">
            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>维度</TableHead>
                      <TableHead>对比项 A</TableHead>
                      <TableHead>对比项 B</TableHead>
                      <TableHead>摘要</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.comparison_table.map((row, i) => (
                      <TableRow key={i}>
                        <TableCell>{row.dimension}</TableCell>
                        <TableCell>{row.item_a}</TableCell>
                        <TableCell>{row.item_b}</TableCell>
                        <TableCell>{row.summary}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}

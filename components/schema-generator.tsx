"use client"

import { useState } from "react"
import { RewriteOutput } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Check, Copy, Wand2 } from "lucide-react"

export function SchemaGenerator({ output }: { output: RewriteOutput }) {
  const [value, setValue] = useState(output.structuredData)
  const [valid, setValid] = useState(true)

  const validate = (text: string) => {
    try {
      JSON.parse(text)
      setValid(true)
    } catch {
      setValid(false)
    }
  }

  const format = () => {
    try {
      const parsed = JSON.parse(value)
      setValue(JSON.stringify(parsed, null, 2))
      setValid(true)
      toast.success("格式化成功")
    } catch {
      toast.error("JSON 格式错误，无法格式化")
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(value)
    toast.success("已复制结构化数据")
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <CardTitle>结构化数据生成</CardTitle>
          <Badge variant={valid ? "outline" : "destructive"}>
            {valid ? "有效 JSON" : "格式错误"}
          </Badge>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={format}>
            <Wand2 className="mr-2 size-4" />
            格式化
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            <Copy className="mr-2 size-4" />
            复制
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Textarea
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            validate(e.target.value)
          }}
          rows={12}
          className="font-mono text-sm"
        />
      </CardContent>
    </Card>
  )
}

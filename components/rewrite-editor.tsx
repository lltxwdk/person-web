"use client"

import { useState } from "react"
import { RewriteOutput } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Copy, RotateCcw } from "lucide-react"

export function RewriteEditor({ output }: { output: RewriteOutput }) {
  const [original, setOriginal] = useState(output.original)
  const [rewritten, setRewritten] = useState(output.rewritten)

  const handleCopy = () => {
    navigator.clipboard.writeText(rewritten)
    toast.success("已复制改写内容")
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>逆向内容改写</CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            <Copy className="mr-2 size-4" />
            复制
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setOriginal(output.original)
              setRewritten(output.rewritten)
            }}
          >
            <RotateCcw className="mr-2 size-4" />
            重置
          </Button>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">原始内容</label>
          <Textarea
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            rows={8}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">改写后</label>
          <Textarea
            value={rewritten}
            onChange={(e) => setRewritten(e.target.value)}
            rows={8}
            className="bg-muted/30"
          />
        </div>
      </CardContent>
    </Card>
  )
}

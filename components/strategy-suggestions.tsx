"use client"

import { StrategySuggestion } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Lightbulb, ArrowRight } from "lucide-react"

const impactLabels = {
  high: "高",
  medium: "中",
  low: "低",
}

const categoryLabels = {
  content: "内容",
  entity: "实体",
  structure: "结构",
  authority: "权威",
}

export function StrategySuggestions({
  suggestions,
}: {
  suggestions: StrategySuggestion[]
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="size-5 text-primary" />
          优化建议
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {suggestions.map((s) => (
          <div
            key={s.id}
            className="flex items-start justify-between gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/50"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{s.title}</span>
                <Badge variant={s.impact === "high" ? "destructive" : "secondary"}>
                  影响 {impactLabels[s.impact]}
                </Badge>
                <Badge variant="outline">{categoryLabels[s.category]}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{s.description}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => toast.success(`已采纳：${s.title}`)}
            >
              <ArrowRight className="size-4" />
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

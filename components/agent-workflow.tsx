"use client"

import { AgentNode, TaskStatus } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ArrowRight, CheckCircle2, Loader2, AlertCircle, Circle } from "lucide-react"

const statusMap: Record<TaskStatus, { label: string; icon: React.ElementType; variant: any }> = {
  pending: { label: "等待中", icon: Circle, variant: "secondary" },
  running: { label: "运行中", icon: Loader2, variant: "default" },
  success: { label: "完成", icon: CheckCircle2, variant: "outline" },
  failed: { label: "失败", icon: AlertCircle, variant: "destructive" },
  cancelled: { label: "已取消", icon: Circle, variant: "ghost" },
}

export function AgentWorkflow({ nodes }: { nodes: AgentNode[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>LangGraph / OpenClaw 工作流</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-stretch gap-4 md:flex-row md:items-center">
          {nodes.map((node, idx) => {
            const status = statusMap[node.status]
            const Icon = status.icon
            const isLast = idx === nodes.length - 1
            return (
              <div key={node.id} className="flex flex-1 items-center gap-3">
                <div className="flex-1 rounded-xl border bg-card p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon
                        className={`size-5 ${
                          node.status === "running" ? "animate-spin" : ""
                        }`}
                      />
                      <span className="font-medium">{node.label}</span>
                    </div>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                  <Progress value={node.progress} className="mt-3" />
                  <ScrollArea className="mt-3 h-20 rounded-md bg-muted/50 p-2 text-xs text-muted-foreground">
                    {node.logs.length === 0 ? (
                      <span>暂无日志</span>
                    ) : (
                      <ul className="space-y-1">
                        {node.logs.map((log, i) => (
                          <li key={i}>• {log}</li>
                        ))}
                      </ul>
                    )}
                  </ScrollArea>
                </div>
                {!isLast && (
                  <ArrowRight className="hidden size-5 shrink-0 text-muted-foreground md:block" />
                )}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

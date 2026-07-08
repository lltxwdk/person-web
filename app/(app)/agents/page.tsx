"use client"

import { useAgentNodes, useRewriteResult } from "@/hooks/use-agents"
import { AgentWorkflow } from "@/components/agent-workflow"
import { RewriteEditor } from "@/components/rewrite-editor"
import { SchemaGenerator } from "@/components/schema-generator"
import { StrategySuggestions } from "@/components/strategy-suggestions"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

export default function AgentsPage() {
  const { data: nodes = [], isLoading: nodesLoading } = useAgentNodes()
  const { data: rewrite, isLoading: rewriteLoading } = useRewriteResult()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">智能体优化工坊</h1>
        <p className="text-muted-foreground">
          可视化 LangGraph / OpenClaw 工作流，执行逆向改写与结构化数据生成
        </p>
      </div>

      {nodesLoading ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12 text-muted-foreground">
            <Loader2 className="mr-2 size-4 animate-spin" />
            加载工作流...
          </CardContent>
        </Card>
      ) : (
        <AgentWorkflow nodes={nodes} />
      )}

      {rewriteLoading || !rewrite ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12 text-muted-foreground">
            <Loader2 className="mr-2 size-4 animate-spin" />
            加载改写结果...
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <RewriteEditor output={rewrite} />
          <SchemaGenerator output={rewrite} />
          <div className="lg:col-span-2">
            <StrategySuggestions suggestions={rewrite.suggestions} />
          </div>
        </div>
      )}
    </div>
  )
}

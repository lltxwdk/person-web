"use client"

import { useState } from "react"
import { useTasks, useDiagnosisReport } from "@/hooks/use-tasks"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { DiagnosisTask, ModelProvider } from "@/lib/types"
import { toast } from "sonner"
import { Loader2, RefreshCw, Eye } from "lucide-react"

const providerLabels: Record<ModelProvider, string> = {
  kimi: "Kimi",
  zhipu: "智谱",
  deepseek: "DeepSeek",
  doubao: "豆包",
  qianwen: "千问",
  hunyuan: "腾讯混元",
  xiaomi: "小米",
}

const statusMap: Record<DiagnosisTask["status"], { label: string; variant: any }> = {
  pending: { label: "排队中", variant: "secondary" },
  running: { label: "运行中", variant: "default" },
  success: { label: "已完成", variant: "outline" },
  failed: { label: "失败", variant: "destructive" },
  cancelled: { label: "已取消", variant: "ghost" },
}

export function TaskList() {
  const { data: tasks = [], isLoading, refetch } = useTasks()
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">任务列表</h2>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="mr-2 size-4" />
          刷新
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <Loader2 className="mr-2 size-4 animate-spin" />
          加载任务...
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-lg border py-12 text-center text-sm text-muted-foreground">
          暂无诊断任务，请先创建
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>任务名称</TableHead>
                <TableHead>模型</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>进度</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell className="font-medium">{task.name}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {task.providers.map((p) => (
                        <Badge key={p} variant="secondary" className="text-[10px]">
                          {providerLabels[p]}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusMap[task.status].variant}>
                      {statusMap[task.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="w-24">
                      <Progress value={task.progress} />
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(task.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedTaskId(task.id)}
                    >
                      <Eye className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <TaskDetailDialog
        taskId={selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  )
}

function TaskDetailDialog({
  taskId,
  onClose,
}: {
  taskId: string | null
  onClose: () => void
}) {
  const { data: report, isLoading } = useDiagnosisReport(taskId ?? "", !!taskId)

  return (
    <Dialog open={!!taskId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>任务详情</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            加载报告中...
          </div>
        ) : !report ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            暂无报告
          </div>
        ) : (
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">概览</TabsTrigger>
              <TabsTrigger value="models">模型结果</TabsTrigger>
              <TabsTrigger value="entities">实体</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="space-y-3">
              <p>
                <span className="text-muted-foreground">查询：</span>
                {report.query}
              </p>
              <p>
                <span className="text-muted-foreground">完成时间：</span>
                {new Date(report.completedAt).toLocaleString()}
              </p>
              <p>
                <span className="text-muted-foreground">建议：</span>
                {report.recommendation}
              </p>
            </TabsContent>
            <TabsContent value="models">
              <ScrollArea className="h-80">
                <div className="space-y-4">
                  {report.modelResults.map((mr) => (
                    <div key={mr.provider} className="rounded-lg border p-3">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">
                          {providerLabels[mr.provider]}
                        </span>
                        <Badge variant="outline">可见度 {mr.visibilityScore}</Badge>
                      </div>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
                        {mr.results.map((r, idx) => (
                          <li key={idx}>
                            #{r.rank} {r.title}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
            <TabsContent value="entities">
              <div className="flex flex-wrap gap-2">
                {Object.entries(report.entitySummary).map(([k, v]) => (
                  <Badge key={k} variant="secondary">
                    {k}: {v}
                  </Badge>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  )
}

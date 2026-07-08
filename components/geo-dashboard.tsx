"use client"

import { useState } from "react"
import { useTasks, useDiagnosisReport } from "@/hooks/use-tasks"
import { ModelComparison } from "@/components/model-comparison"
import { SemanticHeatmap } from "@/components/semantic-heatmap"
import { BrandExposureModule } from "@/components/brand-exposure-module"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { RefreshCw } from "lucide-react"

export function GeoDashboard() {
  const { data: tasks = [], isLoading: tasksLoading, refetch } = useTasks()
  const completedTasks = tasks.filter((t) => t.status === "success")
  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>(
    completedTasks[0]?.id
  )
  const selectedTask = completedTasks.find((t) => t.id === selectedTaskId)

  const { data: report, isLoading: reportLoading } = useDiagnosisReport(
    selectedTaskId ?? "",
    !!selectedTaskId
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            GEO 数据看板
          </h1>
          <p className="text-muted-foreground">
            汇总多模型诊断结果、实体提取、语义间距与声音份额指标
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={selectedTaskId}
            onValueChange={setSelectedTaskId}
            disabled={tasksLoading || completedTasks.length === 0}
          >
            <SelectTrigger className="w-64">
              <SelectValue placeholder="选择已完成的任务" />
            </SelectTrigger>
            <SelectContent>
              {completedTasks.map((task) => (
                <SelectItem key={task.id} value={task.id}>
                  {task.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={() => refetch()}>
            <RefreshCw className="size-4" />
          </Button>
        </div>
      </div>

      {reportLoading ? (
        <Card>
          <CardContent className="space-y-4 p-6">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      ) : !report ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            请选择一项已完成的任务查看诊断报告
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <BrandExposureModule
            taskId={selectedTaskId}
            brand={selectedTask?.query || report.query}
          />
          <div className="grid gap-6 lg:grid-cols-2">
            <ModelComparison report={report} />
            <SemanticHeatmap report={report} />
          </div>
        </div>
      )}
    </div>
  )
}

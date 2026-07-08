"use client"

import Link from "next/link"
import { useTasks } from "@/hooks/use-tasks"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Search,
  Bot,
  Activity,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react"
import { DiagnosisTask } from "@/lib/types"

const statusMap: Record<DiagnosisTask["status"], { label: string; variant: any }> = {
  pending: { label: "排队中", variant: "secondary" },
  running: { label: "运行中", variant: "default" },
  success: { label: "已完成", variant: "outline" },
  failed: { label: "失败", variant: "destructive" },
  cancelled: { label: "已取消", variant: "ghost" },
}

export function DashboardContent() {
  const { data: tasks = [], isLoading } = useTasks()

  const stats = {
    total: tasks.length,
    running: tasks.filter((t) => t.status === "running").length,
    success: tasks.filter((t) => t.status === "success").length,
    failed: tasks.filter((t) => t.status === "failed").length,
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">工作台</h1>
        <p className="text-muted-foreground">概览 GEO 诊断任务与智能体运行状态</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="总任务" value={stats.total} icon={Search} />
        <StatCard title="运行中" value={stats.running} icon={Activity} />
        <StatCard title="已完成" value={stats.success} icon={CheckCircle2} />
        <StatCard title="失败" value={stats.failed} icon={AlertCircle} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>最近任务</CardTitle>
            <Link href="/diagnosis">
              <Button variant="ghost" size="sm">
                查看全部
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <div className="text-sm text-muted-foreground">加载中...</div>
            ) : tasks.length === 0 ? (
              <div className="text-sm text-muted-foreground">暂无任务</div>
            ) : (
              tasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-medium">{task.name}</span>
                      <Badge variant={statusMap[task.status].variant}>
                        {statusMap[task.status].label}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <Clock className="size-3" />
                      {new Date(task.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="w-24 pl-2">
                    <Progress value={task.progress} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>快捷入口</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/diagnosis">
              <Button className="w-full justify-start" variant="outline">
                <Search className="mr-2 size-4" />
                新建诊断
              </Button>
            </Link>
            <Link href="/agents">
              <Button className="w-full justify-start" variant="outline">
                <Bot className="mr-2 size-4" />
                智能体工坊
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string
  value: number
  icon: React.ElementType
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-6">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold">{value}</p>
        </div>
        <div className="rounded-lg bg-primary/10 p-3 text-primary">
          <Icon className="size-5" />
        </div>
      </CardContent>
    </Card>
  )
}

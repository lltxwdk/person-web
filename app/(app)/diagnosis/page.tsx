"use client"

import { DiagnosisForm } from "@/components/diagnosis-form"
import { TaskList } from "@/components/task-list"
import { useTaskSocket } from "@/hooks/use-task-socket"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function DiagnosisPage() {
  useTaskSocket()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">诊断 & 任务管理</h1>
        <p className="text-muted-foreground">新建 GEO 诊断任务并管理执行进度</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>新建诊断</CardTitle>
          <CardDescription>
            选择多模型、地区与设备，发起一次 GEO 诊断
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DiagnosisForm />
        </CardContent>
      </Card>

      <TaskList />
    </div>
  )
}

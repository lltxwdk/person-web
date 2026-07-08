"use client"

import { useTaskSocket as useTaskSocketClient } from "@/lib/websocket"
import { useQueryClient } from "@tanstack/react-query"
import { DiagnosisTask } from "@/lib/types"
import { taskKeys } from "./use-tasks"

export function useTaskSocket(enabled = true) {
  const queryClient = useQueryClient()

  useTaskSocketClient(
    (task: DiagnosisTask) => {
      queryClient.setQueryData<DiagnosisTask[]>(taskKeys.all, (old) => {
        if (!old) return [task]
        const index = old.findIndex((t) => t.id === task.id)
        if (index === -1) return [task, ...old]
        const next = [...old]
        next[index] = task
        return next
      })
    },
    enabled
  )
}

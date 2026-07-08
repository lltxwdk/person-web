"use client"

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"
import { createTask, getTasks, getDiagnosisReport } from "@/lib/api"
import { CreateTaskPayload } from "@/lib/api"

export const taskKeys = {
  all: ["tasks"] as const,
  detail: (id: string) => [...taskKeys.all, id] as const,
  report: (id: string) => [...taskKeys.detail(id), "report"] as const,
}

export function useTasks() {
  return useQuery({
    queryKey: taskKeys.all,
    queryFn: getTasks,
  })
}

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => createTask(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all })
    },
  })
}

export function useDiagnosisReport(taskId: string, enabled = true) {
  return useQuery({
    queryKey: taskKeys.report(taskId),
    queryFn: () => getDiagnosisReport(taskId),
    enabled,
  })
}

"use client"

import { useQuery } from "@tanstack/react-query"
import { getBrandExposure } from "@/lib/api"

export const brandExposureKeys = {
  all: ["brand-exposure"] as const,
  detail: (taskId: string) => [...brandExposureKeys.all, taskId] as const,
}

export function useBrandExposure(taskId: string, enabled = true) {
  return useQuery({
    queryKey: brandExposureKeys.detail(taskId),
    queryFn: () => getBrandExposure(taskId),
    enabled,
  })
}

"use client"

import { useQuery } from "@tanstack/react-query"
import { getAgentNodes, getRewriteResult } from "@/lib/api"

export const agentKeys = {
  all: ["agents"] as const,
  nodes: () => [...agentKeys.all, "nodes"] as const,
  rewrite: () => [...agentKeys.all, "rewrite"] as const,
}

export function useAgentNodes() {
  return useQuery({
    queryKey: agentKeys.nodes(),
    queryFn: getAgentNodes,
  })
}

export function useRewriteResult() {
  return useQuery({
    queryKey: agentKeys.rewrite(),
    queryFn: getRewriteResult,
  })
}

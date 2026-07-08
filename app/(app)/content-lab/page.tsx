"use client"

import { ContentTransformer } from "@/components/content-transformer"
import { SemanticDistance } from "@/components/semantic-distance"
import { AuthorityInjector } from "@/components/authority-injector"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

export default function ContentLabPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">AI 原生内容工坊</h1>
        <p className="text-muted-foreground">
          将企业内容转化为 AI 友好结构，测试语义接近度，并注入权威佐证
        </p>
      </div>

      <Tabs defaultValue="transform">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="transform">文本脱水 & 结构转化</TabsTrigger>
          <TabsTrigger value="distance">语义距离计算</TabsTrigger>
          <TabsTrigger value="authority">权威佐证注入</TabsTrigger>
        </TabsList>

        <TabsContent value="transform" className="mt-6">
          <ContentTransformer />
        </TabsContent>

        <TabsContent value="distance" className="mt-6">
          <SemanticDistance />
        </TabsContent>

        <TabsContent value="authority" className="mt-6">
          <AuthorityInjector />
        </TabsContent>
      </Tabs>
    </div>
  )
}

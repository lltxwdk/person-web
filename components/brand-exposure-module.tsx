"use client"

import { useMemo } from "react"
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts"
import { useBrandExposure } from "@/hooks/use-brand-exposure"
import { useAnimatedNumber } from "@/hooks/use-animated-number"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  BrandExposurePlatform,
  BrandExposureSummary,
  ModelProvider,
} from "@/lib/types"
import {
  Award,
  Eye,
  Link2,
  ThumbsUp,
  BarChart3,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react"

const providerLabels: Record<ModelProvider, string> = {
  kimi: "Kimi",
  zhipu: "智谱",
  deepseek: "DeepSeek",
  doubao: "豆包",
  qianwen: "千问",
  hunyuan: "腾讯元宝",
  xiaomi: "小米",
}

const providerColors: Record<ModelProvider, string> = {
  deepseek: "#3b82f6",
  kimi: "#8b5cf6",
  hunyuan: "#06b6d4",
  doubao: "#f97316",
  qianwen: "#ef4444",
  zhipu: "#10b981",
  xiaomi: "#f59e0b",
}

function getScoreColor(score: number) {
  if (score >= 80) return "text-emerald-500"
  if (score >= 50) return "text-amber-500"
  return "text-rose-500"
}

function getScoreBg(score: number) {
  if (score >= 80) return "from-emerald-500 to-teal-600"
  if (score >= 50) return "from-amber-500 to-orange-600"
  return "from-rose-500 to-red-600"
}

function getTrendIcon(current: number, previous: number | null) {
  if (previous === null || previous === current) return <Minus className="size-4" />
  return current > previous ? (
    <TrendingUp className="size-4" />
  ) : (
    <TrendingDown className="size-4" />
  )
}

function AnimatedMetric({
  label,
  value,
  suffix = "",
  decimals = 0,
  icon: Icon,
  colorClass,
  trend,
}: {
  label: string
  value: number
  suffix?: string
  decimals?: number
  icon: React.ElementType
  colorClass?: string
  trend?: { current: number; previous: number | null }
}) {
  const animated = useAnimatedNumber(value, { duration: 1500, decimals })
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div
            className={cn(
              "flex size-10 items-center justify-center rounded-lg bg-primary/10",
              colorClass && "bg-opacity-10"
            )}
          >
            <Icon className={cn("size-5 text-primary", colorClass)} />
          </div>
          {trend && (
            <Badge
              variant="outline"
              className={cn(
                "gap-1",
                trend.current > (trend.previous ?? trend.current)
                  ? "border-emerald-500 text-emerald-500"
                  : trend.current < (trend.previous ?? trend.current)
                  ? "border-rose-500 text-rose-500"
                  : "border-muted-foreground"
              )}
            >
              {getTrendIcon(trend.current, trend.previous)}
              {trend.previous === null
                ? "--"
                : `${(trend.current - trend.previous).toFixed(decimals)}${suffix}`}
            </Badge>
          )}
        </div>
        <div className="mt-4">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p
            className={cn(
              "text-3xl font-bold tracking-tight transition-colors",
              colorClass
            )}
          >
            {animated.toFixed(decimals)}
            {suffix}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

export function BrandExposureModule({
  taskId,
  brand,
}: {
  taskId?: string
  brand: string
}) {
  const { data, isLoading } = useBrandExposure(taskId ?? "", !!taskId)

  if (isLoading) {
    return <BrandExposureSkeleton />
  }

  if (!data) {
    return null
  }

  return <BrandExposureContent data={data} brand={brand} />
}

function BrandExposureSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-48 w-full rounded-xl" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
      <Skeleton className="h-96 w-full" />
    </div>
  )
}

function BrandExposureContent({
  data,
  brand,
}: {
  data: BrandExposureSummary
  brand: string
}) {
  const activePlatforms = data.platforms.filter((p) => p.queries > 0)
  const totalQueries = data.platforms.reduce((s, p) => s + p.queries, 0)

  const radarData = useMemo(() => {
    const metrics = [
      { key: "visibility", label: "可见度" },
      { key: "citationRate", label: "引用率" },
      { key: "recommendationRate", label: "推荐率" },
      { key: "answerShare", label: "曝光占比" },
      { key: "rankScore", label: "排名优势" },
    ]
    return metrics.map((m) => {
      const row: Record<string, number | string> = { metric: m.label }
      data.platforms.forEach((p) => {
        if (m.key === "answerShare") {
          row[p.provider] =
            totalQueries > 0 ? Math.round((p.answerCount / totalQueries) * 100) : 0
        } else if (m.key === "rankScore") {
          row[p.provider] = p.avgRank
            ? Math.max(0, Math.min(100, Math.round((10 - p.avgRank) * 10)))
            : 0
        } else {
          row[p.provider] = p[m.key as keyof BrandExposurePlatform] as number
        }
      })
      return row
    })
  }, [data.platforms, totalQueries])

  const firstScore = data.trend.find((t) => t.score !== null)?.score ?? null
  const lastScore = [...data.trend].reverse().find((t) => t.score !== null)?.score ?? null

  return (
    <div className="space-y-6">
      {/* Score header */}
      <Card
        className={cn(
          "relative overflow-hidden border-0 bg-gradient-to-r text-white shadow-lg",
          getScoreBg(data.score)
        )}
      >
        <div className="absolute -right-10 -top-10 size-64 rounded-full bg-white/10 blur-3xl" />
        <CardContent className="relative z-10 flex flex-col items-start justify-between gap-6 p-6 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-white/80">
              <Award className="size-5" />
              <span className="text-sm font-medium uppercase tracking-wider">
                模块一 · 品牌综合 AI 曝光分数
              </span>
            </div>
            <h2 className="mt-2 text-3xl font-bold">{brand}</h2>
            <p className="mt-1 max-w-xl text-sm text-white/80">
              综合可见度、引用率、推荐率与排名优势，评估品牌在 DeepSeek、Kimi、腾讯元宝、豆包、千问、智谱六大平台的整体 GEO 表现。
            </p>
          </div>
          <div className="flex flex-col items-center rounded-2xl bg-white/15 px-8 py-5 backdrop-blur-sm">
            <span className="text-sm text-white/80">综合曝光分</span>
            <span className="text-6xl font-extrabold tracking-tighter">
              <AnimatedScore value={data.score} />
            </span>
            <span className="text-xs text-white/70">满分 100</span>
          </div>
        </CardContent>
      </Card>

      {/* Metrics grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <AnimatedMetric
          label="品牌可见度"
          value={data.visibility}
          suffix="%"
          decimals={1}
          icon={Eye}
          colorClass={getScoreColor(data.visibility)}
          trend={
            firstScore !== null && lastScore !== null
              ? { current: data.visibility, previous: firstScore }
              : undefined
          }
        />
        <AnimatedMetric
          label="引用率"
          value={data.citationRate}
          suffix="%"
          decimals={1}
          icon={Link2}
          colorClass={data.citationRate >= 50 ? "text-emerald-500" : "text-amber-500"}
        />
        <AnimatedMetric
          label="推荐率"
          value={data.recommendationRate}
          suffix="%"
          decimals={1}
          icon={ThumbsUp}
          colorClass={
            data.recommendationRate >= 50 ? "text-emerald-500" : "text-amber-500"
          }
        />
        <AnimatedMetric
          label="回答次数 / 平均排名"
          value={data.answerCount}
          decimals={0}
          icon={MessageSquare}
          colorClass="text-blue-500"
        />
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="size-5 text-primary" />
              各平台能力雷达图
            </CardTitle>
            <CardDescription>
              多维度对比六大 AI 搜索平台的品牌曝光能力
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                  <ReTooltip />
                  <Legend />
                  {activePlatforms.map((p) => (
                    <Radar
                      key={p.provider}
                      name={providerLabels[p.provider]}
                      dataKey={p.provider}
                      stroke={providerColors[p.provider]}
                      fill={providerColors[p.provider]}
                      fillOpacity={0.15}
                    />
                  ))}
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="size-5 text-primary" />
              30 天曝光趋势
            </CardTitle>
            <CardDescription>最近 30 天品牌综合曝光分数变化</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trend} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v: string) => v.slice(5)}
                    tick={{ fontSize: 12 }}
                    minTickGap={24}
                  />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <ReTooltip
                    labelFormatter={(label) => label}
                    formatter={(value) => {
                      if (value === null || value === undefined) {
                        return ["无数据", "分数"]
                      }
                      return [Number(value).toFixed(1), "分数"]
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    dot={{ r: 3, fill: "hsl(var(--primary))" }}
                    activeDot={{ r: 6 }}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle>关键词命中热力图</CardTitle>
          <CardDescription>
            各平台在不同关键词下是否提及品牌（绿色=命中，灰色=未命中）
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <table className="min-w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="sticky left-0 z-10 bg-muted/50 px-4 py-3 text-left font-medium">
                    关键词
                  </th>
                  {data.platforms.map((p) => (
                    <th key={p.provider} className="px-4 py-3 text-center font-medium">
                      {providerLabels[p.provider]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.heatmap.map((row) => (
                  <tr key={row.keyword} className="hover:bg-muted/30">
                    <td className="sticky left-0 z-10 bg-background px-4 py-3 font-medium">
                      {row.keyword}
                    </td>
                    {data.platforms.map((p) => {
                      const hit = row.hits[p.provider]
                      return (
                        <td key={p.provider} className="px-4 py-3 text-center">
                          <span
                            className={cn(
                              "inline-flex size-8 items-center justify-center rounded-md text-xs font-bold",
                              hit
                                ? "bg-emerald-500/15 text-emerald-600"
                                : "bg-muted text-muted-foreground"
                            )}
                          >
                            {hit ? "命中" : "未命中"}
                          </span>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Platform detail cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data.platforms.map((p) => (
          <PlatformCard key={p.provider} platform={p} />
        ))}
      </div>
    </div>
  )
}

function AnimatedScore({ value }: { value: number }) {
  const animated = useAnimatedNumber(value, { duration: 1800, decimals: 1 })
  return <>{animated.toFixed(1)}</>
}

function PlatformCard({ platform }: { platform: BrandExposurePlatform }) {
  const scoreColor = getScoreColor(platform.score)
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">{platform.label}</h3>
          <span className={cn("text-2xl font-bold", scoreColor)}>
            {platform.score.toFixed(1)}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-y-3 text-sm">
          <div>
            <p className="text-muted-foreground">可见度</p>
            <p className="font-medium">{platform.visibility}%</p>
          </div>
          <div>
            <p className="text-muted-foreground">引用率</p>
            <p className="font-medium">{platform.citationRate}%</p>
          </div>
          <div>
            <p className="text-muted-foreground">推荐率</p>
            <p className="font-medium">{platform.recommendationRate}%</p>
          </div>
          <div>
            <p className="text-muted-foreground">回答 / 排名</p>
            <p className="font-medium">
              {platform.answerCount} / {platform.avgRank?.toFixed(1) ?? "--"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

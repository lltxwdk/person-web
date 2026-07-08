import { SemanticGapReport } from "@/components/semantic-gap-report"

export default function DiagnosisReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">诊断报告</h1>
        <p className="text-muted-foreground">
          语义差距逆向工程：对比大模型推荐标准与企业官网内容，输出内容缺失值与优化建议
        </p>
      </div>
      <SemanticGapReport />
    </div>
  )
}

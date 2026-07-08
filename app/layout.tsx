import { Providers } from "@/components/providers"
import { cn } from "@/lib/utils"
import "./globals.css"

export const metadata = {
  title: "GEO 智能体平台",
  description: "生成式引擎优化多模型诊断与智能体优化平台",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="zh-CN"
      suppressHydrationWarning
      className={cn("antialiased", "font-sans")}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

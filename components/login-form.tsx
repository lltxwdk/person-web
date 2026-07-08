"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createSession } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { AlertCircle } from "lucide-react"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState("admin@geo.ai")
  const [password, setPassword] = useState("geo123456")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setPending(true)

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name: "Admin" }),
      })
      const data = await res.json()

      if (!res.ok || !data.access_token) {
        setError(data.detail || "邮箱或密码错误")
        return
      }

      localStorage.setItem("geo-token", data.access_token)
      await createSession(data.access_token)
      router.push("/dashboard")
    } catch {
      setError("登录失败，请检查后端服务是否启动")
    } finally {
      setPending(false)
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>GEO 智能体平台</CardTitle>
        <CardDescription>请输入账号密码进入系统</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">邮箱</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-2 text-sm text-destructive">
              <AlertCircle className="size-4" />
              {error}
            </div>
          )}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "登录中..." : "登录"}
          </Button>
        </form>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          默认账号：admin@geo.ai / geo123456
        </p>
      </CardContent>
    </Card>
  )
}

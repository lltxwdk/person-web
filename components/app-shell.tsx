"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { logout } from "@/app/actions/auth"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  LayoutDashboard,
  Search,
  Bot,
  FileText,
  Radar,
  Menu,
  LogOut,
  Sparkles,
  Stethoscope,
  ChevronDown,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"

type NavLeaf = {
  type?: "leaf"
  href: string
  label: string
  icon: LucideIcon
}

type NavGroup = {
  type: "group"
  label: string
  icon: LucideIcon
  children: NavLeaf[]
}

type NavItem = NavLeaf | NavGroup

const navItems: NavItem[] = [
  { href: "/dashboard", label: "GEO 数据看板", icon: LayoutDashboard },
  {
    type: "group",
    label: "AI 诊断",
    icon: Stethoscope,
    children: [
      { href: "/diagnosis", label: "诊断任务", icon: Search },
      { href: "/diagnosis/reports", label: "诊断报告", icon: Radar },
    ],
  },
  { href: "/agents", label: "智能体工坊", icon: Bot },
  { href: "/content-lab", label: "AI 内容工坊", icon: FileText },
]

function isNavGroup(item: NavItem): item is NavGroup {
  return "type" in item && item.type === "group"
}

function isItemActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

function NavLink({
  item,
  pathname,
  onNavigate,
}: {
  item: NavLeaf
  pathname: string
  onNavigate?: () => void
}) {
  const active = isItemActive(pathname, item.href)
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <item.icon className="size-4" />
      {item.label}
    </Link>
  )
}

function NavGroupCollapsible({
  group,
  pathname,
}: {
  group: NavGroup
  pathname: string
}) {
  const groupActive = group.children.some((child) =>
    isItemActive(pathname, child.href)
  )
  const [open, setOpen] = useState(groupActive)

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger
        className={cn(
          "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          groupActive
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        <group.icon className="size-4" />
        {group.label}
        <ChevronDown
          className={cn(
            "ml-auto size-4 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="pl-3 pt-1">
        <div className="flex flex-col gap-1 border-l pl-3">
          {group.children.map((child) => (
            <NavLink key={child.href} item={child} pathname={pathname} />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function SidebarNav({
  pathname,
  onNavigate,
}: {
  pathname: string
  onNavigate?: () => void
}) {
  return (
    <nav className="flex flex-1 flex-col gap-1">
      {navItems.map((item) =>
        isNavGroup(item) ? (
          <NavGroupCollapsible key={item.label} group={item} pathname={pathname} />
        ) : (
          <NavLink key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} />
        )
      )}
    </nav>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-col border-r bg-card p-4 lg:flex">
        <div className="flex items-center gap-2 px-2 pb-4 font-semibold">
          <Sparkles className="size-5 text-primary" />
          GEO 智能体
        </div>
        <Separator className="mb-4" />
        <SidebarNav pathname={pathname} />
        <div className="mt-auto space-y-2">
          <Separator />
          <form action={logout}>
            <Button
              type="submit"
              variant="ghost"
              className="w-full justify-start text-muted-foreground"
              onClick={() => localStorage.removeItem("geo-token")}
            >
              <LogOut className="mr-2 size-4" />
              退出登录
            </Button>
          </form>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b bg-card px-4 lg:hidden">
          <div className="flex items-center gap-2 font-semibold">
            <Sparkles className="size-5 text-primary" />
            GEO 智能体
          </div>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-4">
              <div className="flex items-center gap-2 pb-4 font-semibold">
                <Sparkles className="size-5 text-primary" />
                GEO 智能体
              </div>
              <SidebarNav
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
              />
              <form action={logout} className="mt-4">
                <Button
                  type="submit"
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground"
                  onClick={() => localStorage.removeItem("geo-token")}
                >
                  <LogOut className="mr-2 size-4" />
                  退出登录
                </Button>
              </form>
            </SheetContent>
          </Sheet>
        </header>

        <header className="hidden h-14 items-center justify-end gap-2 border-b bg-card px-6 lg:flex">
          <ThemeToggle />
          <Avatar className="size-8">
            <AvatarFallback className="text-xs">AD</AvatarFallback>
          </Avatar>
        </header>

        <main className="flex-1 overflow-auto bg-background p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

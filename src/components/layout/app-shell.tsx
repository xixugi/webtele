import type { ReactNode } from "react"
import {
  BellIcon,
  ClapperboardIcon,
  CompassIcon,
  LayoutGridIcon,
  MoonIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  SunIcon,
  VideoIcon,
} from "lucide-react"

import { useTheme } from "@/components/theme-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import type { Page, TelegramChannel } from "@/types"

type AppShellProps = {
  children: ReactNode
  page: Page
  channels: TelegramChannel[]
  query: string
  onQueryChange: (value: string) => void
  onNavigate: (page: Page) => void
  onConnect: () => void
}

const navItems = [
  { page: "home" as const, label: "Beranda", icon: CompassIcon },
  { page: "library" as const, label: "Pustaka", icon: LayoutGridIcon },
  { page: "channels" as const, label: "Sumber Channel", icon: ClapperboardIcon },
]

export function AppShell({
  children,
  page,
  channels,
  query,
  onQueryChange,
  onNavigate,
  onConnect,
}: AppShellProps) {
  const { theme, setTheme } = useTheme()

  return (
    <div className="min-h-svh bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r bg-sidebar px-4 py-5 lg:flex">
        <div className="flex items-center gap-2 px-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <VideoIcon className="size-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">Telespace</span>
        </div>

        <nav className="mt-10 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = page === item.page
            return (
              <Button
                key={item.page}
                variant={isActive ? "secondary" : "ghost"}
                className="w-full justify-start rounded-xl px-3"
                onPress={() => onNavigate(item.page)}
              >
                <Icon />
                {item.label}
              </Button>
            )
          })}
        </nav>

        <div className="mt-7 px-2 text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Channel terhubung
        </div>
        <div className="mt-3 space-y-1">
          {channels.slice(0, 1).map((channel) => (
            <Button
              key={channel.id}
              variant="ghost"
              className="w-full justify-start rounded-xl px-2"
              onPress={() => onNavigate("channels")}
            >
              <span
                className={`size-2 rounded-full ${
                  channel.status === "syncing"
                    ? "bg-amber-500"
                    : "bg-emerald-500"
                }`}
              />
              <span className="truncate">{channel.name}</span>
            </Button>
          ))}
        </div>

        <div className="mt-auto space-y-1">
          <Button
            variant="ghost"
            className="w-full justify-start rounded-xl px-3"
            onPress={onConnect}
          >
            <SettingsIcon />
            Ganti channel
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start rounded-xl px-3"
          >
            <SettingsIcon />
            Pengaturan
          </Button>
          <Separator className="my-3" />
          <div className="flex items-center gap-3 px-2">
            <Avatar className="size-9">
              <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80" />
              <AvatarFallback>AR</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">Ari Ramadhan</p>
              <p className="truncate text-xs text-muted-foreground">
                Personal space
              </p>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <VideoIcon className="size-4" />
            </span>
          </div>
          <div className="relative ml-auto w-full max-w-md lg:ml-0">
            <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              aria-label="Cari video"
              placeholder="Cari video, channel, atau kategori..."
              className="h-9 bg-muted/60 pl-9"
            />
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Ganti tema"
              onPress={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </Button>
            <Button variant="ghost" size="icon" aria-label="Notifikasi">
              <BellIcon />
              <span className="absolute mt-[-15px] ml-[15px] size-1.5 rounded-full bg-primary" />
            </Button>
            <Button onPress={onConnect} className="hidden rounded-xl sm:flex">
              <PlusIcon />
              {channels.length ? "Ganti channel" : "Hubungkan channel"}
            </Button>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>

        <nav className="fixed right-0 bottom-0 left-0 z-40 flex border-t bg-background/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl lg:hidden">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <Button
                key={item.page}
                variant={page === item.page ? "secondary" : "ghost"}
                className="h-12 flex-1 flex-col gap-0 rounded-xl px-2 text-[11px]"
                onPress={() => onNavigate(item.page)}
              >
                <Icon className="size-4" />
                {item.label}
              </Button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

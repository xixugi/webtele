import { useEffect, useRef, type ReactNode } from "react"
import {
  MoonIcon,
  SearchIcon,
  SunIcon,
  VideoIcon,
  XIcon,
} from "lucide-react"

import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type AppShellProps = {
  children: ReactNode
  query: string
  onQueryChange: (value: string) => void
}

export function AppShell({
  children,
  query,
  onQueryChange,
}: AppShellProps) {
  const { theme, setTheme } = useTheme()
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      if (event.key === "/" && !isTyping) {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if (event.key === "Escape" && document.activeElement === searchRef.current) {
        onQueryChange("")
        searchRef.current?.blur()
      }
    }
    window.addEventListener("keydown", focusSearch)
    return () => window.removeEventListener("keydown", focusSearch)
  }, [onQueryChange])

  return (
    <div className="min-h-svh bg-black text-white">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-white/10 bg-black/90 px-3 backdrop-blur-xl sm:px-6">
        <div className="flex shrink-0 items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white text-black">
            <VideoIcon className="size-5" />
          </span>
          <span className="hidden text-lg font-semibold tracking-tight sm:block">
            Telespace
          </span>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/50" />
          <Input
            ref={searchRef}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            aria-label="Cari video"
            placeholder="Cari video..."
            className="h-10 rounded-xl border-white/10 bg-white/10 pr-16 pl-9 text-white shadow-none placeholder:text-white/40 focus-visible:border-white/25 focus-visible:bg-white/15 focus-visible:ring-white/15"
          />
          {query ? (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Hapus pencarian"
              onPress={() => onQueryChange("")}
              className="absolute top-1/2 right-2 -translate-y-1/2 text-white hover:bg-white/10 hover:text-white"
            >
              <XIcon />
            </Button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-white/15 px-1.5 py-0.5 font-sans text-[10px] text-white/40 sm:block">
              /
            </kbd>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Ganti tema"
          onPress={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="shrink-0 text-white hover:bg-white/10 hover:text-white"
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </Button>
      </header>

      <main>{children}</main>
    </div>
  )
}

import { useCallback, useEffect, useMemo, useState } from "react"

import { AppShell } from "@/components/layout/app-shell"
import { telegramApi } from "@/lib/telegram-api"
import { HomePage } from "@/pages/home-page"
import type { Video } from "@/types"

export function App() {
  const [query, setQuery] = useState("")
  const [videoList, setVideoList] = useState<Video[]>([])

  const refreshCatalog = useCallback(async () => {
    try {
      const status = await telegramApi.status()
      if (!status.connected) return

      const catalog = await telegramApi.catalog()
      setVideoList(catalog.videos)
    } catch {
      setVideoList([])
    }
  }, [])

  useEffect(() => {
    const initialRefresh = window.setTimeout(refreshCatalog, 0)
    const interval = window.setInterval(refreshCatalog, 15_000)
    return () => {
      window.clearTimeout(initialRefresh)
      window.clearInterval(interval)
    }
  }, [refreshCatalog])

  const filteredVideos = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    if (!normalizedQuery) return videoList

    return videoList.filter((video) =>
      [video.title, video.channel, video.category].some((value) =>
        value.toLowerCase().includes(normalizedQuery)
      )
    )
  }, [query, videoList])

  return (
    <AppShell
      query={query}
      onQueryChange={setQuery}
    >
      <HomePage videos={filteredVideos} query={query} />
    </AppShell>
  )
}

export default App

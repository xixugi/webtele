import { useCallback, useEffect, useMemo, useState } from "react"

import { AppShell } from "@/components/layout/app-shell"
import { telegramApi } from "@/lib/telegram-api"
import { HomePage } from "@/pages/home-page"
import { VideoPage } from "@/pages/video-page"
import type { Video } from "@/types"

export function App() {
  const [query, setQuery] = useState("")
  const [videoList, setVideoList] = useState<Video[]>([])
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null)
  const [libraryScrollPosition, setLibraryScrollPosition] = useState(0)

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

  useEffect(() => {
    const handlePopState = () => {
      setSelectedVideo(null)
      window.requestAnimationFrame(() => {
        window.scrollTo({
          top: libraryScrollPosition,
          left: 0,
          behavior: "instant",
        })
      })
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [libraryScrollPosition])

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
      {selectedVideo ? (
        <VideoPage
          video={selectedVideo}
          videos={videoList}
          onOpenVideo={setSelectedVideo}
          onBack={() => {
            window.history.back()
          }}
        />
      ) : (
        <HomePage
          videos={filteredVideos}
          query={query}
          onOpenVideo={(video) => {
            setLibraryScrollPosition(window.scrollY)
            window.history.pushState({ page: "video", videoId: video.id }, "", "#video")
            setSelectedVideo(video)
            window.scrollTo({ top: 0, behavior: "smooth" })
          }}
        />
      )}
    </AppShell>
  )
}

export default App

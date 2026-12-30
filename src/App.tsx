import { useCallback, useEffect, useMemo, useState } from "react"

import { AppShell } from "@/components/layout/app-shell"
import { ConnectTelegramDialog } from "@/components/telegram/connect-telegram-dialog"
import { telegramChannels, videos } from "@/data/videos"
import { telegramApi } from "@/lib/telegram-api"
import { ChannelsPage } from "@/pages/channels-page"
import { HomePage } from "@/pages/home-page"
import { LibraryPage } from "@/pages/library-page"
import { VideoPage } from "@/pages/video-page"
import type { Page, Video } from "@/types"

export function App() {
  const [page, setPage] = useState<Page>("home")
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null)
  const [query, setQuery] = useState("")
  const [isConnectOpen, setIsConnectOpen] = useState(false)
  const [channelList, setChannelList] = useState(telegramChannels)
  const [videoList, setVideoList] = useState(videos)
  const [backendMessage, setBackendMessage] = useState<string | null>(null)

  const refreshCatalog = useCallback(async () => {
    try {
      const status = await telegramApi.status()
      if (!status.connected) {
        setBackendMessage(status.message)
        return
      }

      const catalog = await telegramApi.catalog()
      setChannelList(catalog.channels)
      setVideoList(catalog.videos)
      setBackendMessage(null)
    } catch (error) {
      setBackendMessage(
        error instanceof Error ? error.message : "API Telegram tidak tersedia."
      )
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

  const openVideo = (video: Video) => {
    setSelectedVideo(video)
    setPage("video")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const navigate = (nextPage: Page) => {
    setPage(nextPage)
    if (nextPage !== "video") setSelectedVideo(null)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <AppShell
      page={page}
      channels={channelList}
      query={query}
      onQueryChange={setQuery}
      onNavigate={navigate}
      onConnect={() => setIsConnectOpen(true)}
    >
      {page === "home" && (
        <HomePage
          videos={filteredVideos}
          query={query}
          isDemo={Boolean(backendMessage)}
          onOpenVideo={openVideo}
          onNavigate={navigate}
          onConnect={() => setIsConnectOpen(true)}
        />
      )}
      {page === "library" && (
        <LibraryPage videos={filteredVideos} onOpenVideo={openVideo} />
      )}
      {page === "channels" && (
        <ChannelsPage
          channels={channelList}
          backendMessage={backendMessage}
          onConnect={() => setIsConnectOpen(true)}
        />
      )}
      {page === "video" && selectedVideo && (
        <VideoPage
          video={selectedVideo}
          videos={videoList}
          onOpenVideo={openVideo}
          onBack={() => navigate("home")}
        />
      )}
      <ConnectTelegramDialog
        isOpen={isConnectOpen}
        onOpenChange={setIsConnectOpen}
        onConnected={refreshCatalog}
      />
    </AppShell>
  )
}

export default App

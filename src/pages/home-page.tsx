import { SearchIcon } from "lucide-react"

import { VideoGrid } from "@/components/video/video-grid"
import type { Video } from "@/types"

type HomePageProps = {
  videos: Video[]
  query: string
  onOpenVideo: (video: Video) => void
}

export function HomePage({ videos, query, onOpenVideo }: HomePageProps) {
  const normalizedQuery = query.trim()

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-7 pb-12 sm:px-6 lg:px-8 lg:py-9">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {normalizedQuery
              ? `${videos.length} hasil ditemukan`
              : `${videos.length} video tersedia`}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {normalizedQuery
              ? `Hasil untuk “${normalizedQuery}”`
              : "Koleksi video"}
          </h1>
        </div>
      </div>

      {videos.length ? (
        <VideoGrid videos={videos} onOpenVideo={onOpenVideo} />
      ) : (
        <div className="flex min-h-[60svh] flex-col items-center justify-center rounded-3xl border border-dashed bg-muted/20 px-6 text-center">
          <SearchIcon className="mb-4 size-9 text-muted-foreground" />
          <h2 className="text-lg font-semibold">
            {normalizedQuery ? "Video tidak ditemukan" : "Video belum tersedia"}
          </h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            {normalizedQuery
              ? "Coba kata kunci lain yang lebih singkat."
              : "Pastikan channel Telegram pada .env dapat diakses oleh sesi login."}
          </p>
        </div>
      )}
    </div>
  )
}

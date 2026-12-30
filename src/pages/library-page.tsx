import { useState } from "react"
import { ListFilterIcon, LayoutGridIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { VideoGrid } from "@/components/video/video-grid"
import type { Video } from "@/types"

type LibraryPageProps = {
  videos: Video[]
  onOpenVideo: (video: Video) => void
}

export function LibraryPage({ videos, onOpenVideo }: LibraryPageProps) {
  const [category, setCategory] = useState("Semua")
  const categories = [
    "Semua",
    ...Array.from(new Set(videos.map((video) => video.category))),
  ]
  const displayedVideos =
    category === "Semua"
      ? videos
      : videos.filter((video) => video.category === category)

  return (
    <div className="pb-20 lg:pb-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="secondary" className="mb-3">
            <LayoutGridIcon className="size-3" />
            {videos.length} video tersedia
          </Badge>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Pustaka video
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Semua video dari channel Telegram yang terhubung.
          </p>
        </div>
        <Button variant="outline" className="w-fit">
          <ListFilterIcon />
          Terbaru
        </Button>
      </div>

      <div className="scrollbar-none -mx-4 my-7 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {categories.map((item) => (
          <Button
            key={item}
            variant={category === item ? "default" : "outline"}
            size="sm"
            className="rounded-xl"
            onPress={() => setCategory(item)}
          >
            {item}
          </Button>
        ))}
      </div>

      {displayedVideos.length ? (
        <VideoGrid videos={displayedVideos} onOpenVideo={onOpenVideo} />
      ) : (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed text-center">
          <p className="font-medium">Video tidak ditemukan</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Coba kata kunci atau kategori lain.
          </p>
        </div>
      )}
    </div>
  )
}

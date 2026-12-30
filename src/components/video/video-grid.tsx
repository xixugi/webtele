import { VideoCard } from "@/components/video/video-card"
import type { Video } from "@/types"

type VideoGridProps = {
  videos: Video[]
  onOpenVideo: (video: Video) => void
}

export function VideoGrid({ videos, onOpenVideo }: VideoGridProps) {
  return (
    <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} onOpen={onOpenVideo} />
      ))}
    </div>
  )
}

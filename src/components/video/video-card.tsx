import { Clock3Icon, MoreHorizontalIcon, PlayIcon } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { Video } from "@/types"

type VideoCardProps = {
  video: Video
  onOpen: (video: Video) => void
  horizontal?: boolean
}

export function VideoCard({
  video,
  onOpen,
  horizontal = false,
}: VideoCardProps) {
  return (
    <article
      className={
        horizontal
          ? "group flex gap-3 rounded-2xl p-2 transition-colors hover:bg-muted/70"
          : "group min-w-0 rounded-2xl p-1.5 transition-colors hover:bg-muted/35"
      }
    >
      <button
        type="button"
        onClick={() => onOpen(video)}
        className={`relative block shrink-0 overflow-hidden bg-muted text-left outline-none ring-primary/40 focus-visible:ring-2 ${
          horizontal ? "w-36 rounded-xl sm:w-40" : "aspect-video w-full rounded-xl"
        }`}
        aria-label={`Putar ${video.title}`}
      >
        <img
          src={video.thumbnail}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/20" />
        <span className="absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 opacity-0 shadow-lg transition-all group-hover:scale-105 group-hover:opacity-100 group-focus-within:opacity-100">
          <PlayIcon className="ml-0.5 size-4 fill-current" />
        </span>
        <Badge className="absolute right-2 bottom-2 border-0 bg-black/75 text-white">
          {video.duration}
        </Badge>
        {video.progress !== undefined && (
          <Progress
            aria-label="Progres menonton"
            value={video.progress}
            className="absolute inset-x-0 bottom-0 gap-0"
          />
        )}
      </button>

      <div className={horizontal ? "min-w-0 flex-1 py-1" : "mt-3 flex gap-3"}>
        {!horizontal && (
          <Avatar className="size-8">
            <AvatarImage src={video.avatar || undefined} alt={video.channel} />
            <AvatarFallback>{video.channel.slice(0, 2)}</AvatarFallback>
          </Avatar>
        )}
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpen(video)}
            className="line-clamp-2 text-left text-sm font-medium leading-snug hover:text-primary"
          >
            {video.title}
          </button>
          <p className="mt-1 truncate text-xs text-muted-foreground">{video.channel}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted-foreground sm:text-xs">
            <span>{video.views} ditonton</span>
            <span>·</span>
            <span>{video.uploaded}</span>
          </p>
          {horizontal && (
            <div className="mt-3 flex items-center gap-2">
              <Badge variant="secondary">{video.category}</Badge>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock3Icon className="size-3" />
                {video.duration}
              </span>
            </div>
          )}
        </div>
        {!horizontal && (
          <Button variant="ghost" size="icon-xs" aria-label="Menu video">
            <MoreHorizontalIcon />
          </Button>
        )}
      </div>
    </article>
  )
}

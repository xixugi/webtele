import { useEffect, useState } from "react"
import {
  ArrowLeftIcon,
  CheckIcon,
  Clock3Icon,
  EyeIcon,
  MoreHorizontalIcon,
  PauseIcon,
  PlayIcon,
  Share2Icon,
  Volume2Icon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { VideoCard } from "@/components/video/video-card"
import { telegramApi, type TelegramComment } from "@/lib/telegram-api"
import type { Video } from "@/types"

type VideoPageProps = {
  video: Video
  videos: Video[]
  onOpenVideo: (video: Video) => void
  onBack: () => void
}

export function VideoPage({
  video,
  videos,
  onOpenVideo,
  onBack,
}: VideoPageProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [comments, setComments] = useState<TelegramComment[]>([])
  const [commentsCount, setCommentsCount] = useState(0)
  const [commentsLoading, setCommentsLoading] = useState(true)
  const suggestions = videos.filter((item) => item.id !== video.id).slice(0, 4)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [video.id])

  useEffect(() => {
    let active = true
    setCommentsLoading(true)
    setComments([])
    telegramApi
      .comments(video.id)
      .then((result) => {
        if (!active) return
        setComments(result.comments)
        setCommentsCount(result.count)
      })
      .catch(() => {
        if (active) setCommentsCount(0)
      })
      .finally(() => {
        if (active) setCommentsLoading(false)
      })
    return () => {
      active = false
    }
  }, [video.id])

  return (
    <div className="pb-20 lg:pb-8">
      <Button variant="ghost" size="sm" onPress={onBack} className="mb-4">
        <ArrowLeftIcon />
        Kembali
      </Button>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <div className="group relative aspect-video overflow-hidden rounded-3xl bg-black shadow-sm">
            {video.streamUrl ? (
              <video
                src={video.streamUrl}
                poster={video.thumbnail || undefined}
                controls
                autoPlay
                playsInline
                className="h-full w-full object-contain"
              >
                Browser Anda tidak mendukung pemutar video.
              </video>
            ) : (
              <>
                <img
                  src={video.thumbnail}
                  alt=""
                  className={`h-full w-full object-cover transition-opacity ${
                    isPlaying ? "opacity-70" : "opacity-100"
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/15" />
              </>
            )}
            {!video.streamUrl && (
              <>
                <button
                  type="button"
                  onClick={() => setIsPlaying((playing) => !playing)}
                  className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-black shadow-xl transition-transform hover:scale-105"
                  aria-label={isPlaying ? "Jeda video" : "Putar video"}
                >
                  {isPlaying ? (
                    <PauseIcon className="size-6 fill-current" />
                  ) : (
                    <PlayIcon className="ml-1 size-6 fill-current" />
                  )}
                </button>
                {isPlaying && (
                  <div className="absolute top-1/2 left-1/2 mt-16 -translate-x-1/2 rounded-full bg-black/45 px-3 py-1 text-xs text-white backdrop-blur-sm">
                    Pratinjau player
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-4 text-white sm:p-5">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-white hover:bg-white/20 hover:text-white"
                    aria-label={isPlaying ? "Jeda" : "Putar"}
                    onPress={() => setIsPlaying((playing) => !playing)}
                  >
                    {isPlaying ? <PauseIcon /> : <PlayIcon />}
                  </Button>
                  <Volume2Icon className="size-4" />
                  <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/35">
                    <span
                      className={`block h-full rounded-full bg-white ${
                        isPlaying ? "w-1/3" : "w-0"
                      }`}
                    />
                  </span>
                  <span className="text-xs">00:00 / {video.duration}</span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-white hover:bg-white/20 hover:text-white"
                    aria-label="Menu video"
                  >
                    <MoreHorizontalIcon />
                  </Button>
                </div>
              </>
            )}
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{video.category}</Badge>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <EyeIcon className="size-3" />
                {video.views} ditonton
              </span>
              <span className="text-xs text-muted-foreground">·</span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock3Icon className="size-3" />
                {video.uploaded}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              {video.title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar className="size-10">
                  <AvatarImage
                    src={video.avatar || undefined}
                    alt={video.channel}
                  />
                  <AvatarFallback>{video.channel.slice(0, 2)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{video.channel}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CheckIcon className="size-3 text-sky-600" />
                    Terhubung dari Telegram
                  </p>
                </div>
              </div>
              <Button variant="outline">
                <Share2Icon />
                Bagikan
              </Button>
            </div>
            <Separator className="my-6" />
            <div className="rounded-2xl bg-muted/50 p-5">
              <h2 className="text-sm font-medium">Tentang video ini</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {video.description}
              </p>
            </div>
            <section className="mt-8">
              <h2 className="font-semibold">
                Komentar{commentsCount ? ` (${commentsCount})` : ""}
              </h2>
              <div className="mt-4 space-y-4">
                {commentsLoading ? (
                  <p className="py-6 text-sm text-muted-foreground">
                    Memuat komentar Telegram...
                  </p>
                ) : comments.length ? (
                  comments.map((comment) => (
                    <article
                      key={comment.id}
                      className="flex gap-3 rounded-2xl border bg-card p-4"
                    >
                      <Avatar className="size-9 shrink-0">
                        <AvatarFallback>
                          {comment.author.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <p className="text-sm font-medium">{comment.author}</p>
                          {comment.username && (
                            <span className="text-xs text-muted-foreground">
                              {comment.username}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 break-words text-sm leading-6 text-muted-foreground">
                          {comment.text}
                        </p>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed px-5 py-8 text-center text-sm text-muted-foreground">
                    Belum ada komentar pada video ini.
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        <aside>
          <h2 className="mb-4 text-base font-medium">Video berikutnya</h2>
          <div className="space-y-2">
            {suggestions.map((item) => (
              <VideoCard
                key={item.id}
                video={item}
                onOpen={onOpenVideo}
                horizontal
              />
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}

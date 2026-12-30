import { useEffect, useRef, useState } from "react"
import {
  HeartIcon,
  MessageCircleIcon,
  SearchIcon,
  Share2Icon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import type { Page, Video } from "@/types"

type HomePageProps = {
  videos: Video[]
  query: string
  isDemo: boolean
  onOpenVideo: (video: Video) => void
  onNavigate: (page: Page) => void
  onConnect: () => void
}

type FeedVideoProps = {
  video: Video
  isActive: boolean
  muted: boolean
  onMutedChange: (muted: boolean) => void
  onActive: () => void
}

function FeedVideo({
  video,
  isActive,
  muted,
  onMutedChange,
  onActive,
}: FeedVideoProps) {
  const itemRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [liked, setLiked] = useState(false)

  useEffect(() => {
    const element = itemRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
          onActive()
        }
      },
      { threshold: 0.65 }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [onActive])

  useEffect(() => {
    const player = videoRef.current
    if (!player) return

    if (isActive) {
      void player.play().catch(() => undefined)
    } else {
      player.pause()
    }
  }, [isActive])

  return (
    <article
      ref={itemRef}
      className="feed-item relative flex min-h-[calc(100svh-4rem)] snap-start items-center justify-center overflow-hidden bg-black lg:min-h-[calc(100svh-4.5rem)]"
    >
      <div className="relative h-[calc(100svh-4rem)] max-h-[900px] w-full overflow-hidden bg-neutral-950 sm:max-w-[min(100%,560px)] sm:rounded-2xl lg:h-[calc(100svh-6rem)]">
        {video.streamUrl ? (
          <video
            ref={videoRef}
            src={isActive ? video.streamUrl : undefined}
            poster={video.thumbnail || undefined}
            muted={muted}
            loop
            controls
            playsInline
            preload={isActive ? "auto" : "none"}
            onClick={(event) => {
              const player = event.currentTarget
              if (player.paused) void player.play()
              else player.pause()
            }}
            className="h-full w-full object-contain"
          />
        ) : (
          <img
            src={video.thumbnail || undefined}
            alt=""
            className="h-full w-full object-cover"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

        <div className="absolute inset-x-0 bottom-0 flex items-end gap-4 p-4 pr-20 pb-6 text-white sm:p-6 sm:pr-20">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex items-center gap-2">
              <Avatar className="size-9 border border-white/20">
                <AvatarImage src={video.avatar || undefined} alt={video.channel} />
                <AvatarFallback className="bg-white/15 text-white">
                  {video.channel.slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <span className="truncate text-sm font-semibold">{video.channel}</span>
            </div>
            <h2 className="line-clamp-2 text-base font-semibold leading-snug sm:text-lg">
              {video.title}
            </h2>
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-white/75 sm:text-sm">
              {video.description}
            </p>
            <div className="mt-3 flex items-center gap-2 text-[11px] text-white/65">
              <span>{video.views} ditonton</span>
              <span>·</span>
              <span>{video.uploaded}</span>
            </div>
          </div>
        </div>

        <div className="absolute right-3 bottom-6 flex flex-col items-center gap-5 sm:right-5">
          <Button
            variant="ghost"
            size="icon"
            aria-label={muted ? "Nyalakan suara" : "Matikan suara"}
            onPress={() => onMutedChange(!muted)}
            className="rounded-full bg-black/35 text-white hover:bg-black/55 hover:text-white"
          >
            {muted ? <VolumeXIcon /> : <Volume2Icon />}
          </Button>
          <button
            type="button"
            onClick={() => setLiked((value) => !value)}
            className="flex flex-col items-center gap-1 text-white"
            aria-label={liked ? "Batal suka" : "Sukai video"}
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-black/35 backdrop-blur-sm">
              <HeartIcon
                className={`size-5 ${liked ? "fill-rose-500 text-rose-500" : ""}`}
              />
            </span>
            <span className="text-[10px]">{liked ? "Disukai" : "Suka"}</span>
          </button>
          <button
            type="button"
            className="flex flex-col items-center gap-1 text-white"
            aria-label="Komentar"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-black/35 backdrop-blur-sm">
              <MessageCircleIcon className="size-5" />
            </span>
            <span className="text-[10px]">Komentar</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              const url = `${window.location.origin}/?video=${encodeURIComponent(video.id)}`
              if (navigator.share) {
                await navigator.share({ title: video.title, url }).catch(() => undefined)
              } else {
                await navigator.clipboard.writeText(url).catch(() => undefined)
              }
            }}
            className="flex flex-col items-center gap-1 text-white"
            aria-label="Bagikan video"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-black/35 backdrop-blur-sm">
              <Share2Icon className="size-5" />
            </span>
            <span className="text-[10px]">Bagikan</span>
          </button>
        </div>
      </div>
    </article>
  )
}

export function HomePage({
  videos,
  query,
  isDemo,
  onConnect,
}: HomePageProps) {
  const [activeId, setActiveId] = useState(videos[0]?.id ?? "")
  const [muted, setMuted] = useState(true)
  const [visibleCount, setVisibleCount] = useState(12)
  const feed = videos.slice(0, visibleCount)

  useEffect(() => {
    if (!videos.some((video) => video.id === activeId)) {
      setActiveId(videos[0]?.id ?? "")
    }
  }, [activeId, videos])

  useEffect(() => {
    setVisibleCount(12)
  }, [query])

  return (
    <div className="-mx-4 -my-6 bg-black sm:-mx-6 sm:-my-6 lg:-mx-8 lg:-my-9">
      {feed.length ? (
        <div className="feed-scroll h-[calc(100svh-4rem)] snap-y snap-mandatory overflow-y-auto overscroll-contain lg:h-[calc(100svh-4.5rem)]">
          {feed.map((video) => (
            <FeedVideo
              key={video.id}
              video={video}
              isActive={activeId === video.id}
              muted={muted}
              onMutedChange={setMuted}
              onActive={() => setActiveId(video.id)}
            />
          ))}
          {visibleCount < videos.length && (
            <button
              type="button"
              onClick={() => setVisibleCount((count) => count + 12)}
              className="flex h-24 w-full items-center justify-center bg-neutral-950 text-sm font-medium text-white/70"
            >
              Muat video berikutnya
            </button>
          )}
        </div>
      ) : (
        <div className="flex h-[calc(100svh-4rem)] flex-col items-center justify-center px-6 text-center text-white lg:h-[calc(100svh-4.5rem)]">
          <SearchIcon className="mb-4 size-9 text-white/45" />
          <h1 className="text-xl font-semibold">Video tidak ditemukan</h1>
          <p className="mt-2 text-sm text-white/55">
            Coba kata kunci lain untuk pencarian “{query}”.
          </p>
        </div>
      )}

      {isDemo && (
        <button
          type="button"
          onClick={onConnect}
          className="fixed right-4 bottom-20 z-30 rounded-full border border-white/15 bg-black/70 px-4 py-2 text-xs text-white shadow-xl backdrop-blur-xl lg:right-8 lg:bottom-8"
        >
          Hubungkan Telegram
        </button>
      )}
    </div>
  )
}

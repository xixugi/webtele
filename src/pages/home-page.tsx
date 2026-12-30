import {
  ArrowRightIcon,
  CirclePlayIcon,
  PlusIcon,
  RadioIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { VideoGrid } from "@/components/video/video-grid"
import type { Page, Video } from "@/types"

type HomePageProps = {
  videos: Video[]
  isDemo: boolean
  onOpenVideo: (video: Video) => void
  onNavigate: (page: Page) => void
  onConnect: () => void
}

export function HomePage({
  videos,
  isDemo,
  onOpenVideo,
  onNavigate,
  onConnect,
}: HomePageProps) {
  const featured = videos.find((video) => video.featured) ?? videos[0]
  const recentVideos = videos.filter((video) => video.id !== featured?.id)

  return (
    <div className="space-y-10 pb-20 lg:pb-8">
      <section className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Selamat datang kembali,</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Apa yang ingin kamu tonton?
          </h1>
          {isDemo && (
            <p className="mt-2 text-xs text-amber-600">
              Mode pratinjau — backend Telegram belum terkonfigurasi.
            </p>
          )}
        </div>
        <Button
          variant="outline"
          className="hidden sm:flex"
          onPress={() => onNavigate("library")}
        >
          Semua video
          <ArrowRightIcon />
        </Button>
      </section>

      {featured && (
        <section className="grid overflow-hidden rounded-3xl border bg-card shadow-sm lg:grid-cols-[1.4fr_1fr]">
          <button
            type="button"
            onClick={() => onOpenVideo(featured)}
            className="group relative min-h-72 overflow-hidden bg-muted text-left sm:min-h-96"
          >
            <img
              src={featured.thumbnail}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
            <span className="absolute bottom-5 left-5 flex size-12 items-center justify-center rounded-full bg-white text-black shadow-lg transition-transform group-hover:scale-105">
              <CirclePlayIcon className="size-5 fill-current" />
            </span>
            <Badge className="absolute right-5 bottom-5 border-0 bg-black/70 text-white">
              {featured.duration}
            </Badge>
          </button>
          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                <RadioIcon className="size-3" />
                Video unggulan
              </Badge>
              <span className="text-xs text-muted-foreground">
                {featured.category}
              </span>
            </div>
            <h2 className="mt-5 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
              {featured.title}
            </h2>
            <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">
              {featured.description}
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{featured.channel}</span>
              <span>·</span>
              <span>{featured.views} ditonton</span>
            </div>
            <Button
              className="mt-7 w-fit rounded-xl px-5"
              size="lg"
              onPress={() => onOpenVideo(featured)}
            >
              <CirclePlayIcon />
              Tonton sekarang
            </Button>
          </div>
        </section>
      )}

      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Baru ditambahkan</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Video terbaru dari channel Telegram Anda.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onPress={() => onNavigate("library")}
          >
            Lihat semua
            <ArrowRightIcon />
          </Button>
        </div>
        <VideoGrid videos={recentVideos} onOpenVideo={onOpenVideo} />
      </section>

      <section className="flex flex-col gap-5 rounded-3xl border bg-muted/35 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-600">
            <PlusIcon className="size-5" />
          </div>
          <div>
            <h3 className="font-medium">Ubah channel sumber Telegram</h3>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Website ini memakai satu channel. Mengganti sumber akan
              menampilkan video baru dari channel yang dipilih.
            </p>
          </div>
        </div>
        <Button variant="outline" onPress={onConnect} className="rounded-xl">
          Atur channel
        </Button>
      </section>
    </div>
  )
}

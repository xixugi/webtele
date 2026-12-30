import {
  CheckIcon,
  LoaderCircleIcon,
  RefreshCwIcon,
  SettingsIcon,
  UsersIcon,
  VideoIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

type ChannelsPageProps = {
  channels: TelegramChannel[]
  backendMessage: string | null
  onConnect: () => void
}

import type { TelegramChannel } from "@/types"

export function ChannelsPage({
  channels,
  backendMessage,
  onConnect,
}: ChannelsPageProps) {
  return (
    <div className="pb-20 lg:pb-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Sumber Channel
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Satu channel Telegram menjadi sumber seluruh video.
          </p>
        </div>
        <Button onPress={onConnect} className="w-fit rounded-xl">
          <SettingsIcon />
          {channels.length ? "Ganti channel" : "Hubungkan channel"}
        </Button>
      </div>

      {backendMessage && (
        <div className="mt-6 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
          Mode pratinjau. {backendMessage}
        </div>
      )}

      <div className="mt-8">
        {channels.slice(0, 1).map((channel) => (
          <Card key={channel.id} className="max-w-xl rounded-3xl">
            <CardHeader className="flex-row items-start gap-3">
              <Avatar className="size-12">
                <AvatarImage
                  src={channel.avatar || undefined}
                  alt={channel.name}
                />
                <AvatarFallback>{channel.name.slice(0, 2)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-medium">{channel.name}</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {channel.handle}
                </p>
              </div>
              <Badge
                variant={channel.status === "connected" ? "secondary" : "outline"}
              >
                {channel.status === "connected" ? (
                  <CheckIcon className="size-3 text-emerald-600" />
                ) : (
                  <LoaderCircleIcon className="size-3 animate-spin" />
                )}
                {channel.status === "connected" ? "Aktif" : "Sinkronisasi"}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-muted/50 p-3">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <VideoIcon className="size-3.5" />
                    Video
                  </p>
                  <p className="mt-1 text-xl font-semibold">{channel.videos}</p>
                </div>
                <div className="rounded-2xl bg-muted/50 p-3">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <UsersIcon className="size-3.5" />
                    Anggota
                  </p>
                  <p className="mt-1 text-xl font-semibold">{channel.members}</p>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
                <span>{channel.syncedAt}</span>
                <Button variant="ghost" size="icon-sm" aria-label="Sinkronkan channel">
                  <RefreshCwIcon />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {!channels.length && (
          <button
            type="button"
            onClick={onConnect}
            className="flex min-h-64 w-full max-w-xl flex-col items-center justify-center rounded-3xl border border-dashed p-6 text-center transition-colors hover:border-primary/30 hover:bg-muted/30"
          >
            <span className="flex size-11 items-center justify-center rounded-2xl bg-muted">
              <SettingsIcon className="size-5" />
            </span>
            <span className="mt-4 text-sm font-medium">Pilih channel sumber</span>
            <span className="mt-1 max-w-56 text-xs text-muted-foreground">
              Hubungkan satu channel Telegram publik atau privat.
            </span>
          </button>
        )}
      </div>
    </div>
  )
}

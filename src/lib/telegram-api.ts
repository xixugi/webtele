import type { TelegramChannel, Video } from "@/types"

type Catalog = {
  channels: TelegramChannel[]
  videos: Video[]
}

export type TelegramStatus = {
  connected: boolean
  configured: boolean
  botUsername: string | null
  channelId?: string
  message: string
}

export type TelegramComment = {
  id: string
  author: string
  username: string | null
  text: string
  createdAt: number
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init)
  const payload = await response.json()
  if (!response.ok) {
    throw new Error(payload.message || "Permintaan ke server gagal.")
  }
  return payload as T
}

export const telegramApi = {
  status: () => request<TelegramStatus>("/api/telegram/status"),
  catalog: () => request<Catalog>("/api/catalog"),
  comments: (videoId: string) =>
    request<{ count: number; comments: TelegramComment[] }>(
      `/api/telegram/comments/${encodeURIComponent(videoId)}`
    ),
  connect: (channel: string) =>
    request<TelegramChannel>("/api/telegram/channels", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ channel }),
    }),
}

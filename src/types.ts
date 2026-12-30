export type Page = "home" | "library" | "channels" | "video"

export type Video = {
  id: string
  title: string
  description: string
  channel: string
  category: string
  duration: string
  views: string
  uploaded: string
  thumbnail: string
  avatar: string
  streamUrl?: string
  createdAt?: number
  progress?: number
  featured?: boolean
}

export type TelegramChannel = {
  id: string
  name: string
  handle: string
  avatar: string
  videos: number
  members: string
  syncedAt: string
  status: "connected" | "syncing"
}

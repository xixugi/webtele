import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { execFile } from "node:child_process"
import { promisify } from "node:util"
import bigInt from "big-integer"
import { Api, TelegramClient } from "teleproto"
import { StringSession } from "teleproto/sessions"

const dataPath = resolve(".data", "telegram.json")
const thumbnailPath = resolve(".data", "thumbnails")
const execFileAsync = promisify(execFile)
const thumbnailJobs = new Map()
const commentsCache = new Map()

function readEnvFile(contents) {
  for (const line of contents.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const separator = trimmed.indexOf("=")
    if (separator === -1) continue
    const key = trimmed.slice(0, separator).trim()
    const value = trimmed.slice(separator + 1).trim().replace(/^(['"])(.*)\1$/, "$2")
    if (!(key in process.env)) process.env[key] = value
  }
}

try {
  readEnvFile(await readFile(".env", "utf8"))
} catch (error) {
  if (error.code !== "ENOENT") throw error
}

const apiId = Number(process.env.TELEGRAM_API_ID)
const apiHash = process.env.TELEGRAM_API_HASH
const sessionString = process.env.TELEGRAM_SESSION
const configuredChannelId = process.env.TELEGRAM_CHANNEL_ID?.trim()

let state = {
  channels: {},
  videos: {},
  lastMessageId: 0,
}

try {
  state = JSON.parse(await readFile(dataPath, "utf8"))
} catch (error) {
  if (error.code !== "ENOENT") throw error
}

let client
let channel
let connecting
let syncing

function requireTelegramConfig() {
  const missing = []
  if (!apiId) missing.push("TELEGRAM_API_ID")
  if (!apiHash) missing.push("TELEGRAM_API_HASH")
  if (!sessionString) missing.push("TELEGRAM_SESSION")
  if (!configuredChannelId) missing.push("TELEGRAM_CHANNEL_ID")

  if (missing.length) {
    const error = new Error(
      `Konfigurasi belum lengkap: ${missing.join(", ")}. Jalankan npm run telegram:login terlebih dahulu.`
    )
    error.status = 503
    throw error
  }
}

async function persist() {
  await mkdir(dirname(dataPath), { recursive: true })
  await writeFile(dataPath, JSON.stringify(state, null, 2), "utf8")
}

function durationLabel(seconds = 0) {
  const minutes = Math.floor(seconds / 60)
  const remainder = Math.floor(seconds % 60)
  return `${minutes}:${String(remainder).padStart(2, "0")}`
}

function relativeDate(timestamp) {
  const elapsed = Math.max(0, Date.now() - timestamp * 1000)
  const minutes = Math.floor(elapsed / 60000)
  if (minutes < 60) return `${Math.max(1, minutes)} menit lalu`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} jam lalu`
  return `${Math.floor(hours / 24)} hari lalu`
}

function channelFromEntity(entity) {
  return {
    id: String(entity.id),
    name: entity.title || entity.username || "Channel Telegram",
    handle: entity.username ? `@${entity.username}` : configuredChannelId,
    avatar: "/api/telegram/channel/avatar",
    videos: Object.values(state.videos).length,
    members: "—",
    syncedAt: "Aktif",
    status: "connected",
  }
}

function videoFromMessage(message, sourceChannel) {
  const document = message.media?.document
  if (!(document instanceof Api.Document)) return null
  if (!document.mimeType?.startsWith("video/")) return null

  const duration = document.attributes
    .filter((attribute) => attribute instanceof Api.DocumentAttributeVideo)
    .reduce((value, attribute) => Math.max(value, attribute.duration || 0), 0)
  const fileId = String(message.id)

  return {
    id: `${sourceChannel.id}-${message.id}`,
    fileId,
    messageId: message.id,
    chatId: sourceChannel.id,
    title: message.text?.trim() || "Video tanpa judul",
    description: message.text || "Video dibagikan dari channel Telegram.",
    channel: sourceChannel.name,
    category: "Telegram",
    duration: durationLabel(duration),
    views: message.views ? `${message.views}` : "—",
    uploaded: relativeDate(message.date),
    createdAt: message.date,
    size: Number(document.size.toString()),
    mimeType: document.mimeType,
    thumbnail: `/api/telegram/media/${encodeURIComponent(
      `${sourceChannel.id}-${message.id}`
    )}`,
    avatar: sourceChannel.avatar,
    streamUrl: `/api/telegram/stream/${encodeURIComponent(
      `${sourceChannel.id}-${message.id}`
    )}`,
  }
}

async function connect() {
  requireTelegramConfig()
  if (client?.connected) return
  if (connecting) return connecting

  connecting = (async () => {
    client = new TelegramClient(
      new StringSession(sessionString),
      apiId,
      apiHash,
      { connectionRetries: 5 }
    )
    await client.connect()
    if (!(await client.checkAuthorization())) {
      const error = new Error(
        "TELEGRAM_SESSION tidak valid. Jalankan npm run telegram:login."
      )
      error.status = 503
      throw error
    }

    channel = await client.getEntity(configuredChannelId)
    const savedChannel = channelFromEntity(channel)
    const [previousChannel] = Object.values(state.channels)
    if (previousChannel && previousChannel.id !== savedChannel.id) {
      state = {
        channels: {},
        videos: {},
        lastMessageId: 0,
      }
    }
    state.channels = { [savedChannel.id]: savedChannel }
    await persist()
  })().finally(() => {
    connecting = null
  })

  return connecting
}

export async function getStatus() {
  try {
    await connect()
    await syncHistory()
    const botUsername =
      (await client.getMe())?.username || (await client.getMe())?.firstName || "akun"
    return {
      connected: true,
      configured: true,
      botUsername,
      channelId: configuredChannelId,
      message: "Sesi MTProto dan channel sumber siap melakukan stream.",
    }
  } catch (error) {
    return {
      connected: false,
      configured: false,
      botUsername: null,
      channelId: configuredChannelId,
      message: error.message,
    }
  }
}

export function getCatalog() {
  const [activeChannel] = Object.values(state.channels)
  return {
    channels: activeChannel ? [activeChannel] : [],
    videos: Object.values(state.videos)
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((video) => ({
        ...video,
        avatar: activeChannel?.avatar || video.avatar,
        uploaded: relativeDate(video.createdAt),
      })),
  }
}

async function syncHistory({ full = false } = {}) {
  await connect()
  if (syncing) return syncing

  syncing = (async () => {
    const activeChannel = channelFromEntity(channel)
    const limit = Number(process.env.TELEGRAM_HISTORY_LIMIT || 500)
    const previousMessageId = full ? 0 : state.lastMessageId || 0
    let newestMessageId = previousMessageId

    for await (const message of client.iterMessages(channel, { limit })) {
      if (message.id <= previousMessageId) break
      newestMessageId = Math.max(newestMessageId, message.id)
      const video = videoFromMessage(message, activeChannel)
      if (!video) continue
      state.videos[video.id] = video
    }

    state.lastMessageId = newestMessageId
    const count = Object.values(state.videos).filter(
      (video) => video.chatId === activeChannel.id
    ).length
    state.channels = {
      [activeChannel.id]: {
        ...activeChannel,
        videos: count,
        syncedAt: "Baru saja",
      },
    }
    state.videos = Object.fromEntries(
      Object.entries(state.videos).filter(
        ([, video]) => video.chatId === activeChannel.id
      )
    )
    await persist()
  })().finally(() => {
    syncing = null
  })

  return syncing
}

export async function pollUpdates() {
  await syncHistory()
}

export async function connectChannel(identifier) {
  if (identifier !== configuredChannelId) {
    const error = new Error(
      `Channel dikunci melalui TELEGRAM_CHANNEL_ID. Ubah nilainya menjadi ${identifier} dan restart server.`
    )
    error.status = 409
    throw error
  }
  await connect()
  await syncHistory({ full: true })
  return Object.values(state.channels)[0]
}

async function getVideoMessage(videoId) {
  await connect()
  const metadata = state.videos[videoId]
  if (!metadata) {
    await syncHistory({ full: true })
  }
  const video = state.videos[videoId]
  if (!video) {
    const error = new Error("Video tidak ditemukan.")
    error.status = 404
    throw error
  }

  const [message] = await client.getMessages(channel, {
    ids: [video.messageId],
  })
  if (!(message?.media?.document instanceof Api.Document)) {
    const error = new Error("Media Telegram tidak lagi tersedia.")
    error.status = 404
    throw error
  }
  return { message, video }
}

export async function getTelegramStream(videoId, range, signal) {
  const { message, video } = await getVideoMessage(videoId)
  const size = video.size
  const match = range?.match(/^bytes=(\d*)-(\d*)$/)
  let start = 0
  let end = size - 1

  if (match) {
    if (match[1]) {
      start = Number(match[1])
      end = match[2] ? Number(match[2]) : size - 1
    } else if (match[2]) {
      const suffix = Number(match[2])
      start = Math.max(0, size - suffix)
    }
  }
  if (start >= size || end < start) {
    const error = new Error("Rentang byte tidak valid.")
    error.status = 416
    throw error
  }

  end = Math.min(end, size - 1)
  return {
    start,
    end,
    size,
    mimeType: video.mimeType || "video/mp4",
    chunks: client.iterDownload(message, {
      offset: start,
      limit: end - start + 1,
      requestSize: 512 * 1024,
      signal,
    }),
  }
}

export async function getTelegramThumbnail(videoId) {
  const cachedPath = resolve(thumbnailPath, `${videoId}.jpg`)
  try {
    return await readFile(cachedPath)
  } catch (error) {
    if (error.code !== "ENOENT") throw error
  }

  const existingJob = thumbnailJobs.get(videoId)
  if (existingJob) return existingJob

  const job = createTelegramThumbnail(videoId, cachedPath)
  thumbnailJobs.set(videoId, job)
  try {
    return await job
  } finally {
    thumbnailJobs.delete(videoId)
  }
}

async function createTelegramThumbnail(videoId, cachedPath) {
  const { message } = await getVideoMessage(videoId)
  const tempPath = resolve(thumbnailPath, `${videoId}.mp4`)
  await mkdir(thumbnailPath, { recursive: true })

  try {
    await client.downloadMedia(message, { outputFile: tempPath })
    await execFileAsync("ffmpeg", [
      "-loglevel",
      "error",
      "-y",
      "-ss",
      "1",
      "-i",
      tempPath,
      "-frames:v",
      "1",
      "-vf",
      "scale=640:-2",
      "-q:v",
      "2",
      cachedPath,
    ])
    return await readFile(cachedPath)
  } catch (error) {
    console.error(`Thumbnail frame gagal untuk ${videoId}: ${error.message}`)
  } finally {
    await rm(tempPath, { force: true })
  }

  const thumbs = message.media?.document?.thumbs ?? []
  const largestThumb = [...thumbs]
    .filter((thumb) => !(thumb instanceof Api.PhotoStrippedSize))
    .sort((left, right) => {
      const leftSize = "size" in left ? Number(left.size) : 0
      const rightSize = "size" in right ? Number(right.size) : 0
      return rightSize - leftSize
    })[0]
  const buffer = await client.downloadMedia(message, { thumb: largestThumb })
  if (!buffer || typeof buffer === "string") {
    const error = new Error("Thumbnail tidak tersedia.")
    error.status = 404
    throw error
  }
  return buffer
}

export async function getTelegramChannelAvatar() {
  await connect()
  const buffer = await client.downloadProfilePhoto(channel, { isBig: true })
  if (!buffer || typeof buffer === "string") {
    const error = new Error("Foto profil channel tidak tersedia.")
    error.status = 404
    throw error
  }
  return buffer
}

export async function getTelegramComments(videoId) {
  const cached = commentsCache.get(videoId)
  if (cached && Date.now() - cached.at < 30_000) return cached.value

  const { message } = await getVideoMessage(videoId)
  const replyCount = message.replies?.replies ?? 0
  if (!replyCount) {
    return { count: 0, comments: [] }
  }

  const result = await client.invoke(
    new Api.messages.GetReplies({
      peer: await client.getInputEntity(channel),
      msgId: message.id,
      offsetId: 0,
      offsetDate: 0,
      addOffset: 0,
      limit: 100,
      maxId: 0,
      minId: 0,
      hash: bigInt(0),
    })
  )
  const users = new Map(
    (result.users ?? []).map((user) => [String(user.id), user])
  )
  const comments = (result.messages ?? [])
    .filter((comment) => comment instanceof Api.Message)
    .map((comment) => {
      const senderId =
        comment.fromId instanceof Api.PeerUser
          ? String(comment.fromId.userId)
          : ""
      const sender = users.get(senderId)
      const sticker = comment.media?.document?.attributes?.find(
        (attribute) => attribute instanceof Api.DocumentAttributeSticker
      )
      return {
        id: String(comment.id),
        author:
          [sender?.firstName, sender?.lastName].filter(Boolean).join(" ") ||
          sender?.username ||
          "Pengguna Telegram",
        username: sender?.username ? `@${sender.username}` : null,
        text:
          comment.message?.trim() ||
          (sticker?.alt ? `Sticker ${sticker.alt}` : "Media"),
        createdAt: comment.date,
      }
    })
  const value = { count: result.count ?? comments.length, comments }
  commentsCache.set(videoId, { at: Date.now(), value })
  return value
}

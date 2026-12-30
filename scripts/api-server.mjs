import { createReadStream } from "node:fs"
import { stat } from "node:fs/promises"
import { createServer } from "node:http"
import { extname, resolve, sep } from "node:path"

import {
  connectChannel,
  getCatalog,
  getStatus,
  getTelegramChannelAvatar,
  getTelegramComments,
  getTelegramStream,
  getTelegramThumbnail,
  pollUpdates,
} from "./telegram-service.mjs"

const port = Number(process.env.TELEGRAM_API_PORT ?? 3001)

function sendJson(response, status, body) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" })
  response.end(JSON.stringify(body))
}

async function readJson(request) {
  let body = ""
  for await (const chunk of request) {
    body += chunk
    if (body.length > 16_384) {
      const error = new Error("Body request terlalu besar.")
      error.status = 413
      throw error
    }
  }
  return body ? JSON.parse(body) : {}
}

async function streamFile(request, response, videoId) {
  const abort = new AbortController()
  response.on("close", () => abort.abort())
  const stream = await getTelegramStream(
    videoId,
    request.headers.range,
    abort.signal
  )
  response.writeHead(request.headers.range ? 206 : 200, {
    "cache-control": "no-store",
    "content-type": stream.mimeType,
    "accept-ranges": "bytes",
    "content-length": String(stream.end - stream.start + 1),
    "content-range": `bytes ${stream.start}-${stream.end}/${stream.size}`,
  })

  try {
    let remaining = stream.end - stream.start + 1
    for await (const chunk of stream.chunks) {
      const next = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk
      if (next.length && !response.write(next)) {
        await new Promise((resolve) => response.once("drain", resolve))
      }
      remaining -= next.length
      if (remaining <= 0) break
    }
  } finally {
    response.end()
  }
}

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
}

async function serveStatic(request, response, pathname) {
  const dist = resolve("dist")
  const requested = pathname === "/" ? "index.html" : pathname.slice(1)
  let filePath = resolve(dist, requested)
  if (!filePath.startsWith(`${dist}${sep}`) && filePath !== dist) {
    sendJson(response, 403, { message: "Path tidak diizinkan." })
    return
  }

  let file
  try {
    file = await stat(filePath)
  } catch {
    filePath = resolve(dist, "index.html")
    file = await stat(filePath)
  }

  if (!file.isFile()) {
    sendJson(response, 404, { message: "File tidak ditemukan." })
    return
  }
  response.writeHead(200, {
    "content-type": mimeTypes[extname(filePath)] || "application/octet-stream",
    "content-length": file.size,
  })
  if (request.method === "HEAD") {
    response.end()
    return
  }
  createReadStream(filePath).pipe(response)
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`)

    if (request.method === "GET" && url.pathname === "/api/telegram/status") {
      sendJson(response, 200, await getStatus())
      return
    }
    if (request.method === "GET" && url.pathname === "/api/catalog") {
      sendJson(response, 200, getCatalog())
      return
    }
    if (request.method === "POST" && url.pathname === "/api/telegram/channels") {
      const body = await readJson(request)
      sendJson(
        response,
        201,
        await connectChannel(String(body.channel ?? ""))
      )
      return
    }
    if (
      request.method === "GET" &&
      url.pathname === "/api/telegram/channel/avatar"
    ) {
      const avatar = await getTelegramChannelAvatar()
      response.writeHead(200, {
        "content-type": "image/jpeg",
        "cache-control": "public, max-age=3600",
        "content-length": avatar.length,
      })
      response.end(avatar)
      return
    }
    const commentsMatch = url.pathname.match(
      /^\/api\/telegram\/comments\/([^/]+)$/
    )
    if (request.method === "GET" && commentsMatch) {
      sendJson(
        response,
        200,
        await getTelegramComments(decodeURIComponent(commentsMatch[1]))
      )
      return
    }

    const streamMatch = url.pathname.match(
      /^\/api\/telegram\/stream\/([^/]+)$/
    )
    if (request.method === "GET" && streamMatch) {
      await streamFile(request, response, decodeURIComponent(streamMatch[1]))
      return
    }

    const mediaMatch = url.pathname.match(/^\/api\/telegram\/media\/([^/]+)$/)
    if (request.method === "GET" && mediaMatch) {
      const thumbnail = await getTelegramThumbnail(
        decodeURIComponent(mediaMatch[1])
      )
      response.writeHead(200, {
        "content-type": "image/jpeg",
        "cache-control": "private, max-age=300",
        "content-length": thumbnail.length,
      })
      response.end(thumbnail)
      return
    }

    if (url.pathname.startsWith("/api/")) {
      sendJson(response, 404, { message: "Endpoint tidak ditemukan." })
      return
    }
    await serveStatic(request, response, url.pathname)
  } catch (error) {
    if (!response.headersSent) {
      sendJson(response, error.status || 500, {
        message: error.message || "Terjadi kesalahan server.",
      })
    } else {
      response.destroy(error)
    }
  }
})

server.listen(port, "127.0.0.1", () => {
  console.log(`Telespace listening on http://127.0.0.1:${port}`)
})

let polling = false
setInterval(async () => {
  if (polling) return
  polling = true
  try {
    await pollUpdates()
  } catch (error) {
    console.error(`Telegram sync: ${error.message}`)
  } finally {
    polling = false
  }
}, 15_000).unref()

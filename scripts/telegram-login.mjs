import readline from "node:readline/promises"
import { stdin, stdout } from "node:process"
import { readFile } from "node:fs/promises"
import { TelegramClient } from "teleproto"
import { StringSession } from "teleproto/sessions"

function loadEnv(contents) {
  for (const line of contents.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const index = trimmed.indexOf("=")
    if (index === -1) continue
    const key = trimmed.slice(0, index).trim()
    const value = trimmed.slice(index + 1).trim().replace(/^(['"])(.*)\1$/, "$2")
    if (!(key in process.env)) process.env[key] = value
  }
}

try {
  loadEnv(await readFile(".env", "utf8"))
} catch (error) {
  if (error.code !== "ENOENT") throw error
}

const apiId = Number(process.env.TELEGRAM_API_ID)
const apiHash = process.env.TELEGRAM_API_HASH
if (!apiId || !apiHash) {
  throw new Error("Isi TELEGRAM_API_ID dan TELEGRAM_API_HASH di .env.")
}

const configuredSession = process.env.TELEGRAM_SESSION?.trim() ?? ""
const session = configuredSession.startsWith("replace-with-")
  ? ""
  : configuredSession
const prompts = readline.createInterface({ input: stdin, output: stdout })
const client = new TelegramClient(
  new StringSession(session),
  apiId,
  apiHash,
  { connectionRetries: 5 }
)

try {
  await client.start({
    phoneNumber: async () => prompts.question("Nomor Telegram (+62...): "),
    phoneCode: async () => prompts.question("Kode login Telegram: "),
    password: async () => prompts.question("Password 2FA: "),
    onError: (error) => {
      console.error(error.message)
      return false
    },
  })
  console.log("\nSimpan value berikut ke TELEGRAM_SESSION di .env:")
  console.log(client.session.save())
  console.log("\nJangan commit .env atau membagikan string session.")
} finally {
  await client.disconnect()
  prompts.close()
}

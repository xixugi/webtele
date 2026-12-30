import { useEffect, useState } from "react"
import {
  ArrowRightIcon,
  BotIcon,
  CheckIcon,
  LinkIcon,
  LoaderCircleIcon,
  ShieldCheckIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Dialog as AriaDialog, Heading } from "react-aria-components"
import { telegramApi, type TelegramStatus } from "@/lib/telegram-api"

type ConnectTelegramDialogProps = {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onConnected: () => Promise<void>
}

export function ConnectTelegramDialog({
  isOpen,
  onOpenChange,
  onConnected,
}: ConnectTelegramDialogProps) {
  const [channel, setChannel] = useState("")
  const [step, setStep] = useState<"input" | "loading" | "success">("input")
  const [status, setStatus] = useState<TelegramStatus | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return
    void telegramApi
      .status()
      .then(setStatus)
      .catch((requestError: unknown) =>
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Backend Telegram tidak tersedia."
        )
      )
  }, [isOpen])

  const connect = async () => {
    setStep("loading")
    setError(null)
    try {
      const source = status?.channelId || channel.trim()
      if (!source) return
      await telegramApi.connect(source)
      await onConnected()
      setStep("success")
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Channel gagal dihubungkan."
      )
      setStep("input")
    }
  }

  const resetAndClose = () => {
    onOpenChange(false)
    window.setTimeout(() => {
      setChannel("")
      setStep("input")
      setError(null)
    }, 200)
  }

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} className="sm:max-w-lg">
      {step === "input" && (
        <>
          <DialogHeader>
            <div className="mb-2 flex size-11 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-600">
              <BotIcon className="size-5" />
            </div>
            <DialogTitle>Atur channel sumber Telegram</DialogTitle>
            <DialogDescription>
              Di VPS, channel privat dikunci melalui environment variable
              <code>TELEGRAM_CHANNEL_ID</code>. Akun sesi harus sudah menjadi
              anggota channel tersebut.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="channel" className="text-sm font-medium">
                ID channel atau username
              </label>
              <div className="relative">
                <LinkIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="channel"
                  value={status?.channelId ?? channel}
                  onChange={(event) => setChannel(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && connect()}
                  placeholder="-1001234567890 atau @namachannel"
                  className="h-10 pl-9"
                  readOnly={Boolean(status?.channelId)}
                />
              </div>
              {status?.botUsername && (
                <p className="text-xs text-muted-foreground">
                  Akun sesi:{" "}
                  <span className="font-medium text-foreground">
                    @{status.botUsername}
                  </span>
                </p>
              )}
              <div className="rounded-2xl border p-4 text-sm">
                <p className="font-medium">Channel privat</p>
                <p className="mt-1 text-muted-foreground">
                  Isi ID berbentuk <code>-100...</code> pada
                  <code> TELEGRAM_CHANNEL_ID</code> di file <code>.env</code>.
                  Ganti nilai ini dan restart service untuk mengganti channel.
                </p>
              </div>
              {error && (
                <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </p>
              )}
            </div>
            <div className="rounded-2xl bg-muted/70 p-4 text-sm">
              <p className="flex items-center gap-2 font-medium">
                <ShieldCheckIcon className="size-4 text-emerald-600" />
                Aman dan hanya baca
              </p>
              <p className="mt-1 text-muted-foreground">
                Kami tidak mengubah atau menghapus konten channel Anda.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onPress={resetAndClose}>
              Batal
            </Button>
            <Button
              onPress={connect}
              isDisabled={!status?.channelId && !channel.trim()}
            >
              {status?.channelId ? "Sinkronkan channel" : "Lanjutkan"}
              <ArrowRightIcon />
            </Button>
          </DialogFooter>
        </>
      )}

      {step === "loading" && (
        <AriaDialog className="flex flex-col items-center gap-4 py-12 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-muted">
            <LoaderCircleIcon className="size-6 animate-spin" />
          </div>
          <Heading slot="title" className="text-base font-medium">
            Mengaktifkan streaming
          </Heading>
          <p className="text-sm text-muted-foreground">
            Memeriksa sesi MTProto dan metadata channel...
          </p>
        </AriaDialog>
      )}

      {step === "success" && (
        <AriaDialog className="flex flex-col items-center gap-4 py-8 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
            <CheckIcon className="size-6" />
          </div>
          <div>
            <Heading slot="title" className="text-lg font-medium">
              Channel sumber berhasil diatur
            </Heading>
            <p className="mt-1 text-sm text-muted-foreground">
              Channel {status?.channelId || channel} kini menjadi sumber video.
              Video baru akan langsung tersedia setelah diposting.
            </p>
          </div>
          <Badge variant="secondary">Sinkronisasi berjalan di latar belakang</Badge>
          <Button className="mt-2" onPress={resetAndClose}>
            Selesai
          </Button>
        </AriaDialog>
      )}
    </Dialog>
  )
}

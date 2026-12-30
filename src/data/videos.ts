import type { TelegramChannel, Video } from "@/types"

const image = (id: string, width = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`

export const videos: Video[] = [
  {
    id: "pegunungan-nusantara",
    title: "Menjelajah Puncak Pegunungan Nusantara",
    description:
      "Perjalanan sinematik dari kaki gunung hingga puncak, menyusuri kabut pagi, hutan, dan matahari terbit terbaik di Indonesia.",
    channel: "Jelajah Indonesia",
    category: "Dokumenter",
    duration: "18:42",
    views: "12,8K",
    uploaded: "2 jam lalu",
    thumbnail: image("photo-1464822759023-fed622ff2c3b"),
    avatar: image("photo-1500534314209-a25ddb2bd429", 200),
    progress: 67,
    featured: true,
  },
  {
    id: "senja-bali",
    title: "Senja Tenang di Uluwatu, Bali",
    description:
      "Suara ombak, cahaya keemasan, dan suasana pantai Uluwatu dalam perjalanan sore yang tenang.",
    channel: "Jelajah Indonesia",
    category: "Travel",
    duration: "12:18",
    views: "8,4K",
    uploaded: "5 jam lalu",
    thumbnail: image("photo-1507525428034-b723cf961d3e"),
    avatar: image("photo-1494790108377-be9c29b29330", 200),
  },
  {
    id: "kopi-pagi",
    title: "Ritual Kopi Pagi dari Gayo",
    description:
      "Mengenal proses kopi dari kebun hingga menjadi secangkir seduhan hangat bersama para petani lokal.",
    channel: "Jelajah Indonesia",
    category: "Kuliner",
    duration: "09:56",
    views: "4,2K",
    uploaded: "Kemarin",
    thumbnail: image("photo-1495474472287-4d71bcdd2085"),
    avatar: image("photo-1500648767791-00dcc994a43e", 200),
    progress: 28,
  },
  {
    id: "arsitektur-kota",
    title: "Wajah Baru Arsitektur Kota",
    description:
      "Mengintip desain ruang perkotaan modern yang mengutamakan cahaya, manusia, dan keberlanjutan.",
    channel: "Jelajah Indonesia",
    category: "Desain",
    duration: "16:04",
    views: "9,7K",
    uploaded: "Kemarin",
    thumbnail: image("photo-1487958449943-2429e8be8625"),
    avatar: image("photo-1506794778202-cad84cf45f1d", 200),
  },
  {
    id: "hutan-hujan",
    title: "Satu Hari di Tengah Hutan Hujan",
    description:
      "Catatan visual tentang keanekaragaman hayati dan kehidupan yang tetap bergerak di bawah kanopi hijau.",
    channel: "Jelajah Indonesia",
    category: "Dokumenter",
    duration: "24:31",
    views: "18,3K",
    uploaded: "2 hari lalu",
    thumbnail: image("photo-1448375240586-882707db888b"),
    avatar: image("photo-1500534314209-a25ddb2bd429", 200),
  },
  {
    id: "studio-kreatif",
    title: "Di Balik Studio Kreatif Lokal",
    description:
      "Sebuah percakapan tentang proses kreatif, rutinitas, dan bagaimana sebuah ide menjadi karya.",
    channel: "Jelajah Indonesia",
    category: "Kreatif",
    duration: "14:20",
    views: "6,1K",
    uploaded: "3 hari lalu",
    thumbnail: image("photo-1497366754035-f200968a6e72"),
    avatar: image("photo-1534528741775-53994a69daeb", 200),
  },
]

export const telegramChannels: TelegramChannel[] = [
  {
    id: "jelajah",
    name: "Jelajah Indonesia",
    handle: "@jelajahindonesia",
    avatar: image("photo-1500534314209-a25ddb2bd429", 200),
    videos: 48,
    members: "125K",
    syncedAt: "2 menit lalu",
    status: "connected",
  },
]

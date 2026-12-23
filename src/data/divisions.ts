// ─────────────────────────────────────────────────────────────
//  Data semua divisi Terra Media.
//  Edit di sini untuk mengganti teks, layanan, dan showcase.
//  Untuk thumbnail asli: taruh gambar di /public/work/... lalu
//  isi field `image` (contoh: '/work/interactive/nama-proyek.jpg').
//  Kalau `image` kosong, kartu memakai artwork placeholder.
//
//  Bentuk preview per divisi:
//    Interactive → 16:9 (screenshot / og-image)
//    Pictures    → poster 3:4
//    Recordings  → format 'audio' (waveform + tombol play) atau 'cover' (cover art 1:1,
//                  bisa ditambah `tracks` untuk tracklist EP/album yang bisa diputar)
//    Metrics     → 4:3
// ─────────────────────────────────────────────────────────────

export type ArtVariant = 'interactive' | 'pictures' | 'metrics' | 'recordings';

export interface Work {
  title: string;
  category: string;
  year?: string;
  client?: string; // klien / tim / label (tampil di bawah judul)
  description: string;
  image?: string; // thumbnail, poster, atau cover art
  imageFit?: 'cover' | 'contain'; // 'contain' untuk logo/gambar transparan
  imageBg?: string; // background CSS di belakang gambar 'contain'
  href?: string; // link proyek (link luar otomatis buka tab baru)
  // khusus Recordings:
  format?: 'audio' | 'cover'; // default 'audio'
  audio?: string; // file preview, mis. '/work/recordings/lagu.mp3' (untuk format 'audio')
  tracks?: Track[]; // tracklist EP/album (untuk format 'cover'), isi dengan klip preview pendek
  // (lagu lengkap cukup lewat `href`, mis. link Spotify / push.fm)
}

export interface Track {
  title: string;
  src: string;
  duration?: string; // tampilan saja, mis. '3:45'
}

export interface Division {
  slug: ArtVariant;
  index: string;
  name: string;
  short: string;
  tagline: string;
  description: string;
  logo: string;
  icon: string;
  color: string; // warna utama (dari gradient logo)
  accent: string; // warna terang untuk highlight
  dark: string; // warna gelap untuk background
  services: string[];
  stats: { value: string; label: string }[];
  works: Work[];
}

export const divisions: Division[] = [
  {
    slug: 'interactive',
    index: '01',
    name: 'Terra Interactive',
    short: 'Interactive',
    tagline: 'Software & Game',
    description:
      'We design and build digital products: web & mobile apps, internal systems, and games players can’t put down.',
    logo: '/logos/interactive.svg',
    icon: '/logos/interactive-icon.svg',
    color: '#AA3434',
    accent: '#FF4A4A',
    dark: '#1f0b0b',
    services: [
      'Web & Mobile App',
      'Game Development',
      'UI / UX Design',
      'Internal Systems & Dashboards',
      'Prototyping',
    ],
    stats: [
      { value: '00+', label: 'Apps shipped' },
      { value: '00', label: 'Game titles' },
    ],
    works: [
      {
        title: 'Stanza',
        category: 'Web & Desktop App',
        client: 'Open source',
        description:
          'Free, open-source screenwriting and songwriting app. Industry-standard screenplay formatting, index cards, storyboards and production planning, plus lyrics with chords, albums and PDF export. Runs in your browser or on Windows, offline, no account.',
        image: '/work/interactive/stanza.webp',
        href: 'https://stanza-terra.vercel.app/',
      },
      {
        title: 'Lockey',
        category: 'Desktop App',
        client: 'Open source',
        description:
          'Free, open-source folder lock for Windows. Turns a folder into a single encrypted .lockey file (XChaCha20-Poly1305 with Argon2id) that hides even the file names. No account, no server: your files and password never leave your computer.',
        image: '/work/interactive/lockey.webp',
        href: 'https://lockey-terra.vercel.app/',
      },
      {
        title: 'Hello! Hansip',
        category: 'Game · Game Jam',
        year: '2026',
        client: 'GGPowerRanger · Team 112, Telkom University Bandung',
        description:
          'An indie strategy game created by GGPowerRanger (Team 112 – GoGoPowerRanger) from Telkom University Bandung for the Gimersia Inspire 2026 game jam.',
        image: '/work/interactive/hello-hansip.webp',
        imageFit: 'contain',
        imageBg: 'radial-gradient(ellipse at 50% 60%, #1f3b27 0%, #0d140f 75%)',
        href: 'https://github.com/siryus-serius/hello-hansip',
      },
    ],
  },
  {
    slug: 'pictures',
    index: '02',
    name: 'Terra Pictures',
    short: 'Pictures',
    tagline: 'Film & Advertising',
    description:
      'From idea to screen: short films, commercials, brand videos, and social content with a story to tell.',
    logo: '/logos/pictures.svg',
    icon: '/logos/pictures-icon.svg',
    color: '#F58F29',
    accent: '#FF9A2E',
    dark: '#1f1206',
    services: [
      'Short Films & Documentaries',
      'TV Commercial',
      'Brand Video',
      'Social Media Content',
      'Post-production & Color Grading',
    ],
    stats: [
      { value: '00+', label: 'Productions' },
      { value: '00', label: 'Brand partners' },
    ],
    works: [
      {
        title: 'One More Day',
        category: 'Short Film',
        client: 'Team Sarsaparilla · Competition entry',
        description:
          'April, a final-year student worn down by work and a cheating boyfriend, finds comfort in Cuking, a stray cat outside a convenience store. As her life finally turns around, one more loss makes her wish for just one more day with her small friend.',
        image: '/work/pictures/one-more-day.webp',
      },
    ],
  },
  {
    slug: 'recordings',
    index: '03',
    name: 'Terra Recordings',
    short: 'Recordings',
    tagline: 'Music, Recording & Sound Design',
    description:
      'A studio for music production, recording, mixing & mastering, and sound design for film, ads, and games.',
    logo: '/logos/recordings.svg',
    icon: '/logos/recordings-icon.svg',
    color: '#4B6CBA',
    accent: '#3D7BFF',
    dark: '#080e1c',
    services: [
      'Music & Jingle Production',
      'Recording Session',
      'Mixing & Mastering',
      'Sound Design (Film & Game)',
      'Scoring',
    ],
    stats: [
      { value: '00+', label: 'Tracks produced' },
      { value: '00', label: 'Artists & clients' },
    ],
    works: [
      {
        title: 'Sweet Synthetic Memory',
        category: 'EP',
        format: 'cover',
        client: 'NRVA',
        description: 'A six-track EP by NRVA, featuring errolyn and Syahin. Produced at Terra Recordings.',
        image: '/work/recordings/sweet-synthetic-memory.webp',
        href: 'https://push.fm/fl/h5rmhgwv',
        tracks: [
          { title: "What's Left Behind", src: '/work/recordings/sweet-synthetic-memory/01-whats-left-behind.mp3', duration: '2:19' },
          { title: "All Our Colours (with errolyn)", src: '/work/recordings/sweet-synthetic-memory/02-all-our-colours.mp3', duration: '4:24' },
          { title: "Selfish (ft. Syahin)", src: '/work/recordings/sweet-synthetic-memory/03-selfish.mp3', duration: '4:10' },
          { title: "Never There", src: '/work/recordings/sweet-synthetic-memory/04-never-there.mp3', duration: '4:52' },
          { title: "A Sweet Mirage", src: '/work/recordings/sweet-synthetic-memory/05-a-sweet-mirage.mp3', duration: '4:53' },
          { title: "Eden In Retrospect", src: '/work/recordings/sweet-synthetic-memory/06-eden-in-retrospect.mp3', duration: '5:11' },
        ],
      },
      {
        title: 'Until I Lose You',
        category: 'EP',
        format: 'cover',
        client: 'NRVA',
        description: 'A six-track EP by NRVA. Produced at Terra Recordings.',
        image: '/work/recordings/until-i-lose-you.webp',
        href: 'https://push.fm/fl/n2sn2ryq',
        tracks: [
          { title: "This Is The Part Where I Realize You're Not Coming Back", src: '/work/recordings/until-i-lose-you/01-this-is-the-part-where-i-realize-youre-not-coming-back.mp3', duration: '3:00' },
          { title: "Via Dolorosa", src: '/work/recordings/until-i-lose-you/02-via-dolorosa.mp3', duration: '4:29' },
          { title: "Until I Lose You", src: '/work/recordings/until-i-lose-you/03-until-i-lose-you.mp3', duration: '5:58' },
          { title: "Lamentation", src: '/work/recordings/until-i-lose-you/04-lamentation.mp3', duration: '3:17' },
          { title: "Kenosis", src: '/work/recordings/until-i-lose-you/05-kenosis.mp3', duration: '5:48' },
          { title: "Lethe", src: '/work/recordings/until-i-lose-you/06-lethe.mp3', duration: '5:28' },
        ],
      },
      // Contoh format lain (hapus komentar untuk dipakai):
      // {
      //   title: 'Judul Lagu',
      //   category: 'Music Production',
      //   format: 'audio',
      //   audio: '/work/recordings/judul-lagu.mp3',
      //   client: 'Nama Artis',
      //   description: 'Deskripsi singkat.',
      // },
      // {
      //   title: 'Judul Album',
      //   category: 'Album',
      //   format: 'cover',
      //   image: '/work/recordings/judul-album.jpg', // cover art 1:1
      //   href: 'https://open.spotify.com/...',
      //   client: 'Nama Artis',
      //   description: 'Deskripsi singkat.',
      // },
    ],
  },
  {
    slug: 'metrics',
    index: '04',
    name: 'Terra Metrics',
    short: 'Metrics',
    tagline: 'Market Research & Metrics',
    description:
      'We research and analyze stock, crypto, and forex markets, sharing insights for information and education, not as a call to buy or sell. Always DYOR.',
    logo: '/logos/metrics.svg',
    icon: '/logos/metrics-icon.svg',
    color: '#54795E',
    accent: '#3DF06B',
    dark: '#0b140e',
    services: [
      'Stock Market Research',
      'Crypto Analysis',
      'Forex Research',
      'Dashboards & Data Visualization',
      'Periodic Reports',
    ],
    stats: [
      { value: '00+', label: 'Research reports' },
      { value: '00', label: 'Markets tracked' },
    ],
    works: [
      // {
      //   title: 'Judul Riset',
      //   category: 'Stocks',
      //   image: '/work/metrics/judul-riset.png',
      //   description: 'Deskripsi singkat.',
      // },
    ],
  },
];

export const site = {
  name: 'Terra Media',
  tagline: 'One home for stories, code, sound, and data.',
  email: 'len.terramedia@gmail.com',
  // Nomor WhatsApp bisnis, format internasional tanpa spasi/tanda, mis. '6281234567890'.
  // Kosongkan ('') untuk menyembunyikan baris WhatsApp di bagian Contact.
  whatsapp: '',
  location: 'Indonesia',
  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/terramedia.ent' },
    { label: 'YouTube', href: 'https://www.youtube.com/@TerraEntertainments' },
    { label: 'GitHub', href: 'https://github.com/Terra-Interactive' },
  ],
};

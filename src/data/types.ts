// ─────────────────────────────────────────────────────────────
//  Номын агуулгын бүтэц. Шүлэг нэмэхдээ энэ файлд хүрэх хэрэггүй —
//  poems/шүлгүүд.txt файлын доор наана. (README-г үзнэ үү.)
// ─────────────────────────────────────────────────────────────

/** Шүлгийн ангиллууд. #Хайр, #Цаг_хугацаа гэж бичнэ (зайг _ болгоно). */
export const CATEGORIES = [
  'Хайр',
  'Ганцаардал',
  'Цаг хугацаа',
  'Оршихуй',
  'Дурсамж',
  'Илгээгээгүй захидал',
  'Зүүд',
  'Хүний хувь заяа',
] as const

export type Category = (typeof CATEGORIES)[number]

/**
 * "Илгээгдээгүй захидлууд" хуудасны дөрвөн боодол. Шүлгийн # мөрөнд
 * #чамд, #өөртөө, #ирээдүйд, #ирэхгүй_хүнд гэж бичвэл тэр боодолд орно.
 */
export const LETTER_GROUPS = [
  { id: 'чамд', title: 'Чамд хэлж чадаагүй зүйлс' },
  { id: 'өөртөө', title: 'Өөртөө бичсэн захидал' },
  { id: 'ирээдүйд', title: 'Ирээдүйд үлдээсэн захидал' },
  { id: 'ирэхгүй хүнд', title: 'Хэзээ ч ирэхгүй хүнд' },
] as const
export type LetterGroup = (typeof LETTER_GROUPS)[number]['id']

/**
 * "Өнөөдөр чамд ямар үг хэрэгтэй байна?" — сэтгэлийн төлвүүд.
 * Шүлэгт #санах, #тайван … гэж бичсэн шүлгийг л санал болгоно.
 */
export const MOOD_IDS = ['санах', 'хайрлах', 'ганцаардах', 'төөрөх', 'тайван', 'ирээдүй'] as const
export type MoodId = (typeof MOOD_IDS)[number]

/** Захын гар бичмэл тэмдэглэл: "@4 текст". */
export interface Marginalia {
  /** Шүлгийн хэддүгээр мөрийн хажууд (хоосон мөрийг тоолохгүй, 1-ээс эхэлнэ). */
  line: number
  text: string
  side?: 'left' | 'right'
  ink?: 'wine' | 'olive' | 'pencil'
}

export interface Poem {
  /** Хаягт гарна: #poem-<slug>. Шүлгийн дугаар. */
  slug: string
  /** Таны өгсөн дугаар (№). */
  number: number
  title: string
  /** 'YYYY-MM-DD', заавал биш. */
  date?: string
  category?: Category
  moods: MoodId[]
  /** Агуулгад гарах эхний мөрүүд. */
  intro: string
  body: string
  marginalia: Marginalia[]
  lang: string
  /** #шилдэг — агуулгын эхэнд онцолж харуулна. */
  featured: boolean
  /** #чамд, #өөртөө … — "Илгээгдээгүй захидлууд" хуудасны аль боодолд. */
  letter?: LetterGroup
  /** #үлдсэн — нууц өрөөнд ("Энд үлдсэн зүйлс") бас гарна. */
  leftover: boolean
  /** #аудио:нэр.mp3 — public/audio/ хавтас дахь өөрийн уншлага. */
  audio?: string
  /** #кино:нэр — public/kino/нэр/ хавтас дахь интерактив кино. */
  film?: string
}

/** A short fragment from poems/үлдсэн-зүйлс.md */
export interface Fragment {
  text: string
}

export interface Mood {
  id: MoodId
  label: string
  reply: string
}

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

/** Энэ ангиллын шүлгүүд "Илгээгээгүй захидал" хуудсанд дугтуй болж гарна. */
export const LETTER_CATEGORY: Category = 'Илгээгээгүй захидал'

/** "Сэтгэлд тань нэг шүлэг" хуудасны сэтгэлийн төлвүүд: #санах, #алга … */
export const MOOD_IDS = ['санах', 'төөрөх', 'дурлал', 'хоосон', 'цаг', 'алга'] as const
export type MoodId = (typeof MOOD_IDS)[number]

/** Шүлэгт сэтгэлийн # бичээгүй бол ангиллаас нь таамаглана. */
export const MOODS_BY_CATEGORY: Record<Category, MoodId[]> = {
  'Хайр': ['дурлал', 'санах'],
  'Ганцаардал': ['санах', 'хоосон'],
  'Цаг хугацаа': ['цаг'],
  'Оршихуй': ['төөрөх', 'хоосон'],
  'Дурсамж': ['санах', 'цаг'],
  'Илгээгээгүй захидал': ['санах', 'дурлал'],
  'Зүүд': ['алга', 'төөрөх'],
  'Хүний хувь заяа': ['төөрөх', 'хоосон'],
}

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
}

export interface Mood {
  id: MoodId
  label: string
  reply: string
}

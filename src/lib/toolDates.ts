/**
 * Dates for the free tools, spelled out here: some browsers have no
 * Azerbaijani month or day names and print "M10".
 */
export const MONTHS: Record<string, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  az: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
}

/** Monday first. */
export const WEEKDAYS: Record<string, string[]> = {
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  az: ['Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə', 'Bazar'],
  ru: ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'],
  tr: ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'],
}

export function longDate(d: Date, lang: string) {
  const m = (MONTHS[lang] ?? MONTHS.en)[d.getMonth()]
  return lang === 'en' ? `${m} ${d.getDate()}, ${d.getFullYear()}` : `${d.getDate()} ${m} ${d.getFullYear()}`
}

/** "1 – 7 December 2026", or across months "29 December – 4 January 2027". */
export function rangeLabel(from: Date, to: Date, lang: string) {
  const months = MONTHS[lang] ?? MONTHS.en
  if (from.getFullYear() !== to.getFullYear()) return `${longDate(from, lang)} – ${longDate(to, lang)}`
  const sameMonth = from.getMonth() === to.getMonth()
  if (lang === 'en')
    return sameMonth
      ? `${months[from.getMonth()]} ${from.getDate()} – ${to.getDate()}, ${to.getFullYear()}`
      : `${months[from.getMonth()]} ${from.getDate()} – ${months[to.getMonth()]} ${to.getDate()}, ${to.getFullYear()}`
  return sameMonth
    ? `${from.getDate()} – ${to.getDate()} ${months[to.getMonth()]} ${to.getFullYear()}`
    : `${from.getDate()} ${months[from.getMonth()]} – ${to.getDate()} ${months[to.getMonth()]} ${to.getFullYear()}`
}

/** Local calendar day as YYYY-MM-DD. */
export function isoDay(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** YYYY-MM-DD as a local date, or null. */
export function parseDay(s: string): Date | null {
  const [y, m, d] = s.split('-').map(Number)
  return y && m && d ? new Date(y, m - 1, d) : null
}

export function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}

/** The Monday of the week `d` falls in. */
export function mondayOf(d: Date) {
  return addDays(d, -((d.getDay() + 6) % 7))
}

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ChevronLeft, ChevronRight, Download, Plus, Share2, X } from 'lucide-react'
import { OtherTools, ToolCta, ToolGuide, ToolIntro } from '../components/ToolParts'
import { usePageMeta } from '../hooks/usePageMeta'
import { useT } from '../i18n'
import { useLocalRouteMeta } from '../i18n/paths'
import { track } from '../lib/analytics'
import { WEEKDAYS, addDays, isoDay, mondayOf, parseDay, rangeLabel } from '../lib/toolDates'
import { appLanding, saveBlob, shareUrl } from '../lib/toolLinks'
import { toolBtnGhost, toolBtnPrimary, toolInput } from '../lib/toolStyles'

const CAMPAIGN = 'weekly_planner'
const STORE_KEY = 'bp_weekly_planner'

type Task = { id: string; day: number; text: string; done: boolean }
/** Tasks per week, keyed by the week's Monday (YYYY-MM-DD). */
type Weeks = Record<string, Task[]>

function load(): Weeks {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null') as { weeks?: Weeks } | null
    return v?.weeks && typeof v.weeks === 'object' ? v.weeks : {}
  } catch {
    return {}
  }
}

const dm = (d: Date) => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`

/**
 * Free tool: a weekly planner. Seven days from Monday, tasks added to a day,
 * ticked off or deleted, a progress bar for the week, and an A4 PDF to print.
 * Every week is kept separately in the visitor's browser.
 */
export function WeeklyPlanner() {
  usePageMeta(useLocalRouteMeta('/tools/weekly-planner'))
  const { t, lang } = useT()
  const [weeks, setWeeks] = useState<Weeks>(load)
  const [todayIso] = useState(() => isoDay())
  const [weekIso, setWeekIso] = useState(() => isoDay(mondayOf(new Date())))
  const [text, setText] = useState('')
  const [day, setDay] = useState(() => (new Date().getDay() + 6) % 7)
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const usedOnce = useRef(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ weeks }))
    } catch {
      /* storage blocked */
    }
  }, [weeks])

  const monday = useMemo(() => parseDay(weekIso) ?? mondayOf(new Date()), [weekIso])
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(monday, i)), [monday])
  const names = WEEKDAYS[lang] ?? WEEKDAYS.en
  const tasks = weeks[weekIso] ?? []
  const done = tasks.filter((x) => x.done).length
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0
  const range = rangeLabel(days[0], days[6], lang)
  const isThisWeek = weekIso === isoDay(mondayOf(parseDay(todayIso) ?? new Date()))

  const setTasks = (fn: (list: Task[]) => Task[]) =>
    setWeeks((prev) => {
      const next = fn(prev[weekIso] ?? [])
      const copy = { ...prev }
      if (next.length) copy[weekIso] = next
      else delete copy[weekIso]
      return copy
    })

  function add(e: FormEvent) {
    e.preventDefault()
    const v = text.trim()
    if (!v) return
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
    setTasks((list) => [...list, { id, day, text: v, done: false }])
    setText('')
    input.current?.focus()
    if (!usedOnce.current) {
      usedOnce.current = true
      track('tool_use', { tool: CAMPAIGN, action: 'add_task', lang })
    }
  }

  function shiftWeek(n: number) {
    setWeekIso(isoDay(addDays(monday, n * 7)))
  }

  function addTo(i: number) {
    setDay(i)
    input.current?.focus()
  }

  async function downloadPdf() {
    setBusy(true)
    try {
      const { weekPdf } = await import('../lib/toolPdf')
      const blob = await weekPdf(
        {
          kicker: t('week.kicker'),
          title: range,
          sub: tasks.length ? t('week.progress', { done, total: tasks.length }) : t('week.h1'),
          ctaTitle: t('week.ctaTitle'),
          ctaBody: t('week.pdfBody'),
          url: 'bepositive.cc',
        },
        days.map((d, i) => ({
          name: names[i],
          date: dm(d),
          weekend: i >= 5,
          tasks: tasks.filter((x) => x.day === i).map(({ text, done }) => ({ text, done })),
        })),
        appLanding(CAMPAIGN, 'tool_pdf'),
      )
      saveBlob(blob, `weekly-planner-${weekIso}.pdf`)
      track('tool_download', { tool: CAMPAIGN, lang })
    } finally {
      setBusy(false)
    }
  }

  async function share() {
    try {
      const url = shareUrl(CAMPAIGN)
      if (navigator.share) await navigator.share({ title: t('week.h1'), url })
      else {
        await navigator.clipboard.writeText(url)
        alert(t('habit.copied'))
      }
      track('tool_share', { tool: CAMPAIGN, lang })
    } catch {
      /* cancelled */
    }
  }

  const iconBtn =
    'grid h-11 w-11 shrink-0 place-items-center rounded-full border-[1.5px] border-[#c9d2f5] bg-white text-brandNavy transition hover:border-brandBlue focus-ring'

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <ToolIntro prefix="week" />

      <div className="mt-8 flex flex-col gap-5 rounded-3xl bg-[#f4f6fe] p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => shiftWeek(-1)} aria-label={t('week.prev')} className={iconBtn}>
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <h2 className="min-w-0 flex-1 text-center text-xl font-extrabold text-brandNavy sm:flex-none sm:text-2xl" aria-live="polite">
            {range}
          </h2>
          <button type="button" onClick={() => shiftWeek(1)} aria-label={t('week.next')} className={iconBtn}>
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          {!isThisWeek && (
            <button
              type="button"
              onClick={() => setWeekIso(isoDay(mondayOf(new Date())))}
              className="h-11 rounded-full border-[1.5px] border-[#c9d2f5] bg-white px-4 text-sm font-bold text-brandNavy focus-ring"
            >
              {t('week.today')}
            </button>
          )}
        </div>

        <form onSubmit={add} className="flex flex-wrap items-end gap-3">
          <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-2">
            <label htmlFor="task" className="text-[15px] font-extrabold text-brandNavy">
              {t('week.taskLabel')}
            </label>
            <input
              id="task"
              ref={input}
              value={text}
              maxLength={80}
              placeholder={t('week.taskPh')}
              onChange={(e) => setText(e.target.value)}
              className={toolInput}
            />
          </div>
          <div className="flex min-w-0 flex-[1_1_160px] flex-col gap-2 sm:flex-none">
            <label htmlFor="task-day" className="text-[15px] font-extrabold text-brandNavy">
              {t('week.dayLabel')}
            </label>
            <select
              id="task-day"
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
              className={`${toolInput} pr-10 sm:w-56`}
            >
              {names.map((n, i) => (
                <option key={n} value={i}>
                  {n} · {dm(days[i])}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className={`${toolBtnPrimary} flex-[1_1_120px] sm:flex-none`}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('week.add')}
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-[1_1_260px]">
            <div className="flex items-baseline justify-between gap-3 text-sm font-bold text-brandNavy">
              <span>{t('week.progress', { done, total: tasks.length })}</span>
              <span>{pct}%</span>
            </div>
            <div
              className="mt-2 h-2.5 overflow-hidden rounded-full bg-white"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label={t('week.progress', { done, total: tasks.length })}
            >
              <div className="h-full rounded-full bg-brandBlue transition-[width] motion-reduce:transition-none" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={downloadPdf} disabled={busy} className={toolBtnPrimary}>
              <Download className="h-4 w-4" aria-hidden="true" />
              {busy ? t('habit.preparing') : t('habit.download')}
            </button>
            <button type="button" onClick={share} className={toolBtnGhost}>
              <Share2 className="h-4 w-4" aria-hidden="true" />
              {t('habit.share')}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {days.map((d, i) => {
          const list = tasks.filter((x) => x.day === i)
          const isToday = isoDay(d) === todayIso
          return (
            <section
              key={i}
              aria-label={`${names[i]} ${dm(d)}`}
              className={`flex min-w-0 flex-col gap-2 rounded-2xl border-[1.5px] bg-white p-3.5 ${
                isToday ? 'border-brandBlue' : 'border-[#e3e8fb]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className={`text-[15px] font-extrabold ${i >= 5 ? 'text-brandBlue' : 'text-brandNavy'}`}>{names[i]}</h3>
                  <p className="text-xs font-bold text-slate-600">
                    {dm(d)}
                    {isToday && (
                      <span className="ml-2 rounded-full bg-brandYellow px-2 py-0.5 text-[11px] font-extrabold text-brandNavy">
                        {t('week.todayBadge')}
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <span className="text-xs font-bold text-slate-600">
                    {list.filter((x) => x.done).length}/{list.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => addTo(i)}
                    aria-label={`${t('week.add')}: ${names[i]}`}
                    className="grid h-8 w-8 place-items-center rounded-full text-[#3a50d9] transition hover:bg-[#f4f6fe] focus-ring"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              {list.length ? (
                <ul className="flex flex-col gap-1">
                  {list.map((task) => (
                    <li key={task.id} className="group flex items-start gap-2 rounded-xl px-1 py-1 hover:bg-[#f4f6fe]">
                      <input
                        id={`t-${task.id}`}
                        type="checkbox"
                        checked={task.done}
                        onChange={() =>
                          setTasks((all) => all.map((x) => (x.id === task.id ? { ...x, done: !x.done } : x)))
                        }
                        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-brandBlue"
                      />
                      <label
                        htmlFor={`t-${task.id}`}
                        className={`min-w-0 flex-1 cursor-pointer break-words text-sm font-semibold leading-snug ${
                          task.done ? 'text-slate-500 line-through' : 'text-brandNavy'
                        }`}
                      >
                        {task.text}
                      </label>
                      <button
                        type="button"
                        onClick={() => setTasks((all) => all.filter((x) => x.id !== task.id))}
                        aria-label={t('week.delete', { task: task.text })}
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-white hover:text-red-600 focus-ring"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-2 text-sm font-semibold text-slate-500">{t('week.empty')}</p>
              )}
            </section>
          )
        })}
      </div>

      <ToolGuide prefix="week" />
      <ToolCta prefix="week" campaign={CAMPAIGN} />
      <OtherTools current="/tools/weekly-planner" />
    </div>
  )
}

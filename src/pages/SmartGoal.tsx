import { useEffect, useRef, useState } from 'react'
import { Check, Circle, Copy, Download, Eraser, Sparkles } from 'lucide-react'
import { OtherTools, ToolCta, ToolGuide, ToolIntro } from '../components/ToolParts'
import { usePageMeta } from '../hooks/usePageMeta'
import { useT, type Key } from '../i18n'
import { useLocalRouteMeta } from '../i18n/paths'
import { track } from '../lib/analytics'
import { addDays, isoDay, longDate, parseDay } from '../lib/toolDates'
import { appLanding, saveBlob } from '../lib/toolLinks'
import { toolBtn, toolBtnGhost, toolInput } from '../lib/toolStyles'

const CAMPAIGN = 'smart_goal'
const STORE_KEY = 'bp_smart_goal'

type Field = 's' | 'm' | 'a' | 'r' | 't'
type Goal = Record<Field, string>
const EMPTY: Goal = { s: '', m: '', a: '', r: '', t: '' }
const FIELDS: Field[] = ['s', 'm', 'a', 'r', 't']

function load(): Goal {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null') as Partial<Goal> | null
    return { ...EMPTY, ...(v ?? {}) }
  } catch {
    return EMPTY
  }
}

/** A phrase as it goes into the sentence: trimmed, no full stop of its own. */
const phrase = (s: string) => s.trim().replace(/[.!。]+$/, '')
const capital = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1)
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

/**
 * Free tool: a SMART goal builder. Five short answers become one goal
 * sentence in the page's language, scored 0–5 with a hint for each open
 * point. Copy it or download it as an A4 card. Kept in the visitor's browser.
 */
export function SmartGoal() {
  usePageMeta(useLocalRouteMeta('/tools/smart-goal'))
  const { t, lang } = useT()
  const [goal, setGoal] = useState<Goal>(load)
  const [todayIso] = useState(() => isoDay())
  const [copied, setCopied] = useState<'' | 'ok' | 'fail'>('')
  const [busy, setBusy] = useState(false)
  const timer = useRef<number>(undefined)

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(goal))
    } catch {
      /* storage blocked */
    }
  }, [goal])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const deadline = parseDay(goal.t)
  const ok: Record<Field, boolean> = {
    s: words(goal.s) >= 3,
    m: /\d/.test(goal.m),
    a: words(goal.a) >= 2 && goal.a.trim().length >= 8,
    r: goal.r.trim().length >= 8,
    t: Boolean(deadline) && goal.t > todayIso,
  }
  const score = FIELDS.filter((f) => ok[f]).length
  const dots = '…'
  const sentence = t('smart.sentence', {
    date: deadline ? longDate(deadline, lang) : dots,
    s: phrase(goal.s) || dots,
    m: phrase(goal.m) || dots,
    a: phrase(goal.a) || dots,
    r: phrase(goal.r) || dots,
  })
  const verdict = score === 5 ? t('smart.scoreOk') : score >= 3 ? t('smart.scoreMid') : t('smart.scoreLow')
  const k = (f: Field, part: string) => t(`smart.${f}${part}` as Key)

  const set = (f: Field, v: string) => setGoal((g) => ({ ...g, [f]: v }))

  function example() {
    setGoal({ s: t('smart.sPh'), m: t('smart.mPh'), a: t('smart.aPh'), r: t('smart.rPh'), t: isoDay(addDays(new Date(), 120)) })
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(sentence)
      setCopied('ok')
      track('tool_use', { tool: CAMPAIGN, action: 'copy', score: String(score), lang })
    } catch {
      setCopied('fail')
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(''), 2500)
  }

  async function downloadPdf() {
    setBusy(true)
    try {
      const { goalPdf } = await import('../lib/toolPdf')
      const blob = await goalPdf(
        {
          kicker: t('smart.kicker'),
          title: capital(phrase(goal.s)) || t('smart.goalH'),
          sub: t('smart.deadline', { date: deadline ? longDate(deadline, lang) : '________' }),
          sentence,
          firstStep: t('smart.firstStep'),
          rows: FIELDS.map((f) => ({
            letter: f.toUpperCase(),
            name: k(f, 'Name'),
            answer: f === 't' ? (deadline ? longDate(deadline, lang) : '') : phrase(goal[f]),
          })),
          ctaTitle: t('smart.ctaTitle'),
          ctaBody: t('smart.pdfBody'),
          url: 'bepositive.cc',
        },
        appLanding(CAMPAIGN, 'tool_pdf'),
      )
      saveBlob(blob, 'smart-goal.pdf')
      track('tool_download', { tool: CAMPAIGN, lang })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <ToolIntro prefix="smart" />

      <div className="mt-8 flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-4 rounded-3xl bg-[#f4f6fe] p-5 sm:p-6">
          {FIELDS.map((f) => (
            <div key={f} className="flex flex-col gap-2">
              <label htmlFor={`smart-${f}`} className="flex items-center gap-2.5 text-[15px] font-extrabold text-brandNavy">
                <span
                  aria-hidden="true"
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brandBlue text-sm font-extrabold text-white"
                >
                  {f.toUpperCase()}
                </span>
                <span>
                  {k(f, 'Q')} <span className="font-bold text-slate-500">· {k(f, 'Name')}</span>
                </span>
              </label>
              <input
                id={`smart-${f}`}
                type={f === 't' ? 'date' : 'text'}
                value={goal[f]}
                min={f === 't' ? todayIso : undefined}
                maxLength={120}
                placeholder={f === 't' ? undefined : k(f, 'Ph')}
                aria-describedby={`smart-${f}-hint`}
                onChange={(e) => set(f, e.target.value)}
                className={toolInput}
              />
              <p id={`smart-${f}-hint`} className="text-[13px] font-semibold text-slate-600">
                {k(f, 'Hint')}
              </p>
            </div>
          ))}
          <div className="flex flex-wrap gap-3 pt-1">
            <button type="button" onClick={example} className={toolBtnGhost}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {t('smart.example')}
            </button>
            <button type="button" onClick={() => setGoal(EMPTY)} className={toolBtnGhost}>
              <Eraser className="h-4 w-4" aria-hidden="true" />
              {t('smart.clear')}
            </button>
          </div>
        </div>

        <section
          aria-labelledby="smart-goal-h"
          className="flex min-w-0 flex-[1_1_400px] flex-col gap-5 rounded-3xl bg-brandBlue p-5 text-white sm:p-8 lg:sticky lg:top-24"
        >
          <h2 id="smart-goal-h" className="text-sm font-extrabold uppercase tracking-wider text-brandYellow">
            {t('smart.goalH')}
          </h2>
          <p aria-live="polite" className="text-pretty text-xl font-bold leading-snug sm:text-2xl">
            {sentence}
          </p>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-5xl font-extrabold leading-none">{score}/5</span>
            <span className="text-base font-semibold text-white/90">{verdict}</span>
          </div>
          <ul className="grid gap-2.5">
            {FIELDS.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-[15px]">
                {ok[f] ? (
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-brandYellow" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-white/60" aria-hidden="true" />
                )}
                <span>
                  <span className="font-extrabold">
                    {f.toUpperCase()} · {k(f, 'Name')}
                  </span>
                  <span className="sr-only">: {ok[f] ? '✓' : '—'}</span>
                  {!ok[f] && <span className="block text-sm text-white/80">{k(f, 'Hint')}</span>}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={copy} className={`${toolBtn} bg-white text-brandBlue hover:bg-brandYellow hover:text-brandNavy`}>
              {copied === 'ok' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copied === 'ok' ? t('smart.copied') : copied === 'fail' ? t('smart.copyFail') : t('smart.copy')}
            </button>
            <button
              type="button"
              onClick={downloadPdf}
              disabled={busy}
              className={`${toolBtn} border-[1.5px] border-white/60 text-white hover:bg-white/10`}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {busy ? t('habit.preparing') : t('habit.download')}
            </button>
          </div>
        </section>
      </div>

      <ToolGuide prefix="smart" />
      <ToolCta prefix="smart" campaign={CAMPAIGN} />
      <OtherTools current="/tools/smart-goal" />
    </div>
  )
}

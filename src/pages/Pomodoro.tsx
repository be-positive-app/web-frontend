import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { OtherTools, ToolCta, ToolGuide, ToolIntro } from '../components/ToolParts'
import { usePageMeta } from '../hooks/usePageMeta'
import { useT } from '../i18n'
import { useLocalRouteMeta } from '../i18n/paths'
import { track } from '../lib/analytics'
import { isoDay } from '../lib/toolDates'
import { toolBtnGhost, toolBtnPrimary } from '../lib/toolStyles'

const CAMPAIGN = 'pomodoro'
const STORE_KEY = 'bp_pomodoro'

type Mode = 'focus' | 'short' | 'long'
type Lengths = Record<Mode, number>
type Today = { date: string; count: number; minutes: number }
type Saved = { lengths: Lengths; auto: boolean; sound: boolean; today: Today }

const MODES: Mode[] = ['focus', 'short', 'long']
const DEFAULTS: Saved = {
  lengths: { focus: 25, short: 5, long: 15 },
  auto: true,
  sound: true,
  today: { date: '', count: 0, minutes: 0 },
}

function load(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null') as Partial<Saved> | null
    const today = v?.today?.date === isoDay() ? v.today : { date: isoDay(), count: 0, minutes: 0 }
    return { ...DEFAULTS, ...(v ?? {}), lengths: { ...DEFAULTS.lengths, ...(v?.lengths ?? {}) }, today }
  } catch {
    return { ...DEFAULTS, today: { date: isoDay(), count: 0, minutes: 0 } }
  }
}

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
const R = 88
const C = 2 * Math.PI * R

/** Three short beeps made with WebAudio, so there is no sound file to load. */
function beep(ctx: AudioContext | null) {
  if (!ctx) return
  void ctx.resume().catch(() => undefined)
  const t0 = ctx.currentTime + 0.05
  for (let i = 0; i < 3; i++) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = i === 2 ? 1175 : 880
    const at = t0 + i * 0.3
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(0.35, at + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.22)
    osc.connect(gain).connect(ctx.destination)
    osc.start(at)
    osc.stop(at + 0.25)
  }
}

/**
 * Free tool: a Pomodoro timer. 25 minutes of focus, 5-minute breaks and a
 * 15-minute break after every fourth session (all editable). It moves on by
 * itself, beeps at the end, shows the time left in the tab title and counts
 * today's sessions in the visitor's browser.
 */
export function Pomodoro() {
  const meta = useLocalRouteMeta('/tools/pomodoro')
  usePageMeta(meta)
  const { t, lang } = useT()
  const [saved, setSaved] = useState<Saved>(load)
  const { lengths, auto, sound, today } = saved
  const [mode, setMode] = useState<Mode>('focus')
  const [left, setLeft] = useState(() => saved.lengths.focus * 60)
  const [running, setRunning] = useState(false)
  /** Focus sessions finished in the current round of four. */
  const [cycle, setCycle] = useState(0)
  const [notice, setNotice] = useState('')
  const endAt = useRef(0)
  const audio = useRef<AudioContext | null>(null)
  const started = useRef(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(saved))
    } catch {
      /* storage blocked */
    }
  }, [saved])

  const label = (m: Mode) => t(`pomo.${m}`)
  const total = lengths[mode] * 60

  /** Moves to the next step; a finished focus session counts towards today. */
  function advance(finished: boolean) {
    let nextCycle = cycle
    let next: Mode = 'focus'
    if (mode === 'focus') {
      if (finished) {
        nextCycle = cycle + 1
        const day = isoDay()
        setSaved((s) => {
          const base = s.today.date === day ? s.today : { date: day, count: 0, minutes: 0 }
          return { ...s, today: { date: day, count: base.count + 1, minutes: base.minutes + s.lengths.focus } }
        })
        track('tool_use', { tool: CAMPAIGN, action: 'focus_done', lang })
      }
      next = nextCycle >= 4 ? 'long' : 'short'
    } else if (mode === 'long') nextCycle = 0
    setCycle(Math.min(nextCycle, 4))
    setMode(next)
    const secs = lengths[next] * 60
    setLeft(secs)
    if (finished && auto) endAt.current = Date.now() + secs * 1000
    else setRunning(false)
  }

  const onTick = useEffectEvent(() => {
    const rem = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000))
    setLeft(rem)
    if (rem > 0) return
    if (sound) beep(audio.current)
    setNotice(t('pomo.finished', { mode: label(mode) }))
    advance(true)
  })

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(onTick, 250)
    return () => window.clearInterval(id)
  }, [running])

  // The time left in the tab title while the timer runs.
  const pageTitle = meta.title.includes('Be Positive') ? meta.title : `${meta.title} | Be Positive`
  const tabTitle = `${clock(left)} · ${label(mode)}`
  useEffect(() => {
    if (!running) return
    document.title = tabTitle
    return () => {
      document.title = pageTitle
    }
  }, [running, tabTitle, pageTitle])

  function start() {
    if (!audio.current) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      try {
        audio.current = Ctx ? new Ctx() : null
      } catch {
        audio.current = null
      }
    }
    void audio.current?.resume().catch(() => undefined)
    endAt.current = Date.now() + left * 1000
    setNotice('')
    setRunning(true)
    if (!started.current) {
      started.current = true
      track('tool_use', { tool: CAMPAIGN, action: 'start', lang })
    }
  }

  function pause() {
    setLeft(Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000)))
    setRunning(false)
  }

  function pick(m: Mode) {
    setRunning(false)
    setMode(m)
    setLeft(lengths[m] * 60)
  }

  function reset() {
    setRunning(false)
    setLeft(total)
  }

  function setLength(m: Mode, raw: string) {
    const n = Math.round(Number(raw))
    if (!Number.isFinite(n) || n < 1) return
    const v = Math.min(180, n)
    setSaved((s) => ({ ...s, lengths: { ...s.lengths, [m]: v } }))
    if (m === mode && !running) setLeft(v * 60)
  }

  const shownToday = today.date === isoDay() ? today : { count: 0, minutes: 0 }
  const progress = total ? 1 - left / total : 0
  const ringColor = mode === 'focus' ? '#4660f2' : '#060d24'

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <ToolIntro prefix="pomo" />

      <div className="mt-8 flex flex-wrap items-stretch gap-6">
        <section
          aria-label={t('pomo.h1')}
          className="flex min-w-0 flex-[999_1_420px] flex-col items-center gap-6 rounded-3xl border-[1.5px] border-[#e3e8fb] p-5 sm:p-8"
        >
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={t('pomo.h1')}>
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => pick(m)}
                className={`h-10 rounded-full border-[1.5px] px-4 text-sm font-bold transition focus-ring ${
                  mode === m ? 'border-brandBlue bg-[#eef0ff] text-brandBlue' : 'border-[#e3e8fb] bg-white text-brandNavy hover:border-[#c9d2f5]'
                }`}
              >
                {label(m)} · {lengths[m]} {t('pomo.minutes')}
              </button>
            ))}
          </div>

          <div className="relative aspect-square w-full max-w-[300px]">
            <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="100" cy="100" r={R} fill="none" stroke="#e3e8fb" strokeWidth="12" />
              <circle
                cx="100"
                cy="100"
                r={R}
                fill="none"
                stroke={ringColor}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * progress}
                className="transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none"
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div>
                <div role="timer" className="text-6xl font-extrabold tabular-nums tracking-tight text-brandNavy sm:text-7xl">
                  {clock(left)}
                </div>
                <div className="mt-2 text-sm font-bold text-slate-600">{running ? label(mode) : t('pomo.paused')}</div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {running ? (
              <button type="button" onClick={pause} className={`${toolBtnPrimary} min-w-36`}>
                <Pause className="h-4 w-4" aria-hidden="true" />
                {t('pomo.pause')}
              </button>
            ) : (
              <button type="button" onClick={start} className={`${toolBtnPrimary} min-w-36`}>
                <Play className="h-4 w-4" aria-hidden="true" />
                {t('pomo.start')}
              </button>
            )}
            <button type="button" onClick={reset} className={toolBtnGhost}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t('pomo.reset')}
            </button>
            <button type="button" onClick={() => advance(false)} className={toolBtnGhost}>
              <SkipForward className="h-4 w-4" aria-hidden="true" />
              {t('pomo.skip')}
            </button>
          </div>
          <p className="sr-only" aria-live="assertive">
            {notice}
          </p>
        </section>

        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-5 rounded-3xl bg-[#f4f6fe] p-5 sm:p-6">
          <div>
            <p className="text-[15px] font-extrabold text-brandNavy">{t('pomo.cycle', { n: Math.min(cycle + 1, 4) })}</p>
            <div className="mt-3 flex gap-2" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`h-4 w-4 rounded-full ${i < cycle ? 'bg-brandBlue' : 'bg-[#d7ddf6]'}`} />
              ))}
            </div>
            <p className="mt-4 text-base font-bold text-brandNavy">
              {t('pomo.today', { n: shownToday.count, m: shownToday.minutes })}
            </p>
          </div>

          <fieldset className="flex flex-col gap-3">
            <legend className="text-[15px] font-extrabold text-brandNavy">{t('pomo.lengths')}</legend>
            <div className="mt-2 grid grid-cols-3 gap-3">
              {MODES.map((m) => (
                <div key={m} className="flex min-w-0 flex-col gap-1.5">
                  <label htmlFor={`len-${m}`} className="truncate text-[13px] font-bold text-slate-600">
                    {label(m)}
                  </label>
                  <input
                    id={`len-${m}`}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={180}
                    value={lengths[m]}
                    onChange={(e) => setLength(m, e.target.value)}
                    className="h-12 w-full rounded-2xl border-[1.5px] border-[#c9d2f5] bg-white px-3 text-[16px] font-semibold text-brandNavy focus-ring"
                  />
                </div>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-3">
            <label className="flex cursor-pointer items-start gap-3 text-[15px] font-semibold text-brandNavy">
              <input
                type="checkbox"
                checked={auto}
                onChange={(e) => setSaved((s) => ({ ...s, auto: e.target.checked }))}
                className="mt-0.5 h-5 w-5 shrink-0 accent-brandBlue"
              />
              {t('pomo.auto')}
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-[15px] font-semibold text-brandNavy">
              <input
                type="checkbox"
                checked={sound}
                onChange={(e) => setSaved((s) => ({ ...s, sound: e.target.checked }))}
                className="mt-0.5 h-5 w-5 shrink-0 accent-brandBlue"
              />
              {t('pomo.sound')}
            </label>
          </div>
        </div>
      </div>

      <ToolGuide prefix="pomo" />
      <ToolCta prefix="pomo" campaign={CAMPAIGN} />
      <OtherTools current="/tools/pomodoro" />
    </div>
  )
}

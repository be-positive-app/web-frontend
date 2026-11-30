import { ArrowRight, Building2, CalendarDays, Check, Smartphone, Target, Timer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'
import { useT, type Key } from '../i18n'
import { localizedPath, useLocalRouteMeta } from '../i18n/paths'

/** The free tools next to the habit tracker card. */
const MORE_TOOLS: { path: string; key: Key; Icon: typeof Timer }[] = [
  { path: '/tools/weekly-planner', key: 'week.h1', Icon: CalendarDays },
  { path: '/tools/smart-goal', key: 'smart.h1', Icon: Target },
  { path: '/tools/pomodoro', key: 'pomo.h1', Icon: Timer },
]

/**
 * The front door. Two products share the domain, so the home page does one
 * job: tell a personal user and a company owner apart in one glance and send
 * each to their own page (/app for the personal planner, /teams for the
 * company product). Nothing else competes for attention here.
 */
export function Home() {
  const { t, lang } = useT()
  usePageMeta(useLocalRouteMeta('/'))
  const bullet = (text: string, tone: 'light' | 'dark') => (
    <li key={text} className="flex items-start gap-2.5 text-sm leading-relaxed">
      <Check className={`mt-0.5 h-4 w-4 shrink-0 ${tone === 'dark' ? 'text-brandYellow' : 'text-brandBlue'}`} aria-hidden="true" />
      <span className={tone === 'dark' ? 'text-white/80' : 'text-slate-600'}>{text}</span>
    </li>
  )

  return (
    <div>
      <section className="grid min-h-[calc(100vh-4.5rem)] lg:grid-cols-2">
        {/* Personal */}
        <div className="flex flex-col justify-center bg-hero-gradient px-6 py-14 sm:px-10 lg:px-16 lg:py-20">
          <div className="mx-auto w-full max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700 shadow-sm">
              <Smartphone className="h-4 w-4 text-brandBlue" aria-hidden="true" />
              {t('hub.person.kicker')}
            </div>
            <h1 className="mt-5 text-balance text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl xl:text-5xl">
              {t('hub.person.title')}
            </h1>
            <p className="mt-4 text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">{t('hub.person.lead')}</p>
            <ul className="mt-6 grid gap-2.5">
              {[t('hub.person.b1'), t('hub.person.b2'), t('hub.person.b3')].map((x) => bullet(x, 'light'))}
            </ul>
            <div className="mt-8">
              <Link to={localizedPath(lang, '/app')} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brandBlue px-6 py-3.5 text-base font-semibold text-white shadow-soft transition hover:bg-[#0606a0] focus-ring">
                {t('hub.person.cta')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-6 text-xs font-semibold text-slate-500">{t('hub.person.price')}</p>
            <Link
              to={localizedPath(lang, '/tools/habit-calendar')}
              className="mt-7 flex items-center gap-3.5 rounded-2xl border-[1.5px] border-[#e3e8fb] bg-white p-3.5 text-brandNavy shadow-soft transition hover:border-[#c9d2f5] focus-ring"
            >
              <span aria-hidden="true" className="grid h-16 w-16 shrink-0 grid-cols-5 gap-[3px] rounded-xl bg-[#f4f6fe] p-2">
                {Array.from({ length: 15 }, (_, i) => (
                  <span key={i} className={`rounded-[3px] ${i < 9 ? 'bg-brandYellow' : 'bg-[#d7ddf6]'}`} />
                ))}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#3a50d9]">{t('hub.tool.kicker')}</span>
                <span className="text-base font-extrabold">{t('habit.h1')}</span>
                <span className="text-[13px] font-semibold text-slate-600">{t('hub.tool.lead')}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#3a50d9]" aria-hidden="true" />
            </Link>
            <ul aria-label={t('tools.more')} className="mt-3 grid gap-3 sm:grid-cols-3">
              {MORE_TOOLS.map(({ path, key, Icon }) => (
                <li key={path}>
                  <Link
                    to={localizedPath(lang, path)}
                    className="flex h-full items-center gap-3 rounded-2xl border-[1.5px] border-[#e3e8fb] bg-white p-3 text-brandNavy shadow-soft transition hover:border-[#c9d2f5] focus-ring sm:flex-col sm:items-start sm:gap-2"
                  >
                    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f4f6fe] text-[#3a50d9]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-extrabold leading-snug">{t(key)}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#3a50d9] sm:hidden" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Company */}
        <div className="flex flex-col justify-center surface-blue px-6 py-14 text-white sm:px-10 lg:px-16 lg:py-20">
          <div className="mx-auto w-full max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-white">
              <Building2 className="h-4 w-4 text-brandYellow" aria-hidden="true" />
              {t('hub.company.kicker')}
            </div>
            <h2 className="mt-5 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl xl:text-5xl">
              {t('hub.company.title')}
            </h2>
            <p className="mt-4 text-pretty text-base leading-relaxed text-white/80 sm:text-lg">{t('hub.company.lead')}</p>
            <ul className="mt-6 grid gap-2.5">
              {[t('hub.company.b1'), t('hub.company.b2'), t('hub.company.b3')].map((x) => bullet(x, 'dark'))}
            </ul>
            <div className="mt-8">
              <Link to={localizedPath(lang, '/teams')} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brandYellow px-6 py-3.5 text-base font-semibold text-brandNavy shadow-soft transition hover:bg-white focus-ring">
                {t('hub.company.cta')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-6 text-xs font-semibold text-white/70">{t('hub.company.price')}</p>
          </div>
        </div>
      </section>
    </div>
  )
}

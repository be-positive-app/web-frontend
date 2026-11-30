import { ArrowRight, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { StoreButtons } from './StoreButtons'
import { SITE_META } from '../config/siteMeta'
import { useT, type Key } from '../i18n'
import { localizedPath } from '../i18n/paths'
import { appLanding, googlePlayFor } from '../lib/toolLinks'

/**
 * The pieces every free tool page shares with the habit tracker: the header,
 * the "how to" and FAQ text, the yellow app band and links to the other tools.
 * Each tool keeps its copy under its own prefix (week.*, smart.*, pomo.*).
 */
type Prefix = 'week' | 'smart' | 'pomo'

export function ToolIntro({ prefix }: { prefix: Prefix }) {
  const { t, lang } = useT()
  return (
    <div className="max-w-3xl">
      {/* Mirrors the BreadcrumbList that scripts/prerender.mjs writes into the page's JSON-LD. */}
      <nav aria-label={t('tools.crumbs')} className="mb-4 print:hidden">
        <ol className="flex flex-wrap items-center gap-1 text-sm font-semibold text-slate-500">
          <li>
            <Link to={localizedPath(lang, '/')} className="rounded hover:text-brandBlue hover:underline focus-ring">
              {t('nav.home')}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li aria-current="page" className="text-brandNavy">
            {t(`${prefix}.h1` as Key)}
          </li>
        </ol>
      </nav>
      <span className="inline-flex rounded-full bg-brandYellow px-3 py-1 text-xs font-extrabold text-brandNavy">
        {t('habit.badge')}
      </span>
      <h1 className="mt-4 text-balance text-4xl font-extrabold tracking-tight text-brandNavy sm:text-5xl">
        {t(`${prefix}.h1` as Key)}
      </h1>
      <p className="mt-3 text-lg leading-relaxed text-slate-600">{t(`${prefix}.lead` as Key)}</p>
    </div>
  )
}

/** How many faqNq/faqNa pairs each tool has; scripts/prerender.mjs reads the same keys for the FAQPage JSON-LD. */
const TOOL_FAQ_COUNT = 4

/** "How to use" and the questions, below the tool. */
export function ToolGuide({ prefix }: { prefix: Prefix }) {
  const { t } = useT()
  const k = (s: string) => t(`${prefix}.${s}` as Key)
  return (
    <article className="mt-12 max-w-3xl space-y-4 text-[17px] leading-relaxed text-slate-700 print:hidden">
      <h2 className="text-2xl font-extrabold text-brandNavy">{k('howH')}</h2>
      <p>{k('howP1')}</p>
      <p>{k('howP2')}</p>
      <h2 className="pt-4 text-2xl font-extrabold text-brandNavy">{t('habit.faqH')}</h2>
      {Array.from({ length: TOOL_FAQ_COUNT }, (_, i) => i + 1).map((n) => (
        <div key={n} className="space-y-2">
          <h3 className="text-lg font-extrabold text-brandNavy">{k(`faq${n}q`)}</h3>
          <p>{k(`faq${n}a`)}</p>
        </div>
      ))}
    </article>
  )
}

/** The yellow band with the store buttons, tagged with the tool's campaign. */
export function ToolCta({ prefix, campaign }: { prefix: Prefix; campaign: string }) {
  const { t, lang } = useT()
  return (
    <div className="mt-10 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-brandYellow p-6 sm:p-8">
        <div className="max-w-2xl">
          <p className="text-2xl font-extrabold text-brandNavy">{t(`${prefix}.ctaTitle` as Key)}</p>
          <p className="mt-1 text-base leading-relaxed text-brandNavy">{t(`${prefix}.ctaBody` as Key)}</p>
        </div>
        <StoreButtons appStoreHref={SITE_META.appStoreUrl} googlePlayHref={googlePlayFor(campaign)} />
      </div>
      <a
        href={appLanding(campaign, 'tool_page')}
        className="mt-6 inline-flex items-center gap-2 text-[17px] font-extrabold text-brandBlue hover:underline focus-ring"
      >
        {t('habit.more')}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </a>
      <Link
        to={localizedPath(lang, '/teams')}
        className="mt-3 flex w-fit items-center gap-2 text-[15px] font-bold text-slate-600 hover:text-brandBlue hover:underline focus-ring"
      >
        {t('tools.teams')}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  )
}

const TOOLS: { path: string; key: Key }[] = [
  { path: '/tools/habit-calendar', key: 'habit.h1' },
  { path: '/tools/weekly-planner', key: 'week.h1' },
  { path: '/tools/smart-goal', key: 'smart.h1' },
  { path: '/tools/pomodoro', key: 'pomo.h1' },
]

/**
 * Links to the other free tools, so a visitor who came for one finds the rest.
 * Without `current` it lists all four (used under blog articles).
 */
export function OtherTools({ current, title = 'tools.more' }: { current?: string; title?: Key }) {
  const { t, lang } = useT()
  return (
    <nav aria-label={t(title)} className="mt-12 print:hidden">
      <h2 className="text-lg font-extrabold text-brandNavy">{t(title)}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {TOOLS.filter((x) => x.path !== current).map((x) => (
          <li key={x.path}>
            <Link
              to={localizedPath(lang, x.path)}
              className="inline-flex h-11 items-center gap-2 rounded-full border-[1.5px] border-[#e3e8fb] bg-white px-4 text-[15px] font-bold text-brandNavy transition hover:border-[#c9d2f5] focus-ring"
            >
              {t(x.key)}
              <ArrowRight className="h-4 w-4 text-[#3a50d9]" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

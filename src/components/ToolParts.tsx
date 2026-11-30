import { ArrowRight } from 'lucide-react'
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
  const { t } = useT()
  return (
    <div className="max-w-3xl">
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

/** "How to use" and three questions, below the tool. */
export function ToolGuide({ prefix }: { prefix: Prefix }) {
  const { t } = useT()
  const k = (s: string) => t(`${prefix}.${s}` as Key)
  return (
    <article className="mt-12 max-w-3xl space-y-4 text-[17px] leading-relaxed text-slate-700 print:hidden">
      <h2 className="text-2xl font-extrabold text-brandNavy">{k('howH')}</h2>
      <p>{k('howP1')}</p>
      <p>{k('howP2')}</p>
      <h2 className="pt-4 text-2xl font-extrabold text-brandNavy">{t('habit.faqH')}</h2>
      {[1, 2, 3].map((n) => (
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
  const { t } = useT()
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
    </div>
  )
}

const TOOLS: { path: string; key: Key }[] = [
  { path: '/tools/habit-calendar', key: 'habit.h1' },
  { path: '/tools/weekly-planner', key: 'week.h1' },
  { path: '/tools/smart-goal', key: 'smart.h1' },
  { path: '/tools/pomodoro', key: 'pomo.h1' },
]

/** Links to the other free tools, so a visitor who came for one finds the rest. */
export function OtherTools({ current }: { current: string }) {
  const { t, lang } = useT()
  return (
    <nav aria-label={t('tools.more')} className="mt-12 print:hidden">
      <h2 className="text-lg font-extrabold text-brandNavy">{t('tools.more')}</h2>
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

import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import appLogoPng from '../assets/logo-128.png'
import appLogoWebp from '../assets/logo-128.webp'
import paymentsPng from '../assets/payment-methods.png'
import paymentsWebp from '../assets/payment-methods.webp'
import { SITE_META } from '../config/siteMeta'
import { FOOTER_LEGAL_LINKS } from '../lib/policyPages'
import { useT } from '../i18n'
import { localizedPath } from '../i18n/paths'
import { TEAMS_APP_URL } from '../config/teamsPricing'

/**
 * The MilliNet badge is drawn by the vendor's script where it sits in index.html (under the app).
 * Once the footer is on screen the finished element is moved into its bottom row, so it shares
 * the footer's colour and sits to the right of the legal line instead of in a band of its own.
 */
const BADGE_HEIGHT = 40

function useMilliNetInFooter() {
  const slot = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const banner = document.getElementById('millinet-banner')
    const target = slot.current
    if (!banner || !target || banner.parentElement === target) return
    banner.style.width = 'max-content'
    banner.style.height = 'auto'
    banner.style.justifyContent = 'flex-start'
    banner.style.transformOrigin = 'top left'
    target.appendChild(banner)
    // Whatever size the vendor draws, show it at the same height as the badge next to it.
    const fit = () => {
      banner.style.transform = 'none'
      const r = banner.getBoundingClientRect()
      if (!r.height || !r.width) return
      const k = BADGE_HEIGHT / r.height
      banner.style.transform = `scale(${k})`
      target.style.width = `${Math.round(r.width * k)}px`
      target.style.height = `${BADGE_HEIGHT}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(banner)
    banner.querySelectorAll('img').forEach((img) => img.addEventListener('load', fit))
    return () => {
      ro.disconnect()
      if (banner.parentElement === target) document.body.appendChild(banner)
    }
  }, [])
  return slot
}

export function Footer() {
  const milliNet = useMilliNetInFooter()
  const location = useLocation()
  const isLanding = /^\/(?:(?:az|ru|tr)\/)?app$/.test(location.pathname)
  const isTeams = /^\/(?:(?:az|ru|tr)\/)?(?:teams|blog)/.test(location.pathname)
  const { t, lang } = useT()

  return (
    <footer className="surface-blue text-white" id="footer-legal">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-start">
          <div className="flex max-w-md items-start gap-4">
            <Link
              to="/"
              className="group shrink-0 rounded-2xl p-0.5 focus-ring focus-visible:ring-offset-[#4660f2]"
              aria-label="Be Positive home"
            >
              <picture className="contents">
                <source srcSet={appLogoWebp} type="image/webp" />
                <img
                  src={appLogoPng}
                  alt="Be Positive"
                  width={48}
                  height={48}
                  loading="lazy"
                  decoding="async"
                  className="h-12 w-12 rounded-2xl object-contain shadow-lg ring-1 ring-white/20 transition group-hover:ring-brandYellow/50 sm:h-14 sm:w-14"
                />
              </picture>
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-4">
              <div>
                <p className="text-lg font-extrabold tracking-tight">Be Positive{isTeams ? ` ${t('brand.biz')}` : ''}</p>
                <p className="mt-1 text-sm text-white/80">
                  {t(isTeams ? 'footer.teamsTagline' : 'footer.tagline')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <a
                  href={`mailto:${SITE_META.supportEmail}`}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]"
                >
                  {SITE_META.supportEmail}
                </a>
                {isTeams ? (
                  <>
                    <a href={`${localizedPath(lang, '/teams')}#pricing`} className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]">{t('teams.nav.pricing')}</a>
                    <a href={`${localizedPath(lang, '/teams')}#demo`} className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]">{t('teams.nav.demo')}</a>
                    <Link to={localizedPath(lang, '/blog')} className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]">{t('blog.nav')}</Link>
                    <a href={TEAMS_APP_URL} className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]">{t('teams.nav.login')}</a>
                    <Link to={localizedPath(lang, '/app')} className="rounded-xl px-3 py-2 text-sm font-semibold text-brandYellow transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]">{t('footer.personal')}</Link>
                  </>
                ) : (
                  <>
                    <a
                      href={isLanding ? '#faq' : `${localizedPath(lang, '/app')}#faq`}
                      className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]"
                    >
                      {t('footer.faq')}
                    </a>
                    <a
                      href={isLanding ? '#contact' : `${localizedPath(lang, '/app')}#contact`}
                      className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]"
                    >
                      {t('footer.contact')}
                    </a>
                    <Link to={localizedPath(lang, '/tools/habit-calendar')} className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]">{t('footer.habitTool')}</Link>
                    <Link to={localizedPath(lang, '/tools/weekly-planner')} className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]">{t('footer.weekTool')}</Link>
                    <Link to={localizedPath(lang, '/tools/smart-goal')} className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]">{t('footer.smartTool')}</Link>
                    <Link to={localizedPath(lang, '/tools/pomodoro')} className="rounded-xl px-3 py-2 text-sm font-semibold text-white/90 transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]">{t('footer.pomoTool')}</Link>
                    <Link to={localizedPath(lang, '/teams')} className="rounded-xl px-3 py-2 text-sm font-semibold text-brandYellow transition hover:text-white focus-ring focus-visible:ring-offset-[#4660f2]">{t('footer.companies')}</Link>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:items-end">
            <div className="flex items-center gap-2">
              <a href={SITE_META.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 focus-ring focus-visible:ring-offset-[#4660f2]">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.6" cy="6.4" r="1" fill="currentColor" stroke="none" /></svg>
              </a>
              <a href={SITE_META.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 focus-ring focus-visible:ring-offset-[#4660f2]">
                <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.53l.38-2.94H13.5V8.69c0-.85.24-1.43 1.46-1.43h1.56V4.63A20.9 20.9 0 0 0 14.25 4.5c-2.25 0-3.79 1.37-3.79 3.9v2.16H7.92v2.94h2.54V21h3.04z" /></svg>
              </a>
              <a href={SITE_META.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 focus-ring focus-visible:ring-offset-[#4660f2]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3v-11zm7 0h3.8v1.5h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91H10v-11z" /></svg>
              </a>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/75">
                {t('footer.legal')}
              </p>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 sm:justify-end">
                {FOOTER_LEGAL_LINKS.map(({ path, key }) => (
                  <li key={path}>
                    <Link
                      to={path}
                      className="text-sm font-semibold text-white/90 underline-offset-2 transition hover:text-white hover:underline focus-ring focus-visible:ring-offset-[#4660f2]"
                    >
                      {t(key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 border-t border-white/15 pt-6">
          <p className="text-center text-xs font-semibold text-white/75">{t('footer.payments')}</p>
          <picture className="contents">
            <source srcSet={paymentsWebp} type="image/webp" />
            <img
              src={paymentsPng}
              alt="Visa, Mastercard, American Express, UnionPay, Apple Pay, Google Pay, YIGIM"
              width={1200}
              height={76}
              loading="lazy"
              decoding="async"
              className="h-auto w-full max-w-[560px] sm:max-w-[640px]"
            />
          </picture>
        </div>

        <div className="flex flex-col items-center gap-4 border-t border-white/15 pt-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div>
            <p className="text-xs text-white/70">
              {t('footer.rights')}
            </p>
            <p className="mt-1 text-xs text-white/70">
              {t('footer.voen', { id: SITE_META.taxId })}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
            <a
              href="https://smb.gov.az/"
              target="_blank"
              rel="noopener noreferrer"
              title={t('footer.kobia')}
              className="flex h-10 items-center gap-2 rounded-lg bg-white pl-1.5 pr-3 text-[#0f1a4d] shadow-md transition hover:shadow-lg focus-ring focus-visible:ring-offset-[#4660f2]"
            >
              <img src="/kobia-logo.svg" alt="" width={30} height={30} className="h-[30px] w-[30px] rounded-[7px]" loading="lazy" />
              <span className="leading-tight">
                <span className="block text-[8px] font-extrabold uppercase leading-none tracking-[0.12em] text-[#7a6a1f]">{t('footer.kobiaTop')}</span>
                <span className="mt-1 block text-[11px] font-extrabold leading-none">{t('footer.kobiaMain')}</span>
              </span>
            </a>
            <a
              href="https://www.nvidia.com/en-us/startups/"
              target="_blank"
              rel="noopener noreferrer"
              title={t('footer.nvidia')}
              className="rounded-lg shadow-md transition hover:shadow-lg focus-ring focus-visible:ring-offset-[#4660f2]"
            >
              <img
                src="/nvidia-inception.png"
                width={74}
                height={40}
                alt={t('footer.nvidia')}
                loading="lazy"
                decoding="async"
                className="block h-10 w-[74px] rounded-lg"
              />
            </a>
            <a
              href="https://www.f6s.com/software/be-positive-life-planner"
              target="_blank"
              rel="noopener noreferrer"
              title="F6S"
              className="flex h-10 items-center rounded-lg bg-white px-2.5 shadow-md transition hover:shadow-lg focus-ring focus-visible:ring-offset-[#4660f2]"
            >
              <img src="/f6s-badge.png" width={60} height={30} alt="F6S" loading="lazy" decoding="async" className="block h-[30px] w-[60px]" />
            </a>
            <a
              href="https://www.cloudflare.com/"
              target="_blank"
              rel="noopener noreferrer"
              title="Protected by Cloudflare"
              className="rounded-lg shadow-md transition hover:shadow-lg focus-ring focus-visible:ring-offset-[#4660f2]"
            >
              <img src="/cloudflare-badge.png" width={115} height={40} alt="Protected by Cloudflare" loading="lazy" decoding="async" className="block h-10 w-[115px] rounded-lg" />
            </a>
            <div ref={milliNet} className="overflow-hidden rounded-lg shadow-md" />
            {/* airdrop.az listing badge, as airdrop.az gives it (no nofollow, so the listing counts). */}
            <a
              href="https://airdrop.az/perks/startap-1a0c08925757f8be4a16c1d380f6fefecfecdf9b5ac432c230f4088832ad54ef"
              target="_blank"
              rel="noopener"
              className="rounded-lg shadow-md transition hover:shadow-lg focus-ring focus-visible:ring-offset-[#4660f2]"
            >
              <img
                src="https://airdrop.az/badges/airdrop-light-small.png"
                width={148}
                height={40}
                alt="Featured on airdrop.az"
                loading="lazy"
                decoding="async"
                className="block h-10 w-[148px] rounded-lg"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}


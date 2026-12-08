import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AlarmClock, Check, Copy, Gift as GiftIcon, Loader2, Users } from 'lucide-react'
import qrcode from 'qrcode-generator'
import { apiV1Url } from '../lib/apiBase'
import { usePageMeta } from '../hooks/usePageMeta'
import { useT, type Lang } from '../i18n'
import { SITE_META } from '../config/siteMeta'

type Preview = {
  code: string
  durationDays: number
  available: boolean
  endsAt?: string
  redeemed?: number | null
}

const TEXT: Record<Lang, {
  title: (d: number) => string
  lead: string
  code: string
  copy: string
  copied: string
  step1: string
  step2: string
  open: string
  openHint: string
  manual: string
  scan: string
  goneTitle: string
  missingTitle: string
  failTitle: string
  retry: string
  goneText: string
  taken: (n: string) => string
  until: (date: string) => string
  leftDays: (d: number, h: number) => string
  leftHours: (h: number, m: number) => string
}> = {
  en: {
    title: (d) => `${d} days of Premium, free`,
    lead: 'A gift from Be Positive: plan tasks, habits and your day, with every Premium feature.',
    code: 'Your code',
    copy: 'Copy',
    copied: 'Copied',
    step1: 'Download the app',
    step2: 'Open the gift in the app',
    open: 'Open in the app',
    openHint: 'The code is filled in for you. No account yet? Sign up first, and the gift opens right after.',
    manual: 'Or in the app: Profile → Gift coupon → paste the code.',
    scan: 'On your phone? Scan this to open the page there.',
    goneTitle: 'This gift code is no longer active',
    missingTitle: 'Gift code not found',
    failTitle: 'Could not load this gift',
    retry: 'Try again',
    goneText: 'You can still try Be Positive for free.',
    taken: (n) => `${n} people have already taken this gift`,
    until: (d) => `Ends ${d}`,
    leftDays: (d, h) => `${d}d ${h}h left`,
    leftHours: (h, m) => `${h}h ${m}m left`,
  },
  az: {
    title: (d) => `${d} gün Premium hədiyyə`,
    lead: 'Be Positive-dən hədiyyə: tapşırıqları, vərdişləri və gününü planla, bütün Premium imkanları ilə.',
    code: 'Kodun',
    copy: 'Kopyala',
    copied: 'Kopyalandı',
    step1: 'Tətbiqi yüklə',
    step2: 'Hədiyyəni tətbiqdə aç',
    open: 'Tətbiqdə aç',
    openHint: 'Kod avtomatik yazılır. Hələ hesabın yoxdursa, əvvəlcə qeydiyyatdan keç: hədiyyə dərhal sonra açılacaq.',
    manual: 'Və ya tətbiqdə: Profil → Hədiyyə kuponu → kodu yapışdır.',
    scan: 'Telefonla aç: bu kodu skan et.',
    goneTitle: 'Bu hədiyyə kodu artıq aktiv deyil',
    missingTitle: 'Hədiyyə kodu tapılmadı',
    failTitle: 'Hədiyyəni yükləmək alınmadı',
    retry: 'Yenidən cəhd et',
    goneText: 'Be Positive-i yenə də pulsuz sınaya bilərsən.',
    taken: (n) => `${n} nəfər bu hədiyyəni artıq alıb`,
    until: (d) => `Son gün: ${d}`,
    leftDays: (d, h) => `${d} gün ${h} saat qaldı`,
    leftHours: (h, m) => `${h} saat ${m} dəqiqə qaldı`,
  },
  ru: {
    title: (d) => `${d} дней Premium в подарок`,
    lead: 'Подарок от Be Positive: планируйте задачи, привычки и день со всеми возможностями Premium.',
    code: 'Ваш код',
    copy: 'Копировать',
    copied: 'Скопировано',
    step1: 'Скачайте приложение',
    step2: 'Откройте подарок в приложении',
    open: 'Открыть в приложении',
    openHint: 'Код подставится сам. Ещё нет аккаунта? Сначала зарегистрируйтесь, и подарок откроется сразу после этого.',
    manual: 'Или в приложении: Профиль → Подарочный купон → вставьте код.',
    scan: 'С телефона: отсканируйте код, чтобы открыть страницу там.',
    goneTitle: 'Этот подарочный код больше не действует',
    missingTitle: 'Подарочный код не найден',
    failTitle: 'Не удалось загрузить подарок',
    retry: 'Повторить',
    goneText: 'Be Positive всё равно можно попробовать бесплатно.',
    taken: (n) => `Этот подарок уже получили: ${n}`,
    until: (d) => `До ${d}`,
    leftDays: (d, h) => `Осталось ${d} дн. ${h} ч`,
    leftHours: (h, m) => `Осталось ${h} ч ${m} мин`,
  },
  tr: {
    title: (d) => `${d} gün Premium hediye`,
    lead: "Be Positive'ten hediye: görevlerini, alışkanlıklarını ve gününü planla, tüm Premium özelliklerle.",
    code: 'Kodun',
    copy: 'Kopyala',
    copied: 'Kopyalandı',
    step1: 'Uygulamayı indir',
    step2: 'Hediyeyi uygulamada aç',
    open: 'Uygulamada aç',
    openHint: 'Kod otomatik yazılır. Henüz hesabın yoksa önce kaydol: hediye hemen ardından açılır.',
    manual: 'Ya da uygulamada: Profil → Hediye kuponu → kodu yapıştır.',
    scan: 'Telefondan açmak için bu kodu tara.',
    goneTitle: 'Bu hediye kodu artık aktif değil',
    missingTitle: 'Hediye kodu bulunamadı',
    failTitle: 'Hediye yüklenemedi',
    retry: 'Tekrar dene',
    goneText: "Be Positive'i yine de ücretsiz deneyebilirsin.",
    taken: (n) => `${n} kişi bu hediyeyi zaten aldı`,
    until: (d) => `Son gün: ${d}`,
    leftDays: (d, h) => `${d} gün ${h} saat kaldı`,
    leftHours: (h, m) => `${h} saat ${m} dakika kaldı`,
  },
}

const DAY_MS = 86_400_000

// Some browsers have no Azerbaijani month names (they print "M12"), so spell them out.
const MONTHS: Partial<Record<Lang, string[]>> = {
  az: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'],
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
}
function dayMonth(t: number, lang: Lang) {
  const d = new Date(t)
  const names = MONTHS[lang]
  return names ? `${d.getDate()} ${names[d.getMonth()]}` : d.toLocaleDateString(lang, { day: 'numeric', month: 'long' })
}

type Platform = 'ios' | 'android' | 'desktop'
function platform(): Platform {
  if (typeof navigator === 'undefined') return 'desktop'
  const ua = navigator.userAgent
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/i.test(ua)) return 'android'
  return 'desktop'
}

/**
 * A gift code's share page (bepositive.cc/g/FREE90): the free Premium days,
 * the code to copy, the store link, and "Open in the app", which opens the
 * app's gift sheet with the code filled in (bepositive://gift?code=FREE90).
 */
export function Gift() {
  const { lang } = useT()
  const L = TEXT[lang] ?? TEXT.en
  const { code: raw = '' } = useParams<{ code: string }>()
  const [info, setInfo] = useState<Preview | null>(null)
  const [missing, setMissing] = useState(false)
  // The lookup itself failed (offline, server down): not the same as a wrong code.
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [copied, setCopied] = useState(false)
  const counted = useRef(false)
  const os = useMemo(() => platform(), [])
  const code = info?.code ?? raw.trim().toUpperCase()

  usePageMeta({ title: info ? L.title(info.durationDays) : 'Be Positive', path: `/g/${code}`, noindex: true })

  useEffect(() => {
    let live = true
    fetch(apiV1Url(`/gift-codes/public/${encodeURIComponent(raw)}`), { headers: { Accept: 'application/json' } })
      .then(async (res) => {
        if (!live) return
        if (!res.ok) return res.status === 404 ? setMissing(true) : setFailed(true)
        setInfo((await res.json()) as Preview)
        if (!counted.current) {
          counted.current = true
          void fetch(apiV1Url(`/gift-codes/public/${encodeURIComponent(raw)}/visit`), { method: 'POST' }).catch(
            () => undefined,
          )
        }
      })
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [raw, attempt])

  // On a computer: a QR of this page, to carry it to the phone.
  const qrSrc = useMemo(() => {
    if (os !== 'desktop' || typeof window === 'undefined') return null
    const qr = qrcode(0, 'M')
    qr.addData(window.location.href)
    qr.make()
    return qr.createDataURL(6, 2)
  }, [os])

  // The deadline: shown when it is near (60 days), with a live countdown in the last 14.
  const [now, setNow] = useState(() => Date.now())
  const ends = info?.endsAt ? Date.parse(info.endsAt) : NaN
  const msLeft = ends - now
  const showDeadline = info?.available && msLeft > 0 && msLeft < 60 * DAY_MS
  const countdown = showDeadline && msLeft < 14 * DAY_MS
  useEffect(() => {
    if (!countdown) return
    const id = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [countdown])
  const deadline = showDeadline
    ? [
        L.until(dayMonth(ends, lang)),
        countdown
          ? msLeft >= DAY_MS
            ? L.leftDays(Math.floor(msLeft / DAY_MS), Math.floor((msLeft % DAY_MS) / 3_600_000))
            : L.leftHours(Math.floor(msLeft / 3_600_000), Math.floor((msLeft % 3_600_000) / 60_000))
          : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : null

  const copy = () => {
    void navigator.clipboard?.writeText(code).then(
      () => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      },
      () => undefined,
    )
  }

  const stores = [
    { os: 'ios' as const, href: SITE_META.appStoreUrl, label: 'App Store' },
    { os: 'android' as const, href: SITE_META.googlePlayUrl, label: 'Google Play' },
  ].filter((s) => os === 'desktop' || s.os === os)

  const storeButtons = (
    <div className="flex flex-wrap justify-center gap-2">
      {stores.map((s) => (
        <a
          key={s.os}
          href={s.href}
          onClick={copy}
          rel="noopener"
          className="inline-flex h-11 items-center rounded-xl bg-brandBlue px-5 font-semibold text-white transition hover:opacity-90 focus-ring"
        >
          {s.label}
        </a>
      ))}
    </div>
  )

  return (
    <section className="mx-auto w-full max-w-xl px-4 py-8 sm:py-12">
      {failed && !info ? (
        <div className="rounded-3xl border border-slate-200 p-8 text-center">
          <p className="text-xl font-bold text-brandNavy">{L.failTitle}</p>
          <button
            type="button"
            onClick={() => {
              setFailed(false)
              setAttempt((n) => n + 1)
            }}
            className="mt-5 rounded-full bg-brandNavy px-6 py-3 text-sm font-semibold text-white"
          >
            {L.retry}
          </button>
        </div>
      ) : !info && !missing ? (
        <div className="grid place-items-center py-24 text-slate-500" aria-busy="true">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
      ) : missing || !info?.available ? (
        <div className="rounded-3xl border border-slate-200 p-8 text-center">
          <p className="text-xl font-bold text-brandNavy">{missing ? L.missingTitle : L.goneTitle}</p>
          <p className="mt-2 text-slate-600">{L.goneText}</p>
          <div className="mt-6">{storeButtons}</div>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 p-6 text-center shadow-soft sm:p-8">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brandYellow text-brandNavy">
            <GiftIcon className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-brandNavy">{L.title(info.durationDays)}</h1>
          <p className="mx-auto mt-2 max-w-md text-slate-600">{L.lead}</p>
          {deadline ? (
            <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1.5 text-sm font-semibold text-amber-800">
              <AlarmClock className="h-4 w-4" />
              {deadline}
            </p>
          ) : null}
          {info.redeemed ? (
            <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700">
              <Users className="h-4 w-4" />
              {L.taken(info.redeemed.toLocaleString(lang))}
            </p>
          ) : null}

          <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-500">{L.code}</p>
          <div className="mx-auto mt-1 flex max-w-xs items-center justify-between gap-2 rounded-xl border-2 border-dashed border-brandBlue px-4 py-2">
            <span className="font-mono text-2xl font-bold tracking-widest text-brandNavy">{code}</span>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-brandBlue hover:bg-slate-50 focus-ring"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? L.copied : L.copy}
            </button>
          </div>

          <ol className="mt-8 space-y-6 text-left">
            <li>
              <p className="mb-2 font-bold text-brandNavy">1. {L.step1}</p>
              {storeButtons}
            </li>
            <li>
              <p className="mb-2 font-bold text-brandNavy">2. {L.step2}</p>
              {os !== 'desktop' && (
                <>
                  <div className="flex justify-center">
                    <a
                      href={`bepositive://gift?code=${encodeURIComponent(code)}`}
                      className="rounded-full bg-brandYellow px-8 py-3 text-lg font-bold text-brandNavy shadow-soft focus-ring"
                    >
                      {L.open}
                    </a>
                  </div>
                  <p className="mt-2 text-center text-xs text-slate-500">{L.openHint}</p>
                </>
              )}
              <p className="mt-2 text-center text-sm text-slate-600">{L.manual}</p>
            </li>
          </ol>

          {qrSrc && (
            <div className="mt-8 flex flex-col items-center gap-2 border-t border-slate-100 pt-6">
              <img src={qrSrc} alt="" width={160} height={160} className="rounded-lg" />
              <p className="text-sm text-slate-500">{L.scan}</p>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

import { ArrowRight, CalendarCheck, CheckCircle2, Gift, ListChecks, Rocket, Trophy, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { usePageMeta } from '../hooks/usePageMeta'

/** Instagram startup challenge (Azerbaijani-only campaign, so the copy lives here, not in i18n). */
const SIGNUP_URL = 'https://web.bepositive.cc/?ref=startup'

const STEPS: { icon: LucideIcon; t: string; b: string }[] = [
  { icon: Rocket, t: 'Şirkət hesabı aç', b: 'Be Positive Biznes-də qeydiyyatdan keç, 30 gün pulsuz.' },
  { icon: Users, t: 'Komandanla işlə', b: 'Tapşırıqları paylaş, son tarixləri qoy, xatırlatmalar komandanı yolda saxlasın.' },
  { icon: CheckCircle2, t: 'Nəticəni gözlə', b: '30 gün bitəndə komandaların aktivliyini yoxlayırıq, finalçılara e-poçtla yazırıq.' },
]

const RULES: { icon: LucideIcon; n: string; l: string }[] = [
  { icon: CalendarCheck, n: '14+', l: 'aktiv gün' },
  { icon: Users, n: '3+', l: 'komanda üzvü' },
  { icon: ListChecks, n: '30+', l: 'tamamlanmış tapşırıq' },
]

const FAQ: { q: string; a: string }[] = [
  { q: 'Ödəniş tələb olunurmu?', a: 'Xeyr. 30 gün tam pulsuzdur, bank kartı lazım deyil.' },
  { q: '"Aktiv gün" nə deməkdir?', a: 'Komandanızda həmin gün ən azı bir tapşırıq yaradılıb və ya tamamlanıbsa, o gün aktiv sayılır.' },
  { q: 'Qalibləri necə seçirsiniz?', a: 'Şərti yerinə yetirən komandalar finalçı olur. Onların arasından aktivliyə görə 3 startup seçilir və hamıya qeydiyyatdakı e-poçtla yazırıq.' },
  { q: 'Qoşulmaq üçün son tarix?', a: 'Qeydiyyat 31 dekabra qədər açıqdır. Qaliblər fevralın əvvəlində elan olunacaq.' },
]

function Cta({ className = '' }: { className?: string }) {
  return (
    <a
      href={SIGNUP_URL}
      className={`inline-flex items-center gap-2 rounded-2xl bg-brandYellow px-6 py-3.5 text-base font-bold text-brandNavy shadow-soft transition hover:shadow-md focus-ring ${className}`}
    >
      Pulsuz başla <ArrowRight className="h-4 w-4" aria-hidden />
    </a>
  )
}

export function Startup() {
  usePageMeta({
    title: 'Startup çağırışı',
    description:
      'Be Positive Biznes-i komandanla 30 gün pulsuz işlət. Ən aktiv 3 startup Ələmdar Manafov ilə pulsuz 1:1 marketinq strategiyası qazanır, digər finalçılar 20% endirim.',
    path: '/startup',
  })

  return (
    <>
      <section className="surface-blue text-white">
        <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-14 sm:px-6 sm:pt-20">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]">
            <Rocket className="h-4 w-4" aria-hidden /> Startup çağırışı
          </p>
          <h1 className="mt-4 text-balance text-3xl font-extrabold tracking-tight sm:text-5xl">
            Komandanla 30 gün işlət,{' '}
            <span className="rounded-lg bg-brandYellow px-2 text-brandNavy [box-decoration-break:clone]">pulsuz marketinq</span>{' '}
            strategiyası qazan
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
            Be Positive Biznes-i 1 ay pulsuz istifadə et. Ən aktiv 3 startupa Ələmdar Manafov şəxsən 1:1 marketinq strategiyası quracaq.
          </p>
          <Cta className="mt-8" />
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6">
          <div className="-mt-12 grid grid-cols-3 gap-3 rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-card">
            {[
              ['30 gün', 'pulsuz istifadə'],
              ['3', 'pulsuz 1:1 sessiya'],
              ['20%', 'finalçılara endirim'],
            ].map(([n, l]) => (
              <div key={l}>
                <p className="text-2xl font-extrabold text-brandBlue sm:text-3xl">{n}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500 sm:text-sm">{l}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-14 text-2xl font-extrabold tracking-tight text-slate-900">Necə işləyir?</h2>
          <ol className="mt-5 grid gap-3">
            {STEPS.map(({ icon: Icon, t, b }, i) => (
              <li key={t} className="flex items-start gap-4 rounded-3xl border border-slate-200 bg-slate-50/70 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brandBlue/10 text-brandBlue">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="font-semibold text-slate-900">{i + 1}. {t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{b}</p>
                </div>
              </li>
            ))}
          </ol>

          <h2 className="mt-14 text-2xl font-extrabold tracking-tight text-slate-900">Finala çıxmaq üçün şərt</h2>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {RULES.map(({ icon: Icon, n, l }) => (
              <div key={l} className="rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-card">
                <Icon className="mx-auto h-5 w-5 text-brandBlue" aria-hidden />
                <p className="mt-2 text-2xl font-extrabold text-slate-900">{n}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500 sm:text-sm">{l}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-14 text-2xl font-extrabold tracking-tight text-slate-900">Mükafatlar</h2>
          <div className="mt-5 grid gap-3">
            <div className="flex items-center gap-4 rounded-3xl surface-blue p-5 text-white">
              <Trophy className="h-8 w-8 shrink-0 text-brandYellow" aria-hidden />
              <div>
                <p className="font-bold">3 startup: pulsuz 1:1 strategiya sessiyası</p>
                <p className="mt-1 text-sm text-white/90">Ələmdar Manafov ilə birlikdə startupının marketinq strategiyası.</p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-3xl border border-brandYellow bg-brandYellow/25 p-5">
              <Gift className="h-8 w-8 shrink-0 text-brandNavy" aria-hidden />
              <div>
                <p className="font-bold text-slate-900">Digər finalçılar: 20% endirim</p>
                <p className="mt-1 text-sm text-slate-700">BePositive marketinq konsultasiyasına, 14 gün etibarlı.</p>
              </div>
            </div>
          </div>

          <h2 className="mt-14 text-2xl font-extrabold tracking-tight text-slate-900">Suallar</h2>
          <div className="mt-5 grid gap-3">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="rounded-2xl border border-slate-200 bg-white p-4">
                <summary className="cursor-pointer font-semibold text-slate-900">{q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>

          <div className="mt-14 rounded-3xl surface-blue p-8 text-center text-white">
            <h2 className="text-2xl font-extrabold tracking-tight">Hazırsan?</h2>
            <p className="mt-2 text-white/90">Komandanı topla, 30 gün sınaqdan keç, strategiyanı qazan.</p>
            <Cta className="mt-6" />
          </div>
        </div>
      </section>
    </>
  )
}

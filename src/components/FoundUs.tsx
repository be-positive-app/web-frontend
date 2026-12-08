import { Check, Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SITE_META } from '../config/siteMeta'
import { useT } from '../i18n'
import { apiV1Url } from '../lib/apiBase'
import { getAttribution } from '../lib/attribution'

/**
 * Where the answers go. With nothing configured the popup never opens rather
 * than collecting answers into the void, which would be asking visitors for
 * something and then throwing it away.
 */
const ENDPOINT =
  (import.meta.env.VITE_SURVEY_ENDPOINT as string | undefined)?.trim() ||
  SITE_META.surveyEndpoint

const SOURCES = ['LinkedIn', 'Google', 'Facebook', 'Instagram', 'TikTok', 'Other'] as const
type Source = (typeof SOURCES)[number]

/** Answered or dismissed — either way this browser is not asked again. */
const ASKED_KEY = 'bp:found-us-answered'
/**
 * Long enough for the page to paint first. A dialog that arrives over a blank
 * page reads as a fault rather than a question.
 */
const OPEN_AFTER_MS = 800

/**
 * ?found-us on the URL opens it even for a browser that has already answered.
 *
 * Without this the only way to see it again is to clear site data, which made
 * "it does not appear" impossible to tell apart from "I answered it once weeks
 * ago" — the two look identical and one of them is not a fault.
 */
function forcedOpen() {
  try {
    return new URLSearchParams(window.location.search).has('found-us')
  } catch {
    return false
  }
}

function alreadyAsked() {
  try {
    return window.localStorage.getItem(ASKED_KEY) !== null
  } catch {
    // Private mode and blocked site data both throw; asking again is the
    // harmless failure here.
    return false
  }
}

function rememberAsked() {
  try {
    window.localStorage.setItem(ASKED_KEY, '1')
  } catch {
    // Not worth failing the submission over.
  }
}

/**
 * "How did you find us?" as a popup — one tap, or a few words under Other.
 *
 * It opens as soon as the page has drawn, by request. That is the most likely
 * thing on this page to be seen and the most likely to be resented: an
 * interstitial over the content on arrival is also what Google's mobile
 * intrusive-interstitial rule is about, so if search traffic ever dips this is
 * the first thing to put back on a delay. It opens once ever — answering and
 * dismissing are both an answer to whether they want to be asked.
 *
 * Built on <dialog>, which gives the focus trap, Escape, and the top layer for
 * free; doing those by hand is where home-made modals usually go wrong.
 *
 * Only the chosen source and, under Other, whatever is typed goes anywhere.
 * Nothing identifying is collected or attached, which is why the free-text box
 * says not to put personal details in it: it is the one field that could carry
 * any, and they would then sit in an inbox nobody expected them to reach.
 */
export function FoundUs() {
  const { t, lang } = useT()
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null)
  const [open, setOpen] = useState(false)
  const [choice, setChoice] = useState<Source | null>(null)
  const [note, setNote] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'failed'>('idle')

  // Ask straight away, once the page has drawn.
  useEffect(() => {
    if (!ENDPOINT || (alreadyAsked() && !forcedOpen())) return
    const armed = window.setTimeout(() => setOpen(true), OPEN_AFTER_MS)
    return () => window.clearTimeout(armed)
  }, [])

  // <dialog> only becomes modal through showModal(), never through an attribute.
  useEffect(() => {
    if (open && dialog && !dialog.open) dialog.showModal()
  }, [open, dialog])

  function close() {
    rememberAsked()
    dialog?.close()
    setOpen(false)
  }

  async function send(source: Source, detail?: string) {
    setState('sending')
    const typed = detail?.trim() || undefined
    const page = window.location.pathname
    const from = getAttribution()
    // Our own server keeps the answers for the admin panel's statistics; the
    // form service still mails each one. Either arriving counts as sent, so
    // one of them being down does not cost the answer.
    const ours = fetch(apiV1Url('/public/site-survey'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: source.toLowerCase(),
        detail: typed,
        page,
        lang,
        // Only the name of the site they came from and the campaign tag:
        // neither says who the visitor is.
        referrer: from?.referrer,
        utmSource: from?.source,
      }),
    }).then((r) => r.ok, () => false)
    const mail = ENDPOINT
      ? fetch(ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            // Without this Formspree answers with a redirect to its own
            // thank-you page instead of the JSON this reads.
            Accept: 'application/json',
          },
          body: JSON.stringify({
            // Formspree reads a leading underscore as an instruction; this one
            // becomes the subject line of the email it sends.
            _subject: 'bepositive.cc — how did you find us?',
            source,
            detail: typed,
            page,
          }),
        }).then((r) => r.ok, () => false)
      : Promise.resolve(false)
    const [saved, mailed] = await Promise.all([ours, mail])
    if (saved || mailed) {
      rememberAsked()
      setState('done')
      window.setTimeout(close, 1600)
    } else {
      // Say so rather than showing a tick for something that never arrived.
      setState('failed')
    }
  }

  if (!open) return null

  return (
    <dialog
      ref={setDialog}
      aria-labelledby="found-us-title"
      onCancel={(event) => {
        // Escape; let it through, but record the answer to being asked.
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        // A click that lands on the dialog itself is a click on the backdrop:
        // the panel inside covers everything else.
        if (event.target === event.currentTarget) close()
      }}
      className="w-[calc(100vw-2rem)] max-w-lg rounded-[28px] border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm"
    >
      <div className="relative p-8 text-center sm:p-10">
        <button
          type="button"
          onClick={close}
          aria-label={t('found.close')}
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-ring"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {state === 'done' ? (
          <p className="inline-flex items-center gap-2 py-4 text-base font-semibold text-slate-900">
            <Check className="h-5 w-5 text-brandBlue" aria-hidden="true" />
            {t('found.thanks')}
          </p>
        ) : (
          <>
            <h2
              id="found-us-title"
              className="text-balance text-2xl font-extrabold tracking-tight text-slate-900"
            >
              {t('found.title')}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
              {t('found.text')}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {SOURCES.map((source, index) => {
                const selected = choice === source
                return (
                  <button
                    key={source}
                    type="button"
                    autoFocus={index === 0}
                    disabled={state === 'sending'}
                    aria-pressed={selected}
                    onClick={() => {
                      setChoice(source)
                      setState('idle')
                      // Other needs its own words first; the rest are complete
                      // answers on their own.
                      if (source !== 'Other') void send(source)
                    }}
                    className={[
                      'rounded-full border px-5 py-2.5 text-sm font-semibold transition focus-ring disabled:opacity-60',
                      selected
                        ? 'border-brandBlue bg-brandBlue text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-brandBlue/40 hover:text-brandBlue',
                    ].join(' ')}
                  >
                    {source === 'Other' ? t('found.other') : source}
                  </button>
                )
              })}
            </div>

            {choice === 'Other' ? (
              <>
                <form
                  className="mx-auto mt-5 flex max-w-sm flex-col items-center gap-2 sm:flex-row"
                  onSubmit={(event) => {
                    event.preventDefault()
                    if (note.trim()) void send('Other', note)
                  }}
                >
                  <label className="sr-only" htmlFor="found-us-note">
                    {t('found.otherLabel')}
                  </label>
                  <input
                    id="found-us-note"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    maxLength={120}
                    autoComplete="off"
                    placeholder={t('found.placeholder')}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-ring"
                  />
                  <button
                    type="submit"
                    disabled={!note.trim() || state === 'sending'}
                    className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-brandBlue px-6 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:shadow-md hover:shadow-brandYellow/25 focus-ring disabled:opacity-50"
                  >
                    {state === 'sending' ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : null}
                    OK
                  </button>
                </form>
                <p className="mt-3 text-xs text-slate-500">
                  {t('found.privacy')}
                </p>
              </>
            ) : null}

            {state === 'failed' ? (
              <p className="mt-4 text-sm font-semibold text-red-600" role="alert">
                {t('found.failed')}
              </p>
            ) : null}
          </>
        )}
      </div>
    </dialog>
  )
}

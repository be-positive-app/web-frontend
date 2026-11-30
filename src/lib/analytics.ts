import { apiV1Url } from './apiBase'

/**
 * Google Analytics 4, Meta Pixel and the ChatGPT Ads Measurement Pixel, loaded only after the visitor accepts
 * cookies and only when their IDs are set (VITE_GA4_ID, VITE_META_PIXEL_ID
 * in Vercel). Without IDs nothing loads and the consent banner stays hidden.
 *
 * ChatGPT Ads: the Measurement Pixel (oaiq) measures each action in the
 * browser; a visitor who came from a ChatGPT ad (?oppref=… on the link) also
 * has it reported through our server (Conversions API, key on the server),
 * with the same event_id so ChatGPT counts it once. Also only after they
 * accept cookies. ?oaiq_debug=1 logs every event to the console.
 */
const GA4_ID = (import.meta.env.VITE_GA4_ID as string | undefined)?.trim() || ''
const PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID as string | undefined)?.trim() || ''
/** ChatGPT Ads pixel (public, from Ads Manager → Conversions); the same one the server reports to. */
const OAIQ_ID = (import.meta.env.VITE_OPENAI_PIXEL_ID as string | undefined)?.trim() || 'FjhR7cQWV7sYBRxxpgTEed'
const OAIQ_DEBUG_KEY = 'bp.oaiq_debug'
const CONSENT_KEY = 'bp.consent'
const OPPREF_KEY = 'bp.oppref'
/** ChatGPT's click id is kept this long, like its attribution window. */
const OPPREF_DAYS = 30

export const analyticsConfigured = Boolean(GA4_ID || PIXEL_ID || OAIQ_ID)

type Gtag = (...args: unknown[]) => void
type Oaiq = ((...args: unknown[]) => void) & { q?: unknown[][] }
type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown; callMethod?: (...a: unknown[]) => void }
declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: Gtag
    fbq?: Fbq
    _fbq?: Fbq
    oaiq?: Oaiq
  }
}

export type Consent = 'granted' | 'denied' | null

export function readConsent(): Consent {
  try {
    const v = localStorage.getItem(CONSENT_KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

let loaded = false

function addScript(src: string) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

function load() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  if (GA4_ID) {
    window.dataLayer = window.dataLayer || []
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments)
    }
    window.gtag('js', new Date())
    window.gtag('config', GA4_ID)
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`)
  }
  if (PIXEL_ID) {
    // Meta's standard stub: calls queue up until fbevents.js arrives and replaces callMethod.
    const fbq = ((...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args)
      else fbq.queue!.push(args)
    }) as Fbq
    fbq.queue = []
    fbq.loaded = true
    fbq.version = '2.0'
    window.fbq = fbq
    window._fbq = fbq
    addScript('https://connect.facebook.net/en_US/fbevents.js')
    fbq('init', PIXEL_ID)
    fbq('track', 'PageView')
  }
  if (OAIQ_ID) loadOaiq()
  shareOppref()
}

function oaiqDebug(): boolean {
  try {
    if (new URLSearchParams(location.search).get('oaiq_debug') === '1') sessionStorage.setItem(OAIQ_DEBUG_KEY, '1')
    return sessionStorage.getItem(OAIQ_DEBUG_KEY) === '1'
  } catch {
    return false
  }
}

/** ChatGPT Ads' own snippet (docs: Install the Measurement Pixel); calls queue until oaiq.min.js arrives. */
function loadOaiq() {
  if (window.oaiq) return
  const q = ((...args: unknown[]) => {
    q.q!.push(args)
  }) as Oaiq
  q.q = []
  window.oaiq = q
  addScript('https://bzrcdn.openai.com/sdk/oaiq.min.js')
  // Loaded only after the visitor said yes, so consent is granted here.
  q('consent', true)
  q('init', { pixelId: OAIQ_ID, debug: oaiqDebug() })
}

/** The panel (web.bepositive.cc) reads this to credit a sign-up to the ChatGPT ad; only after consent. */
function shareOppref() {
  const ref = oppref()
  if (!ref) return
  try {
    const domain = location.hostname.endsWith('bepositive.cc') ? '; Domain=.bepositive.cc' : ''
    document.cookie = `bp_oppref=${encodeURIComponent(ref)}; Path=/; Max-Age=${OPPREF_DAYS * 86400}; SameSite=Lax; Secure${domain}`
  } catch {
    /* cookies blocked */
  }
}

/** Keeps ChatGPT's click id from the landing URL for later actions on the site. */
function captureOppref() {
  try {
    const v = new URLSearchParams(location.search).get('oppref')?.trim()
    if (v) localStorage.setItem(OPPREF_KEY, JSON.stringify({ v: v.slice(0, 300), at: Date.now() }))
  } catch {
    /* storage blocked: nothing to report later */
  }
}

function oppref(): string | null {
  try {
    const raw = localStorage.getItem(OPPREF_KEY)
    if (!raw) return null
    const { v, at } = JSON.parse(raw) as { v?: string; at?: number }
    if (!v || !at || Date.now() - at > OPPREF_DAYS * 86_400_000) return null
    return v
  } catch {
    return null
  }
}

type ChatGptEvent = 'page_viewed' | 'lead_created' | 'app_store_click' | 'google_play_click' | 'start_trial_click' | 'tool_download'

/** Standard ChatGPT Ads events with their data shape; the rest are custom events. */
function oaiqData(type: ChatGptEvent): Record<string, unknown> {
  if (type === 'page_viewed')
    return { type: 'contents', contents: [{ id: location.pathname.slice(0, 200) || '/', content_type: 'page' }] }
  if (type === 'lead_created') return { type: 'customer_action' }
  return { type: 'custom' }
}

/**
 * One action on the site, for ChatGPT Ads: measured by the pixel in the
 * browser, and for a visitor from a ChatGPT ad also sent through our server
 * (which holds the key). Both use the same event_id, so it counts once.
 */
function chatgpt(type: ChatGptEvent) {
  if (readConsent() !== 'granted') return
  const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : null
  if (!id) return
  const data = oaiqData(type)
  const custom = data.type === 'custom'
  const options = custom ? { event_id: id, custom_event_name: type } : { event_id: id }
  window.oaiq?.('measure', custom ? 'custom' : type, data, options)
  if (oaiqDebug()) console.info('[ChatGPT Ads] measure', custom ? `custom:${type}` : type, data, options)
  const ref = oppref()
  if (!ref) return
  fetch(apiV1Url('/public/chatgpt-ads/events'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, type, oppref: ref, url: location.href.split('#')[0].slice(0, 500) }),
    keepalive: true,
  })
    .then((r) => oaiqDebug() && console.info('[ChatGPT Ads] server', type, r.status))
    .catch(() => undefined)
}

export function setConsent(c: 'granted' | 'denied') {
  try {
    localStorage.setItem(CONSENT_KEY, c)
  } catch {
    /* storage blocked: asks again next visit */
  }
  if (c === 'granted') {
    load()
    chatgpt('page_viewed')
  }
}

/** Call once at start: loads the tags for someone who already said yes. */
export function initAnalytics() {
  if (typeof window === 'undefined') return
  captureOppref()
  if (!analyticsConfigured) return
  // The first page view is reported by trackPageView when the router mounts.
  if (readConsent() === 'granted') load()
  document.addEventListener('click', onClick, true)
}

/** A page change inside the single-page site. */
export function trackPageView(path: string) {
  if (!loaded) return
  chatgpt('page_viewed')
  window.gtag?.('event', 'page_view', { page_path: path })
  window.fbq?.('track', 'PageView')
}

export type EventName =
  | 'generate_lead'
  | 'start_trial_click'
  | 'app_store_click'
  | 'google_play_click'
  | 'sign_in_click'
  | 'tool_download'
  | 'tool_share'
  /** Someone used a free tool (params: tool, action), e.g. added a task, copied a goal, finished a focus session. */
  | 'tool_use'

const CHATGPT: Partial<Record<EventName, ChatGptEvent>> = {
  generate_lead: 'lead_created',
  app_store_click: 'app_store_click',
  google_play_click: 'google_play_click',
  start_trial_click: 'start_trial_click',
  tool_download: 'tool_download',
}

export function track(name: EventName, params: Record<string, string> = {}) {
  if (!loaded) return
  const ce = CHATGPT[name]
  if (ce) chatgpt(ce)
  window.gtag?.('event', name, params)
  if (name === 'generate_lead') window.fbq?.('track', 'Lead', params)
  else if (name === 'start_trial_click') window.fbq?.('track', 'StartTrial', params)
  else window.fbq?.('trackCustom', name, params)
}

/** Outbound clicks are recognised by where they go, so no link needs extra markup. */
function onClick(e: MouseEvent) {
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
  if (!a) return
  const href = a.href
  const place = location.pathname
  if (href.includes('apps.apple.com')) track('app_store_click', { place })
  else if (href.includes('play.google.com')) track('google_play_click', { place })
  else if (href.includes('web.bepositive.cc')) {
    const label = (a.textContent || '').trim().slice(0, 60)
    track(/sign in|daxil|войти|giriş/i.test(label) ? 'sign_in_click' : 'start_trial_click', { place, label })
  }
}

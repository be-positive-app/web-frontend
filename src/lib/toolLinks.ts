import { SITE_META } from '../config/siteMeta'

/** Where a free tool's QR code and "more" link lead, tagged so the funnel shows which tool sent the visitor. */
export const appLanding = (campaign: string, source: string) =>
  `${SITE_META.siteUrl}/app?utm_source=${source}&utm_medium=tool&utm_campaign=${campaign}`

/** Google Play with the tool's campaign in the install referrer. */
export const googlePlayFor = (campaign: string) =>
  `${SITE_META.googlePlayUrl}&referrer=${encodeURIComponent(`utm_source=tool&utm_medium=web&utm_campaign=${campaign}`)}`

/** The page's own URL tagged for sharing. */
export const shareUrl = (campaign: string) =>
  `${location.origin}${location.pathname}?utm_source=share&utm_medium=tool&utm_campaign=${campaign}`

/** Starts a file download of a Blob. */
export function saveBlob(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

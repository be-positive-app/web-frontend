/**
 * Printable A4 sheets for the weekly planner and the SMART goal builder,
 * drawn like the habit sheet (src/lib/habitPdf.ts): a canvas in the page's
 * own font, a QR code to the app at the foot, wrapped in a one-page PDF.
 * Nothing leaves the visitor's browser.
 */
import {
  BLUE,
  H,
  LINE,
  MUTED,
  NAVY,
  W,
  YELLOW,
  a4Canvas,
  canvasToPdf,
  drawAppBand,
  drawHeader,
  fontsReady,
  roundRect,
  wrap,
  type BandText,
} from './habitPdf'

const PAD = 88
/** Where the QR band starts; content stays above it. */
const BAND_TOP = H - PAD - 230

/** Cuts the text with an ellipsis so it fits `max` px in the current font. */
function clip(ctx: CanvasRenderingContext2D, s: string, max: number) {
  if (ctx.measureText(s).width <= max) return s
  let out = s
  while (out.length > 1 && ctx.measureText(`${out}…`).width > max) out = out.slice(0, -1)
  return `${out.trimEnd()}…`
}

function tickBox(ctx: CanvasRenderingContext2D, x: number, y: number, done: boolean) {
  roundRect(ctx, x, y, 26, 26, 7)
  ctx.lineWidth = 3
  ctx.strokeStyle = BLUE
  ctx.stroke()
  if (!done) return
  ctx.fillStyle = BLUE
  ctx.fill()
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(x + 6, y + 13)
  ctx.lineTo(x + 11, y + 19)
  ctx.lineTo(x + 20, y + 7)
  ctx.stroke()
}

export type WeekText = BandText & { kicker: string; title: string; sub: string }
export type WeekDay = { name: string; date: string; weekend: boolean; tasks: { text: string; done: boolean }[] }

export function drawWeek(text: WeekText, days: WeekDay[], qrUrl: string): HTMLCanvasElement {
  const [c, ctx] = a4Canvas()
  drawHeader(ctx, text.kicker, text.title, text.sub)

  const top = PAD + 200
  const gap = 14
  const rowH = (BAND_TOP - 30 - top - gap * 6) / 7
  const fullW = W - PAD * 2
  const labelW = 250
  const colGap = 24
  const colW = (fullW - labelW - 24 - colGap) / 2
  const perCol = 3
  const slots = perCol * 2
  const lineH = (rowH - 28) / perCol

  days.forEach((day, i) => {
    const y = top + i * (rowH + gap)
    roundRect(ctx, PAD, y, fullW, rowH, 24)
    ctx.lineWidth = 3
    ctx.strokeStyle = LINE
    ctx.stroke()
    roundRect(ctx, PAD, y, labelW - 20, rowH, 24)
    ctx.fillStyle = '#f4f6fe'
    ctx.fill()

    ctx.fillStyle = day.weekend ? BLUE : NAVY
    ctx.font = '800 26px Manrope, sans-serif'
    wrap(ctx, day.name, PAD + 22, y + 22, labelW - 60, 30, 2)
    ctx.fillStyle = MUTED
    ctx.font = '700 20px Manrope, sans-serif'
    ctx.fillText(day.date, PAD + 22, y + rowH - 42)

    const shown = day.tasks.length > slots ? day.tasks.slice(0, slots - 1) : day.tasks
    for (let s = 0; s < slots; s++) {
      const cx = PAD + labelW + (s >= perCol ? colW + colGap : 0)
      const ly = y + 16 + (s % perCol) * lineH
      const task = shown[s]
      if (s === slots - 1 && day.tasks.length > slots) {
        ctx.fillStyle = MUTED
        ctx.font = '800 22px Manrope, sans-serif'
        ctx.fillText(`+${day.tasks.length - shown.length}`, cx + 40, ly + 2)
        continue
      }
      tickBox(ctx, cx, ly, Boolean(task?.done))
      if (task) {
        ctx.fillStyle = task.done ? MUTED : NAVY
        ctx.font = '600 22px Manrope, sans-serif'
        ctx.fillText(clip(ctx, task.text, colW - 44), cx + 40, ly + 2)
      } else {
        ctx.fillStyle = LINE
        ctx.fillRect(cx + 40, ly + 24, colW - 44, 2)
      }
    }
  })

  drawAppBand(ctx, text, qrUrl)
  return c
}

export async function weekPdf(text: WeekText, days: WeekDay[], qrUrl: string): Promise<Blob> {
  await fontsReady()
  return canvasToPdf(drawWeek(text, days, qrUrl))
}

export type GoalText = BandText & {
  kicker: string
  title: string
  sub: string
  sentence: string
  firstStep: string
  rows: { letter: string; name: string; answer: string }[]
}

export function drawGoal(text: GoalText, qrUrl: string): HTMLCanvasElement {
  const [c, ctx] = a4Canvas()
  drawHeader(ctx, text.kicker, text.title, text.sub)
  const fullW = W - PAD * 2

  // The goal sentence on a blue card.
  let y = PAD + 200
  ctx.font = '800 38px Manrope, sans-serif'
  const probe = document.createElement('canvas').getContext('2d')!
  probe.font = ctx.font
  const lines = Math.max(1, wrap(probe, text.sentence, 0, 0, fullW - 96, 52, 5))
  const cardH = 48 + lines * 52 + 36
  roundRect(ctx, PAD, y, fullW, cardH, 32)
  ctx.fillStyle = BLUE
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  wrap(ctx, text.sentence, PAD + 48, y + 48, fullW - 96, 52, 5)
  y += cardH + 30

  // S, M, A, R, T with the visitor's answers.
  const rowH = 104
  text.rows.forEach((r, i) => {
    const ry = y + i * rowH
    roundRect(ctx, PAD, ry + 18, 64, 64, 18)
    ctx.fillStyle = NAVY
    ctx.fill()
    ctx.fillStyle = YELLOW
    ctx.font = '800 34px Manrope, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(r.letter, PAD + 32, ry + 32)
    ctx.textAlign = 'left'
    ctx.fillStyle = BLUE
    ctx.font = '800 20px Manrope, sans-serif'
    ctx.fillText(r.name.toUpperCase(), PAD + 92, ry + 18)
    ctx.fillStyle = r.answer ? NAVY : LINE
    ctx.font = '600 28px Manrope, sans-serif'
    if (r.answer) ctx.fillText(clip(ctx, r.answer, fullW - 92), PAD + 92, ry + 50)
    else ctx.fillRect(PAD + 92, ry + 78, fullW - 92, 2)
  })
  y += rowH * text.rows.length + 16

  // Space to write the first step by hand.
  const boxH = Math.min(220, BAND_TOP - 30 - y)
  roundRect(ctx, PAD, y, fullW, boxH, 24)
  ctx.fillStyle = '#f4f6fe'
  ctx.fill()
  ctx.fillStyle = BLUE
  ctx.font = '800 20px Manrope, sans-serif'
  ctx.fillText(text.firstStep.toUpperCase(), PAD + 24, y + 24)
  ctx.fillStyle = LINE
  ctx.fillRect(PAD + 24, y + boxH - 40, fullW - 48, 2)
  if (boxH >= 180) ctx.fillRect(PAD + 24, y + boxH - 100, fullW - 48, 2)

  drawAppBand(ctx, text, qrUrl)
  return c
}

export async function goalPdf(text: GoalText, qrUrl: string): Promise<Blob> {
  await fontsReady()
  return canvasToPdf(drawGoal(text, qrUrl))
}

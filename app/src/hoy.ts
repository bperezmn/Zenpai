// ===== lo de hoy, visto desde el inicio =====
// Las tareas son las mismas de la Semana (weekPlan): aquí solo se juntan las de todas las carpas y
// se ordenan. Nada se marca a mano: una tarea queda hecha cuando su acción entra en la bitácora.
import { flipDayOf, harvestEta, vegStartOf, type Cultivo, type GrowEvent, type Guide } from './lib'
import { weekPlan, type PlanKind, type PlanTask } from './plan'

const DAY = 86400000

export interface TareaHoy extends PlanTask { grow: Cultivo }

// decisiones del cultivador, sin prisa de un día: se muestran, pero no impiden el "Listo por hoy"
const SIN_PRISA: PlanKind[] = ['flip', 'tricomas']
export const sinPrisa = (t: PlanTask) => SIN_PRISA.includes(t.kind)

export function tareasDeHoy(grows: Cultivo[], events: Record<string, GrowEvent[]>, guide: Guide, now = Date.now()): TareaHoy[] {
  const todas = grows.flatMap((g) => weekPlan(g, events[g.id] ?? [], now, guide)[0].tasks.map((t) => ({ ...t, grow: g })))
  const peso = (t: TareaHoy) => (t.done ? 3 : sinPrisa(t) ? 2 : t.important ? 0 : 1)
  return todas.map((t, i) => ({ t, i })).sort((a, b) => peso(a.t) - peso(b.t) || a.i - b.i).map(({ t }) => t)
}

// lo siguiente en el calendario (para el "Listo por hoy"): el primer día con algo por hacer
export function loSiguiente(grows: Cultivo[], events: Record<string, GrowEvent[]>, guide: Guide, now = Date.now()): { dias: number; dayTs: number; title: string } | null {
  let mejor: { dias: number; dayTs: number; title: string } | null = null
  for (const g of grows) {
    const week = weekPlan(g, events[g.id] ?? [], now, guide)
    for (let i = 1; i < week.length; i++) {
      const t = week[i].tasks.find((x) => !x.done && !sinPrisa(x))
      if (!t) continue
      if (!mejor || i < mejor.dias) mejor = { dias: i, dayTs: week[i].dayTs, title: t.title }
      break
    }
  }
  return mejor
}

// el verbo del botón: qué va a pasar al tocarlo
export const VERBO: Record<PlanKind, string> = {
  riego: 'Revisar ahora', abono: 'Revisar ahora', deposito: 'Revisar ahora', solucion: 'Ver cómo cambiarla',
  ph: 'Anotar el pH', foto: 'Tomar la foto', flip: 'Ver qué cambia', defol: 'Ver cómo',
  hojas: 'Revisar ahora', cogollos: 'Revisar ahora', sexado: 'Mirar ahora', estiron: 'Revisar la luz', tricomas: 'Abrir la carpa',
}

// el ciclo en cuatro tramos, y qué viene después. Solo dice fechas que salen de sus datos: una
// fotoperiódica sin 12/12 no tiene fecha de floración (la decide quien cultiva)
export const TRAMOS = ['plantula', 'veg', 'flor', 'cosecha'] as const
export function tramoDe(g: Cultivo): number {
  if (g.stage === 'secando') return 4
  return TRAMOS.indexOf(g.stage as (typeof TRAMOS)[number])
}
export function proximoHito(g: Cultivo, now = Date.now()): string | null {
  const en = (n: number) => (n <= 0 ? 'pronto' : n === 1 ? 'mañana' : `en unos ${n} días`)
  if (g.stage === 'remojo') return 'Raíz en 1–2 días'
  if (g.stage === 'plantula') return `Vegetativo ${en(vegStartOf(g) - g.day)}`
  if (g.stage === 'veg') {
    if (g.seedType === 'auto') return `Floración ${en(flipDayOf(g) - g.day)}`
    return g.day < 30 ? `Floración: desde el día 30, si tú quieres` : 'Floración: cuando pases la luz a 12/12'
  }
  if (g.stage === 'flor') {
    const eta = harvestEta(g)
    return eta ? `Cosecha ${en(Math.ceil((eta - now) / DAY))}` : null
  }
  if (g.stage === 'cosecha') return 'Los tricomas dicen cuándo cortar'
  return null
}

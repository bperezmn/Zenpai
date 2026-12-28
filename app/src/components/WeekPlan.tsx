import { useStore, selectActive } from '../store'
import { weekPlan, DOW_SHORT, DOW_LONG, type PlanKind, type PlanTask } from '../plan'
import { ritmoTexto } from '../mentor'
import { revisaConDedo, dedoCm } from '../lib'

// "Esta semana": hoy y los 6 días siguientes con las tareas reales del cultivo.
// Marcar una tarea pendiente abre su acción (regar, medir, foto…); se da por hecha
// cuando la acción queda en la bitácora.
export default function WeekPlan({ onAction }: { onAction: (kind: PlanKind) => void }) {
  const c = useStore(selectActive)
  const events = useStore((s) => s.events)
  const guide = useStore((s) => s.guide)
  const week = weekPlan(c, events, Date.now(), guide)
  const withTasks = week.map((d, i) => ({ ...d, i })).filter((d) => d.tasks.length > 0)
  const hasWater = week.some((d) => d.tasks.some((t) => (t.kind === 'riego' || t.kind === 'abono' || t.kind === 'deposito') && !t.done))
  const ritmo = ritmoTexto(c)

  const dayTitle = (ts: number, i: number) => {
    if (i === 0) return 'Hoy'
    if (i === 1) return 'Mañana'
    const d = new Date(ts)
    return `${DOW_LONG[d.getDay()]} ${d.getDate()}`
  }

  return (
    <div>
      <div className="flex gap-[5px] mb-4" aria-hidden="true">
        {week.map((d, i) => {
          const dt = new Date(d.dayTs)
          const important = d.tasks.some((t) => t.important)
          const pending = d.tasks.some((t) => !t.done)
          return (
            <div key={d.dayTs} className="flex-1 min-w-0 flex flex-col items-center pt-2 pb-1.5"
              style={{
                borderRadius: 5,
                background: i === 0 ? 'rgba(255,255,255,.09)' : 'transparent',
              }}>
              <span className="text-[.74rem]" style={{ color: i === 0 ? '#fff' : 'var(--faint)' }}>{i === 0 ? 'Hoy' : DOW_SHORT[dt.getDay()]}</span>
              <span className="display text-[1rem] font-medium mt-1.5 leading-none">{dt.getDate()}</span>
              <span className="w-1 h-1 rounded-full mt-1.5"
                style={{ background: d.tasks.length === 0 ? 'transparent' : important ? 'var(--warn)' : pending ? '#fff' : 'var(--faint)' }} />
            </div>
          )
        })}
      </div>

      {withTasks.length === 0 ? (
        <p className="text-[.8rem] leading-relaxed py-2" style={{ color: 'var(--muted)' }}>Esta semana no hay tareas para este cultivo.</p>
      ) : (
        <div className="space-y-6">
          {withTasks.map((d) => (
            <section key={d.dayTs}>
              <div className="text-[.86rem] font-medium first-letter:uppercase" style={{ color: d.i === 0 ? '#fff' : 'var(--muted)' }}>{dayTitle(d.dayTs, d.i)}</div>
              <div>
                {d.tasks.map((t) => <TaskRow key={t.id} t={t} onAction={onAction} />)}
              </div>
            </section>
          ))}
          {/* el plan dice cuándo MIRAR, no cuándo regar. En plántula y mientras el agua sube por
              semanas la maceta grande casi no cambia de peso: se comprueba con el dedo a unos 3 cm
              del tallo (como la revisión). Hidro: el nivel del depósito */}
          {hasWater && (
            <p className="text-[.74rem] leading-snug pt-1" style={{ color: 'var(--faint)' }}>
              {c.substrate === 'hidro'
                ? 'Las revisiones son una estimación: el nivel baja más rápido con plantas grandes y calor.'
                : revisaConDedo(c)
                ? `Son revisiones, no riegos fijos. Mete el dedo a unos 3 cm del tallo: si los primeros ${dedoCm(c)} cm siguen húmedos, espera y te avisamos al día siguiente.`
                : ritmo
                ? `Son revisiones, no riegos fijos: ${ritmo} y el plan sigue ese ritmo. Si la maceta aún pesa, espera y te avisamos al día siguiente.`
                : 'Son revisiones, no riegos fijos. Levanta la maceta: si aún pesa, espera y te avisamos al día siguiente.'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

// una tarea: círculo, título y qué mirar. Toda la fila abre su acción
export function TaskRow({ t, onAction }: { t: PlanTask; onAction: (kind: PlanKind) => void }) {
  return (
    <button onClick={() => onAction(t.kind)} disabled={t.done} aria-label={t.done ? `${t.title}: hecho` : t.title}
      className="w-full flex items-start gap-3.5 py-3.5 text-left hair"
      style={{ background: 'none', borderTop: 0, borderLeft: 0, borderRight: 0, color: 'inherit', cursor: t.done ? 'default' : 'pointer' }}>
      <span className="flex-none w-[22px] h-[22px] rounded-full flex items-center justify-center"
        style={{ border: `1.5px solid ${t.done ? 'transparent' : t.important ? 'var(--warn)' : 'rgba(255,255,255,.35)'}`, color: '#5fd39a' }}>
        {t.done && (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[.95rem] font-medium leading-snug" style={{ color: t.done ? 'var(--faint)' : '#fff' }}>{t.title}</span>
        {!t.done && <span className="block text-[.84rem] leading-snug mt-1" style={{ color: 'var(--muted)' }}>{t.detail}</span>}
      </span>
      {!t.done && <svg className="flex-none mt-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--faint)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>}
    </button>
  )
}

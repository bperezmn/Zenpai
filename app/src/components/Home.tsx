import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { useStore } from '../store'
import { Logo } from '../App'
import { listEvents } from '../db'
import { carpaImg, frontImg, stageLabel, hasSprouted, droopPending, solutionLate, revisaConDedo, dedoCm, type Cultivo, type GrowEvent } from '../lib'
import { needsAttention, attentionText, wateringGuide } from '../mentor'
import { tareasDeHoy, loSiguiente, sinPrisa, proximoHito, tramoDe, TRAMOS, VERBO, type TareaHoy } from '../hoy'
import { DOW_LONG } from '../plan'
import Settings from './Settings'
import Premium from './Premium'
import GuiasSheet from './Guias'
import { HOWTOS } from '../howtos'
import { whenHistorySettled } from '../useBackClose'

// El inicio responde una sola pregunta: ¿qué toca hoy? Arriba, tu carpa; debajo, la tarea que va
// primero con su botón y las demás en una línea; al final, el resto de tus carpas y las guías.
export default function Home() {
  const grows = useStore((s) => s.grows)
  const guide = useStore((s) => s.guide)
  const openGrow = useStore((s) => s.openGrow)
  const startNew = useStore((s) => s.startNew)
  const deleteGrow = useStore((s) => s.deleteGrow)
  const seedDemo = useStore((s) => s.seedDemo)
  const premium = useStore((s) => s.premium)
  const [editando, setEditando] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [showPremium, setShowPremium] = useState(false)
  // las guías sin cultivo: se aprenden sin crear carpa (no gastan la del plan gratis)
  const [showGuias, setShowGuias] = useState(false)

  // lo de hoy depende del reloj: un tick por minuto lo mantiene al día
  const [, setClock] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setClock((n) => n + 1), 60000)
    return () => clearInterval(t)
  }, [])

  // las tareas salen de la bitácora de cada carpa (null = aún leyendo: no se enseña un "listo" falso)
  const [events, setEvents] = useState<Record<string, GrowEvent[]> | null>(null)
  useEffect(() => {
    let vivo = true
    Promise.all(grows.map(async (g) => [g.id, await listEvents(g.id).catch(() => [])] as const))
      .then((xs) => { if (vivo) setEvents(Object.fromEntries(xs)) })
    return () => { vivo = false }
  }, [grows])

  // creciendo primero, cosechados (secando) al final; dentro, más reciente arriba
  const sorted = [...grows].sort((a, b) => {
    const an = a.stage === 'secando' ? 1 : 0
    const bn = b.stage === 'secando' ? 1 : 0
    if (an !== bn) return an - bn
    // más reciente arriba; los de remojo (germTs null) usan soakTs para no caer al fondo
    return (b.germTs ?? b.soakTs ?? 0) - (a.germTs ?? a.soakTs ?? 0)
  })
  const vivos = sorted.filter((g) => g.stage !== 'secando')
  const tareas = events ? tareasDeHoy(vivos, events, guide) : []
  // la portada es la carpa que pide algo; si ninguna, la más reciente
  const hero = tareas.find((t) => t.important && !t.done)?.grow ?? sorted[0]
  const rest = sorted.filter((g) => g !== hero)
  // plan gratis: una carpa en marcha; la segunda (con otra aún creciendo) es Premium.
  // Los cultivos de ejemplo no cuentan: si no, explorarlos bloquearía el primero de verdad
  const enMarcha = vivos.filter((g) => !g.grow.startsWith('Demo · ')).length
  const onNew = () => (!premium && enMarcha >= 1 ? setShowPremium(true) : startNew())

  return (
    <div className="absolute inset-0" style={{ background: '#000' }}>
      <div className="absolute inset-0 overflow-y-auto pb-10">
        {hero ? (
          <Portada g={hero} onOpen={() => openGrow(hero.id)} />
        ) : (
          <div className="relative overflow-hidden" style={{ height: '54%', minHeight: 360 }}>
            <img src={carpaImg('ciclo/ciclo-d000')} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 78%' }} />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, #000 100%)' }} />
          </div>
        )}

        <div className="absolute left-0 right-0 top-0 flex items-center justify-between pl-6 pr-3.5" style={{ paddingTop: 'max(14px, env(safe-area-inset-top))' }}>
          <Logo size={26} />
          <button onClick={() => setShowSettings(true)} aria-label="Ajustes" title="Ajustes" className="w-11 h-11 flex items-center justify-center" style={{ color: '#fff' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M5 8.5h14M5 15.5h14" /></svg>
          </button>
        </div>

        {!hero ? (
          <div className="px-6 entra">
            <h1 className="display text-[1.9rem] font-semibold leading-[1.12]">Tu carpa,<br />en buenas manos.</h1>
            <p className="text-[.92rem] leading-relaxed mt-3 mb-7" style={{ color: 'var(--muted)' }}>
              Cada día te decimos qué toca y cómo hacerlo, de la semilla a la cosecha.
            </p>
            <button className="cta" onClick={onNew}>Crear mi primer cultivo</button>
            <div className="flex justify-center gap-7 mt-3">
              <button onClick={seedDemo} className="hlink">Ver un ejemplo</button>
              <button onClick={() => setShowGuias(true)} className="hlink">Guías</button>
            </div>
          </div>
        ) : (
          <>
            <section className="px-6 pt-7" style={{ minHeight: 150 }} aria-label="Hoy">
              {events && <Hoy vivos={vivos} tareas={tareas} events={events} onNew={onNew}
                onTask={(t) => openGrow(t.grow.id, { task: t.kind })} onOpen={(g) => openGrow(g.id)} />}
            </section>

            <section className="px-6 pt-9">
              <div className="flex items-center justify-between">
                <h2 className="text-[.86rem] font-medium" style={{ color: 'var(--muted)' }}>Tus carpas</h2>
                <button onClick={() => { setEditando(!editando); setConfirmId(null) }} className="hlink -mr-1 px-1">{editando ? 'Listo' : 'Editar'}</button>
              </div>
              {(editando ? sorted : rest).map((g) => (
                <Row key={g.id} g={g} onOpen={() => openGrow(g.id)} editando={editando}
                  confirming={confirmId === g.id}
                  onAskDelete={() => setConfirmId(g.id)}
                  onCancelDelete={() => setConfirmId(null)}
                  onConfirmDelete={() => { setConfirmId(null); deleteGrow(g.id) }} />
              ))}
              {!editando && (
                <>
                  <Fila onClick={onNew} titulo="Nueva carpa" icono={
                    <span className="w-full h-full flex items-center justify-center" style={{ border: '1px solid rgba(255,255,255,.2)', borderRadius: 5 }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                    </span>} />
                  <Fila onClick={() => setShowGuias(true)} titulo="Guías" detalle="Paso a paso, y qué hacer si algo se ve raro"
                    icono={<img src={HOWTOS.transplante.steps[0].img} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />} />
                </>
              )}
            </section>
          </>
        )}
      </div>

      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
      {showGuias && <GuiasSheet c={null} onClose={() => setShowGuias(false)} />}
      {showPremium && <Premium motivo="carpas" onClose={() => setShowPremium(false)} onPremium={() => whenHistorySettled(startNew)} />}

      <style>{`
        .hrow{display:flex;align-items:center;gap:14px;padding:12px 0;width:100%;min-height:72px;text-align:left;background:none;border:0;color:inherit;cursor:pointer}
        .hrow:active,.trow:active{opacity:.6}
        .hlink{min-height:44px;background:none;border:0;cursor:pointer;color:var(--muted);font-size:.86rem;font-family:'Instrument Sans',system-ui,sans-serif}
        .trow{display:flex;align-items:center;gap:14px;width:100%;min-height:54px;text-align:left;background:none;border:0;color:inherit;cursor:pointer;font-family:'Instrument Sans',system-ui,sans-serif}
        .trow:disabled{cursor:default;opacity:1}
        .dbtn{height:44px;padding:0 14px;border-radius:5px;font-size:.84rem;font-weight:600;cursor:pointer;border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;font-family:'Instrument Sans',system-ui,sans-serif;white-space:nowrap}
        .dbtn.rojo{background:var(--danger);border-color:var(--danger)}
        .dbtn.link{border-color:transparent;color:var(--muted);padding:0 8px}
      `}</style>
    </div>
  )
}

// ---------- hoy ----------

const VISIBLES = 3
function Hoy({ vivos, tareas, events, onTask, onOpen, onNew }: {
  vivos: Cultivo[]; tareas: TareaHoy[]; events: Record<string, GrowEvent[]>
  onTask: (t: TareaHoy) => void; onOpen: (g: Cultivo) => void; onNew: () => void
}) {
  const guide = useStore((s) => s.guide)
  const secando = useStore((s) => s.grows.find((g) => g.stage === 'secando' && !g.finishedTs))
  const [todas, setTodas] = useState(false)
  const pend = tareas.filter((t) => !t.done && !sinPrisa(t))
  const opcionales = tareas.filter((t) => !t.done && sinPrisa(t))
  const hechas = tareas.filter((t) => t.done)
  const varias = vivos.length > 1

  // cosechada pero aún colgada: el ciclo no ha cerrado
  if (vivos.length === 0 && secando) return (
    <Mensaje titulo="A secar con calma" detalle="Cuelga de 7 a 14 días, a oscuras y con aire suave. Está lista para curar cuando las ramas finas truenan al doblarlas.">
      <button className="cta mt-6" onClick={() => onOpen(secando)}>Ver la carpa</button>
    </Mensaje>
  )
  if (vivos.length === 0) return (
    <Mensaje titulo="Ciclo cerrado" detalle="Tu bitácora queda guardada. Cuando quieras, empieza el siguiente.">
      <button className="cta mt-6" onClick={onNew}>Empezar otro cultivo</button>
    </Mensaje>
  )

  const semillas = vivos.find((g) => g.stage === 'remojo')
  if (pend.length === 0 && semillas) return (
    <Mensaje titulo={hasSprouted(semillas) ? '¿Ya asomó la raíz?' : 'Tus semillas se hidratan'}
      detalle={hasSprouted(semillas) ? 'Si ya la ves, pásalas a la maceta hoy mismo.' : 'No hay que hacer nada: en 1–2 días asoma la raíz.'}>
      <button className="cta mt-6" onClick={() => onOpen(semillas)}>Ver las semillas</button>
    </Mensaje>
  )

  if (pend.length === 0) {
    const sig = loSiguiente(vivos, events, guide)
    const cuando = sig && (sig.dias === 1 ? 'Mañana' : `El ${DOW_LONG[new Date(sig.dayTs).getDay()]}`)
    return (
      <>
        <div className="flex items-start gap-4 entra">
          <Palomita />
          <Mensaje titulo={hechas.length ? 'Listo por hoy' : 'Hoy, solo déjalas crecer'}
            detalle={sig ? `${cuando}: ${sig.title.charAt(0).toLowerCase()}${sig.title.slice(1)}.` : 'No hay nada pendiente esta semana.'} />
        </div>
        <Lista tareas={[...opcionales, ...hechas]} varias={varias} onTask={onTask} className="mt-4" />
      </>
    )
  }

  const [primera, ...otras] = pend
  const lista = [...otras, ...opcionales, ...hechas]
  const visibles = todas ? lista : lista.slice(0, VISIBLES)
  return (
    <div className="entra">
      <div className="text-[.86rem] font-medium" style={{ color: primera.important ? 'var(--warn)' : 'var(--muted)' }}>
        {primera.important ? 'Va primero' : 'Hoy toca'}{varias && ` · ${primera.grow.grow}`}
      </div>
      <h1 className="display text-[1.6rem] font-semibold leading-[1.15] mt-1.5">{primera.title}</h1>
      <p className="text-[.9rem] leading-relaxed mt-2" style={{ color: 'var(--muted)' }}>{pista(primera)}</p>
      <button className="cta mt-5" onClick={() => onTask(primera)}>{VERBO[primera.kind]}</button>
      <Lista tareas={visibles} varias={varias} onTask={onTask} className="mt-4" />
      {lista.length > visibles.length && (
        <button className="hlink" onClick={() => setTodas(true)}>Ver {lista.length - visibles.length} más</button>
      )}
    </div>
  )
}

// el detalle de la tarea principal, en una frase corta: la revisión dice qué mirar y qué hacer
function pista(t: TareaHoy): string {
  if (t.kind === 'riego' || t.kind === 'abono' || t.kind === 'deposito') return `${checkHint(t.grow) ?? t.detail}.`
  return /[.!?]$/.test(t.detail) ? t.detail : `${t.detail}.`
}

function Mensaje({ titulo, detalle, children }: { titulo: string; detalle: string; children?: ReactNode }) {
  return (
    <div className="min-w-0 flex-1">
      <h1 className="display text-[1.6rem] font-semibold leading-[1.15]">{titulo}</h1>
      <p className="text-[.9rem] leading-relaxed mt-2" style={{ color: 'var(--muted)' }}>{detalle}</p>
      {children}
    </div>
  )
}

// el cierre del día: el aro se dibuja una vez (el mismo gesto del logo)
function Palomita() {
  return (
    <svg className="flex-none mt-0.5" width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="#5fd39a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="17" cy="17" r="15" pathLength={1} strokeDasharray="1" strokeDashoffset="1" style={{ animation: 'trazo .7s ease-out .1s forwards' }} />
      <path d="M11 17.5l4.2 4.2L23.5 13" pathLength={1} strokeDasharray="1" strokeDashoffset="1" style={{ animation: 'trazo .3s ease-out .7s forwards' }} />
    </svg>
  )
}

function Lista({ tareas, varias, onTask, className }: { tareas: TareaHoy[]; varias: boolean; onTask: (t: TareaHoy) => void; className?: string }) {
  if (!tareas.length) return null
  return (
    <div className={className}>
      {tareas.map((t) => (
        <button key={t.grow.id + t.id} className="trow hair" disabled={t.done} onClick={() => onTask(t)} aria-label={t.done ? `${t.title}: hecho` : undefined}>
          <span className="flex-none w-[22px] h-[22px] rounded-full flex items-center justify-center"
            style={{ border: `1.5px solid ${t.done ? 'transparent' : t.important ? 'var(--warn)' : 'rgba(255,255,255,.35)'}`, color: '#5fd39a' }}>
            {t.done && <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
          </span>
          <span className="min-w-0 flex-1 py-2.5">
            <span className="block text-[.95rem] font-medium leading-snug" style={{ color: t.done ? 'var(--faint)' : '#fff' }}>{t.title}</span>
            {varias && <span className="block text-[.8rem] mt-0.5 truncate" style={{ color: 'var(--faint)' }}>{t.grow.grow}</span>}
          </span>
          {!t.done && <Flecha />}
        </button>
      ))}
    </div>
  )
}

const Flecha = () => (
  <svg className="flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--faint)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
)

// ---------- carpas ----------

// estado de un cultivo en pocas palabras, con el mismo nombre en las filas y en la portada.
// El reloj solo sabe que toca MIRAR la maceta, no que esté seca: "Revisa la maceta" en ámbar,
// nunca "Riega hoy" en rojo.
function estado(g: Cultivo): { text: string; color: string; alert: boolean } {
  if (g.stage === 'remojo') return { text: 'Germinando', color: 'var(--muted)', alert: false }
  if (g.finishedTs) return { text: 'Terminado', color: 'var(--faint)', alert: false }
  if (g.stage === 'secando') return { text: 'Secando', color: 'var(--muted)', alert: false }
  return needsAttention(g) ? { text: attentionText(g), color: 'var(--warn)', alert: true } : { text: 'Al día', color: 'var(--blue)', alert: false }
}
// debajo del aviso: qué mirar y qué hacer según lo que veas (la cantidad sale de la ficha de riego;
// con el dedo en plántula y mientras el agua sube por semanas, como la revisión)
function checkHint(g: Cultivo): string | null {
  if (g.substrate === 'hidro') return solutionLate(g) ? 'Vacía el depósito y prepara solución nueva' : 'Si el nivel bajó, rellénalo'
  if (droopPending(g)) return 'Anotaste hojas caídas: ¿sed o exceso de agua?'
  if (g.stage === 'plantula') return 'Si los primeros 2 cm están secos, riega 1 vaso'
  const w = wateringGuide(g)
  if (!w) return null
  return revisaConDedo(g) ? `Si los primeros ${dedoCm(g)} cm están secos, riega ${w.amount}` : `Si pesa poco, riega ${w.amount}`
}
function meta(g: Cultivo): string {
  if (g.stage === 'remojo') return `${g.plants} ${g.plants === 1 ? 'semilla' : 'semillas'} en agua`
  if (g.finishedTs && g.dryWeight) return `${g.dryWeight} g secos · ${g.substrate}`
  return `Día ${g.day} · ${stageLabel[g.stage]}`
}
// La foto de la carpa encuadrada en la planta: se amplía y se ancla abajo, así la maceta y la
// planta llenan el recuadro (la foto entera es 3:4 con mucho mylar arriba). zoom = cuántas veces
// el alto del recuadro mide la foto. El remojo (el vaso de agua) y el secado (las ramas cuelgan
// arriba) van enteros y centrados. Sin unidades de contenedor: funciona en cualquier navegador.
function FotoCarpa({ g, zoom, className, style }: { g: Cultivo; zoom: number; className?: string; style?: CSSProperties }) {
  const src = frontImg(g, 'front')
  const entera = g.stage === 'remojo' || g.stage === 'secando'
  return (
    <div className={`${className ?? ''} overflow-hidden`} style={style}>
      {entera ? (
        <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: g.stage === 'secando' ? '50% 30%' : '50% 42%' }} />
      ) : (
        <img src={src} alt="" className="absolute max-w-none" style={{
          height: `${zoom * 100}%`, width: 'auto', minWidth: '100%', left: '50%', bottom: 0,
          transform: 'translateX(-50%)', objectFit: 'cover', objectPosition: '50% 100%',
        }} />
      )}
    </div>
  )
}

// la portada: la foto manda. Encima solo el nombre, el día y por dónde va el ciclo
function Portada({ g, onOpen }: { g: Cultivo; onOpen: () => void }) {
  const hito = proximoHito(g)
  const tramo = tramoDe(g)
  return (
    <button onClick={onOpen} aria-label={`Abrir ${g.grow}`} className="relative block w-full text-left overflow-hidden"
      style={{ height: 'min(430px, 52vh)', background: '#000', border: 0, color: 'inherit', cursor: 'pointer' }}>
      <FotoCarpa g={g} zoom={1.5} className="absolute inset-0" />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 46%, rgba(0,0,0,.82) 84%, #000 100%)' }} />
      <div className="absolute left-6 right-6 bottom-0">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[.86rem] truncate" style={{ color: 'var(--muted)' }}>{g.grow}</div>
            <div className="display text-[2.1rem] font-semibold leading-none mt-1.5 truncate">{g.stage === 'remojo' ? 'En remojo' : `Día ${g.day}`}</div>
          </div>
          {g.stage !== 'remojo' && <div className="text-[.92rem] font-medium flex-none">{g.finishedTs ? 'Terminado' : stageLabel[g.stage]}</div>}
        </div>
        {/* el ciclo en cuatro tramos: plántula, vegetativo, floración y cosecha */}
        <div className="flex gap-1 mt-4" aria-hidden="true">
          {TRAMOS.map((_, i) => <span key={i} className="flex-1" style={{ height: 2, background: i <= tramo ? '#fff' : 'rgba(255,255,255,.22)' }} />)}
        </div>
        {hito && <div className="text-[.82rem] mt-2.5" style={{ color: 'var(--muted)' }}>{hito}</div>}
      </div>
    </button>
  )
}

function Fila({ onClick, titulo, detalle, icono }: { onClick: () => void; titulo: string; detalle?: string; icono: ReactNode }) {
  return (
    <button onClick={onClick} className="hrow hair">
      <span className="relative w-12 h-12 flex-none overflow-hidden" style={{ borderRadius: 5 }}>{icono}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-[.95rem]">{titulo}</span>
        {detalle && <span className="block text-[.8rem] mt-0.5 truncate" style={{ color: 'var(--muted)' }}>{detalle}</span>}
      </span>
      <Flecha />
    </button>
  )
}

function Row({ g, onOpen, editando, confirming, onAskDelete, onCancelDelete, onConfirmDelete }: {
  g: Cultivo; onOpen: () => void; editando: boolean; confirming: boolean
  onAskDelete: () => void; onCancelDelete: () => void; onConfirmDelete: () => void
}) {
  const st = estado(g)
  return (
    <div className="flex items-center hair">
      <button onClick={onOpen} disabled={editando} className="hrow min-w-0">
        <FotoCarpa g={g} zoom={1.75} className="relative w-12 h-12 flex-none" style={{ borderRadius: 5 }} />
        <span className="min-w-0 flex-1">
          <span className="block font-medium text-[.95rem] truncate">{g.grow}</span>
          <span className="block text-[.8rem] mt-0.5 truncate" style={{ color: 'var(--muted)' }}>
            {meta(g)}{st.alert && !editando && <span style={{ color: st.color }}> · {st.text}</span>}
          </span>
        </span>
        {!editando && <Flecha />}
      </button>
      {editando && (confirming ? (
        <span className="flex items-center gap-1 flex-none pl-2">
          <button onClick={onConfirmDelete} className="dbtn rojo">Eliminar</button>
          <button onClick={onCancelDelete} className="dbtn link">Cancelar</button>
        </span>
      ) : (
        <button onClick={onAskDelete} aria-label={`Eliminar ${g.grow}`} className="dbtn link flex-none" style={{ color: 'var(--danger)' }}>Eliminar</button>
      ))}
    </div>
  )
}

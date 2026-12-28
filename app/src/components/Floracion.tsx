import { useState, type ReactNode } from 'react'
import { useStore } from '../store'
import type { Cultivo } from '../lib'
import { semanaFlor } from '../mentor'
import {
  SEXADO, NOCHE_12_12, SIN_TEMPORIZADOR, PRUEBA_FUGAS, ESTIRON,
  tareasEstiron, intervaloSexado, sexadoUrgente,
} from '../data/floracion'
import Consejo from './Consejo'

// ===== floración segura: las hojas de las tareas del plan y las piezas de la noche =====
// «Mira dónde nacen las ramas» (semillas regulares o «no sé»): el dibujo de hembra y macho, cómo
// mirar y qué hacer, con «Es hembra», «Quité un macho» y «No sé aún». «Sube la luz si la copa se
// acerca» (semanas 1–3 de floración). La lista para proteger la noche del 12/12 y la prueba de
// fugas (en la confirmación del 12/12 de Hoy y en la hoja de Luz). Todo gratis y sin internet.
// Su «atrás» lo gestiona quien las abre (Hoy), como «¿Qué ves?».

const BTN = { borderRadius: 5, background: 'transparent', border: '1px solid rgba(255,255,255,.4)', color: '#fff' } as const
const BTN_MAIN = { borderRadius: 5, background: '#fff', border: '1px solid #fff', color: '#000' } as const
const Chevron = ({ abierto }: { abierto: boolean }) => (
  <svg className="flex-none" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--faint)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    style={{ transform: abierto ? 'rotate(180deg)' : undefined, transition: 'transform .2s' }}><path d="M6 9l6 6 6-6" /></svg>
)

// la hoja de abajo, igual que «¿Qué ves?»: título, Cerrar, lo que se lee (con scroll) y, fijos
// abajo, los botones
function Hoja({ titulo, sub, onClose, pie, children }: { titulo: string; sub?: string; onClose: () => void; pie?: ReactNode; children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0" style={{ background: 'rgba(3,6,9,.55)', backdropFilter: 'blur(2px)' }} />
      <div role="dialog" aria-label={titulo} className="absolute left-0 right-0 bottom-0 glass rounded-t-3xl px-5 pt-3 pb-6 max-h-[90%] flex flex-col"
        onClick={(e) => e.stopPropagation()} style={{ animation: 'sheetUp .28s ease-out' }}>
        <div className="mx-auto mb-2 h-1 w-10 rounded-full flex-none" style={{ background: 'var(--glass-bd)' }} />
        <div className="flex items-start justify-between gap-3 mb-2 flex-none">
          <div className="min-w-0 pt-1">
            <h3 className="display font-bold text-[1.05rem] leading-tight">{titulo}</h3>
            {sub && <div className="text-[.74rem] mt-0.5" style={{ color: 'var(--faint)' }}>{sub}</div>}
          </div>
          <button onClick={onClose} className="h-11 px-1 text-[.82rem] font-semibold flex-none" style={{ background: 'none', border: 0, color: 'var(--muted)', cursor: 'pointer' }}>Cerrar</button>
        </div>
        <div className="overflow-y-auto -mx-1 px-1" style={{ minHeight: 0 }}>
          {children}
          <p className="text-[.74rem] mt-4 text-center leading-snug" style={{ color: 'var(--faint)' }}>
            Guía de referencia general. No sustituye tu criterio ni el consejo profesional.
          </p>
        </div>
        {pie && <div className="flex-none pt-3 space-y-2">{pie}</div>}
      </div>
      <style>{`@keyframes sheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}}`}</style>
    </div>
  )
}

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section>
      <div className="label mb-1">{titulo}</div>
      <p className="text-[.84rem] leading-relaxed">{children}</p>
    </section>
  )
}

// lista numerada en gris (la noche, la prueba de fugas)
function Lista({ items, destacar }: { items: string[]; destacar?: (i: number) => boolean }) {
  return (
    <ol className="space-y-1.5">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2.5 text-[.78rem] leading-snug">
          <span className="mono text-[.74rem] w-3 flex-none text-right" style={{ color: 'var(--faint)' }}>{i + 1}</span>
          <span style={{ color: destacar?.(i) ? 'var(--warn)' : 'var(--muted)' }}>{t}</span>
        </li>
      ))}
    </ol>
  )
}

// ---- el dibujo: un nudo bajo la lupa, hembra y macho lado a lado. Líneas finas sin relleno en
// la paleta blanca de la app. Hembra: una lágrima con dos pelitos en V; macho: cuatro bolitas
// colgando de su rabito, del lado de la rama, sin pelitos ----
export function SexadoDibujo() {
  const nudo = (
    <>
      <circle cx="80" cy="80" r="62" strokeWidth="1.2" strokeDasharray="3 4" style={{ stroke: 'var(--faint)' }} />
      <path d="M60 150V14" strokeWidth="4" style={{ stroke: 'var(--muted)' }} />
      <path d="M60 96Q92 86 124 50" strokeWidth="2.6" style={{ stroke: 'var(--muted)' }} />
      <path d="M60 102Q42 98 24 110" strokeWidth="1.8" style={{ stroke: 'var(--muted)' }} />
    </>
  )
  return (
    <svg viewBox="0 0 320 196" className="block w-full h-auto" fill="none" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={SEXADO.dibujo}>
      <g>
        {nudo}
        <g style={{ stroke: 'var(--text)' }}>
          <path d="M75 94C68 88 69 76 79 66C89 76 90 88 83 94Z" strokeWidth="1.8" />
          <path d="M78 67C75 58 70 50 66 42" strokeWidth="1.6" />
          <path d="M80 67C84 57 91 51 97 45" strokeWidth="1.6" />
        </g>
      </g>
      <g transform="translate(160 0)">
        {nudo}
        <g style={{ stroke: 'var(--text)' }}>
          <path d="M64 92Q72 88 76 94M68 90Q66 98 68 104M72 89Q80 96 84 104M74 88Q88 89 93 97" strokeWidth="1.3" />
          <circle cx="76" cy="98" r="4.2" strokeWidth="1.8" />
          <circle cx="68" cy="108" r="4.2" strokeWidth="1.8" />
          <circle cx="84" cy="108" r="4.2" strokeWidth="1.8" />
          <circle cx="93" cy="101" r="4.2" strokeWidth="1.8" />
        </g>
      </g>
      <g stroke="none" textAnchor="middle" style={{ fill: 'var(--text)', fontFamily: "'Instrument Sans', system-ui, sans-serif" }}>
        <text x="80" y="168" fontSize="12.5" fontWeight="600">Hembra</text>
        <text x="80" y="185" fontSize="11" style={{ fill: 'var(--muted)' }}>pelitos blancos</text>
        <text x="240" y="168" fontSize="12.5" fontWeight="600">Macho</text>
        <text x="240" y="185" fontSize="11" style={{ fill: 'var(--muted)' }}>bolitas con rabito</text>
      </g>
    </svg>
  )
}

// ---- «Mira dónde nacen las ramas» ----
// onDone: tras anotar (cierra también Hoy, así se ve el aviso con su Deshacer)
export function Sexado({ c, onClose, onDone }: { c: Cultivo; onClose: () => void; onDone: () => void }) {
  const anotar = useStore((s) => s.anotarSexado)
  const setSeedSex = useStore((s) => s.setSeedSex)
  // «Quité un macho» pregunta antes si resta una planta de la cuenta
  const [macho, setMacho] = useState(false)
  const n = c.plants
  const urgente = sexadoUrgente(c)
  const fin = (fn: () => void) => { fn(); onDone() }
  const quedan = (k: number) => (k === 1 ? 'queda 1' : `quedan ${k}`)
  const sub = `${c.seedSex === 'regular' ? 'Semillas regulares' : 'No sabes si son feminizadas'} · día ${c.day}`

  const pie = macho ? (
    <div className="px-3.5 py-3" style={{ borderRadius: 5, border: '1px solid rgba(255,255,255,.4)', background: 'rgba(255,255,255,.04)' }}>
      <div className="text-[.86rem] font-bold leading-tight mb-1">Quité un macho</div>
      <p className="text-[.8rem] leading-snug mb-2.5" style={{ color: 'var(--muted)' }}>
        {n > 1 ? `¿Le restamos una planta a tu cuenta? Tenías ${n}: te ${n - 1 === 1 ? 'quedaría 1' : `quedarían ${n - 1}`}.` : 'Era tu única planta: lo anotamos en la bitácora. Si quieres, empieza otro cultivo desde Mis cultivos.'}
      </p>
      <div className="flex gap-2">
        {n > 1 ? (
          <>
            <button onClick={() => fin(() => anotar('macho'))} className="flex-1 min-h-[44px] px-2 text-[.82rem] font-semibold" style={BTN}>No, siguen {n}</button>
            <button onClick={() => fin(() => anotar('macho', { restar: true }))} className="flex-1 min-h-[44px] px-2 text-[.82rem] font-semibold" style={BTN_MAIN}>Sí, {quedan(n - 1)}</button>
          </>
        ) : (
          <>
            <button onClick={() => setMacho(false)} className="flex-1 min-h-[44px] px-2 text-[.82rem] font-semibold" style={BTN}>Cancelar</button>
            <button onClick={() => fin(() => anotar('macho'))} className="flex-1 min-h-[44px] px-2 text-[.82rem] font-semibold" style={BTN_MAIN}>Anotar</button>
          </>
        )}
      </div>
      {n > 1 && (
        <button onClick={() => setMacho(false)} className="w-full min-h-[44px] mt-1 text-[.8rem] font-semibold" style={{ background: 'none', border: 0, color: 'var(--muted)', cursor: 'pointer' }}>Cancelar</button>
      )}
    </div>
  ) : (
    <>
      <div className="flex gap-2">
        <button onClick={() => fin(() => anotar('hembras'))} className="flex-1 min-h-[44px] px-2 text-[.82rem] font-semibold" style={BTN}>{n === 1 ? 'Es hembra' : 'Todas son hembras'}</button>
        <button onClick={() => fin(() => anotar('duda'))} className="flex-1 min-h-[44px] px-2 text-[.82rem] font-semibold" style={BTN}>No sé aún</button>
      </div>
      <button onClick={() => setMacho(true)} className="w-full min-h-[44px] px-2 text-[.82rem] font-semibold" style={BTN}>Quité un macho</button>
    </>
  )

  return (
    <Hoja titulo={SEXADO.titulo} sub={sub} onClose={onClose} pie={pie}>
      <div className="space-y-4">
        <div className="px-2 pt-3 pb-2" style={{ borderRadius: 5, background: '#0b0c0f', border: '1px solid rgba(255,255,255,.14)' }}>
          <SexadoDibujo />
        </div>
        <Bloque titulo="Hembra">{SEXADO.hembra}</Bloque>
        <Bloque titulo="Macho">{SEXADO.macho}</Bloque>
        <Bloque titulo="Cómo mirar">{SEXADO.comoMirar}</Bloque>
        <Bloque titulo="Si dudas">{SEXADO.dudas}</Bloque>
        <Consejo tono={urgente ? 'aviso' : 'info'} titulo="Si es macho">{SEXADO.siEsMacho}</Consejo>
        <Bloque titulo="Cuándo mirar">{c.seedType === 'auto' ? SEXADO.cuandoAuto : SEXADO.cuandoFoto}</Bloque>
        {/* «no sé» de un cultivo de antes de la pregunta: si resulta que son feminizadas, aquí se corrige */}
        {c.seedSex === 'nose' && (
          <button onClick={() => fin(() => setSeedSex('fem'))} className="block w-full min-h-[44px] text-[.82rem]"
            style={{ background: 'none', border: 0, color: 'var(--muted)', textDecoration: 'underline', textUnderlineOffset: 4, cursor: 'pointer' }}>
            Mis semillas son feminizadas
          </button>
        )}
      </div>
    </Hoja>
  )
}

// ---- «Sube la luz si la copa se acerca» (semanas 1–3 de floración) ----
export function Estiron({ c, onClose, onDone, onCheck, onPhoto }: {
  c: Cultivo
  onClose: () => void
  onDone: () => void      // tras «Listo» (cierra también Hoy, así se ve el aviso)
  onCheck: () => void     // revisar la maceta (o el depósito)
  onPhoto: () => void     // la foto de la semana (la altura)
}) {
  const revisarCopa = useStore((s) => s.revisarCopa)
  const guide = useStore((s) => s.guide)
  const events = useStore((s) => s.events)
  // con semillas regulares o «no sé», mientras aún toque mirar los nudos
  const nudos = intervaloSexado(c) != null && !events.some((e) => e.type === 'sexado' && e.sexo === 'hembras')
  const sf = semanaFlor(c)
  const hidro = c.substrate === 'hidro'
  const pie = (
    <>
      <div className="flex gap-2">
        <button onClick={onCheck} className="flex-1 min-h-[44px] px-2 text-[.82rem] font-semibold" style={BTN}>{hidro ? 'Revisar el depósito' : 'Revisar la maceta'}</button>
        <button onClick={onPhoto} className="flex-1 min-h-[44px] px-2 text-[.82rem] font-semibold" style={BTN}>Foto a la bitácora</button>
      </div>
      <button onClick={() => { revisarCopa(); onDone() }} className="w-full min-h-[44px] px-2 text-[.86rem] font-semibold" style={BTN_MAIN}>Listo, ya la revisé</button>
    </>
  )
  return (
    <Hoja titulo={ESTIRON.titulo} sub={sf ? `Semana ${sf} de floración` : undefined} onClose={onClose} pie={pie}>
      <div className="space-y-4">
        <Bloque titulo="El estirón">{c.seedType === 'auto' ? ESTIRON.cuantoAuto : ESTIRON.cuanto}</Bloque>
        <section>
          <div className="label mb-1.5">Qué revisar</div>
          <Lista items={tareasEstiron(c, guide, nudos)} />
        </section>
      </div>
    </Hoja>
  )
}

// ---- la prueba de fugas, plegada: se abre al tocar ----
export function PruebaFugas({ className = '' }: { className?: string }) {
  const [abierta, setAbierta] = useState(false)
  return (
    <div className={className}>
      <button onClick={() => setAbierta(!abierta)} aria-expanded={abierta}
        className="w-full min-h-[44px] flex items-center justify-between gap-3 text-left"
        style={{ background: 'none', border: 0, padding: 0, color: 'inherit', cursor: 'pointer' }}>
        <span className="text-[.82rem] font-semibold">Cómo hacer la prueba de fugas</span>
        <Chevron abierto={abierta} />
      </button>
      {abierta && (
        <div className="pb-1">
          <p className="text-[.78rem] leading-snug mb-2" style={{ color: 'var(--muted)' }}>{PRUEBA_FUGAS.cuando}</p>
          <Lista items={PRUEBA_FUGAS.pasos} />
        </div>
      )}
    </div>
  )
}

// ---- la lista para proteger la noche del 12/12 (en la confirmación de Hoy). Sin temporizador
// anotado, el primer punto pasa a aviso ----
export function Noche12({ c }: { c: Pick<Cultivo, 'hasController'> }) {
  const items = NOCHE_12_12.map((t, i) => (i === 0 && !c.hasController ? `${SIN_TEMPORIZADOR} ${t}` : t))
  return (
    <div className="mt-1 mb-2.5">
      <div className="label mb-1.5">Protege la noche</div>
      <Lista items={items} destacar={(i) => i === 0 && !c.hasController} />
      <PruebaFugas className="mt-1" />
    </div>
  )
}

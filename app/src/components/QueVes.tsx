import { useLayoutEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { useStore } from '../store'
import { stageAt, harvestEta, lightHoursFor, type Cultivo, type Guide, type MetricKey, type Stage, type Substrate, type ZonaRevision } from '../lib'
import { metricsFor, metricDef, targetFor, evalRange, fmtRange, abonoDe, semanaFlor } from '../mentor'
import { SINTOMAS, GRUPOS, REGLAS, URGENCIA, aplica, pasosDe, type AccionSintoma, type GrupoSintoma, type Sintoma, type Urgencia } from '../data/sintomas'
import { useBackClose } from '../useBackClose'
import { compressImage } from '../img'
import SintomaIcono from './SintomaIcono'
import Consejo from './Consejo'

// «¿Qué ves?»: ayuda gratis y sin internet para lo raro que ve el novato (hojas, plagas, moho,
// plátanos). Lista por grupos y, al tocar un síntoma, lo que suele ser, con qué se confunde, qué
// hacer hoy (como lista para ir marcando), qué no hacer y los botones a la parte de la app que
// toca. Con cultivo, arriba lo de su etapa y su sustrato; sin cultivo (Mis cultivos), todo.
// La foto con IA (Premium) queda como segunda opinión: un enlace al final, nunca un muro.
// Su «atrás»: la hoja la gestiona quien la abre; el detalle de un síntoma, ella misma.

// lo que la hoja sabe abrir: quien la abre pasa solo lo que tiene a mano (sin cultivo, nada)
export interface AccionesQueVes {
  maceta?: () => void
  medir?: (k: MetricKey) => void
  riego?: () => void
  luz?: () => void
  diagnostico?: () => void
}
// abierta desde una tarea del plan: qué revisar hoy (y «Todo bien» la da por hecha)
export type FocoRevision = ZonaRevision

// lo marcado en «Hoy» y lo último que miraste duran la sesión (al volver de Medir o de la maceta
// sigue ahí); no se guardan en el teléfono
const marcados = new Map<string, Set<number>>()
let ultimo: { growId: string; id: string } | null = null

const VIVAS: Stage[] = ['plantula', 'germinacion', 'veg', 'flor', 'cosecha']
const SUB: Record<Substrate, string> = { tierra: 'tierra', coco: 'coco', hidro: 'hidro' }
const EN_ETAPA: Partial<Record<Stage, string>> = {
  plantula: 'en plántula', germinacion: 'en plántula', veg: 'en vegetativo', flor: 'en floración', cosecha: 'en la cosecha', secando: 'en el secado',
}
const URG_COLOR: Record<Urgencia, string> = { observa: 'var(--muted)', actua_hoy: 'var(--warn)', urgente: 'var(--danger)' }
const MEDIR: Partial<Record<AccionSintoma, string>> = { ph: 'Medir pH', ec: 'Medir EC', temp: 'Medir temperatura', hr: 'Medir humedad', ppfd: 'Medir PPFD' }
const BTN = { borderRadius: 5, background: 'transparent', border: '1px solid rgba(255,255,255,.4)', color: '#fff' } as const
const Chevron = ({ d = 'M9 5l7 7-7 7' }: { d?: string }) => (
  <svg className="flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--faint)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)

export default function QueVes({ c, foco, acciones = {}, bitacora = false, onClose }: {
  c: Cultivo | null
  foco?: FocoRevision
  acciones?: AccionesQueVes
  bitacora?: boolean      // es el cultivo abierto en la carpa: la foto del síntoma va a su bitácora
  onClose: () => void
}) {
  const guide = useStore((s) => s.guide)
  const inspect = useStore((s) => s.inspect)
  const [abierto, setAbierto] = useState<Sintoma | null>(null)
  useBackClose(!!abierto, () => setAbierto(null))
  // «Menos probable ahora» (otra etapa u otro sustrato) sigue abierta al volver de uno de sus síntomas
  const [verOtras, setVerOtras] = useState(false)
  // al volver del detalle, la lista queda donde estaba
  const scroller = useRef<HTMLDivElement>(null)
  const scrollLista = useRef(0)
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = abierto ? 0 : scrollLista.current
  }, [abierto])
  function abrir(s: Sintoma) {
    scrollLista.current = scroller.current?.scrollTop ?? 0
    ultimo = { growId: c?.id ?? '', id: s.id }
    setAbierto(s)
  }

  // con un cultivo que ya crece (o se seca), lo de su etapa y su sustrato va arriba; lo demás, plegado
  const conEtapa = !!c && (VIVAS.includes(c.stage) || c.stage === 'secando')
  const toca = (s: Sintoma) => !conEtapa || aplica(s, c!)
  const peso = (g: GrupoSintoma) => (foco === 'hojas' ? Number(g !== 'plagas') : foco === 'cogollos' ? (g === 'flores' ? 0 : g === 'moho' ? 1 : 2) : 0)
  const grupos = GRUPOS.map((g) => ({ ...g, items: SINTOMAS.filter((s) => s.grupo === g.id && toca(s)) }))
    .filter((g) => g.items.length > 0)
    .sort((a, b) => peso(a.id) - peso(b.id))
  const otras = SINTOMAS.filter((s) => !toca(s))
  const vivo = !!c && VIVAS.includes(c.stage)
  // lo último que miraste en otra visita (se fija al abrir: la lista no salta al volver del detalle)
  const [seguir] = useState(() => (ultimo && ultimo.growId === (c?.id ?? '') ? SINTOMAS.find((s) => s.id === ultimo!.id) ?? null : null))

  return (
    <div className="absolute inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0" style={{ background: 'rgba(3,6,9,.55)', backdropFilter: 'blur(2px)' }} />
      <div role="dialog" aria-label="¿Qué ves?" className="absolute left-0 right-0 bottom-0 glass rounded-t-3xl px-5 pt-3 pb-6 max-h-[90%] flex flex-col"
        onClick={(e) => e.stopPropagation()} style={{ animation: 'sheetUp .28s ease-out' }}>
        <div className="mx-auto mb-2 h-1 w-10 rounded-full flex-none" style={{ background: 'var(--glass-bd)' }} />
        <div className="flex items-center justify-between gap-3 mb-2 flex-none">
          {abierto ? (
            <button onClick={() => setAbierto(null)} className="h-11 -ml-1 pr-2 flex items-center gap-1 text-[.82rem] font-semibold"
              style={{ background: 'none', border: 0, color: 'var(--muted)', cursor: 'pointer' }}>
              <Chevron d="M15 5l-7 7 7 7" /> Volver
            </button>
          ) : (
            <div className="min-w-0">
              <h3 className="display font-bold text-[1.05rem] leading-tight">¿Qué ves?</h3>
              <div className="text-[.74rem] mt-0.5" style={{ color: 'var(--faint)' }}>Hojas, plagas y moho, sin internet</div>
            </div>
          )}
          <button onClick={onClose} className="h-11 px-1 text-[.82rem] font-semibold flex-none" style={{ background: 'none', border: 0, color: 'var(--muted)', cursor: 'pointer' }}>Cerrar</button>
        </div>

        <div ref={scroller} className="overflow-y-auto -mx-1 px-1" style={{ minHeight: 0 }}>
          {abierto ? (
            <Detalle key={abierto.id} s={abierto} c={c} guide={guide} acciones={acciones} bitacora={bitacora} />
          ) : (
            <div className="space-y-4">
              {foco && c && <Revision foco={foco} c={c} onBien={() => { inspect(foco); onClose() }} />}
              {/* secando ya no se riega; en remojo aún no hay maceta: el texto general */}
              {c?.stage !== 'secando' && <Intro c={vivo ? c : null} onMaceta={vivo ? acciones.maceta : undefined} />}
              {conEtapa && otras.length > 0 && (
                <p className="text-[.78rem] leading-snug -mt-1" style={{ color: 'var(--muted)' }}>
                  Arriba, lo que suele pasar {EN_ETAPA[c!.stage]}{c!.substrate === 'hidro' ? ' en hidro' : ''}. Lo demás está al final.
                </p>
              )}
              {seguir && (
                <Seccion titulo="Seguir con">
                  <Fila s={seguir} onOpen={() => abrir(seguir)} />
                </Seccion>
              )}
              {grupos.map((g) => (
                <Seccion key={g.id} titulo={g.label}>
                  {g.items.map((s) => <Fila key={s.id} s={s} onOpen={() => abrir(s)} />)}
                </Seccion>
              ))}
              {otras.length > 0 && (
                <Plegable titulo="Menos probable ahora" n={otras.length} abierto={verOtras} onToggle={() => setVerOtras(!verOtras)}>
                  {otras.map((s) => <Fila key={s.id} s={s} onOpen={() => abrir(s)} />)}
                </Plegable>
              )}
              <Seccion titulo="Reglas de siempre">
                <ol className="space-y-2">
                  {REGLAS.map((r, i) => (
                    <li key={i} className="flex gap-2.5 text-[.8rem] leading-snug">
                      <span className="mono text-[.74rem] w-4 flex-none text-right" style={{ color: 'var(--faint)' }}>{i + 1}</span>
                      <span style={{ color: 'var(--muted)' }}>{r}</span>
                    </li>
                  ))}
                </ol>
              </Seccion>
            </div>
          )}
          {/* la foto con IA: segunda opinión Premium, nunca un paso obligado */}
          {acciones.diagnostico && (
            <button onClick={acciones.diagnostico} className="qv-link mt-3">Revisar con foto (Premium)</button>
          )}
          <p className="text-[.74rem] mt-2 text-center leading-snug" style={{ color: 'var(--faint)' }}>
            Guía de referencia general. No sustituye tu criterio ni el consejo profesional.
          </p>
        </div>
      </div>
      <style>{`
        @keyframes sheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        .qv-link{display:block;width:100%;min-height:44px;background:none;border:none;color:var(--muted);font-family:'Instrument Sans',system-ui,sans-serif;font-size:.82rem;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
      `}</style>
    </div>
  )
}

// lo primero: la maceta (o el depósito). Casi todo empieza por el riego
function Intro({ c, onMaceta }: { c: Cultivo | null; onMaceta?: () => void }) {
  const hidro = c?.substrate === 'hidro'
  const plantula = c?.stage === 'plantula' || c?.stage === 'germinacion'
  const texto = !c
    ? 'Casi todo empieza por el riego: la mitad de los problemas de las hojas vienen de ahí. Levanta la maceta; en la plántula, mete el dedo; en hidro, mira el depósito y las raíces.'
    : hidro
    ? 'Casi todo empieza por el agua: mira el nivel del depósito y las raíces antes de cambiar nada.'
    : plantula
    ? 'Casi todo empieza por el riego. En la plántula, mete el dedo a unos 3 cm del tallo: si está húmeda, no riegues.'
    : 'Casi todo empieza por el riego: la mitad de los problemas de las hojas vienen de ahí. Levanta la maceta antes de regar: si aún pesa, no riegues.'
  return (
    <Consejo titulo={hidro ? 'Primero revisa el depósito' : 'Primero revisa la maceta'}
      accion={onMaceta && { label: hidro ? 'Revisar el depósito' : 'Revisar la maceta', onClick: onMaceta }}>
      {texto}
    </Consejo>
  )
}

// la tarea del plan: qué mirar hoy y «Todo bien» (queda en la bitácora y la tarea se da por hecha)
function Revision({ foco, c, onBien }: { foco: FocoRevision; c: Cultivo; onBien: () => void }) {
  const sf = c.stage === 'cosecha' ? 99 : semanaFlor(c) ?? 0
  const [titulo, texto] = foco === 'hojas'
    ? ['Revisa debajo de 3 hojas', 'Voltea 3 hojas de cada planta y mira por debajo con lupa o el zoom del celular. Sacude una rama sobre un papel blanco: si caen puntitos que caminan, son ácaros.']
    : sf >= 5
    ? ['Revisa los cogollos', 'Con la luz encendida y lupa, busca plátanos entre los pelitos blancos. Luego abre un poco los cogollos gordos con los dedos limpios: por dentro, nada café, blando ni con pelusa gris. Sin sacudir la planta.']
    : ['Busca plátanos', 'Con la luz encendida, revisa la punta de cada cogollo con lupa o el zoom del celular, separando un poco las hojitas: entre los pelitos blancos, plátanos chiquitos, amarillos o verde claro, de 2–3 mm. Sin sacudir la planta.']
  return (
    <Consejo titulo={titulo} accion={{ label: 'Todo bien', onClick: onBien }}>
      {texto} Si ves algo, búscalo abajo.
    </Consejo>
  )
}

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section>
      <div className="label mb-1.5">{titulo}</div>
      <div className="space-y-2">{children}</div>
    </section>
  )
}

// lo de otras etapas (o que casi no sale en su sustrato): plegado, se abre al tocar
function Plegable({ titulo, n, abierto, onToggle, children }: { titulo: string; n: number; abierto: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <section>
      <button onClick={onToggle} aria-expanded={abierto}
        className="w-full min-h-[44px] flex items-center justify-between gap-3 text-left"
        style={{ background: 'none', border: 0, borderTop: '1px solid rgba(255,255,255,.12)', padding: 0, color: 'inherit', cursor: 'pointer' }}>
        <span className="label">{titulo}</span>
        <span className="flex items-center gap-2 text-[.74rem]" style={{ color: 'var(--faint)' }}>
          {n} {n === 1 ? 'síntoma' : 'síntomas'}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
            style={{ transform: abierto ? 'rotate(180deg)' : undefined, transition: 'transform .2s' }}><path d="M6 9l6 6 6-6" /></svg>
        </span>
      </button>
      {abierto && <div className="space-y-2 pb-1">{children}</div>}
    </section>
  )
}

// un síntoma en la lista: su dibujo, el nombre y la primera señal
function Fila({ s, onOpen }: { s: Sintoma; onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="w-full flex items-center gap-3 px-2.5 py-2 text-left"
      style={{ borderRadius: 5, border: '1px solid rgba(255,255,255,.14)', background: 'rgba(255,255,255,.02)', color: 'inherit', cursor: 'pointer' }}>
      <span className="w-12 h-12 flex-none flex items-center justify-center" style={{ borderRadius: 5, background: '#0b0c0f', color: '#fff' }}>
        <SintomaIcono id={s.id} size={32} />
      </span>
      <span className="min-w-0 flex-1 flex flex-col gap-0.5">
        <span className="text-[.9rem] font-semibold leading-tight">{s.titulo}</span>
        <span className="text-[.78rem] leading-snug" style={{ color: 'var(--muted)' }}>{s.resumen}</span>
      </span>
      <Chevron />
    </button>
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

// un síntoma entero: señales, lo más probable, lo que se sabe de tu cultivo, con qué se confunde,
// «Hoy» (para ir marcando), los botones de la app, «No hagas» y la nota de tu sustrato
function Detalle({ s, c, guide, acciones, bitacora }: { s: Sintoma; c: Cultivo | null; guide: Guide; acciones: AccionesQueVes; bitacora: boolean }) {
  const addSintomaFoto = useStore((st) => st.addSintomaFoto)
  const clave = `${c?.id ?? ''}:${s.id}`
  const [hechos, setHechos] = useState<Set<number>>(() => new Set(marcados.get(clave) ?? []))
  function marcar(i: number) {
    const n = new Set(hechos)
    if (n.has(i)) n.delete(i)
    else n.add(i)
    marcados.set(clave, n)
    setHechos(n)
  }
  // la foto del síntoma: cámara o galería y directo a la bitácora (sin salir de aquí), para
  // compararla en unos días. Es un primer plano: no entra al timelapse
  const fileRef = useRef<HTMLInputElement>(null)
  const [foto, setFoto] = useState<'guardando' | 'ok' | 'error' | null>(null)
  async function onFoto(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setFoto('guardando')
    try {
      const b = await compressImage(f)
      setFoto((await addSintomaFoto(b, s.titulo)) ? 'ok' : 'error')
    } catch {
      setFoto('error')
    }
  }
  const pasos = pasosDe(s, c, guide)
  const botones = botonesDe(s, c, guide, acciones, bitacora ? () => fileRef.current?.click() : undefined)
  const ctx = c && (VIVAS.includes(c.stage) || c.stage === 'secando') ? enTuCultivo(s, c, guide) : null
  const notas = c
    ? [s.sustrato.todos, s.sustrato[c.substrate]].filter(Boolean) as string[]
    : null

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="w-14 h-14 flex-none flex items-center justify-center" style={{ borderRadius: 5, background: '#0b0c0f', border: '1px solid rgba(255,255,255,.14)', color: '#fff' }}>
          <SintomaIcono id={s.id} size={42} />
        </span>
        <div className="min-w-0 flex-1">
          <h4 className="display font-semibold text-[1.1rem] leading-tight">{s.titulo}</h4>
          <span className="label inline-block mt-1.5" style={{ color: URG_COLOR[s.urgencia], border: '1px solid currentColor', borderRadius: 5, padding: '3px 6px' }}>
            {URGENCIA[s.urgencia]}
          </span>
        </div>
      </div>

      <Bloque titulo="Lo que ves">{s.senales}</Bloque>
      <Bloque titulo="Lo más probable">{s.causa}</Bloque>
      {ctx && (
        <Consejo tono={ctx.aviso ? 'aviso' : 'info'} titulo="En tu cultivo">
          {ctx.lineas.map((l, i) => <span key={i} className="block">{l}</span>)}
        </Consejo>
      )}
      <Bloque titulo="Se confunde con">{s.confunde}</Bloque>

      <section>
        <div className="label mb-0.5">Hoy</div>
        <div>
          {pasos.map(({ i, t }) => {
            const hecho = hechos.has(i)
            return (
              <button key={i} role="checkbox" aria-checked={hecho} onClick={() => marcar(i)}
                className="w-full min-h-[44px] flex items-start gap-3 py-2 text-left"
                style={{ background: 'none', border: 0, color: 'inherit', cursor: 'pointer' }}>
                <span className="w-6 h-6 flex-none flex items-center justify-center"
                  style={{ borderRadius: 5, border: `1px solid ${hecho ? '#fff' : 'rgba(255,255,255,.4)'}`, background: hecho ? '#fff' : 'transparent', color: '#000' }}>
                  {hecho && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  )}
                </span>
                <span className="text-[.84rem] leading-snug pt-0.5" style={{ color: hecho ? 'var(--muted)' : 'var(--text)' }}>{t}</span>
              </button>
            )
          })}
        </div>
        {botones.length > 0 && (
          <div className="grid grid-cols-2 gap-2 mt-2">
            {botones.map((b, i) => (
              <button key={b.label} onClick={b.fn} disabled={b.foto && foto === 'guardando'}
                className={`min-h-[44px] px-2 py-2 text-[.82rem] font-semibold leading-tight ${botones.length % 2 === 1 && i === botones.length - 1 ? 'col-span-2' : ''}`}
                style={BTN}>
                {b.label}
              </button>
            ))}
          </div>
        )}
        {bitacora && <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFoto} />}
        <p aria-live="polite" className="text-[.78rem] leading-snug mt-2" style={{ color: foto === 'error' ? 'var(--warn)' : 'var(--muted)' }}>
          {foto === 'guardando' ? 'Guardando la foto…'
            : foto === 'ok' ? 'Foto guardada en la bitácora. En 3 días toma otra y compáralas.'
            : foto === 'error' ? 'No pudimos guardar la foto. Prueba con otra.' : ''}
        </p>
      </section>

      <section>
        <div className="label mb-1.5">No hagas</div>
        <ul className="space-y-2">
          {s.noHagas.map((t, i) => (
            <li key={i} className="flex gap-2.5 text-[.84rem] leading-snug">
              <svg className="flex-none mt-[3px]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--warn)" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </section>

      {notas ? (
        notas.length > 0 && (
          <section>
            <div className="label mb-1">{s.sustrato[c!.substrate] ? `En ${SUB[c!.substrate]}` : 'Sustrato'}</div>
            {notas.map((n, i) => <p key={i} className="text-[.84rem] leading-relaxed" style={{ color: 'var(--muted)' }}>{n}</p>)}
          </section>
        )
      ) : (
        <section>
          <div className="label mb-1">Según el sustrato</div>
          <div className="space-y-1.5">
            {s.sustrato.todos && <p className="text-[.84rem] leading-relaxed" style={{ color: 'var(--muted)' }}>{s.sustrato.todos}</p>}
            {(['tierra', 'coco', 'hidro'] as const).filter((k) => s.sustrato[k]).map((k) => (
              <p key={k} className="text-[.84rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
                <span className="font-semibold" style={{ color: 'var(--text)' }}>{k === 'tierra' ? 'Tierra' : k === 'coco' ? 'Coco' : 'Hidro'}:</span> {s.sustrato[k]}
              </p>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

// los botones del síntoma que esta hoja puede abrir: solo con cultivo y lo que tenga sentido en su
// etapa (sin riego ni pH en el secado); Medir, solo las métricas de tu nivel con objetivo en su etapa.
// La temperatura y la humedad se anotan en la misma hoja: un solo botón si van las dos.
// Los plátanos de una auto no vienen de la noche: su paso de Luz no sale, su botón tampoco
function botonesDe(s: Sintoma, c: Cultivo | null, guide: Guide, a: AccionesQueVes, foto?: () => void): { label: string; fn: () => void; foto?: boolean }[] {
  if (!c) return []
  const vivo = VIVAS.includes(c.stage)
  const hidro = c.substrate === 'hidro'
  const nivel = metricsFor(guide).map((m) => m.key)
  const ambos = s.acciones.includes('temp') && s.acciones.includes('hr')
  const out: { label: string; fn: () => void; foto?: boolean }[] = []
  for (const k of s.acciones) {
    if (k === 'maceta') { if (a.maceta && vivo) out.push({ label: hidro ? 'Revisar el depósito' : 'Revisar la maceta', fn: a.maceta }) }
    else if (k === 'riego') { if (a.riego && vivo) out.push({ label: hidro ? 'Ficha de la solución' : 'Ficha de riego', fn: a.riego }) }
    else if (k === 'luz') { if (a.luz && c.stage !== 'secando' && !(s.id === 'hermafrodita' && c.seedType === 'auto')) out.push({ label: 'Horario de luz', fn: a.luz }) }
    else if (k === 'foto') { if (foto) out.push({ label: 'Foto a la bitácora', fn: foto, foto: true }) }
    else {
      const medir = a.medir
      if (!medir || !nivel.includes(k) || !targetFor(k, c.stage, c.substrate) || (k === 'ph' && !vivo)) continue
      if (ambos && k === 'hr') continue
      out.push({ label: ambos && k === 'temp' ? 'Medir temperatura y humedad' : MEDIR[k]!, fn: () => medir(k) })
    }
  }
  return out
}

// lo que la app ya sabe de este cultivo y cambia la lectura del síntoma: la etapa (el amarillo
// normal de la plántula y del final de la floración), el abono que falta, las últimas mediciones
// de lo que pide medir y, en los plátanos, la noche de una fotoperiódica
const ULTIMA: Partial<Record<MetricKey, string>> = { ph: 'Tu último pH', temp: 'Tu última temperatura', hr: 'Tu última humedad' }
function enTuCultivo(s: Sintoma, c: Cultivo, guide: Guide): { lineas: string[]; aviso: boolean } | null {
  const lineas: string[] = []
  let aviso = false
  const tus = c.plants === 1 ? 'Tu planta va' : 'Tus plantas van'
  if (s.id === 'amarillas-desde-abajo') {
    const eta = harvestEta(c)
    if (c.stage === 'plantula' || c.stage === 'germinacion') lineas.push('En plántula es normal que se pongan amarillas y se caigan las dos hojitas redondas del principio.')
    else if (c.stage === 'cosecha' || (c.stage === 'flor' && eta != null && eta - Date.now() <= 21 * 86400000)) lineas.push(`${tus} en las últimas semanas de floración: este amarillo es normal. No subas el abono.`)
    const ab = abonoDe(c, guide)
    if (ab?.motivo === 'falta') { lineas.push('Riegas solo con agua y ya toca abonar: elige tu abono en Editar, en Nutrientes.'); aviso = true }
  }
  if (s.id === 'hermafrodita' && c.seedType === 'foto' && (c.stage === 'flor' || c.stage === 'cosecha')) {
    const h = lightHoursFor(c)
    if (h > 12) { lineas.push(`Tu horario de luz es de ${h} h: en floración necesita 12 h de oscuridad seguidas.`); aviso = true }
    if (!c.hasController) { lineas.push('No tienes temporizador anotado en Luz: con uno, la noche no depende de que te acuerdes.'); aviso = true }
  }
  // la última lectura de lo que este síntoma pide medir (fresca: de su etapa; el pH vale siempre,
  // menos en el secado, que ya no se riega)
  for (const k of ['ph', 'temp', 'hr'] as const) {
    if (!s.acciones.includes(k) || (k === 'ph' && c.stage === 'secando')) continue
    const v = c.readings[k]
    const d = c.readingDays[k]
    if (v == null || (k !== 'ph' && (d == null || stageAt(c, d) !== c.stage))) continue
    const r = targetFor(k, c.stage, c.substrate)
    if (!r) continue
    const def = metricDef(k)
    const u = def.unit ? ` ${def.unit}` : ''
    const fmt = (n: number) => (def.dec ? n.toFixed(def.dec) : Math.round(n).toString())
    const ok = evalRange(k, v, r).status === 'ok'
    if (!ok) aviso = true
    lineas.push(`${ULTIMA[k]}${d != null ? ` (día ${d})` : ''}: ${fmt(v)}${u}, ${ok ? 'en rango' : `fuera de ${fmtRange(r, def.dec)}${u}`}.`)
  }
  return lineas.length ? { lineas, aviso } : null
}

import { useEffect, useRef, useState } from 'react'
import { useStore, selectActive } from '../store'
import { stageLabel, ventanaApicalAuto, type MetricKey, type Training } from '../lib'
import { mentorAdvice, canTrain } from '../mentor'
import { isDefoliated } from '../lib'
import { guiaDef, type HowToDef, type HowToId } from '../howtos'
import { useBackClose, whenHistorySettled } from '../useBackClose'
import HowTo from './HowTo'
import WeekPlan, { TaskRow } from './WeekPlan'
import { Plegable, tonoDe } from './Consejo'
import { GuiasLista } from './Guias'
import QueVes, { type FocoRevision } from './QueVes'
import { IconoQueVes } from './SintomaIcono'
import { Sexado, Estiron, Noche12 } from './Floracion'
import { weekPlan, type PlanKind } from '../plan'

const TECHNIQUES: { id: Training; label: string }[] = [
  { id: 'none', label: 'Ninguna' },
  { id: 'lst', label: 'LST' },
  { id: 'lollipop', label: 'Lollipop' },
  { id: 'apical', label: 'Poda apical' },
]

// Hoy: los consejos del mentor, que enseñan cómo hacer las cosas según la etapa y el nivel.
// Pestaña "Semana": el plan de los próximos 7 días; cada tarea abre su acción.
// Pestaña "Guías": todas las guías de este cultivo, lo de su etapa arriba (se abren solo para leer).
// «¿Qué ves?» (algo raro en las plantas) se abre encima desde Hoy, la Semana o Guías; sus botones
// llevan a la acción de la carpa (revisar la maceta, Medir, la ficha de riego, Luz) y la foto del
// síntoma va directo a la bitácora.
// Floración segura: «Mira dónde nacen las ramas» (semillas regulares o «no sé») y «Sube la luz si
// la copa se acerca» se abren encima desde la Semana (la primera, también desde Hoy el día que
// toca); la confirmación del 12/12 trae la lista para proteger la noche.
export default function Today({ inicial, onClose, onCheck, onLight, onMeasure, onPhoto, onRecipe, onDiagnose }: {
  inicial?: PlanKind                       // la tarea elegida en el inicio: se abre directo
  onClose: () => void
  onCheck: (mode?: 'solucion') => void   // revisar la maceta / el depósito (hidro: 'solucion' = cambiarla)
  onLight: () => void                     // la hoja de Luz (horario anotado que no conviene)
  onMeasure: (key: MetricKey) => void
  onPhoto: () => void
  onRecipe: () => void                    // la ficha de riego (hidro: la de la solución)
  onDiagnose: () => void                  // revisar con foto (Premium): la segunda opinión de ¿Qué ves?
}) {
  const c = useStore(selectActive)
  const guide = useStore((s) => s.guide)
  const applyTraining = useStore((s) => s.applyTraining)
  const defoliate = useStore((s) => s.defoliate)
  // la guía abierta encima de la hoja. Desde Hoy (el botón, la tarjeta, la Semana) trae su acción
  // si se puede anotar (la poda, la defoliación); desde la pestaña Guías solo se lee: «Entendido»
  const [guia, setGuia] = useState<{ def: HowToDef; accion?: { label: string; fn: () => void } } | null>(null)
  useBackClose(!!guia, () => setGuia(null))
  // ¿Qué ves? encima de la hoja (foco: abierta desde una tarea de revisar de cerca)
  const [queVes, setQueVes] = useState<{ foco?: FocoRevision } | null>(null)
  useBackClose(!!queVes, () => setQueVes(null))
  // las hojas de la floración encima: mirar los nudos y el estirón
  const [sexado, setSexado] = useState(false)
  useBackClose(sexado, () => setSexado(false))
  const [estiron, setEstiron] = useState(false)
  useBackClose(estiron, () => setEstiron(false))
  // lo de hoy: las mismas tareas de la Semana
  const events = useStore((s) => s.events)
  const deHoy = weekPlan(c, events, Date.now(), guide)[0].tasks
  const startFlowering = useStore((s) => s.startFlowering)
  const [confirmFlower, setConfirmFlower] = useState(false)
  const [tab, setTab] = useState<'hoy' | 'semana' | 'guias'>('hoy')
  const flowerRef = useRef<HTMLDivElement>(null)
  // al abrir la confirmación de 12/12 (también desde la Semana) que quede a la vista
  useEffect(() => { if (tab === 'hoy' && confirmFlower) flowerRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [tab, confirmFlower])
  const advice = mentorAdvice(c, guide)
  const showTraining = c.stage === 'veg' && canTrain(guide)
  // autoflorecientes: la poda apical solo en avanzado, y con su ventana (4–5 nudos, planta sana:
  // los días 14–21 de la curva típica, escalados a su ciclo). Si ya se anotó, el botón sigue a la
  // vista para poder quitarla.
  const isAuto = c.seedType === 'auto'
  const techniques = TECHNIQUES.filter((t) => t.id !== 'apical' || !isAuto || guide === 'avanzado' || c.training === 'apical')
  const autoTopping = isAuto && techniques.some((t) => t.id === 'apical')
  const ventana = ventanaApicalAuto(c)
  const toppingOff = autoTopping && c.training !== 'apical' && (c.day < ventana.desde || c.day > ventana.hasta) // fuera de su ventana
  // defoliar: en vegetativo o floración (nivel medio/avanzado); la imagen lo muestra unos días
  const showDefol = (c.stage === 'veg' || c.stage === 'flor') && canTrain(guide)
  // fotoperiódicas en veg: aquí se anota el cambio real de luz a 12/12
  const showFlowering = c.stage === 'veg' && c.seedType === 'foto' && !c.flowerTs
  const living = c.stage === 'plantula' || c.stage === 'veg' || c.stage === 'flor' || c.stage === 'cosecha'
  const apicalId: HowToId = isAuto ? 'apicalAuto' : 'apical'
  const defolId: HowToId = isAuto ? 'defoliacionAuto' : 'defoliacion'

  // «Ver cómo»: la guía con el texto de su sustrato y, si hoy se puede anotar, su acción al final
  // (o desde el paso 1, si ya la conoce)
  function verComo(id: HowToId) {
    const accion = (id === 'apical' || id === 'apicalAuto') && showTraining && c.training !== 'apical'
      ? { label: 'Ya la podé', fn: () => applyTraining('apical') }
      : (id === 'defoliacion' || id === 'defoliacionAuto') && showDefol && !isDefoliated(c)
        ? { label: 'Ya defolié', fn: defoliate }
        : undefined
    setGuia({ def: guiaDef(id, c.substrate), accion })
  }

  function onPlan(kind: PlanKind) {
    // el plan no manda regar: abre la revisión de la maceta (o del depósito)
    if (kind === 'riego' || kind === 'abono' || kind === 'deposito') onCheck()
    else if (kind === 'solucion') onCheck('solucion')
    else if (kind === 'ph') onMeasure('ph')
    else if (kind === 'foto') onPhoto()
    else if (kind === 'flip') { setTab('hoy'); setConfirmFlower(true) }
    else if (kind === 'defol') verComo(defolId)
    else if (kind === 'hojas' || kind === 'cogollos') setQueVes({ foco: kind })
    else if (kind === 'sexado') setSexado(true)
    else if (kind === 'estiron') setEstiron(true)
    else onClose() // tricomas: a mirar las plantas
  }

  // cuando el historial se calma: la capa de la acción va encima de la de esta hoja
  useEffect(() => { if (inicial) whenHistorySettled(() => onPlan(inicial)) }, [])

  return (
    <div className="absolute inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0" style={{ background: 'rgba(3,6,9,.55)', backdropFilter: 'blur(2px)' }} />
      <div className="absolute left-0 right-0 bottom-0 glass rounded-t-3xl px-6 pt-3 pb-6 max-h-[86%] flex flex-col"
        onClick={(e) => e.stopPropagation()} style={{ animation: 'sheetUp .28s ease-out' }}>
        <div className="mx-auto mb-3 h-1 w-10 rounded-full flex-none" style={{ background: 'var(--glass-bd)' }} />
        <div className="flex gap-6 mb-4 flex-none hair" role="tablist">
          {(['hoy', 'semana', 'guias'] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`ttab ${tab === t ? 'on' : ''}`}>
              {t === 'hoy' ? 'Hoy' : t === 'semana' ? 'Semana' : 'Guías'}
            </button>
          ))}
        </div>

        {tab === 'semana' ? (
          // key distinta en cada pestaña: React no reutiliza el mismo div ni su scroll
          <div key="semana" className="overflow-y-auto -mx-1 px-1">
            <WeekPlan onAction={onPlan} />
          </div>
        ) : tab === 'guias' ? (
          <div key="guias" className="overflow-y-auto -mx-1 px-1">
            <GuiasLista c={c} onOpen={(g) => setGuia({ def: g.def(c.substrate) })} onQueVes={() => setQueVes({})} />
          </div>
        ) : (
        <div key="hoy" className="overflow-y-auto -mx-1 px-1">
          {/* lo que toca hoy, primero */}
          {living && (deHoy.length > 0
            ? <div className="pb-3">{deHoy.map((t) => <TaskRow key={t.id} t={t} onAction={onPlan} />)}</div>
            : <p className="text-[.9rem] leading-relaxed pb-4" style={{ color: 'var(--muted)' }}>Hoy no hay tareas. Solo déjalas crecer.</p>)}

          {/* algo se ve raro: ¿Qué ves?, gratis y sin internet (la foto con IA queda dentro, como
              segunda opinión). En el secado, los cogollos (el moho) */}
          {(living || c.stage === 'secando') && (
            <button onClick={() => setQueVes({})} className="w-full flex items-center gap-3 px-3 py-2.5 text-left"
              style={{ background: 'rgba(255,255,255,.05)', border: 0, borderRadius: 5, color: 'inherit', cursor: 'pointer' }}>
              <span className="w-9 h-9 flex-none flex items-center justify-center">
                <IconoQueVes size={28} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[.86rem] font-bold leading-tight">{c.stage === 'secando' ? '¿Algo raro en los cogollos?' : '¿Algo raro en una hoja?'}</span>
                <span className="block text-[.76rem] leading-snug mt-0.5" style={{ color: 'var(--muted)' }}>Mira qué es y qué hacer hoy</span>
              </span>
              <svg className="flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--faint)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          )}
          {/* los consejos de la etapa: el título basta; quien quiera el porqué, lo abre. Un aviso va abierto */}
          {advice.length > 0 && <h4 className="text-[.86rem] font-medium pt-5" style={{ color: 'var(--muted)' }}>Para esta etapa</h4>}
          {advice.map((a, i) => (
            <Plegable key={a.title + i} titulo={a.title} tono={tonoDe(a.tone)} howto={a.howto} onHowto={verComo}
              accion={a.action && {
                label: a.action === 'solucion' ? 'Cambiar la solución' : a.action === 'luz' ? 'Horario de luz' : 'Revisar ahora',
                onClick: () => (a.action === 'luz' ? onLight() : onCheck(a.action === 'solucion' ? 'solucion' : undefined)),
              }}>
              {a.body}
            </Plegable>
          ))}

          {/* fotoperiódicas: anotar el cambio de luz a 12/12 (dispara la floración real) */}
          {showFlowering && (
            <div className="pt-5" ref={flowerRef}>
              {confirmFlower ? (
                <div className="rounded-2xl px-3.5 py-3" style={{ background: 'rgba(255,255,255,.04)', border: '1px solid var(--acc)' }}>
                  <div className="text-[.82rem] font-bold mb-1">¿Ya pusiste la luz en 12/12?</div>
                  <p className="text-[.76rem] leading-snug mb-2.5" style={{ color: 'var(--muted)' }}>
                    Desde hoy cuentan {c.flowerWeeks ? `las ${c.flowerWeeks} semanas de floración de tu variedad` : 'unas 8–9 semanas de floración'}. Los objetivos y los consejos pasan a los de floración.
                    {c.lightHours != null && c.lightHours !== 12 && ` Tu horario de ${c.lightHours} h vuelve a automático: 12 h de luz.`}
                  </p>
                  {/* la noche de 12 h seguidas se protege desde el primer día */}
                  <Noche12 c={c} />
                  <div className="flex gap-2">
                    <button onClick={() => setConfirmFlower(false)} className="flex-1 rounded-2xl py-2.5 text-[.82rem] font-semibold"
                      style={{ background: 'transparent', border: '1px solid rgba(255,255,255,.4)', color: '#fff' }}>Aún no</button>
                    <button onClick={() => { setConfirmFlower(false); startFlowering(); onClose() }}
                      className="flex-1 rounded-2xl py-2.5 text-[.82rem] display font-bold"
                      style={{ background: '#fff', color: '#000', border: '1px solid #fff' }}>Sí, ya está en 12/12</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setConfirmFlower(true)}
                  className="w-full rounded-2xl py-3 text-[.82rem] font-bold"
                  style={{ background: 'transparent', border: '1px solid rgba(255,255,255,.4)', color: '#fff' }}>
                  Pasar a floración (12/12)
                </button>
              )}
            </div>
          )}

          {/* entrenamiento (solo veg y nivel medio/avanzado): cambia la imagen + bitácora */}
          {showTraining && (
            <div className="pt-5">
              <div className="text-[.86rem] font-medium mb-2" style={{ color: 'var(--muted)' }}>Entrenamiento</div>
              <div className={`grid ${techniques.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} gap-2`}>
                {techniques.map((t) => (
                  <button key={t.id} onClick={() => t.id === 'apical' && c.training !== 'apical' ? verComo(apicalId) : applyTraining(t.id)}
                    className="text-center rounded-2xl min-h-[44px] py-2.5 text-[.82rem] font-semibold"
                    style={c.training === t.id
                      ? { background: '#fff', color: '#000', border: '1px solid #fff' }
                      : { background: 'rgba(255,255,255,.04)', border: '1px solid var(--glass-bd)', color: 'var(--text)' }}>
                    {t.label}
                  </button>
                ))}
              </div>
              {autoTopping && (
                <p className="text-[.76rem] leading-snug mt-2" style={{ color: toppingOff ? 'var(--warn)' : 'var(--muted)' }}>
                  Autofloreciente: poda apical solo con 4–5 nudos (hacia los días {ventana.desde}–{ventana.hasta}) y con {c.plants === 1 ? 'la planta sana' : 'las plantas sanas'}.
                  {toppingOff && ` ${c.plants === 1 ? 'Tu planta va' : 'Tus plantas van'} por el día ${c.day}: ${c.day < ventana.desde ? `espera al día ${ventana.desde}.` : 'ya es tarde, mejor no cortes la punta.'}`}
                </p>
              )}
            </div>
          )}
          {showDefol && (
            <div className="pt-5">
              <div className="text-[.86rem] font-medium mb-2" style={{ color: 'var(--muted)' }}>Defoliación</div>
              {isDefoliated(c) ? (
                <div className="text-[.78rem] leading-snug py-2" style={{ color: 'var(--muted)' }}>Defoliadas hace poco. Deja que recuperen antes de volver a quitar hojas.</div>
              ) : (
                <button onClick={() => verComo(defolId)}
                  className="w-full rounded-2xl py-2.5 text-[.82rem] font-semibold"
                  style={{ background: 'transparent', border: '1px solid rgba(255,255,255,.4)', color: '#fff' }}>
                  Ver cómo defoliar
                </button>
              )}
            </div>
          )}
        </div>
        )}

        <p className="text-[.74rem] mt-3 text-center leading-snug flex-none" style={{ color: 'var(--faint)' }}>
          Guía general. No sustituye el consejo profesional.
        </p>
      </div>
      {/* los toques del how-to (avanzar, cerrar) no suben al fondo de esta hoja, que la cerraría */}
      {guia && (
        <div onClick={(e) => e.stopPropagation()}>
          <HowTo def={guia.def} actionLabel={guia.accion?.label}
            onAction={() => { const fn = guia.accion?.fn; setGuia(null); fn?.() }} onClose={() => setGuia(null)} />
        </div>
      )}
      {/* Luz tiene su propia entrada de historial: se abre cuando ¿Qué ves? ya consumió las suyas
          (si no, su atrás se comería la de Luz). La foto con IA, solo con plantas vivas */}
      {queVes && (
        <div onClick={(e) => e.stopPropagation()}>
          <QueVes c={c} foco={queVes.foco} bitacora onClose={() => setQueVes(null)}
            acciones={{ maceta: () => onCheck(), medir: onMeasure, riego: onRecipe,
              luz: () => { setQueVes(null); whenHistorySettled(onLight) },
              diagnostico: living ? onDiagnose : undefined }} />
        </div>
      )}
      {/* tras anotar, se cierra también Hoy: así se ve el aviso (y su Deshacer) */}
      {sexado && (
        <div onClick={(e) => e.stopPropagation()}>
          <Sexado c={c} onClose={() => setSexado(false)} onDone={onClose} />
        </div>
      )}
      {estiron && (
        <div onClick={(e) => e.stopPropagation()}>
          <Estiron c={c} onClose={() => setEstiron(false)} onDone={onClose} onCheck={() => onCheck()} onPhoto={onPhoto} />
        </div>
      )}
      <style>{`
        @keyframes sheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        .ttab{height:46px;padding:0;background:none;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;cursor:pointer;color:var(--faint);font-weight:600;font-size:1.02rem;font-family:'Sora','Instrument Sans',system-ui,sans-serif;letter-spacing:-.01em}
        .ttab.on{border-bottom-color:#fff;color:#fff}
      `}</style>
    </div>
  )
}

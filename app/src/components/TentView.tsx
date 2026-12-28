import { useEffect, useRef, useState } from 'react'
import SceneFx from './SceneFx'
import LightSheet from './LightSheet'
import { useShallow } from 'zustand/react/shallow'
import { useStore, selectActive } from '../store'
import { frontImg, carpaNueva, cenitalLabels, preloadPreview, statusText, stageLabel, stageAt, previewStage, MAX_DAY, TIMELAPSE_URL, TIMELAPSE_DAYS, HAS_TIMELAPSE, type Cultivo, type MetricKey, type SceneState } from '../lib'
import Lienzo from './Lienzo'

// La escena cambia de foto (luz, tinte, vista, día de la previsualización) con un fundido: la
// anterior queda debajo y la nueva aparece encima, las dos dentro del mismo lienzo.
function SceneImg({ src }: { src: string }) {
  const last = useRef(src)
  const prev = useRef<string | null>(null)
  if (src !== last.current) { prev.current = last.current; last.current = src }
  return (
    <>
      {prev.current && <img src={prev.current} alt="" className="absolute inset-0 w-full h-full object-cover" />}
      <img key={src} src={src} alt="" className="absolute inset-0 w-full h-full object-cover aparece" />
    </>
  )
}
import { metricsFor, targetFor, evalRange, fmtRange, STATUS_COLOR, needsAttention, overwaterGuard, wateringGuide, sceneState, ecHoy, TRICOMAS } from '../mentor'
import { useBackClose, whenHistorySettled } from '../useBackClose'
import Intro from './Intro'
import Journal from './Journal'
import Today from './Today'
import Measure from './Measure'
import HowTo from './HowTo'
import WaterRecipe from './WaterRecipe'
import CheckPot from './CheckPot'
import FinishGrow from './FinishGrow'
import EditGrow from './EditGrow'
import { riegoHowTo, abreSola, cerroSola } from '../howtos'
import Diagnostico from './Diagnostico'
import Premium from './Premium'
import TimelapseCamera from './TimelapseCamera'
import PhotoScrub from './PhotoScrub'
import { hasPhotoFrames } from '../timelapse'
import { weekPlan, type PlanKind } from '../plan'
import { sinPrisa } from '../hoy'

function Opcion({ label, valor, onClick }: { label: string; valor?: string; onClick: () => void }) {
  return <button onClick={onClick} className="opc">{label}{valor && <span className="text-[.86rem]" style={{ color: 'var(--faint)' }}>{valor}</span>}</button>
}

export default function TentView() {
  const c = useStore(selectActive)
  const guide = useStore((s) => s.guide)
  const events = useStore((s) => s.events)
  const pendingUndo = useStore((s) => s.pendingUndo)
  const { view, toast, setToast, setPreview, previewDay, water, wilt, harvest, runUndo, setView, goHome, startNew } = useStore(
    useShallow((s) => ({
      view: s.view,
      toast: s.toast,
      setToast: s.setToast,
      setPreview: s.setPreview,
      previewDay: s.previewDay,
      water: s.water,
      wilt: s.wilt,
      harvest: s.harvest,
      runUndo: s.runUndo,
      setView: s.setView,
      goHome: s.goHome,
      startNew: s.startNew,
    })),
  )
  const [intro, setIntro] = useState(() => useStore.getState().justCreated)
  useEffect(() => { if (intro) useStore.setState({ justCreated: false }) }, [])
  const [showJournal, setShowJournal] = useState(false)
  const [showToday, setShowToday] = useState(false)
  const [showLight, setShowLight] = useState(false)
  const [showDiag, setShowDiag] = useState(false)
  // Premium y la cámara gestionan su propio "atrás" (se abren también encima de otras hojas)
  const [showPremium, setShowPremium] = useState(false)
  const [premiumMotivo, setPremiumMotivo] = useState<'carpas' | undefined>(undefined)
  const openPremium = (motivo?: 'carpas') => { setPremiumMotivo(motivo); setShowPremium(true) }
  const [showCamera, setShowCamera] = useState(false)
  // "Mis fotos": la carpa muestra las fotos reales del usuario (su timelapse) en vez de la guía
  const [photoMode, setPhotoMode] = useState(false)
  const hasPhotos = useStore((s) => hasPhotoFrames(s.events))
  // plan gratis: una carpa en marcha (los cultivos de ejemplo no cuentan)
  const premium = useStore((s) => s.premium)
  const enMarcha = useStore((s) => s.grows.filter((g) => g.stage !== 'secando' && !g.grow.startsWith('Demo · ')).length)
  // la guía de riego: 'auto' = se abrió sola (el momento + abreSola); 'ver' = desde «Ver cómo» de la ficha
  const [wateringHow, setWateringHow] = useState<false | 'auto' | 'ver'>(false)
  const [showRecipe, setShowRecipe] = useState(false)
  // revisión de la maceta (o del depósito): tocar las plantas abre esto, no el riego directo
  const [showCheck, setShowCheck] = useState(false)
  // la revisión dijo "pesa poco" / "está seca": el riego que siga cuenta para aprender el ritmo
  const [dryOk, setDryOk] = useState(false)
  // primer riego a fondo (con drenaje): que levante la maceta bien mojada (para comparar después)
  const [wetTip, setWetTip] = useState(false)
  const markWetTip = useStore((s) => s.markWetTip)
  const [measureKey, setMeasureKey] = useState<MetricKey | null>(null)
  const [confirmHarvest, setConfirmHarvest] = useState(false)
  const [showFinish, setShowFinish] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  // «Más»: lo que se usa de vez en cuando (vista de arriba, luz, fotos, editar)
  const [showMore, setShowMore] = useState(false)
  // la tarea elegida en el inicio: Hoy se abre directo en su acción
  const [tarea, setTarea] = useState<PlanKind | undefined>(undefined)
  const sceneRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  function dayFromX(e: React.PointerEvent) {
    const r = trackRef.current!.getBoundingClientRect()
    return Math.max(0, Math.min(MAX_DAY, Math.round(((e.clientX - r.left) / r.width) * MAX_DAY)))
  }

  // el toast dura más cuando trae "Deshacer" (hay que darle tiempo al dedo)
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), pendingUndo ? 5200 : 2600); return () => clearTimeout(t) }, [toast, pendingUndo, setToast])

  const preview = previewDay !== null
  const videoRef = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = videoRef.current
    if (!v || !preview) return
    const d = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 10
    v.currentTime = Math.min(1, Math.max(0, previewDay! / TIMELAPSE_DAYS)) * d
  }, [preview, previewDay])
  const done = c.stage === 'secando'
  // Luz no entra en la capa de atrás: LightSheet tiene la suya (si entrara, esta quedaría encima
  // y el primer «atrás» no cerraría nada)
  const backOpen = showJournal || showToday || wateringHow !== false || showRecipe || showCheck || showFinish || showEdit || measureKey !== null || showDiag || showMore
  const overlayOpen = backOpen || showLight
  const anySheet = overlayOpen || showPremium || showCamera
  // sin fotos no hay modo fotos (p. ej. al borrar la última desde la bitácora)
  useEffect(() => { if (!hasPhotos && photoMode) setPhotoMode(false) }, [hasPhotos, photoMode])

  // gesto atrás del sistema: cierra la capa superior (una a la vez), nunca mata la app.
  // El booleano compuesto mantiene UNA entrada de historial mientras haya alguna abierta
  // (las transiciones how-to → ficha no la alternan → sin carreras de history).
  useBackClose(backOpen, () => {
    if (showMore) setShowMore(false)
    else if (showDiag) setShowDiag(false)
    else if (measureKey !== null) setMeasureKey(null)
    else if (showEdit) setShowEdit(false)
    else if (showFinish) setShowFinish(false)
    else if (showRecipe) setShowRecipe(false)
    else if (showCheck) setShowCheck(false)
    else if (wateringHow) closeWateringHow()
    else if (showToday) setShowToday(false)
    else if (showJournal) setShowJournal(false)
  })

  // el caption y los avisos dependen del reloj: un tick por minuto los mantiene honestos
  const [, setClock] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setClock((n) => n + 1), 60000)
    return () => clearInterval(t)
  }, [])

  // desde el aviso de "Mis cultivos": la carpa se abre con la revisión de la maceta ya abierta.
  // Cuando el historial se calma: su entrada de capa tiene que ir DESPUÉS de la de la pantalla
  // (y de cualquier atrás programático en vuelo), o el atrás se comería la que no toca.
  useEffect(() => {
    if (!useStore.getState().pendingCheck) return
    useStore.setState({ pendingCheck: false })
    if (!intro && c.stage !== 'secando') whenHistorySettled(() => setShowCheck(true))
  }, [])
  // desde el inicio, con una tarea elegida: la carpa se abre en su acción
  useEffect(() => {
    const t = useStore.getState().pendingTask
    if (!t) return
    useStore.setState({ pendingTask: null })
    if (intro || c.stage === 'secando' || t === 'tricomas') return
    whenHistorySettled(() => {
      if (t === 'riego' || t === 'abono' || t === 'deposito') setShowCheck(true)
      else if (t === 'solucion') setShowRecipe(true)
      else if (t === 'ph') setMeasureKey('ph')
      else if (t === 'foto') setShowCamera(true)
      else { setTarea(t); setShowToday(true) }
    })
  }, [])

  // la previsualización sale sola tras unos segundos sin tocar (no es un modo para quedarse);
  // lastTouch re-arma el timer cuando el dedo se suelta sin haber cambiado de día
  const [lastTouch, setLastTouch] = useState(0)
  useEffect(() => {
    if (previewDay === null) return
    const t = setTimeout(() => { if (!dragging.current) setPreview(null) }, 8000)
    return () => clearTimeout(t)
  }, [previewDay, lastTouch, setPreview])

  // la confirmación de cosecha actúa sobre el cultivo REAL: no debe sobrevivir a la preview
  useEffect(() => { if (preview) setConfirmHarvest(false) }, [preview])
  const effDay = preview ? previewDay! : c.day
  const effStage = preview ? previewStage(c, previewDay!) : c.stage
  // en la previsualización no hay hojas caídas: es la curva típica, no lo que anotaste
  const dc: Cultivo = preview
    ? { ...c, day: effDay, stage: effStage, droopTs: null }
    : c
  const scene: SceneState = preview ? 'dia' : sceneState(c)

  // riega (el ripple sale sobre las macetas) y, la primera vez que ya riega hasta que drene, le pide
  // que levante la maceta recién regada: así sabrá comparar cuánto pesa mojada y seca. Antes no: con
  // la subida del agua (poca agua, sin drenaje) la maceta no está empapada y ese peso engañaría.
  function doWater(opts: { toast?: string; force?: boolean; confirmed?: boolean } = {}) {
    if (sceneRef.current) {
      const r = sceneRef.current.getBoundingClientRect()
      const rp = document.createElement('div')
      rp.className = 'ripple'
      rp.style.left = r.width * 0.5 + 'px'
      rp.style.top = r.height * 0.72 + 'px'
      sceneRef.current.appendChild(rp)
      setTimeout(() => rp.remove(), 800)
    }
    const tip = !c.wetTipDone && c.substrate !== 'hidro' && (c.stage === 'veg' || c.stage === 'flor' || c.stage === 'cosecha') && wateringGuide(c)?.drain === true && (opts.force || !overwaterGuard(c))
    water(opts)
    if (tip) { markWetTip(); setWetTip(true) }
  }
  // "receta" de la etapa para el toast (avanzado riega directo pero ve los números). Los días sin
  // abono (tierra abonada, lavado) dice "solo agua" en vez de una EC que no toca buscar.
  function recipeText() {
    const w = wateringGuide(c)
    const ph = targetFor('ph', c.stage, c.substrate)
    const ec = ecHoy(c, guide)
    return [w ? w.amount : null, 'pH ' + fmtRange(ph, 1), ec.range ? 'EC ' + fmtRange(ec.range, 1) : ec.soloAgua ? 'solo agua' : null].filter(Boolean).join(' · ')
  }
  // tocar las plantas (o el aviso de Hoy): primero se revisa la maceta; el reloj no sabe si está
  // seca. mode 'solucion' (hidro): directo a la ficha de la solución nueva.
  function openCheck(mode?: 'solucion') {
    setDryOk(false)
    if (mode === 'solucion') { setShowRecipe(true); return }
    setShowCheck(true)
  }
  // la revisión dijo "pesa poco" (plántula: "está seca") → toca regar
  function onDry() {
    setShowCheck(false)
    setDryOk(true)
    if (guide === 'avanzado') {
      // guardarraíl activo → abrir la ficha (ahí vive el aviso y el "Regar igualmente":
      // si el sustrato está seco de verdad, siempre hay salida)
      if (overwaterGuard(c)) { setShowRecipe(true); return }
      // la receta viaja como toast de water(): así el Deshacer se arma sobre SU propio toast. Dice
      // que el riego quedó anotado (la respuesta lo anota en el acto): el Deshacer lo quita
      doWater({ toast: `Riego anotado · ${recipeText()}`, confirmed: true })
      return
    }
    // el momento de enseñar cómo regar: la primera vez que riega y, la del riego a fondo, cuando
    // la ficha pide drenaje. Si se abre sola lo decide abreSola (nivel, ya vista, una por sesión).
    // Si no, la ficha con la receta
    const how = riegoHowTo(c.stage, c.substrate)
    const seen = useStore.getState().howtoSeen
    if ((how.id === 'riegoPlantula' || !seen.riegoPlantula || wateringGuide(c)?.drain) && abreSola(how.id, guide, seen)) { setWateringHow('auto'); return }
    setShowRecipe(true)
  }
  // se abrió sola y la cierra antes del final: no vuelve a salir sola en esta sesión (el siguiente
  // «Está seca» va a la ficha) y, una sola vez, le decimos dónde volver a verla
  function closeWateringHow() {
    const s = useStore.getState()
    const id = riegoHowTo(c.stage, c.substrate).id
    if (wateringHow === 'auto' && !s.howtoSeen[id]) {
      cerroSola(id)
      if (!s.guiasAviso) { s.markGuiasAviso(); setToast('La tienes en Hoy › Guías') }
    }
    setWateringHow(false)
  }

  const onNew = () => (!premium && enMarcha >= 1 ? openPremium('carpas') : startNew())
  const isVeg = !preview && c.stage === 'veg'
  const plantable = !preview && !done && view === 'front' && effStage !== 'vacia'
  // etiquetas de la vista desde arriba: con una maceta, el nombre de la carpa; con varias, el nº
  const labels = cenitalLabels(c).map((pos, i, all) => ({ ...pos, text: all.length === 1 ? c.grow : `Planta ${i + 1}` }))
  const pct = Math.min(100, (effDay / MAX_DAY) * 100)

  const tiles = metricsFor(guide)
  const attention = !preview && needsAttention(c)
  // cuántas cosas quedan por hacer hoy (el número del botón Hoy)
  const pendientes = preview ? 0 : weekPlan(c, events, Date.now(), guide)[0].tasks.filter((t) => !t.done && !sinPrisa(t)).length
  const abrirLuz = () => { setShowMore(false); whenHistorySettled(() => setShowLight(true)) }
  const fmtVal = (v: number, dec: number) => (dec ? v.toFixed(dec) : Math.round(v).toString())

  return (
    <div className="absolute inset-0 select-none">
      {/* escena: la escena 3D reacciona a tus datos (luz, temperatura); en preview siempre "día" */}
      <div ref={sceneRef} className="absolute inset-0 overflow-hidden">
        {/* de frente, la foto sube: las macetas quedan por encima del panel, no detrás */}
        <div className={`absolute inset-0 escena-viva ${preview ? 'quieta' : ''}`} style={view === 'front' ? { top: -84, bottom: 84 } : undefined}>
          {/* la foto y lo que va encima comparten lienzo: de frente llena la pantalla; desde
              arriba cabe entera (con 3 macetas en fila, recortar cortaría las de los lados) */}
          {/* key: al cambiar de vista el lienzo nace de nuevo y la foto nueva se funde sin heredar
              la anterior con otro encaje (si no, la de frente saltaría de tamaño al pasar a arriba) */}
          <Lienzo key={view} fit={view === 'cenital' ? 'contain' : 'cover'}>
            <SceneImg src={frontImg(dc, view, scene)} />
            {/* timelapse: mientras arrastras la línea de tiempo, el vídeo va al día que señalas */}
            {HAS_TIMELAPSE && view === 'front' && (
              <video ref={videoRef} src={TIMELAPSE_URL} muted playsInline preload="auto"
                className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
                style={{ opacity: preview ? 1 : 0, pointerEvents: 'none' }} />
            )}
            {/* tinte por temperatura dentro de la abertura de la puerta (frío azul / calor rojo) */}
            <div className={`tinte ${carpaNueva(c) ? 'tinte-nueva' : ''} ${scene === 'calor' ? 'tinte-calor' : 'tinte-frio'}`}
              style={{ opacity: view === 'front' && (scene === 'frio' || scene === 'calor') ? 1 : 0 }} />
            {/* zona de riego: el interior de la carpa, de la copa más alta al platito. Abre la
                revisión de la maceta (o del depósito): el riego viene después, si hace falta */}
            {plantable && (
              <button aria-label={c.substrate === 'hidro' ? 'Revisar el depósito' : 'Revisar la maceta'} onClick={() => openCheck()} /* no en pointerdown: el click del mismo toque caía en el fondo de la hoja y la cerraba */
                className="absolute bg-transparent border-0 p-0 cursor-pointer"
                style={{ left: '20%', top: '40%', width: '60%', height: '57%' }} />
            )}
            {view === 'cenital' && labels.map((l, i) => (
              <div key={i} className="cenname" style={{ left: l.x, top: l.y }}>{l.text}</div>
            ))}
          </Lienzo>
          {/* vida en la carpa: vapor hacia el filtro, aspas del ventilador y halo de la LED */}
          {/* efectos apagados (2026-09-21): el halo y el vapor dibujados encima de las fotos
              reales les metían neblina; la foto ya trae su propio bloom de la LED */}
          <SceneFx active={false} fan={c.fan} exhaust={c.exhaust} light={c.light} state={scene} humidity={c.readings.hr ?? null} />
          {/* tu timelapse: la foto real del día que señalas (o la última, en el presente) */}
          {photoMode && view === 'front' && <PhotoScrub day={effDay} className="[--scrub-meta-bottom:252px]" />}
        </div>
        <div className="absolute top-0 left-0 right-0 h-28 pointer-events-none" style={{ background: 'linear-gradient(180deg,rgba(4,7,10,.7),transparent)' }} />
        <div className="absolute bottom-0 left-0 right-0 h-72 pointer-events-none" style={{ background: 'linear-gradient(0deg,#000 28%,rgba(0,0,0,.55) 60%,transparent)' }} />
      </div>

      {/* arriba: volver · día y etapa (ámbar al previsualizar, toca para volver a hoy) · Hoy */}
      <div className="absolute left-2 right-3.5 top-2.5 z-30 flex items-center justify-between">
        <button onClick={goHome} aria-label="Volver a mis cultivos" className="ibtn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <button onClick={() => preview && setPreview(null)} className="absolute left-1/2 -translate-x-1/2 h-11 flex items-baseline gap-2 whitespace-nowrap pt-3"
          style={{ background: 'none', border: 0, color: preview ? 'var(--warn)' : '#fff', textShadow: '0 1px 10px rgba(0,0,0,.7)' }}>
          <span className="display text-[1.02rem] font-semibold">Día {effDay}</span>
          <span className="text-[.86rem]" style={{ color: preview ? 'var(--warn)' : 'var(--muted)' }}>{stageLabel[effStage]}</span>
        </button>
        <button onClick={() => { setTarea(undefined); setShowToday(true) }} disabled={preview} className="hoybtn"
          aria-label={pendientes ? `Hoy: ${pendientes} por hacer` : 'Hoy'}>
          Hoy{pendientes > 0 && <span className="cuenta" style={attention ? { background: 'var(--warn)' } : undefined}>{pendientes}</span>}
        </button>
      </div>

      {/* línea de tiempo HORIZONTAL (arriba) = previsualización del ciclo */}
      {!done && (
        <div className="absolute left-4 right-4 top-[58px] z-20">
          <div ref={trackRef} className="relative h-6 flex items-center cursor-pointer touch-none"
            onPointerDown={(e) => { dragging.current = true; try { (e.target as HTMLElement).setPointerCapture(e.pointerId) } catch {}; if (!preview) preloadPreview(c); setPreview(dayFromX(e)) }}
            onPointerMove={(e) => { if (dragging.current) setPreview(dayFromX(e)) }}
            onPointerUp={() => { dragging.current = false; setLastTouch(Date.now()) }}
            onPointerCancel={() => { dragging.current = false; setLastTouch(Date.now()) }}
            onLostPointerCapture={() => { dragging.current = false; setLastTouch(Date.now()) }}>
            <div className="absolute left-0 right-0" style={{ top: 11, height: 1, background: 'rgba(255,255,255,.3)' }} />
            <div className="absolute left-0 right-0" style={{ top: 8, height: 7, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.35) 0 1px, transparent 1px 8.333%)' }} />
            <div className="absolute left-0" style={{ top: 11, width: `${pct}%`, height: 1, background: preview ? 'var(--warn)' : '#fff' }} />
            <div className="absolute" style={{ left: `calc(${pct}% - 1px)`, top: 3, width: 2, height: 17, background: preview ? 'var(--warn)' : '#fff' }} />
          </div>
        </div>
      )}

      {/* saliste del presente: pill explícita para volver (la única salida no puede ser secreta) */}
      {preview && !toast && (
        <button onClick={() => setPreview(null)}
          className="absolute left-1/2 -translate-x-1/2 top-[88px] z-30 glass rounded-[5px] h-9 px-4 flex items-center whitespace-nowrap text-[.78rem] font-medium leading-none"
          style={{ borderColor: 'var(--warn)', color: 'var(--warn)' }}>
          Día {effDay} · Volver a hoy
        </button>
      )}

      {/* toast (con "Deshacer" cuando la última acción se puede revertir) */}
      <div className={`absolute left-1/2 -translate-x-1/2 top-[92px] z-40 glass rounded-[5px] pl-4 text-[.78rem] font-semibold text-center flex items-center transition-all duration-300 ${toast ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3 pointer-events-none'} ${toast && pendingUndo ? 'pr-0' : 'pr-4 py-2'}`} style={{ maxWidth: '82%', width: 'max-content' }}>
        <span className={toast && pendingUndo ? 'py-2' : undefined}>{toast}</span>
        {toast && pendingUndo && (
          <button onClick={runUndo} className="ml-3 px-3 font-semibold self-stretch flex items-center"
            style={{ color: 'var(--water)', minHeight: 44, borderLeft: '1px solid rgba(255,255,255,.16)', background: 'none' }}>Deshacer</button>
        )}
      </div>

      {/* panel inferior: cosechar · estado · dock de vitales
          (pointer-events-none en el contenedor: sus zonas transparentes no deben
          robarle taps al hotspot de riego; cada hijo interactivo re-activa los suyos) */}
      {/* con la tarjeta de "levántala ahora" a la vista, el panel pasa por encima de la columna derecha */}
      <div className={`absolute left-4 right-4 bottom-4 ${wetTip && !preview && !anySheet ? 'z-40' : 'z-20'} flex flex-col gap-2 pointer-events-none`}>
        {!preview && (c.stage === 'cosecha' || done) && (
          confirmHarvest && c.stage === 'cosecha' ? (
            <div className="glass rounded-[5px] px-4 py-3 text-center self-center pointer-events-auto" style={{ maxWidth: 360 }}>
              <div className="display font-semibold text-[.9rem] mb-1">¿Cortamos ya?</div>
              <p className="text-[.8rem] mb-3 leading-snug" style={{ color: 'var(--muted)' }}>
                Mira los tricomas con lupa. {TRICOMAS} Al cosechar, el cultivo pasa a secado.
              </p>
              <div className="flex gap-2">
                <button onClick={() => setConfirmHarvest(false)} className="abtn ghost flex-1">Todavía no</button>
                <button onClick={() => { setConfirmHarvest(false); harvest() }} className="abtn flex-1">Sí, cosechar</button>
              </div>
            </div>
          ) : done && !c.finishedTs ? (
            // secando: el ciclo aún no cierra — Terminar es la acción principal
            <div className="flex gap-2 self-center pointer-events-auto">
              <button onClick={onNew} className="abtn ghost">Nuevo cultivo</button>
              <button onClick={() => setShowFinish(true)} className="abtn">Terminar cultivo</button>
            </div>
          ) : done ? (
            <button onClick={onNew} className="abtn self-center pointer-events-auto">Nuevo cultivo</button>
          ) : (
            <button onClick={() => setConfirmHarvest(true)} className="abtn self-center pointer-events-auto">Cosechar</button>
          )
        )}

        {/* primer riego a fondo: conocer el peso de la maceta bien mojada */}
        {wetTip && !preview && !anySheet && (
          <div className="glass rounded-[5px] px-4 py-3 self-center pointer-events-auto" style={{ maxWidth: 360 }}>
            <div className="display font-semibold text-[.9rem] mb-1">Así pesa mojada</div>
            <p className="text-[.8rem] mb-3 leading-snug" style={{ color: 'var(--muted)' }}>
              Ya riegas hasta que drene: levanta la maceta ahora para saber cuánto pesa bien mojada. Cuando la revises, notarás la diferencia.
            </p>
            <button onClick={() => setWetTip(false)} className="abtn w-full">Entendido</button>
          </div>
        )}

        {/* qué pasa ahora, en una línea (el texto vive en statusText) */}
        {!preview && (
          <div className="text-center text-[.86rem] font-medium pointer-events-none mb-1"
            style={{ color: '#fff', textShadow: '0 1px 8px rgba(0,0,0,.85)' }}>{statusText(c, view)}</div>
        )}

        {/* tus lecturas: el número, y en palabras si va bien (toca una para anotar la tuya) */}
        {!c.finishedTs && <div className="panel dock-row flex overflow-x-auto pointer-events-auto">
          {tiles.map((m) => {
            // la EC se juzga contra la de HOY (ecHoy): un día de solo agua (o con abono orgánico)
            // no tiene objetivo, pero la casilla sigue abierta para anotar lo que marca el medidor
            const hoy = m.key === 'ec' && !preview ? ecHoy(c, guide) : null
            const range = hoy ? hoy.range : targetFor(m.key, effStage, c.substrate)
            const noTarget = range === null && !hoy?.nota
            const reading = c.readings[m.key]
            const rDay = c.readingDays[m.key]
            // una lectura solo es "fresca" si se tomó en la etapa actual (el pH no depende de la etapa)
            const fresh = reading != null && (m.key === 'ph' || (rDay != null && stageAt(c, rDay) === effStage))
            const showReading = !preview && fresh && !noTarget
            const ev = showReading && range ? evalRange(m.key, reading!, range) : null
            const o = m.key === 'ph' || m.key === 'vpd' ? 'o' : 'a'
            const juicio = ev && range ? (ev.status === 'ok' ? 'En rango' : reading! < range.lo ? `Baj${o}` : `Alt${o}`) : null
            const sub = juicio ?? (showReading ? 'Anotada' : range ? `Meta ${fmtRange(range, m.dec)}` : hoy?.soloAgua ? 'Solo agua' : 'Sin meta')
            return (
              <button key={m.key} disabled={preview || noTarget} onClick={() => setMeasureKey(m.key)}
                className="tile flex-1 text-left" style={{ minWidth: tiles.length > 3 ? '30%' : 0, opacity: preview || noTarget ? 0.5 : 1 }}>
                <span className="block text-[.78rem]" style={{ color: 'var(--muted)' }}>{m.key === 'hr' ? 'Humedad' : m.label}</span>
                <span className="block display text-[1.35rem] font-semibold leading-none mt-1.5" style={{ color: showReading ? '#fff' : 'var(--faint)' }}>
                  {showReading ? fmtVal(reading!, m.dec) : '—'}
                </span>
                <span className="block text-[.76rem] mt-1.5 whitespace-nowrap" style={{ color: ev && ev.status !== 'ok' ? STATUS_COLOR[ev.status] : 'var(--muted)' }}>{sub}</span>
              </button>
            )
          })}
        </div>}

        {/* una acción a la vista y dos accesos. Blanca solo cuando de verdad toca revisar */}
        <div className="flex gap-2 pointer-events-auto">
          {view === 'cenital' ? (
            <button onClick={() => setView('front')} className="bar flex-1">Ver de frente</button>
          ) : !done ? (
            <button onClick={() => openCheck()} disabled={preview} className={`bar flex-1 ${attention ? 'on' : ''}`}>
              {c.substrate === 'hidro' ? 'Revisar el depósito' : 'Revisar la maceta'}
            </button>
          ) : (
            <button onClick={() => setShowJournal(true)} className="bar flex-1">Bitácora</button>
          )}
          {!(done && view === 'front') && (
            <button onClick={() => setShowJournal(true)} aria-label="Bitácora" className="bar bar-ico">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 4h11v16H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9.5 9H14M9.5 13H14" /></svg>
            </button>
          )}
          <button onClick={() => setShowMore(true)} aria-label="Más opciones" className="bar bar-ico">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="6" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="18" cy="12" r="1.5" /></svg>
          </button>
        </div>
      </div>

      {showMore && (
        <div className="absolute inset-0 z-50" onClick={() => setShowMore(false)}>
          <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,.6)' }} />
          <div role="dialog" aria-label="Más opciones" className="absolute left-0 right-0 bottom-0 glass rounded-t-3xl px-6 pt-3 pb-8" onClick={(e) => e.stopPropagation()} style={{ animation: 'sheetUp .28s ease-out' }}>
            <div className="mx-auto mb-2 h-1 w-10 rounded-full" style={{ background: 'var(--glass-bd)' }} />
            <Opcion label={view === 'cenital' ? 'Ver de frente' : 'Ver desde arriba'} onClick={() => { setShowMore(false); setView(view === 'cenital' ? 'front' : 'cenital') }} />
            {!done && <Opcion label="Tomar foto" onClick={() => { setShowMore(false); whenHistorySettled(() => setShowCamera(true)) }} />}
            {hasPhotos && view === 'front' && <Opcion label={photoMode ? 'Volver a la carpa' : 'Ver mis fotos'} onClick={() => { setShowMore(false); setPhotoMode(!photoMode) }} />}
            {!done && !preview && <Opcion label="Horario de luz" valor={c.light ? 'Encendida' : 'Apagada'} onClick={abrirLuz} />}
            {!done && <Opcion label="Editar cultivo" onClick={() => { setShowMore(false); setShowEdit(true) }} />}
            {/* prueba de hojas caídas: solo en desarrollo (en la app las anota el usuario al revisar) */}
            {import.meta.env.DEV && isVeg && c.substrate !== 'hidro' && <Opcion label="Caídas" valor="solo desarrollo" onClick={() => { setShowMore(false); wilt() }} />}
          </div>
        </div>
      )}

      {/* primer riego y "Ver cómo" de la ficha: en plántula, un vaso sin drenaje; después, a fondo */}
      {wateringHow && (
        <HowTo def={riegoHowTo(c.stage, c.substrate)} actionLabel="Ver cuánto regar"
          onAction={() => { setWateringHow(false); setShowRecipe(true) }}
          onClose={closeWateringHow} />
      )}
      {showCheck && (
        <CheckPot onDry={onDry}
          onSolution={() => { setShowCheck(false); setShowRecipe(true) }}
          onClose={() => setShowCheck(false)} />
      )}
      {showRecipe && (
        <WaterRecipe
          // solo el riego que viene de "pesa poco" (y no forzado) enseña el ritmo
          onConfirm={(force) => { setShowRecipe(false); doWater({ toast: guide === 'avanzado' ? `Riego anotado · ${recipeText()}` : undefined, force, confirmed: dryOk && !force }); setDryOk(false) }}
          onHow={() => { setShowRecipe(false); setWateringHow('ver') }}
          onClose={() => { setShowRecipe(false); setDryOk(false) }} />
      )}
      {showFinish && <FinishGrow onClose={() => setShowFinish(false)} />}
      {showEdit && <EditGrow onClose={() => setShowEdit(false)} />}
      {showJournal && <Journal onClose={() => setShowJournal(false)} />}
      {showToday && (
        <Today inicial={tarea} onClose={() => setShowToday(false)}
          onCheck={(mode) => { setShowToday(false); openCheck(mode) }}
          onLight={() => { setShowToday(false); setShowLight(true) }}
          onMeasure={(key) => { setShowToday(false); setMeasureKey(key) }}
          onPhoto={() => { setShowToday(false); setShowCamera(true) }}
          onRecipe={() => { setShowToday(false); setDryOk(false); setShowRecipe(true) }}
          onDiagnose={() => { setShowToday(false); setShowDiag(true) }} />
      )}
      {showDiag && <Diagnostico onClose={() => setShowDiag(false)} onPremium={() => openPremium()} />}
      {showCamera && <TimelapseCamera onClose={() => setShowCamera(false)} />}
      {showPremium && <Premium motivo={premiumMotivo} onClose={() => setShowPremium(false)}
        onPremium={premiumMotivo === 'carpas' ? () => whenHistorySettled(startNew) : undefined} />}
      {showLight && <LightSheet onClose={() => setShowLight(false)} />}
      {measureKey && <Measure metric={measureKey} onClose={() => setMeasureKey(null)} />}
      {intro && <Intro onDone={() => setIntro(false)} />}

      <style>{`
        .escena-viva{transform:none}
        .escena-viva.quieta{animation-play-state:paused}
        .tinte{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;transition:opacity .8s ease;clip-path:polygon(23.5% 9%,60% 8.5%,66% 9.5%,70% 12%,72.5% 16%,73.5% 20%,73.5% 80%,72.5% 84%,70% 87.5%,66% 90.5%,60% 91.5%,23.5% 91.5%)}
        .tinte-nueva{clip-path:polygon(12.5% 2.5%,62% 2.5%,70% 4%,77% 8%,82% 14%,84% 20%,84% 80%,81.5% 88%,76% 94%,69% 97.5%,60% 98.4%,12.5% 98.4%)}
        .tinte-frio{background:radial-gradient(ellipse at 50% 38%,rgba(150,195,255,.95),rgba(90,140,255,.85) 75%)}
        .tinte-calor{background:radial-gradient(ellipse at 50% 38%,rgba(255,170,110,.95),rgba(255,110,60,.85) 75%)}
        @keyframes respira{from{transform:scale(1)}to{transform:scale(1.012)}}
        .aparece{animation:aparece .7s ease-out both}
        @keyframes aparece{from{opacity:0}to{opacity:1}}
        @media (prefers-reduced-motion:reduce){.escena-viva,.aparece{animation:none}}
        .cenname{position:absolute;transform:translateX(-50%);background:rgba(0,0,0,.6);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.3);color:#fff;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:.6rem;letter-spacing:.14em;text-transform:uppercase;padding:.3rem .7rem;border-radius:5px;white-space:nowrap}
        .abtn{height:40px;padding:0 1.25rem;border-radius:5px;border:1px solid #fff;background:#fff;color:#000;font-family:'Sora',system-ui,sans-serif;font-weight:600;font-size:.85rem;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;cursor:pointer}
        .abtn.ghost{background:rgba(0,0,0,.5);backdrop-filter:blur(12px);border-color:rgba(255,255,255,.4);color:#fff;font-family:'Instrument Sans',system-ui,sans-serif;font-weight:500}
        .panel{background:rgba(8,9,11,.78);backdrop-filter:blur(18px);border-radius:5px}
        .tile{padding:13px 14px;background:none;border:0;border-left:1px solid rgba(255,255,255,.09);color:inherit;cursor:pointer}
        .tile:first-child{border-left:0}
        .tile:active{background:rgba(255,255,255,.06)}
        .bar{height:52px;border-radius:5px;border:0;background:rgba(8,9,11,.78);backdrop-filter:blur(18px);color:#fff;font-family:'Instrument Sans',system-ui,sans-serif;font-weight:600;font-size:.95rem;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .12s ease}
        .bar.on{background:#fff;color:#000}
        .bar:active{transform:scale(.985)}
        .bar:disabled{opacity:.45}
        .bar-ico{width:52px;flex:none}
        .ibtn{width:44px;height:44px;display:flex;align-items:center;justify-content:center;background:none;border:0;color:#fff;cursor:pointer;filter:drop-shadow(0 1px 6px rgba(0,0,0,.7))}
        .hoybtn{height:44px;padding:0 6px;display:flex;align-items:center;gap:7px;background:none;border:0;color:#fff;font-family:'Instrument Sans',system-ui,sans-serif;font-weight:600;font-size:.95rem;cursor:pointer;text-shadow:0 1px 10px rgba(0,0,0,.7)}
        .hoybtn:disabled{opacity:.4}
        .cuenta{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#fff;color:#000;font-size:.76rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;text-shadow:none}
        .opc{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:56px;background:none;border:0;border-bottom:1px solid rgba(255,255,255,.09);color:#fff;font-family:'Instrument Sans',system-ui,sans-serif;font-size:.98rem;font-weight:500;cursor:pointer;text-align:left}
        .opc:last-child{border-bottom:0}
        .opc:active{opacity:.6}
        @keyframes sheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        .dock-row{scrollbar-width:none;-ms-overflow-style:none;scroll-snap-type:x proximity}
        .dock-row::-webkit-scrollbar{display:none}
        .dock-row>button{scroll-snap-align:start}
      `}</style>
    </div>
  )
}

import { useState } from 'react'
import { useStore, selectActive } from '../store'
import { fmtHour, lightHoursFor, nextLightChange } from '../lib'
import { useBackClose } from '../useBackClose'
import { cortaLaNoche, NOCHE_CONFIRM, HORAS_FLOR_AVISO } from '../data/floracion'
import { PruebaFugas } from './Floracion'

const HORAS: { v: number | null; label: string }[] = [
  { v: null, label: 'Auto' }, { v: 12, label: '12 h' }, { v: 18, label: '18 h' }, { v: 20, label: '20 h' }, { v: 24, label: '24 h' },
]

// Horario de luz de la carpa: a qué hora enciende, cuántas horas, y si hay temporizador o
// controlador (entonces no avisamos). "Apagar/Encender ahora" es manual hasta el siguiente
// cambio programado; el horario sigue mandando después.
// Autoflorecientes: 18 h todo el ciclo (pueden subir a 20 h); el 12 h no se ofrece salvo que
// ya lo tengan guardado, y entonces se les explica por qué no conviene.
// Fotoperiódicas en floración (o cosecha): la noche de 12 h seguidas se protege. Solo «Auto» y
// 12 h (18, 20 y 24 h desaparecen salvo el que ya tengan guardado, marcado con su aviso),
// «Encender» en plena noche pide confirmación y la prueba de fugas está a mano. Una auto florece
// por edad: nada de esto le aplica.
export default function LightSheet({ onClose }: { onClose: () => void }) {
  const c = useStore(selectActive)
  const toggleLight = useStore((s) => s.toggleLight)
  const setLightSchedule = useStore((s) => s.setLightSchedule)
  const notifyEnabled = useStore((s) => s.notifyEnabled)
  const [on, setOn] = useState(c.lightOnHour)
  const [hours, setHours] = useState<number | null>(c.lightHours)
  const [ctrl, setCtrl] = useState(c.hasController)
  useBackClose(true, onClose)
  // «Encender» en plena noche de la floración: primero la confirmación (en la misma hoja)
  const [confirmNoche, setConfirmNoche] = useState(false)
  const [encendidaNoche, setEncendidaNoche] = useState(false)

  const isAuto = c.seedType === 'auto'
  const inFlower = c.stage === 'flor' || c.stage === 'cosecha'
  const auto = lightHoursFor({ ...c, lightHours: null }) // lo que da "Auto" ahora mismo
  const eff = hours ?? auto
  const opciones = HORAS.filter((h) => !(isAuto && h.v === 12 && c.lightHours !== 12)
    && !(!isAuto && inFlower && h.v != null && h.v > 12 && c.lightHours !== h.v))
  const autoTxt = isAuto
    ? 'Autofloreciente: 18 h de luz todo el ciclo, nunca 12 h. La opción «Auto» ya te da 18 h; 20 h también sirve.'
    : inFlower
      // 18, 20 y 24 h no se ofrecen (salvo el guardado, que lleva su aviso): se dice por qué
      ? `Auto: ahora 12 h, las que pide la floración.${c.lightHours == null || c.lightHours <= 12 ? ' En floración no te ofrecemos 18, 20 ni 24 h: con tantas horas de luz, la floración se frena.' : ''}`
      : 'Auto: ahora 18 h. Al marcar «Pasar a floración» vuelve a Auto y baja a 12 h.'
  // lo que no conviene: 12 h (o 24 h, sin descanso) en una auto; más de 12 h en una fotoperiódica ya en flor
  const aviso = isAuto && hours === 12
    ? 'Con 12 h una autofloreciente pierde luz y cosecha.'
    : isAuto && hours === 24
      ? '18–20 h es lo recomendado: 24 h no le da descanso y calienta más la carpa.'
    : !isAuto && inFlower && hours != null && hours > 12
      ? HORAS_FLOR_AVISO
    // en el vegetativo, 12 h la hace florecer sin anotarlo: la floración se marca en Hoy
    : !isAuto && !inFlower && hours === 12
      ? '12 h hace florecer: para pasar a floración usa «Pasar a floración» en Hoy.'
      : null
  const off = (on + eff) % 24
  const dirty = on !== c.lightOnHour || hours !== c.lightHours || ctrl !== c.hasController
  const next = new Date(nextLightChange(c))
  const nextTxt = `${String(next.getHours()).padStart(2, '0')}:${String(next.getMinutes()).padStart(2, '0')}`
  // encender de noche en floración corta su noche: se confirma (Apagar, nunca)
  function onToggle() {
    if (cortaLaNoche(c)) { setConfirmNoche(true); return }
    toggleLight()
  }

  return (
    <div className="absolute inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,.6)', backdropFilter: 'blur(2px)' }} />
      <div className="absolute left-0 right-0 bottom-0 glass rounded-t-3xl px-5 pt-3 pb-7 max-h-[92%] overflow-y-auto"
        onClick={(e) => e.stopPropagation()} style={{ animation: 'sheetUp .28s ease-out' }}>
        <div className="mx-auto mb-3 h-1 w-10 rounded-full" style={{ background: 'var(--glass-bd)' }} />
        <div className="label mb-1">Luz · {c.grow}</div>
        <h3 className="display font-semibold text-[1.2rem] mb-3">Horario de luz</h3>

        {/* si mientras tanto llegó la hora de encender (el horario ya la prendió), la pregunta sobra:
            «Encender igual» la apagaría */}
        {confirmNoche && cortaLaNoche(c) ? (
          <div className="px-3.5 py-3" style={{ borderRadius: 5, border: '1px solid var(--warn)', background: 'var(--warn-bg)' }}>
            <div className="text-[.9rem] font-bold leading-tight mb-1">{NOCHE_CONFIRM.titulo}</div>
            <p className="text-[.8rem] leading-snug mb-3" style={{ color: 'var(--muted)' }}>{NOCHE_CONFIRM.texto(nextTxt, c.plants === 1)}</p>
            <div className="flex gap-2">
              <button onClick={() => { setConfirmNoche(false); if (c.light) return; setEncendidaNoche(true); toggleLight({ nocheFlor: true }) }}
                className="lbtn-ghost flex-1" style={{ height: 48 }}>{NOCHE_CONFIRM.encender}</button>
              <button onClick={() => setConfirmNoche(false)} className="lbtn flex-1">{NOCHE_CONFIRM.esperar(nextTxt)}</button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 py-3" style={{ borderTop: '1px solid rgba(255,255,255,.12)', borderBottom: '1px solid rgba(255,255,255,.12)' }}>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-1.5 h-1.5 rounded-full flex-none" style={{ background: c.light ? 'var(--blue)' : 'var(--faint)' }} />
              <div className="min-w-0">
                <div className="text-[.9rem] font-medium">{c.light ? 'Encendida' : 'Apagada'} ahora</div>
                <div className="text-[.74rem]" style={{ color: 'var(--muted)' }}>{c.lightOverrideUntil ? `Manual · vuelve al horario a las ${nextTxt}` : `Según horario · cambia a las ${nextTxt}`}</div>
              </div>
            </div>
            <button onClick={onToggle} className="lbtn-ghost flex-none" style={{ minWidth: 96, height: 44 }}>{c.light ? 'Apagar' : 'Encender'}</button>
          </div>
        )}
        {/* el aviso de la hoja queda debajo: lo repetimos aquí */}
        {encendidaNoche && c.light && (
          <p className="text-[.76rem] mt-2" style={{ color: 'var(--warn)' }}>Anotado en la bitácora. En 1–2 semanas revisa si salen plátanos: te avisamos en el plan.</p>
        )}

        <div className="label mt-4 mb-2">Enciende a las</div>
        <div className="flex items-center gap-3">
          <input type="time" step={3600} value={`${String(on).padStart(2, '0')}:00`}
            onChange={(e) => { const h = parseInt(e.target.value.slice(0, 2), 10); if (!Number.isNaN(h)) setOn(h) }}
            className="linp" />
          <div className="mono text-[.82rem]" style={{ color: 'var(--muted)' }}>{fmtHour(on)} → {fmtHour(off)} · {eff} h</div>
        </div>

        <div className="label mt-4 mb-2">Horas de luz al día</div>
        <div className="flex gap-[7px]">
          {opciones.map((h) => (
            <button key={String(h.v)} onClick={() => setHours(h.v)} className={`lchip ${hours === h.v ? 'on' : ''}`}>{h.label}</button>
          ))}
        </div>
        <p className="text-[.76rem] mt-2" style={{ color: 'var(--muted)' }}>{autoTxt}</p>
        {aviso && <p className="text-[.76rem] mt-1" style={{ color: 'var(--warn)' }}>{aviso}</p>}

        <label className="flex items-center gap-3 mt-4 py-3 cursor-pointer" style={{ borderTop: '1px solid rgba(255,255,255,.12)', borderBottom: '1px solid rgba(255,255,255,.12)' }}>
          <input type="checkbox" checked={ctrl} onChange={(e) => setCtrl(e.target.checked)} style={{ width: 20, height: 20, margin: 0, accentColor: '#1F73B7' }} />
          <span className="text-[.86rem] font-medium flex-1">Tengo temporizador o controlador</span>
        </label>
        <p className="text-[.76rem] mt-2" style={{ color: 'var(--muted)' }}>
          {ctrl ? 'Con temporizador no te avisamos de la luz.' : 'Te avisamos al encender y al apagar mientras la app esté abierta o en segundo plano. Con la app cerrada el aviso no llega: lo más seguro es un temporizador.'}
        </p>
        {!ctrl && !notifyEnabled && (
          <p className="text-[.76rem] mt-1" style={{ color: 'var(--warn)' }}>Activa los avisos en Ajustes para recibirlos.</p>
        )}
        {/* fotoperiódica en floración: la oscuridad se revisa de día, desde dentro de la carpa */}
        {!isAuto && inFlower && <PruebaFugas className="mt-2" />}

        <div className="flex gap-2 mt-4">
          <button onClick={onClose} className="lbtn-ghost flex-1" style={{ height: 48 }}>{dirty ? 'Cancelar' : 'Cerrar'}</button>
          {dirty && <button onClick={() => { setLightSchedule({ lightOnHour: on, lightHours: hours, hasController: ctrl }); onClose() }} className="lbtn flex-1">Guardar horario</button>}
        </div>

        <style>{`
          @keyframes sheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
          .lbtn{border:none;border-radius:5px;font-weight:600;height:48px;font-family:'Instrument Sans',system-ui,sans-serif;font-size:.92rem;cursor:pointer;background:#fff;color:#000}
          .lbtn-ghost{border:1px solid rgba(255,255,255,.4);border-radius:5px;font-weight:600;height:40px;padding:0 .9rem;font-family:'Instrument Sans',system-ui,sans-serif;font-size:.84rem;cursor:pointer;background:transparent;color:var(--text)}
          .lchip{flex:1;min-height:44px;text-align:center;background:transparent;border:1px solid rgba(255,255,255,.18);border-radius:5px;padding:.55rem .2rem;cursor:pointer;color:var(--muted);font-weight:500;font-size:.82rem;font-family:'Instrument Sans',system-ui,sans-serif;white-space:nowrap}
          .lchip.on{border-color:#fff;color:#fff;background:rgba(255,255,255,.06)}
          .linp{background:transparent;border:1px solid rgba(255,255,255,.28);border-radius:5px;padding:.55rem .7rem;color:#fff;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:1rem;color-scheme:dark}
        `}</style>
      </div>
    </div>
  )
}

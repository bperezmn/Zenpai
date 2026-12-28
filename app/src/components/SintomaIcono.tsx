import { useId, type ReactNode } from 'react'

// Los dibujos de «¿Qué ves?»: un ícono de línea por síntoma, hecho en código (sin fotos).
// Todos comparten lienzo (32×32), trazo y reglas: lo sano va relleno suave, lo amarillo o
// dañado con puntitos, lo quemado relleno lleno y lo blanqueado solo en contorno. Monocromo:
// el color lo pone quien los usa (currentColor).

// un dedo de la hoja de cannabis apuntando arriba desde (0,0), 17 de largo
const DEDO = 'M0 0C-2.3-5-1.9-11.5 0-17C1.9-11.5 2.3-5 0 0Z'
const ANG = [-68, -34, 0, 34, 68]
const LARGO = [0.55, 0.8, 1, 0.8, 0.55]
// la punta de un dedo, con el borde irregular (quemada)
const PUNTA = 'M-1.35-11C-1-13.6-.55-15.4 0-17C.55-15.4 1-13.6 1.35-11L.7-11.9L0-11L-.7-11.9Z'
const SANA = { fill: 'currentColor', fillOpacity: 0.28 }
const TRAZO = 1.5

// hoja de cinco dedos con el rabito hacia abajo; extra: lo que va dentro de cada dedo (i = 0…4).
// El trazo se compensa con la escala de cada dedo: así pesa lo mismo que el resto del dibujo
function Hoja({ x, y, s = 1, relleno, extra }: { x: number; y: number; s?: number; relleno?: string; extra?: (i: number) => ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {ANG.map((a, i) => (
        <g key={i} transform={`rotate(${a}) scale(${LARGO[i]})`}>
          <path d={DEDO} strokeWidth={TRAZO / (s * LARGO[i])} {...(relleno ? { fill: relleno } : SANA)} />
          {extra?.(i)}
        </g>
      ))}
      <path d="M0 0v5" strokeWidth={TRAZO / s} />
    </g>
  )
}

// una hoja ancha de una pieza (venas, trips) y la maceta de siempre
const HOJA_ANCHA = 'M15 29C7.5 23 7 11 15 3c8 8 7.5 20 0 26z'
const Maceta = ({ x = 0, y = 0 }: { x?: number; y?: number }) => <path d={`M${7 + x} ${22 + y}h12l-1.4 7.5H${8.4 + x}z`} />
const gota = (x: number, y: number) => `M${x} ${y - 1.3}c.8 1 1.2 1.6 1.2 2.1a1.2 1.2 0 0 1-2.4 0c0-.5.4-1.1 1.2-2.1z`
// un ácaro: cuerpo redondo y ocho patas
const Acaro = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx="1.5" ry="1.2" fill="currentColor" stroke="none" />
    <path d="M-1.2-.8l-1.4-1.2M-1.5-.2l-1.7-.4M-1.5.4l-1.7.5M-1.1.9l-1.3 1.3M1.2-.8l1.4-1.2M1.5-.2l1.7-.4M1.5.4l1.7.5M1.1.9l1.3 1.3" strokeWidth=".8" />
  </g>
)
// una mosquita vista de lado: cuerpo, un ala hacia atrás y dos patitas
const Mosquita = ({ x, y, r = 0 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <ellipse rx="1.5" ry=".75" fill="currentColor" stroke="none" />
    <ellipse cx="-.6" cy="-1.3" rx="1.5" ry=".65" transform="rotate(-20 -.6 -1.3)" strokeWidth=".7" />
    <path d="M-.4.6l-.5 1.2M.6.6l.4 1.2" strokeWidth=".6" />
  </g>
)

// cada dibujo recibe los rellenos (puntitos, rayado) del <defs> de su propio svg
type Pat = { dots: string; fino: string; raya: string }
const DIBUJOS: Record<string, (p: Pat) => ReactNode> = {
  // una planta de tres pisos: arriba sana, abajo con puntitos y una hoja cayendo junto a la maceta
  'amarillas-desde-abajo': (p) => (
    <>
      <path d="M16 25V5" />
      <path d="M16 8.5c-1.6-1.9-4.2-2.2-6-1c1.4 1.8 4 2.2 6 1z" {...SANA} />
      <path d="M16 8.5c1.6-1.9 4.2-2.2 6-1c-1.4 1.8-4 2.2-6 1z" {...SANA} />
      <path d="M16 14c-2-2.4-5.3-2.8-7.6-1.3c1.8 2.3 5 2.8 7.6 1.3z" {...SANA} />
      <path d="M16 14c2-2.4 5.3-2.8 7.6-1.3c-1.8 2.3-5 2.8-7.6 1.3z" {...SANA} />
      <path d="M16 19.5c-2.2-2.6-5.8-3-8.3-1.4c2 2.5 5.5 3 8.3 1.4z" fill={p.dots} />
      <path d="M16 19.5c2.2-2.6 5.8-3 8.3-1.4c-2 2.5-5.5 3-8.3 1.4z" fill={p.dots} />
      <path d="M10.5 25h11l-1.3 5h-8.4z" />
      <path d="M23.8 29.2c1.2-1.8 3.3-2.3 5-1.6c-.9 1.7-3 2.3-5 1.6z" fill={p.dots} />
    </>
  ),
  // la punta de cada dedo, quemada
  'puntas-quemadas': () => <Hoja x={16} y={24} s={1.22} extra={() => <path d={PUNTA} fill="currentColor" stroke="none" />} />,
  // hojas colgando, gruesas, sobre una maceta con agua; la flecha dice que pesa
  'caidas-maceta-pesada': () => (
    <>
      <path d="M13 22V8.5" />
      <path d="M13 10.5C10.5 8.8 7.2 9.8 6.3 15.8C8.5 13.6 10.8 12 13 10.5z" {...SANA} />
      <path d="M13 10.5C15.5 8.8 18.8 9.8 19.7 15.8C17.5 13.6 15.2 12 13 10.5z" {...SANA} />
      <path d="M13 16C10.8 14.6 8 15.4 7.2 20.4C9.1 18.6 11.1 17.3 13 16z" {...SANA} />
      <path d="M13 16C15.2 14.6 18 15.4 18.8 20.4C16.9 18.6 14.9 17.3 13 16z" {...SANA} />
      <Maceta />
      <path d={`${gota(10.3, 25.6)}${gota(13, 26.4)}${gota(15.7, 25.6)}`} fill="currentColor" stroke="none" />
      <path d="M26 7v16M22.8 19.8L26 23l3.2-3.2" strokeWidth="2" />
    </>
  ),
  // hojas finas colgando como trapo sobre una maceta seca; la pluma dice que pesa poco
  'lacias-maceta-ligera': () => (
    <>
      <path d="M13 22V8.5" />
      <path d="M13 10.5l-4.4 1.5M13 10.5l4.4 1.5M13 15l-3.6 1.3M13 15l3.6 1.3" />
      <path d="M8.6 12c-1 1.6-1.2 4.2-.6 6.8c.9-2.4 1-5 .6-6.8zM17.4 12c1 1.6 1.2 4.2.6 6.8c-.9-2.4-1-5-.6-6.8zM9.4 16.3c-.8 1.3-1 3.2-.5 5.2c.7-1.9.8-3.8.5-5.2zM16.6 16.3c.8 1.3 1 3.2.5 5.2c-.7-1.9-.8-3.8-.5-5.2z" strokeWidth="1.2" />
      <Maceta />
      <path d="M21.5 15.5c1-5 4.2-9 8-10.5c-.2 4.5-3.2 8.8-8 10.5z" />
      <path d="M21.5 15.5l5.5-7.2" />
    </>
  ),
  // manchitas llenas en los dedos y una lupa
  'manchas-oxido': () => (
    <>
      <Hoja x={14} y={25} s={1.15} extra={(i) => (
        <g fill="currentColor" stroke="none">
          <circle cy={i === 2 ? -7 : -6.5} r={i % 4 === 0 ? 0.8 : 1} />
          {i > 0 && i < 4 && <circle cx=".3" cy="-11.5" r=".75" />}
        </g>
      )} />
      <circle cx="25.5" cy="25.5" r="2.8" />
      <path d="M27.5 27.5l2.4 2.4" strokeWidth="1.8" />
    </>
  ),
  // venas gruesas y el hueco entre ellas con puntitos; la flecha señala la punta
  'amarillo-nervaduras': (p) => (
    <>
      <path d={HOJA_ANCHA} fill={p.dots} />
      <path d="M15 28V6" strokeWidth="2" />
      <path d="M15 22l-4.2-3.4M15 22l4.2-3.4M15 16l-3.6-3M15 16l3.6-3M15 10.5l-2.3-2M15 10.5l2.3-2" strokeWidth="1.8" />
      <path d="M28 12.5L20.5 5M20.5 8.8V5h3.8" strokeWidth="1.8" />
    </>
  ),
  // la hoja doblada hacia arriba como un taco, bajo la lámpara y el calor
  'hojas-taco': () => (
    <>
      <path d="M7 3.5h18v3H7z" />
      <path d="M11 9.5c-.9 1 .9 2 0 3s.9 2 0 3M16 9.5c-.9 1 .9 2 0 3s.9 2 0 3M21 9.5c-.9 1 .9 2 0 3s.9 2 0 3" />
      <path d="M4 18c3 9 21 9 24 0c-4 4.2-20 4.2-24 0z" {...SANA} />
      <path d="M16 21.2v4.5" />
    </>
  ),
  // la punta bajo la lámpara, blanca (solo contorno); lo de abajo sigue verde
  'copa-blanqueada': () => (
    <>
      <path d="M6 3h20v3H6z" />
      <path d="M16 30V9" />
      <path d="M16 11.5c-.9-1.2-.9-2.6 0-3.8c.9 1.2.9 2.6 0 3.8z" />
      <path d="M16 13c-1.5-1.8-3.8-2.1-5.5-1c1.3 1.7 3.7 2.1 5.5 1z" />
      <path d="M16 13c1.5-1.8 3.8-2.1 5.5-1c-1.3 1.7-3.7 2.1-5.5 1z" />
      <path d="M16 19c-2-2.4-5.3-2.8-7.6-1.3c1.8 2.3 5 2.8 7.6 1.3z" {...SANA} />
      <path d="M16 19c2-2.4 5.3-2.8 7.6-1.3c-1.8 2.3-5 2.8-7.6 1.3z" {...SANA} />
      <path d="M16 25c-2.2-2.6-5.8-3-8.3-1.4c2 2.5 5.5 3 8.3 1.4z" {...SANA} />
      <path d="M16 25c2.2-2.6 5.8-3 8.3-1.4c-2 2.5-5.5 3-8.3 1.4z" {...SANA} />
    </>
  ),
  // un tallo con tres rabitos rayados y, al lado, un termómetro y la luna
  'moradas': (p) => (
    <>
      <path d="M12 30V3" />
      <path d="M12.7 21L5.2 16L3.8 18L11.3 23z" fill={p.raya} />
      <path d="M12.7 16.5L20.2 11.5L18.8 9.5L11.3 14.5z" fill={p.raya} />
      <path d="M12.7 8L6.7 4L5.3 6L11.3 10z" fill={p.raya} />
      <path d="M22.3 17V9.5a1.7 1.7 0 0 1 3.4 0V17a3.2 3.2 0 1 1-3.4 0z" />
      <path d="M24 19.6V13" />
      <circle cx="24" cy="19.8" r="1.2" fill="currentColor" stroke="none" />
      <path d="M28.6 23.2a3.2 3.2 0 1 0 2 5.6a2.7 2.7 0 0 1-2-5.6z" />
    </>
  ),
  // la hoja por debajo: puntitos, dos ácaros y telaraña entre dos puntas
  'arana-roja': () => (
    <>
      <Hoja x={13} y={26} s={1.05} extra={(i) => (
        <g fill="currentColor" stroke="none">
          <circle cy="-5.5" r=".55" />
          <circle cx=".4" cy="-9" r=".5" />
          {i === 2 && <circle cx="-.3" cy="-12.5" r=".5" />}
        </g>
      )} />
      <path d="M13 9.5L20.7 14.6M13.4 11.8l6 3.6M14.6 9.8l.6 4.2M16.8 11.2l-.9 3.3M18.7 12.5l-1.2 2.5" strokeWidth=".6" />
      <Acaro x={24.5} y={20} />
      <Acaro x={21.5} y={26.5} />
    </>
  ),
  // mosquitas sobre una maceta con una trampa amarilla clavada en la tierra
  'mosquitas-tierra': () => (
    <>
      <path d="M6.5 19h19l-1.8 10.5H8.3z" />
      <path d="M7.2 22h17.6" strokeWidth=".8" />
      <rect x="17.5" y="9" width="5.5" height="7" rx=".8" />
      <path d="M20.25 16v6" />
      <Mosquita x={8} y={9} r={-15} />
      <Mosquita x={12.5} y={4.5} r={10} />
      <Mosquita x={11} y={14} r={-5} />
    </>
  ),
  // rayas de trazo doble, puntitos negros y un bicho alargado
  'trips': () => (
    <>
      <path d={HOJA_ANCHA} {...SANA} />
      <path d="M15 28V6" />
      <path d="M10.3 11.2l.5 4M11.5 11l.5 4M17.6 14.6l-.4 4M18.8 14.8l-.4 4M11.2 19.5l.4 4M12.4 19.3l.4 4" strokeWidth=".9" />
      <g fill="currentColor" stroke="none">
        <circle cx="13" cy="12.6" r=".55" /><circle cx="16.4" cy="17.4" r=".55" /><circle cx="13.9" cy="21.6" r=".55" /><circle cx="19.6" cy="13" r=".5" />
      </g>
      <g transform="rotate(18 26 17)">
        <ellipse cx="26" cy="17" rx=".95" ry="3.8" fill="currentColor" stroke="none" />
        <path d="M25.6 13.4l-.9-1.9M26.4 13.4l.9-1.9M25.2 16l-1.6-.7M26.8 16l1.6-.7M25.2 18l-1.6.7M26.8 18l1.6.7" strokeWidth=".7" />
      </g>
    </>
  ),
  // cuatro manchas redondas de puntitos finos, como harina
  'oidio': (p) => (
    <>
      <Hoja x={16} y={26} s={1.3} />
      <g stroke="none" fill={p.fino} fillOpacity=".95">
        <circle cx="16" cy="11.2" r="2" />
        <circle cx="16" cy="18.4" r="1.8" />
        <circle cx="9.8" cy="16.9" r="1.7" />
        <circle cx="22.6" cy="23.1" r="1.4" />
      </g>
    </>
  ),
  // el cogollo abierto en dos: el centro gris con puntos, pelusa y una hojita caída
  'botrytis': (p) => (
    <>
      <path d="M15 4.5C9.5 7.5 8.5 20.5 14.5 27c1.1-7.2 1.2-15.2.5-22.5z" />
      <path d="M17.5 4.5c5.5 3 6.5 16 .5 22.5c-1.1-7.2-1.2-15.2-.5-22.5z" />
      <ellipse cx="13" cy="16" rx="1.8" ry="5.5" fill={p.dots} stroke="none" />
      <ellipse cx="19.5" cy="16" rx="1.8" ry="5.5" fill={p.dots} stroke="none" />
      <path d="M15.4 10c-1.2-.6-.6-1.8-1.8-2.4M17.2 12.5c1.2-.6.6-1.8 1.8-2.4M16.3 7.5c-.6-1 .4-1.6-.2-2.6" strokeWidth=".7" />
      <path d="M23 29.3c1.3-1.8 3.4-2.2 5.2-1.4c-.9 1.7-3.1 2.3-5.2 1.4z" fill={p.dots} />
    </>
  ),
  // un cogollo con pelitos rizados, dos plátanos y, al lado, una bolita colgando de su rabito
  'hermafrodita': () => (
    <>
      <path d="M12 29.5c-5.5-3-6.8-12.5-2.4-19.5L12 4.5l2.4 5.5c4.4 7 3.1 16.5-2.4 19.5z" {...SANA} />
      <path d="M8.8 13.5c-2-.6-2.5-2.9-.6-3.5M16.2 12c1.9-.9 2.6-3 .7-3.7M7.9 20c-2-.3-2.8-2.5-1-3.3M17.7 18.8c2-.5 2.7-2.6.9-3.4M12.6 7.4c-.6-1.9.6-3.3 2.2-3M10.3 26c-1.9.4-3-1.4-1.6-2.6" strokeWidth=".9" />
      <path d="M9.4 15.6c1.3 1.4 3.4 1.4 4.6-.3c-1.4.6-3.1.7-4.6.3zM11.4 21.8c1.3 1.4 3.4 1.4 4.6-.3c-1.4.6-3.1.7-4.6.3z" fill="currentColor" strokeWidth="1" />
      <path d="M30.5 7.5c-2.2.6-3.7 2.3-4.3 5.2v3" />
      <circle cx="26.2" cy="18.2" r="2" {...SANA} />
    </>
  ),
}

// «¿Qué ves?» en las listas de guías y en Hoy: una hoja con la lupa encima
export function IconoQueVes({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <Hoja x={12} y={25} s={1.05} />
      <circle cx="23" cy="21" r="4.2" />
      <path d="M26 24l3.3 3.3" strokeWidth="2" />
    </svg>
  )
}

export default function SintomaIcono({ id, size = 30 }: { id: string; size?: number }) {
  // ids propios por dibujo: cada svg lleva sus rellenos (sin «:» de useId, que rompe url(#…))
  const u = useId().replace(/:/g, '')
  const p: Pat = { dots: `url(#${u}d)`, fino: `url(#${u}f)`, raya: `url(#${u}r)` }
  const dibujo = DIBUJOS[id]
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <defs>
        <pattern id={`${u}d`} width="1.8" height="1.8" patternUnits="userSpaceOnUse">
          <circle cx=".9" cy=".9" r=".42" fill="currentColor" stroke="none" />
        </pattern>
        <pattern id={`${u}f`} width=".9" height=".9" patternUnits="userSpaceOnUse">
          <circle cx=".45" cy=".45" r=".4" fill="currentColor" stroke="none" />
        </pattern>
        <pattern id={`${u}r`} width="1.5" height="1.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M.75 0v1.5" stroke="currentColor" strokeWidth=".6" />
        </pattern>
      </defs>
      {dibujo ? dibujo(p) : <circle cx="16" cy="16" r="10" />}
    </svg>
  )
}

// ===== floración segura: machos, plátanos, la noche del 12/12 y el estirón =====
// Textos revisados contra las fuentes el 2026-09-29 (Punja & Holmes 2020, González-Vanegas 2023,
// Zhang 2021, Kusuma 2021, Meng & Runkle 2017, Alter 2024, y guías y foros de cultivadores). Lo
// que es consenso de cultivadores y no está probado se dice así («los cultivadores lo
// relacionan…»). Todo es gratis: es la seguridad de la cosecha.
// Los plátanos (flores macho en una hembra) viven en «¿Qué ves?» (data/sintomas.ts, hermafrodita).
import { autoDaysOf, flipDayOf, scheduledLight, type Cultivo, type Guide, type SeedSex } from '../lib'

// ---- la pregunta de la semilla (alta y Editar) ----
export const SEXO_PREGUNTA = '¿Feminizadas, regulares o no sé?'
export const SEXO_OPCIONES: { id: SeedSex; label: string }[] = [
  { id: 'fem', label: 'Feminizadas' },
  { id: 'regular', label: 'Regulares' },
  { id: 'nose', label: 'No sé' },
]
export const SEXO_AYUDA = 'Mira el paquete. Si dice Fem o Feminizadas, son feminizadas y casi todas salen hembra. Si dice Regular, son regulares. Si el paquete no lo dice, o si son semillas de bolsa o regaladas, elige «No sé».'
// qué cambia con cada respuesta. desdeSemilla: lo de germinar de más (con una planta que ya
// crece no aplica)
export function sexoEfecto(s: SeedSex, desdeSemilla: boolean): string {
  if (s === 'regular') {
    return 'Cerca de la mitad saldrán macho, y un solo macho puede llenar de semillas los cogollos de toda la carpa.'
      + (desdeSemilla ? ' Germina al menos el doble de las plantas que quieres: si quieres 2, germina 4 o 5.' : '')
      + ' Te avisamos cuándo mirar dónde nacen las ramas para sacar los machos a tiempo.'
      + (desdeSemilla ? ' Si no caben todas, tenlas en macetas chicas hasta saber cuáles son hembras.' : '')
  }
  if (s === 'nose') {
    return 'Te avisamos igual que con regulares, por si acaso.' + (desdeSemilla ? ' Si puedes, germina una o dos de más.' : '') + ' Si todas salen hembra, listo.'
  }
  return 'No hace falta buscar machos. La revisión de plátanos en floración sí aplica, porque es para todas.'
}
// cuántas semillas germinar para las plantas que caben (las opciones del alta)
export function semillasSugeridas(s: SeedSex, plantas: number): number[] {
  if (s === 'regular') return [plantas, plantas * 2, plantas * 2 + 1]
  if (s === 'nose') return [plantas, plantas + 1, plantas + 2]
  return [plantas]
}
export const MAX_SEMILLAS = 12

// ---- sexado: mirar los nudos (semillas regulares o «no sé») ----
export const necesitaSexado = (c: Pick<Cultivo, 'seedSex'>) => c.seedSex !== 'fem'
export const SEXADO = {
  titulo: 'Mira dónde nacen las ramas',
  cuandoFoto: 'Las primeras señales salen en los nudos entre la semana 3 y la 6 desde que germinó. Los machos suelen mostrarse antes y algunas hembras tardan hasta la semana 8. Desde el día 28 y hasta el final del vegetativo, mira los nudos cada 3–4 días. Cuando pases a 12/12, míralos cada 2–3 días hasta que todas muestren pelitos o bolitas: con la noche larga, casi siempre se ve en 1–2 semanas. Las bolitas de un macho pueden abrirse desde la semana 2 del 12/12, así que sácalo el mismo día que lo veas.',
  cuandoAuto: 'La mayoría de las autos que se venden son feminizadas. Las autos regulares existen, pero son raras. Si las tuyas lo son, las señales salen entre la semana 3 y la 5 desde que germinó (días 21–35). Desde el día 21, mira los nudos cada 2–3 días hasta que todas muestren pelitos o bolitas. En una auto el macho madura rápido: sácalo el mismo día que lo veas.',
  comoMirar: 'Busca el nudo, el punto donde una rama sale del tallo principal. Justo ahí, junto al arranque de la hoja, sale una cosita chica. Empieza por los nudos de arriba, cerca de la luz, porque ahí suelen salir primero. Usa la lupa o el zoom del celular, con la lámpara de la carpa encendida. En floración, nunca lo hagas de noche. No confundas las estípulas con una flor: son unos piquitos verdes y delgados que tienen todas las plantas, machos y hembras.',
  hembra: 'Pistilos: uno o dos pelitos blancos que salen de la punta de una lágrima verde, el cáliz. Si ves pelitos blancos, es hembra.',
  macho: 'Bolitas lisas que cuelgan de un rabito, sin ningún pelito. Con los días forman racimos, como uvitas. Si ves bolitas y ningún pelito, es macho.',
  dudas: 'Si no ves pelitos ni bolitas claras, espera 2–3 días y vuelve a mirar ese nudo y los de más arriba: los pelitos a veces tardan en salir de la lágrima. Compara con el dibujo. Una bolita sin pelitos que se vuelve racimo es macho. Si una planta tiene pelitos y también bolitas, trátala como macho: también puede soltar polvo.',
  siEsMacho: 'Sácalo de la carpa hoy mismo, antes de que se abran las bolitas. Antes de moverlo, cúbrelo con una bolsa de plástico grande y ciérrala en el tallo: así, si suelta polvo, queda adentro. Saca la maceta completa despacio, sin sacudirla ni rozar a las demás. Tíralo en la basura, mejor fuera de casa; no lo dejes en otro cuarto. Lávate las manos antes de volver a tocar a las hembras y, si ya soltaba polvo, cámbiate también la playera. Si ya viste polvo amarillento, sácalo igual: puede que salgan cogollos con semillas, pero la cosecha sigue. Al terminar, toca «Quité un macho».',
  dibujo: 'Hembra: una lágrima con dos pelitos blancos. Macho: bolitas colgando de un rabito, sin pelitos.',
}
// Días entre una mirada a los nudos y la siguiente, para el cultivo ya proyectado a ese día
// (null = fuera de la ventana). Las fuentes cuentan desde la germinación: machos a las 3–4
// semanas, hembras a las 4–6 (hasta 8). Fotoperiódica: del día 28 al final del vegetativo, cada
// 3–4 días (3); con el 12/12, sus primeros 21 días, cada 2–3 días (2). Auto: los días 21–35 de la
// curva típica, escalados a su ciclo, cada 2–3 días (2): en una auto el macho madura rápido.
export const SEXADO_DESDE_DIA = 28
type SexadoInput = Pick<Cultivo, 'seedSex' | 'seedType' | 'stage' | 'day' | 'flowerTs' | 'germTs' | 'flowerWeeks' | 'autoWeeks'>
export function intervaloSexado(c: SexadoInput): number | null {
  if (!necesitaSexado(c)) return null
  if (c.seedType === 'auto') {
    const k = autoDaysOf(c) / 75
    return c.stage !== 'cosecha' && c.day >= Math.round(21 * k) && c.day <= Math.round(35 * k) ? 2 : null
  }
  if (c.stage === 'veg') return c.day >= SEXADO_DESDE_DIA ? 3 : null
  if (c.stage === 'flor' && c.flowerTs) return c.day - flipDayOf(c) <= 21 ? 2 : null
  return null
}
// la ventana de 2–3 días: los machos pueden abrir pronto (12/12 o auto)
export const sexadoUrgente = (c: SexadoInput) => intervaloSexado(c) === 2

// ---- la noche de la floración (solo fotoperiódicas: una auto florece por edad, no por la noche) ----
export const NOCHE_12_12: string[] = [
  'Temporizador: 12 h de luz y 12 de oscuridad, siempre a la misma hora. Pon las horas de luz cuando estás despierto y en casa, así no tienes que abrir de noche.',
  'Carpa cerrada: los cierres hasta arriba y las mangas de los ductos bien amarradas.',
  'Prueba de fugas hoy: con la lámpara de la carpa apagada y el cuarto con luz, métete, cierra y espera 5 minutos a que tu vista se acostumbre. Tapa cada puntito de luz con cinta de aluminio.',
  'De noche no se abre: riega, revisa y toma fotos en las horas de luz.',
  'Si de verdad tienes que abrir de noche, que sea un vistazo corto con el cuarto a oscuras. Una lámpara verde tenue, apuntando al piso, es la que menos le afecta, pero la planta también la ve: úsala lo menos posible.',
]
export const SIN_TEMPORIZADOR = 'Sin temporizador, la floración depende de que te acuerdes dos veces al día.'
export const PRUEBA_FUGAS = {
  cuando: 'Hazla de día, al pasar a 12/12 y cada vez que muevas algo de la carpa.',
  pasos: [
    'Apaga la lámpara de la carpa y deja encendida la luz del cuarto, o abre las cortinas.',
    'Métete a la carpa y cierra el cierre. Si no cabes, mete la cabeza y los hombros y tapa la abertura con una cobija oscura.',
    'Espera 5 minutos sin mirar el celular: la vista tarda en acostumbrarse a la oscuridad.',
    'Recorre despacio con la vista los cierres, las costuras, las esquinas, las mangas de los ductos, el extractor y cualquier agujerito en la tela.',
    'Tapa cada puntito de luz con cinta de aluminio, la plateada de ductos; la cinta gris de tela no pega bien en la carpa. Tapa también los foquitos de los aparatos que estén dentro de la carpa.',
    'Repite hasta que no veas nada.',
  ],
}
// ¿encender ahora cortaría su noche? Una fotoperiódica en floración o en cosecha, con la luz
// apagada y dentro de la noche de su horario. No en el vegetativo, ni en las autos, ni al apagar
export function cortaLaNoche(c: Cultivo, now = new Date()): boolean {
  return c.seedType === 'foto' && (c.stage === 'flor' || c.stage === 'cosecha') && !c.light && !scheduledLight(c, now)
}
export const NOCHE_CONFIRM = {
  titulo: '¿Encender en plena noche?',
  texto: (hh: string, una: boolean) => `${una ? 'Tu planta está en floración y necesita' : 'Tus plantas están en floración y necesitan'} 12 h de oscuridad seguidas. Si enciendes ahora, cortas su noche. Una vez no suele ser grave, pero si se repite, la floración se atrasa o se frena, y los cultivadores lo relacionan con plátanos (flores macho) y semillas. Según tu horario, la luz se enciende a las ${hh}.`,
  esperar: (hh: string) => `Esperar a las ${hh}`,
  encender: 'Encender igual',
  aviso: 'Luz encendida · en 1–2 semanas revisa si salen plátanos',
  bitacora: 'Encendí la luz de noche en floración',
}
// en floración, una fotoperiódica solo tiene «Auto» (12 h) y 12 h: con 18, 20 o 24 h la floración
// se frena y la planta puede volver al vegetativo
export const HORAS_FLOR_AVISO = 'En floración necesita 12 h de oscuridad seguidas: vuelve a Auto.'

// ---- el estirón: semanas 1–3 de floración (fotoperiódicas y autos) ----
export const ESTIRON = {
  titulo: 'Sube la luz si la copa se acerca',
  cuanto: 'Al pasar a 12/12, la planta termina midiendo entre una vez y media y el doble de lo que medía. Casi todo ese crecimiento pasa en las semanas 1–3 de floración. Algunas variedades, sobre todo las más sativas, pueden llegar al triple. Después casi deja de crecer y engorda los cogollos.',
  cuantoAuto: 'Las autos también se estiran en sus primeras semanas de floración. Después casi dejan de crecer y engordan los cogollos.',
  detalle: 'Mide de la punta más alta a la lámpara y deja la distancia de floración del fabricante',
}
// las tareas del estirón que le tocan: por nivel (doblar puntas, desde medio), sustrato (hidro:
// el depósito) y si aún hay que mirar los nudos
export function tareasEstiron(c: Pick<Cultivo, 'substrate'>, guide: Guide, nudos: boolean): string[] {
  return [
    'Mide de la punta más alta a la lámpara y deja la distancia de floración del fabricante, que viene en la caja o en el manual. Si ya no sube más y tu lámpara tiene perilla, baja la potencia.',
    'Luz muy cerca: si las hojas de arriba se ponen blanqueadas o amarillas, o se doblan hacia arriba como taco, sube la luz o baja la potencia aunque la distancia parezca bien.',
    'Mide la altura una vez por semana y anótala con foto en la bitácora: así ves cuánto se estira tu variedad.',
    c.substrate === 'hidro' ? 'Revisa el depósito más seguido: durante el estirón toma más agua.' : 'Revisa la maceta más seguido: durante el estirón toma más agua.',
    ...(guide !== 'novato' ? ['Si una punta se adelanta, dóblala con cuidado y amárrala para emparejar la copa.'] : []),
    ...(nudos ? ['Sigue mirando los nudos cada 2–3 días hasta que todas muestren pelitos o bolitas.'] : []),
  ]
}

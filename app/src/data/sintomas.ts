// «¿Qué ves?»: lo que el novato ve raro en sus plantas (hojas, plagas, moho, flores), en
// palabras simples. Gratis y sin internet: es contenido de seguridad, no Premium.
// Cada síntoma dice qué suele ser, con qué se confunde, qué hacer hoy, qué no hacer y a qué
// parte de la app lleva. Texto verificado (2026-09-29) contra las fuentes de cada entrada:
// se puede acortar, pero no cambiar los datos. La foto con IA queda como segunda opinión.
import type { Guide, SeedType, Stage, Substrate } from '../lib'

export type GrupoSintoma = 'hojas' | 'plagas' | 'moho' | 'flores'
export type Urgencia = 'observa' | 'actua_hoy' | 'urgente'
// a dónde lleva cada botón (quien abre la hoja decide si puede abrirlo):
// maceta = revisar la maceta o el depósito; ph…ppfd = Medir; riego = la ficha de riego;
// luz = el horario de luz; foto = una foto para la bitácora
export type AccionSintoma = 'maceta' | 'ph' | 'ec' | 'temp' | 'hr' | 'ppfd' | 'riego' | 'luz' | 'foto'

// un paso de «Hoy». Con cultivo, los que llevan condición solo salen si le tocan:
// etapas (si su etapa es de las del síntoma), semilla o niveles
export type Paso = string | { t: string; etapas?: Stage[]; semilla?: SeedType; niveles?: Guide[] }

export interface Sintoma {
  id: string
  titulo: string
  grupo: GrupoSintoma
  resumen: string                 // una línea para la lista (la primera señal)
  senales: string
  causa: string                   // lo más probable
  confunde: string
  hoy: Paso[]
  noHagas: string[]
  urgencia: Urgencia
  acciones: AccionSintoma[]       // en el orden de «Hoy»
  etapas: Stage[]                 // cuándo suele salir
  sustratos?: Substrate[]         // dónde suele salir (sin esto, en los tres)
  sustrato: Partial<Record<Substrate | 'todos', string>>   // la nota de cada sustrato
  fuentes: string[]
}

export const GRUPOS: { id: GrupoSintoma; label: string }[] = [
  { id: 'hojas', label: 'Hojas' },
  { id: 'plagas', label: 'Plagas' },
  { id: 'moho', label: 'Moho' },
  { id: 'flores', label: 'Flores' },
]

export const URGENCIA: Record<Urgencia, string> = { observa: 'Observa', actua_hoy: 'Actúa hoy', urgente: 'Urgente' }

export const SINTOMAS: Sintoma[] = [
  {
    id: 'amarillas-desde-abajo',
    titulo: 'Hojas amarillas desde abajo',
    grupo: 'hojas',
    resumen: 'Las hojas de abajo se ponen verde claro y luego amarillas.',
    senales: 'Las hojas de abajo se ponen verde claro y luego amarillas. Algunas se caen solas. Las de arriba siguen verdes.',
    causa: 'Depende de cuándo pase. En las últimas 2–3 semanas de floración es normal: la planta gasta sus reservas en los cogollos. En plántula también es normal que se pongan amarillas y se caigan las dos hojitas redondas del principio. En otro momento suele ser hambre de nitrógeno: la tierra abonada se agotó (unas 3 semanas después del trasplante) o el abono se quedó corto. También lo causan el pH fuera de rango, que bloquea el abono aunque esté ahí, y el exceso de agua, que deja las raíces sin aire.',
    confunde: 'Con el exceso de agua: las hojas también se caen, pero la maceta pesa. Con el amarillo entre las nervaduras, donde las venas siguen verdes. Si el amarillo empieza arriba, en las hojas nuevas, no es esto: mira «Amarillo entre las nervaduras».',
    hoy: [
      'Revisa la maceta antes de regar. Si aún pesa, el problema es el agua, no la comida.',
      'Mide el pH del agua de riego: 6.2–7.0 en tierra, 5.5–6.2 en coco e hidro.',
      'Si la maceta pesa poco y el pH está en rango, abre la ficha de riego: te dice si hoy toca abono y con qué fuerza. La tierra abonada deja de alimentar unas 3 semanas después del trasplante.',
      'Toma una foto para la bitácora y compárala en 3 días. Fuera de las últimas semanas de floración, si el amarillo sube hacia las hojas de en medio, no es normal.',
    ],
    noHagas: [
      'No dobles el abono para que se ponga verde: le quemas las raíces.',
      'Al final de la floración no subas el abono: ese amarillo es normal.',
      'No arranques todas las hojas amarillas de golpe. Quita solo las que se sueltan solas.',
    ],
    urgencia: 'observa',
    acciones: ['maceta', 'ph', 'riego', 'foto'],
    etapas: ['plantula', 'veg', 'flor', 'cosecha'],
    sustrato: {
      tierra: 'Si ya venía abonada, alimenta sola unas 3 semanas y después hay que abonar.',
      coco: 'Sin abono en cada riego se queda sin comida muy rápido, así que no se riega con agua sola.',
      hidro: 'Revisa las raíces. Si están cafés, babosas y huelen mal, las hojas se ponen amarillas aunque la EC esté bien. Cambia la solución cada 7–10 días.',
    },
    fuentes: [
      'https://extension.usu.edu/planthealth/ipm/notes_ag/hemp-nutrient-deficiencies',
      'https://www.ontario.ca/files/2023-12/omafra-nutrient-deficiency-id-guide-for-hemp-en-2023-12-15_0.pdf',
      'https://doi.org/10.3390/app9204432',
      'https://extension.umd.edu/resource/overwatered-indoor-plants',
    ],
  },
  {
    id: 'puntas-quemadas',
    titulo: 'Puntas quemadas',
    grupo: 'hojas',
    resumen: 'La punta de las hojas se pone amarilla, luego café y se queda seca y tiesa.',
    senales: 'La punta de las hojas se pone amarilla, luego café y se queda seca y tiesa. Empieza con unos milímetros y puede avanzar por el borde.',
    causa: 'Casi siempre es abono de más. Las sales se juntan en la punta de la hoja y la queman. Pasa cuando subes la dosis de golpe, cuando abonas una tierra que ya venía abonada o cuando la maceta se seca mucho entre riegos. Un poco de quemado en las puntas al final de la floración no es grave.',
    confunde: 'Con el calor o una luz muy cerca: solo pasa arriba y las hojas se doblan como taco. Con la falta de potasio, que pone café todo el borde de la hoja. Con el pH fuera de rango.',
    hoy: [
      'Abre la ficha de riego y compara con lo que le diste. La fuerza de tu nivel es la mitad (novato), tres cuartos (medio) o completa (avanzado).',
      // la EC solo se anota en Medir desde el nivel medio
      { t: 'Si tienes medidor de EC, mide el agua con abono y anótala en Medir. Si pasa de 0.8 mS/cm en plántula, de 1.6 en vegetativo o de 2.0 en floración, lleva demasiado abono. Con abono orgánico la EC no sirve para esto.', niveles: ['medio', 'avanzado'] },
      'En tierra, el próximo riego (cuando la maceta pese poco) dale solo agua con el pH ajustado. Después vuelve a la fuerza de tu nivel.',
      'Toma una foto para la bitácora: lo importante es que las hojas nuevas salgan sanas.',
    ],
    noHagas: [
      'No subas el abono ni le agregues otro producto «para que se recupere».',
      'No cortes las puntas quemadas: ya no se ponen verdes y la hoja sigue trabajando.',
      'No la laves con litros y litros de agua: la maceta tarda días en secarse y las raíces se quedan sin aire.',
    ],
    urgencia: 'observa',
    acciones: ['riego', 'ec', 'ph', 'foto'],
    etapas: ['plantula', 'veg', 'flor'],
    sustrato: {
      tierra: 'Si venía abonada, no abones encima hasta unas 3 semanas después del trasplante.',
      coco: 'No riegues con agua sola. Baja la EC a la parte baja del rango y riega hasta que drene un 10–20 % por abajo, como en cada riego de coco, para lavar las sales.',
      hidro: 'Agrega agua sin abono al depósito hasta bajar la EC, y en la próxima solución usa menos abono.',
    },
    fuentes: [
      'https://www.umass.edu/agriculture-food-environment/greenhouse-floriculture/fact-sheets/soluble-salts-electrical-conductivity-ec-for-greenhouse-crops',
      'https://extension.usu.edu/planthealth/ipm/notes_ag/hemp-nutrient-deficiencies',
      'https://doi.org/10.3390/app9204432',
    ],
  },
  {
    id: 'caidas-maceta-pesada',
    titulo: 'Hojas caídas y la maceta pesa',
    grupo: 'hojas',
    resumen: 'Las hojas cuelgan hacia abajo pero se ven gruesas y firmes.',
    senales: 'Las hojas cuelgan hacia abajo pero se ven gruesas y firmes, a veces dobladas como garra. La tierra está húmeda y la maceta pesa al levantarla.',
    causa: 'Exceso de agua. Las raíces se quedan sin aire y dejan de trabajar, así que la planta parece tener sed. Es el error más común del principiante: vuelve a regar y la planta empeora.',
    confunde: 'Con la sed: ahí las hojas cuelgan flojas, como trapo, y la maceta pesa poco. La única forma de saberlo es revisar la maceta. También se confunde con el abono de más, que pone las hojas verde muy oscuro con las puntas en garra.',
    hoy: [
      'No riegues hoy. Levanta la maceta y compárala con el peso que tiene recién regada.',
      'Revisa que el agua salga por los agujeros y que la maceta no esté en un plato con agua.',
      'Deja la extracción encendida: con el aire en movimiento, la tierra se seca antes.',
      'Riega solo cuando la maceta pese poco. Te avisamos cuando toque revisarla.',
    ],
    noHagas: [
      'No riegues «por si acaso»: eso es justo lo que la ahoga.',
      'No abones para reanimarla: con las raíces sin aire, el abono quema.',
      'No la trasplantes hoy a una maceta más grande: más tierra mojada es peor.',
    ],
    urgencia: 'actua_hoy',
    acciones: ['maceta'],
    etapas: ['plantula', 'veg', 'flor', 'cosecha'],
    sustrato: {
      tierra: 'Plántula en una maceta grande: mete el dedo 2 cm a unos 3 cm del tallo. Si está húmeda, no riegues.',
      coco: 'Aguanta más agua sin ahogarse, pero no lo dejes encharcado. Plántula en una maceta grande: mete el dedo 2 cm a unos 3 cm del tallo. Si está húmeda, no riegues.',
      hidro: 'No hay maceta que levantar, así que mira las raíces. Blancas y firmes están sanas; cafés, babosas y con mal olor están podridas. Revisa que la bomba de aire burbujee y que el agua esté a 18–21 °C.',
    },
    fuentes: [
      'https://extension.umd.edu/resource/overwatered-indoor-plants',
      'https://yardandgarden.extension.iastate.edu/faq/why-my-houseplant-wilting',
      'https://extension.illinois.edu/container-gardens/watering',
      'https://doi.org/10.3389/fpls.2019.01120',
    ],
  },
  {
    id: 'lacias-maceta-ligera',
    titulo: 'Hojas lacias y la maceta ligera',
    grupo: 'hojas',
    resumen: 'Las hojas cuelgan flojas y delgadas, como trapo.',
    senales: 'Las hojas cuelgan flojas y delgadas, como trapo. La tierra de arriba está seca y se despega del borde. La maceta pesa poco.',
    causa: 'Sed: la planta se acabó el agua. Unas horas después de regar se recupera.',
    confunde: 'Con el exceso de agua: ahí la maceta pesa y la tierra está húmeda. Con el calor: si se caen solo en las horas más calurosas y en la noche se levantan, mide la temperatura.',
    hoy: [
      'Confírmalo revisando la maceta. Si pesa poco, riega hoy.',
      'Riega la cantidad de la ficha de riego, despacio y en círculo, con el pH ajustado. Si la tierra está muy seca, riega en dos veces con 10 minutos entre una y otra, para que el agua no se escurra por los lados.',
      'Vuelve a mirarla en 2–4 horas. Si levanta las hojas, era sed.',
      'Si pasa seguido, anótalo en la bitácora. Puede que la maceta sea chica para la planta o que haga mucho calor.',
    ],
    noHagas: [
      'No le des el doble de agua para compensar.',
      'Si la ficha de hoy lleva abono, no lo subas: dale la dosis de siempre.',
      'No dejes que llegue a este punto seguido: una planta con sed se defiende peor de la araña roja.',
    ],
    urgencia: 'actua_hoy',
    acciones: ['maceta', 'riego'],
    etapas: ['plantula', 'veg', 'flor', 'cosecha'],
    sustrato: {
      tierra: 'Plántula: mete el dedo 2 cm, no te guíes por el peso.',
      coco: 'No dejes que se seque del todo; en coco se riega más seguido y siempre con abono. Plántula: mete el dedo 2 cm, no te guíes por el peso.',
      hidro: 'Si las hojas se caen, revisa que no haya bajado el nivel del depósito y que la bomba de aire funcione.',
    },
    fuentes: [
      'https://yardandgarden.extension.iastate.edu/faq/why-my-houseplant-wilting',
      'https://extension.illinois.edu/container-gardens/watering',
      'https://ipm.ucanr.edu/PMG/PESTNOTES/pn7405.html',
    ],
  },
  {
    id: 'manchas-oxido',
    titulo: 'Manchas café u óxido',
    grupo: 'hojas',
    resumen: 'Puntos o manchas color óxido, de borde irregular, en las hojas de en medio o de abajo.',
    senales: 'Puntos o manchas color óxido, de borde irregular, en las hojas de en medio o de abajo. A veces con un halo amarillo. Pueden secarse y romperse.',
    causa: 'Suele ser que la raíz no está absorbiendo bien el calcio, el magnesio o el potasio. Casi nunca es que falten en el abono: los bloquea el pH fuera de rango, el coco sin Cal-Mag o el agua muy pura (de garrafón o de ósmosis). El exceso de agua también las causa, porque las raíces dañadas absorben mal el calcio.',
    confunde: 'Con la araña roja: puntitos claros, no cafés, con telaraña debajo. Con la quemadura por luz o calor, que sale solo arriba. Con un hongo de la hoja: manchas redondas con el centro claro, cuando el ambiente está muy húmedo.',
    hoy: [
      'Mide el pH del agua de riego y, si puedes, el del agua que sale por abajo: 6.2–7.0 en tierra, 5.5–6.2 en coco e hidro.',
      'Revisa la maceta antes de regar: si la tierra está siempre mojada, salen estas manchas.',
      'Si el pH está en rango y cultivas en coco con un abono que no es para coco (o riegas con agua de garrafón), agrega Cal-Mag (0.5–1 ml/L) antes que el resto.',
      'Voltea 3 hojas manchadas y mira por debajo con lupa o el zoom del celular, para descartar la araña roja.',
    ],
    noHagas: [
      'No agregues Cal-Mag y otro producto a la vez «por si acaso»: cambia una sola cosa.',
      'No arranques todas las hojas manchadas. Quita solo las que tengan más de la mitad seca.',
      'Las manchas viejas no se quitan: fíjate en las hojas nuevas.',
    ],
    urgencia: 'observa',
    acciones: ['ph', 'maceta', 'riego', 'foto'],
    etapas: ['veg', 'flor'],
    sustrato: {
      tierra: 'Casi nunca hace falta Cal-Mag, salvo que riegues con agua de garrafón o de ósmosis.',
      coco: 'Aquí salen más. El coco retiene el calcio y el magnesio y suelta potasio: con un abono que no es para coco, lleva Cal-Mag.',
      hidro: 'Mide el pH del depósito cada vez que lo rellenes.',
    },
    fuentes: [
      'https://extension.usu.edu/planthealth/ipm/notes_ag/hemp-nutrient-deficiencies',
      'https://www.ontario.ca/files/2023-12/omafra-nutrient-deficiency-id-guide-for-hemp-en-2023-12-15_0.pdf',
      'https://www.canna.com.au/articles/how-use-coco-coir-concept',
      'https://doi.org/10.3390/app9204432',
    ],
  },
  {
    id: 'amarillo-nervaduras',
    titulo: 'Amarillo entre las nervaduras',
    grupo: 'hojas',
    resumen: 'La hoja se pone amarilla pero las venas siguen verdes, como una red.',
    senales: 'La hoja se pone amarilla pero las venas siguen verdes, como una red. Fíjate dónde empieza: en las hojas nuevas de arriba o en las viejas de abajo.',
    causa: 'En las hojas nuevas de arriba suele faltar hierro, y casi siempre por el pH alto: el hierro está en la tierra pero la raíz no lo absorbe. En las hojas viejas de abajo suele faltar magnesio, por el pH bajo, el coco sin Cal-Mag o el agua muy pura.',
    confunde: 'Con la falta de nitrógeno: ahí toda la hoja se pone amarilla, venas incluidas, y empieza abajo. Con la copa blanqueada por la luz, que sale arriba pero solo bajo la lámpara y se ve blanca.',
    hoy: [
      'Fíjate dónde empieza: arriba, en las hojas nuevas, o abajo, en las viejas. Anótalo con una foto en la bitácora.',
      'Mide el pH del agua de riego y del agua que sale por abajo (en hidro, el del depósito). Si está alto, bájalo con gotas de «pH-» antes de regar. Si está bajo, súbelo con «pH+».',
      'Si el pH ya está en rango, el amarillo empieza abajo y riegas con agua de garrafón o cultivas en coco con un abono que no es para coco, agrega Cal-Mag (0.5–1 ml/L).',
      'En 5–7 días mira las hojas nuevas. Si salen verdes, se arregló. Las que ya están amarillas no se recuperan.',
    ],
    noHagas: [
      'No compres hierro o micronutrientes antes de medir el pH: casi siempre la causa es el pH.',
      'No cambies el pH de golpe. Ajústalo en el agua poco a poco y vuelve a medir.',
      'No cambies dos cosas a la vez: primero el pH, y luego espera una semana.',
    ],
    urgencia: 'observa',
    acciones: ['ph', 'foto'],
    etapas: ['plantula', 'veg', 'flor'],
    sustrato: {
      tierra: 'El pH alto (más de 7.0) es la causa típica del amarillo arriba. Con los meses, el agua de la llave muy dura lo va subiendo.',
      coco: 'El rango es 5.5–6.2; cuanto más sube de 6.2, peor absorbe el hierro la raíz. Con un abono que no es para coco, falta magnesio si no usas Cal-Mag.',
      hidro: 'El rango es 5.5–6.2; cuanto más sube de 6.2, peor absorbe el hierro la raíz. Las raíces frías o sin aire tampoco absorben hierro. Mantén el agua a 18–21 °C y la bomba de aire encendida.',
    },
    fuentes: [
      'https://extension.usu.edu/planthealth/ipm/notes_ag/hemp-nutrient-deficiencies',
      'https://www.ontario.ca/files/2023-12/omafra-nutrient-deficiency-id-guide-for-hemp-en-2023-12-15_0.pdf',
      'https://doi.org/10.3390/app9204432',
    ],
  },
  {
    id: 'hojas-taco',
    titulo: 'Hojas en forma de taco',
    grupo: 'hojas',
    resumen: 'Las hojas de arriba se doblan hacia arriba por el centro, como un taco.',
    senales: 'Las hojas de arriba se doblan hacia arriba por el centro, como un taco, o enroscan los bordes hacia arriba. Pasa sobre todo con la luz encendida y cerca de la lámpara.',
    causa: 'Calor o luz de más. La hoja se cierra para perder menos agua. Suele pasar por la lámpara muy cerca, la carpa caliente o el aire muy seco.',
    confunde: 'Con la garra: las puntas se doblan hacia abajo y la hoja se ve verde muy oscuro. Eso es exceso de agua o de abono. También con el ventilador directo, que dobla solo las hojas que le dan.',
    hoy: [
      'Con la luz encendida, mide la temperatura a la altura de las hojas de arriba. Debe estar en 22–28 °C en vegetativo y 20–26 °C en floración.',
      'Pon el dorso de la mano a la altura de la copa por 30 segundos. Si te molesta el calor, la lámpara está muy cerca. Con LED puede no sentirse calor y aun así sobrar luz: respeta la distancia que indica el fabricante o baja la potencia.',
      'Deja la extracción encendida y mide la humedad: 55–70 % en vegetativo y 40–55 % en floración.',
      'Si el cuarto se calienta de día, pasa en Luz el encendido a la noche, que es más fresca. En floración, cambia el horario una sola vez y sin acortar la noche.',
    ],
    noHagas: [
      'No riegues más porque las veas dobladas. Si la maceta aún pesa, no es sed.',
      'No pongas el ventilador pegado a la copa: mueve el aire de toda la carpa.',
      'No mojes las hojas para enfriarlas, y menos en floración.',
    ],
    urgencia: 'actua_hoy',
    acciones: ['temp', 'hr', 'luz'],
    etapas: ['veg', 'flor'],
    sustrato: {
      todos: 'Pasa igual en los tres sustratos.',
      hidro: 'El calor también calienta el depósito: el agua debe estar a 18–21 °C para que no se pudran las raíces.',
    },
    fuentes: [
      'https://extension.oregonstate.edu/catalog/em-9556-heat-wave-garden-how-identify-prevent-heat-stress-plants',
      'https://www.greenhousegrower.com/production/how-photobleaching-can-ruin-your-cannabis-crop/',
    ],
  },
  {
    id: 'copa-blanqueada',
    titulo: 'Copa blanqueada cerca de la lámpara',
    grupo: 'hojas',
    resumen: 'Las hojas y los cogollos más cercanos a la lámpara se ponen amarillo pálido o blancos.',
    senales: 'Las hojas y los cogollos más cercanos a la lámpara se ponen amarillo pálido o blancos. Lo de abajo sigue verde.',
    causa: 'Demasiada luz. La lámpara está muy cerca o muy fuerte y destruye el verde (la clorofila) de la punta. Pasa mucho en las primeras semanas de 12/12: la planta se estira hasta el doble y la copa llega a la luz. El calor lo empeora.',
    confunde: 'Con la falta de hierro: también es amarillo arriba, pero con las venas verdes y no solo bajo la lámpara. Con la falta de nitrógeno, que empieza abajo. En los cogollos maduros, no lo confundas con los pelitos blancos ni con la resina.',
    hoy: [
      'Sube la lámpara a la distancia que indica el fabricante o baja la potencia. Con LED la copa se blanquea aunque no se sienta calor.',
      'Si tienes medidor de luz, busca 700–900 µmol/m²/s en la copa en floración y 400–600 en vegetativo.',
      'Con la luz encendida, mide la temperatura en la copa: en floración, 20–26 °C.',
      'Toma una foto para la bitácora. Lo blanco ya no se pone verde: lo que importa es que no avance.',
    ],
    noHagas: [
      'No abones más: no es hambre.',
      'No cortes los cogollos blanqueados. Siguen siendo cosecha, aunque salen con menos sabor y menos potencia.',
      'No bajes la lámpara para darles más luz a las de abajo: se quema la copa.',
    ],
    urgencia: 'actua_hoy',
    acciones: ['ppfd', 'temp', 'foto'],
    etapas: ['veg', 'flor', 'cosecha'],
    sustrato: { todos: 'Pasa igual en los tres sustratos.' },
    fuentes: [
      'https://www.greenhousegrower.com/production/how-photobleaching-can-ruin-your-cannabis-crop/',
      'https://extension.oregonstate.edu/catalog/em-9556-heat-wave-garden-how-identify-prevent-heat-stress-plants',
    ],
  },
  {
    id: 'moradas',
    titulo: 'Hojas o tallos morados',
    grupo: 'hojas',
    resumen: 'Los tallos o el rabito de las hojas se ponen rojos o morados.',
    senales: 'Los tallos o el rabito de las hojas se ponen rojos o morados. A veces, en floración, se vuelven morados las hojas o los cogollos.',
    causa: 'Casi siempre es la genética o el frío de la noche. Muchas variedades se ponen moradas, sobre todo en floración, y las noches frías acentúan el color. La falta de fósforo es la causa menos probable. El morado es una reacción a muchos tipos de estrés y por sí solo no dice qué pasa. Piensa en el fósforo solo si además las hojas de abajo se ponen verde azulado oscuro, con manchas cafés o color bronce, y la planta crece lento.',
    confunde: 'Con la falta de fósforo: hojas de abajo verde azulado oscuro, con manchas cafés o bronce, y la planta crece lento. Si solo están morados los tallos y los rabitos y lo demás se ve sano, no es falta de nada.',
    hoy: [
      'Mira el resto de la planta. Si las hojas están verdes y crece bien, no hagas nada.',
      'Mide la temperatura justo antes de que se encienda la luz, que es la hora más fría. Si queda muy por debajo del rango de tu etapa, aleja la carpa de las ventanas y del piso frío.',
      'Mide el pH del agua de riego: el fósforo se bloquea con el pH fuera de rango y con la raíz fría.',
      'Toma una foto para la bitácora, para ver si avanza.',
    ],
    noHagas: [
      'No agregues abono de fósforo ni «booster» de floración por un tallo morado: puede quemar la planta y bloquear otros nutrientes.',
      'Si es la variedad, no te preocupes: el morado no es un problema.',
    ],
    urgencia: 'observa',
    acciones: ['temp', 'ph', 'foto'],
    etapas: ['plantula', 'veg', 'flor', 'cosecha'],
    sustrato: {
      tierra: 'Con el pH alto se bloquea más el fósforo.',
      coco: 'Casi nunca falta fósforo si abonas a la EC de la etapa.',
      hidro: 'Casi nunca falta fósforo si abonas a la EC de la etapa. El agua fría, por debajo de 18 °C, también frena la raíz.',
    },
    fuentes: [
      'https://www.ontario.ca/files/2023-12/omafra-nutrient-deficiency-id-guide-for-hemp-en-2023-12-15_0.pdf',
      'https://extension.usu.edu/planthealth/ipm/notes_ag/hemp-nutrient-deficiencies',
      'https://doi.org/10.3390/app9204432',
    ],
  },
  {
    id: 'arana-roja',
    titulo: 'Telarañas y puntitos (araña roja)',
    grupo: 'plagas',
    resumen: 'Muchos puntitos claros en las hojas, como pinchazos.',
    senales: 'Muchos puntitos claros en las hojas, como pinchazos. Debajo de la hoja hay puntitos que se mueven. Si avanza, aparecen telarañas finas en las puntas y entre las hojas, y las hojas se ponen color bronce.',
    causa: 'Ácaros (araña roja). Miden como medio milímetro: a simple vista son puntitos. Les gustan el calor y el aire seco, y atacan más a las plantas con sed. Con calor, una generación nace y crece en menos de una semana, así que en 1–2 semanas hay muchísimos.',
    confunde: 'Con los trips: rayas plateadas y puntitos negros, sin telaraña. Con las manchas de calcio: cafés, sin bichos. Para salir de dudas, sacude una hoja sobre un papel blanco: si caen puntitos que caminan, son ácaros.',
    hoy: [
      'Voltea 3 hojas de cada planta y mira por debajo con lupa o el zoom del celular. Haz también la prueba del papel blanco.',
      'Si los encuentras, separa esa planta de las demás si puedes. Quita las hojas más dañadas y mételas en una bolsa cerrada.',
      { t: 'En vegetativo, lava las hojas por arriba y por abajo con un atomizador de agua. Luego rocía jabón potásico o aceite de neem con la luz apagada, cada 3–4 días, 3 veces, porque los huevos nacen después. Pruébalo antes en 2–3 hojas. Mantén la humedad en la parte alta del rango, cerca de 70 %.', etapas: ['veg'] },
      { t: 'En floración no se rocía nada. Quita las hojas dañadas, mantén la humedad cerca de 55 %, sin pasarte, y considera soltar ácaros depredadores de una tienda de control biológico. Con la humedad baja de la floración funciona mejor Neoseiulus californicus que Phytoseiulus persimilis.', etapas: ['flor'] },
    ],
    noHagas: [
      'No uses insecticidas sistémicos (como el imidacloprid) ni acaricidas químicos (como la abamectina): se quedan en la planta y en la cosecha.',
      'En floración no rocíes nada: los cogollos guardan la humedad y se enmohecen.',
      'No metas a la carpa plantas o esquejes de fuera sin revisarlos antes.',
    ],
    urgencia: 'actua_hoy',
    acciones: ['temp', 'hr', 'foto'],
    etapas: ['veg', 'flor'],
    sustrato: { todos: 'Pasa igual en los tres sustratos. Riega a tiempo: una planta con sed se defiende peor.' },
    fuentes: [
      'https://ipm.ucanr.edu/PMG/PESTNOTES/pn7405.html',
      'https://extension.usu.edu/planthealth/ipm/notes_ag/hemp-spider-mites',
      'https://content.ces.ncsu.edu/twospotted-spider-mite-in-industrial-hemp',
      'https://agsci.colostate.edu/agbio/ipm-pests/twospotted-spider-mite/',
      'https://ipm-cahnr.media.uconn.edu/wp-content/uploads/sites/3216/2024/02/biologicalcontrolofspidermitesfinal.pdf',
    ],
  },
  {
    id: 'mosquitas-tierra',
    titulo: 'Mosquitas en la tierra',
    grupo: 'plagas',
    resumen: 'Mosquitas negras de 2–3 mm que caminan sobre la tierra y vuelan cuando riegas.',
    senales: 'Mosquitas negras de 2–3 mm que caminan sobre la tierra y vuelan cuando riegas. En la capa de arriba puede haber gusanitos blancos, casi transparentes, con la cabeza negra.',
    causa: 'Es la mosca del sustrato. Vive en la tierra siempre húmeda, así que casi siempre indica que se está regando de más. Las mosquitas adultas solo molestan, pero sus larvas comen raíces y pueden dañar a las plántulas.',
    confunde: 'Con los trips, que son alargados, vuelan poco y viven en las hojas, no en la tierra. Con las mosquitas de la fruta, que andan en la cocina y no en la maceta.',
    hoy: [
      'Revisa la maceta antes de regar. Deja que se sequen los 2–3 cm de arriba entre riego y riego.',
      'Pon trampas adhesivas amarillas a ras de la tierra, no por encima de las plantas.',
      'Si hay muchas, riega con Bti (Bacillus thuringiensis israelensis) disuelto en el agua, según la etiqueta. Solo mata a las larvas y no dura en la tierra, así que repite cada 5 días, 2–3 veces.',
      'Tira el agua que se junte en los platos de las macetas.',
    ],
    noHagas: [
      'No rocíes insecticida en las hojas: las larvas están en la tierra.',
      'No riegues más seguido para «lavar» la tierra: eso es justo lo que les gusta.',
      'No uses el Abate (temefos) de las campañas contra el dengue: no es Bti, es un insecticida químico.',
    ],
    urgencia: 'actua_hoy',
    acciones: ['maceta', 'riego'],
    etapas: ['plantula', 'veg', 'flor'],
    sustratos: ['tierra', 'coco'],
    sustrato: {
      coco: 'Se mantiene húmedo y no se deja secar del todo, así que aquí sirven más las trampas amarillas y el Bti que secar la tierra. Una capa de 1–2 cm de arena o perlita encima también ayuda.',
      hidro: 'Casi no salen. Si aparecen, busca algas o agua estancada y tapa la luz que llega al agua.',
    },
    fuentes: [
      'https://ipm.ucanr.edu/PMG/PESTNOTES/pn7448.html',
      'https://agsci.colostate.edu/agbio/ipm-pests/fungus-gnats',
      'https://extension.umd.edu/resource/overwatered-indoor-plants',
      'https://www.ssaver.gob.mx/citver/wp-content/uploads/sites/37/2025/04/Intoxicacion-por-Temefos-Abate-2025.pdf',
    ],
  },
  {
    id: 'trips',
    titulo: 'Rayas plateadas (trips)',
    grupo: 'plagas',
    resumen: 'Manchas o rayas plateadas y brillantes en la cara de arriba de las hojas.',
    senales: 'Manchas o rayas plateadas y brillantes en la cara de arriba de las hojas, con puntitos negros, que son su caca. De cerca se ven bichitos alargados de 1–2 mm que corren.',
    causa: 'Son trips. Raspan la hoja y le chupan el contenido, y la parte vacía se ve plateada. Llegan en plantas, flores o ropa que vienen de fuera, y pasan una etapa de su vida en la tierra.',
    confunde: 'Con la araña roja: puntitos claros sin brillo, telarañas y bichos redondos debajo de la hoja. Con la luz de más: la copa se pone blanca de forma pareja y no hay puntitos negros.',
    hoy: [
      'Sacude una rama sobre un papel blanco y mira con lupa o el zoom del celular.',
      'Cuelga trampas adhesivas azules o amarillas a la altura de la copa para ver cuántos hay.',
      'Quita las hojas más dañadas y las hojas caídas en la maceta, y mételas en una bolsa cerrada.',
      'En vegetativo, rocía jabón potásico o aceite de neem por arriba y por abajo de las hojas, con la luz apagada, cada 3–4 días, 3 veces. En floración no se rocía: usa trampas, quita hojas y considera ácaros depredadores para trips (Neoseiulus cucumeris o Amblyseius swirskii). Los de la araña roja no comen trips.',
    ],
    noHagas: [
      'No uses insecticidas sistémicos: se quedan en la cosecha.',
      'En floración no rocíes nada: los cogollos guardan la humedad y se enmohecen.',
      'No metas plantas ni flores de fuera al cuarto de cultivo.',
    ],
    urgencia: 'actua_hoy',
    acciones: ['foto'],
    etapas: ['veg', 'flor'],
    sustrato: {
      tierra: 'Pasan una etapa en la tierra, así que no dejes hojas caídas dentro de la maceta.',
      coco: 'Pasan una etapa en la tierra, así que no dejes hojas caídas dentro de la maceta.',
      hidro: 'El daño en las hojas es igual; revisa también la cestita.',
    },
    fuentes: [
      'https://ipm.ucanr.edu/PMG/PESTNOTES/pn7429.html',
      'https://ipm.cahnr.uconn.edu/ipm-biological-control-of-western-flower-thrips/',
    ],
  },
  {
    id: 'oidio',
    titulo: 'Polvo blanco (oídio)',
    grupo: 'moho',
    resumen: 'Manchitas redondas de polvo blanco, como harina, en la cara de arriba de las hojas.',
    senales: 'Manchitas redondas de polvo blanco, como harina, en la cara de arriba de las hojas. Al pasar el dedo se quitan, pero vuelven. Crecen hasta cubrir la hoja y pueden llegar a los cogollos.',
    causa: 'Es oídio, un hongo. Le gustan la humedad alta, el aire quieto y las hojas amontonadas. Se contagia rápido: cada 7–10 días suelta una nueva tanda de esporas.',
    confunde: 'Con la resina de los cogollos: bolitas brillantes que no se quitan con el dedo. Con el polvo o las manchas de agua dura, que son planas y no redondas. Con los restos de algún producto rociado.',
    hoy: [
      'Quita las hojas con polvo sin sacudirlas y mételas directo en una bolsa cerrada. Lávate las manos antes de tocar otra planta.',
      'Mide la humedad y bájala a la parte baja del rango: cerca de 55 % en vegetativo y de 45 % en floración. Deja la extracción encendida.',
      'Haz espacio para que las plantas no se toquen y el aire pase entre las hojas.',
      { t: 'Solo en vegetativo, rocía bicarbonato de potasio (no el de sodio de la cocina) o aceite de neem por arriba y por abajo de las hojas, con la luz apagada y según la etiqueta. Pruébalo antes en 2–3 hojas.', etapas: ['veg'] },
    ],
    noHagas: [
      'No rocíes nada sobre los cogollos. Si el polvo llegó a ellos, esos cogollos se desechan.',
      'No uses fungicidas sistémicos (como el miclobutanil): se quedan dentro de la planta.',
      'No limpies las hojas de una planta y luego de otra con el mismo trapo: llevas las esporas.',
    ],
    urgencia: 'actua_hoy',
    acciones: ['hr', 'foto'],
    etapas: ['veg', 'flor'],
    sustrato: {
      todos: 'Pasa igual en los tres sustratos.',
      hidro: 'El depósito destapado sube la humedad: tápalo.',
    },
    fuentes: [
      'https://extension.usu.edu/planthealth/ipm/notes_ag/hemp-powdery-mildew',
      'https://doi.org/10.3389/fpls.2019.01120',
      'https://hemp.ucdavis.edu/news/management-powdery-mildew-hemp-pacific-northwest',
    ],
  },
  {
    id: 'botrytis',
    titulo: 'Cogollo gris o café por dentro (botrytis)',
    grupo: 'moho',
    resumen: 'Una hojita del cogollo se pone amarilla o café, se seca y se desprende al tocarla.',
    senales: 'Una hojita del cogollo se pone amarilla o café, se seca y se desprende al tocarla. Si abres el cogollo con cuidado, por dentro está café, blando o con pelusa gris. A veces huele a humedad.',
    causa: 'Es botrytis, el moho gris. Sale en los cogollos gordos y apretados de las últimas semanas, donde se queda atrapada la humedad: humedad alta, aire quieto, noches frescas o agua sobre los cogollos. Avanza en días y no tiene cura: solo se corta.',
    confunde: 'Con las hojitas que se secan al final de la floración: se secan por fuera, pero el cogollo sigue firme y verde por dentro. Con los pelitos que se vuelven cafés o naranjas al madurar, que es normal.',
    hoy: [
      'Ponte cubrebocas. Mete el cogollo dañado en una bolsa y córtalo entero, con unos centímetros de tallo sano por debajo. Cierra la bolsa y limpia las tijeras con alcohol.',
      'Revisa por dentro todos los cogollos gordos de la carpa, abriéndolos un poco con los dedos limpios.',
      'Baja la humedad a 40–50 %. Deja la extracción encendida de día y de noche, y que el aire se mueva entre los cogollos.',
      'Si falta poco para la cosecha y vuelve a salir, revisa los tricomas: cortar unos días antes salva el resto.',
    ],
    noHagas: [
      'No rocíes nada sobre los cogollos, ni siquiera agua o remedios caseros.',
      'No guardes ni fumes nada con moho, aunque sea poquito.',
      'No sacudas la planta ni el cogollo dañado: sueltan esporas.',
      'No riegues de más: la maceta mojada sube la humedad de la carpa.',
    ],
    urgencia: 'urgente',
    acciones: ['hr', 'foto'],
    etapas: ['flor', 'cosecha', 'secando'],
    sustrato: {
      todos: 'Pasa igual en los tres sustratos. En el secado, a 55–62 %, tira cualquier cogollo que se ponga blando o con pelusa.',
      hidro: 'Tapa el depósito para no sumar humedad.',
    },
    fuentes: [
      'https://extension.usu.edu/planthealth/ipm/notes_ag/hemp-bud-rot',
      'https://doi.org/10.3389/fpls.2019.01120',
    ],
  },
  {
    id: 'hermafrodita',
    titulo: 'Plátanos o bolitas en una hembra',
    grupo: 'flores',
    resumen: 'Entre los pelitos del cogollo asoman «plátanos» chiquitos, amarillos o verde claro.',
    senales: 'Entre los pelitos blancos del cogollo asoman «plátanos» chiquitos, amarillos o verde claro, de 2–3 mm, solos o en grupitos. Míralos con lupa en la punta de los cogollos, separando un poco las hojitas. A veces también salen bolitas de macho en los nudos, y cuentan igual.',
    causa: 'Son flores macho que salen dentro de los cogollos de una hembra: la planta se volvió hermafrodita y su polvo puede dejar semillas en los cogollos. Pueden salir por la genética de la variedad o por estrés; la luz de noche y el calor fuerte son los sospechosos más comunes. Suelen verse desde la semana 4 de floración y pueden salir hasta la cosecha. Al final de la floración, algunas plantas sacan unos pocos aunque todo vaya bien: si ya está en su punto, cosecha.',
    confunde: 'Con los pelitos que se ponen naranjas o cafés al final: son normales, no son plátanos. Si la planta solo tiene bolitas con rabito y ningún pelito blanco, es un macho, no una hembra. Sácalo de la carpa hoy, antes de que se abran las bolitas.',
    hoy: [
      'Con la luz encendida, revisa cada cogollo de arriba abajo con lupa o el zoom del celular.',
      'Si son pocos, sácalos uno por uno con pinzas, sin sacudir la rama. Moja la punta de la pinza para que el polvo se pegue, y tíralos en una bolsa.',
      { t: 'Revisa la oscuridad: confirma el temporizador en Luz y haz otra vez la prueba de fugas, de día. Apaga la lámpara con la luz del cuarto encendida, métete o mete la cabeza en la carpa, cierra, espera 5 minutos a que se acostumbre la vista y tapa cada puntito de luz con cinta de aluminio. Luego vuelve a encender.', semilla: 'foto' },
      'Vuelve a mirar en 2–3 días, porque suelen salir más. Anótalo en la bitácora con foto.',
      'Si son muchos (salen en varios cogollos o siguen saliendo después de quitarlos): si faltan 2 semanas o menos para la cosecha, considera cosechar antes. Si falta más y tienes otras plantas, saca esa planta de la carpa con bolsa, igual que a un macho, para salvar a las demás. Si es tu única planta, sigue quitándolos cada 2–3 días: saldrán algunas semillas, pero la cosecha sigue.',
    ],
    noHagas: [
      'No abras la carpa durante la noche de la planta. Si la carpa tiene fugas, tampoco prendas la luz del cuarto.',
      'No rocíes agua en los cogollos para «matar el polen»: en floración nunca se rocía.',
      'No sacudas la planta al revisarla, porque esparces el polen.',
    ],
    urgencia: 'urgente',
    acciones: ['luz', 'foto'],
    etapas: ['flor', 'cosecha'],
    sustrato: { todos: 'Pasa igual en los tres sustratos.' },
    fuentes: [
      'https://doi.org/10.3389/fpls.2020.00718',
      'https://pmc.ncbi.nlm.nih.gov/articles/PMC7329997',
      'https://medicinalgenomics.com/hermaphrodite-cannabis-prevent-fertilization-maximize-yields',
    ],
  },
]

// lo que vale para todos los síntomas
export const REGLAS: string[] = [
  'Antes de todo, revisa la maceta: levántala, o en la plántula mete el dedo. En hidro, mira el depósito y las raíces. La mitad de los problemas de las hojas vienen del riego.',
  'Cambia una sola cosa a la vez y dale 3–7 días. Las hojas dañadas no se recuperan: fíjate en las que salen nuevas.',
  'Mide el pH antes de culpar al abono. Fuera de rango, la raíz no come aunque el abono esté ahí. En tierra, 6.2–7.0; en coco e hidro, 5.5–6.2.',
  'Si dudas, dale menos: menos agua y menos abono arreglan más problemas que dar de más.',
  'En las últimas 2–3 semanas de floración es normal que las hojas de abajo se pongan amarillas. No le subas al abono.',
  'En floración no rocíes nada, ni agua, ni neem, ni jabón: los cogollos guardan la humedad y se enmohecen. El jabón potásico, el neem y el bicarbonato de potasio van solo en vegetativo, con la luz apagada, y antes se prueban en 2–3 hojas.',
  'Separa la planta enferma antes de tratarla. Atiéndela al último, con las manos y las tijeras limpias.',
  'Usa solo jabón potásico, neem, bicarbonato de potasio, Bti y bichos benéficos. Nada de insecticidas ni fungicidas sistémicos o químicos del agroquímico (como el imidacloprid, la abamectina o el miclobutanil): se quedan en la planta y en la cosecha.',
  'Cada semana, mira debajo de 3 hojas. Desde la semana 3 de floración, busca plátanos. Desde la semana 5, revisa también dentro de los cogollos.',
  'No metas a la carpa plantas, esquejes ni flores de fuera sin revisarlos: casi todas las plagas llegan así.',
  'El día que lo notes, toma una foto para la bitácora. A los 3 días compárala y sabrás si mejora.',
  'Lo que tenga moho se desecha: córtalo y tíralo en una bolsa cerrada.',
  'Si es fotoperiódica, en floración protege la noche: usa temporizador, deja la carpa cerrada y tapa cualquier fuga de luz.',
]

// ¿le toca a este cultivo? Su etapa está entre las del síntoma y su sustrato entre donde suele salir
export function aplica(s: Sintoma, c: { stage: Stage; substrate: Substrate }): boolean {
  const stage = c.stage === 'germinacion' ? 'plantula' : c.stage
  return s.etapas.includes(stage) && (!s.sustratos || s.sustratos.includes(c.substrate))
}

// los pasos de «Hoy» que le tocan (con su índice original, que es la marca de la lista).
// Sin cultivo, todos. La condición de etapa solo filtra si su etapa es de las del síntoma
// (abierto por curiosidad en otra etapa, se ven los dos casos).
export function pasosDe(s: Sintoma, c: { stage: Stage; seedType: SeedType } | null, guide: Guide): { i: number; t: string }[] {
  const stage = c && (c.stage === 'germinacion' ? 'plantula' : c.stage)
  const enSuEtapa = !!stage && s.etapas.includes(stage)
  return s.hoy.flatMap((p, i) => {
    if (typeof p === 'string') return [{ i, t: p }]
    if (p.niveles && !p.niveles.includes(guide)) return []
    if (c && p.semilla && p.semilla !== c.seedType) return []
    if (enSuEtapa && p.etapas && !p.etapas.includes(stage!)) return []
    return [{ i, t: p.t }]
  })
}

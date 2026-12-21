// SEO/AEO content pages (branch seo, 2026-12-10): lens-option pages under /lentes-y-tratamientos, guides under
// /guias, the Niños page, shape landings and the copy blocks under the category grids. One list, rendered by
// src/components/GuidePage.tsx, ShapePage.tsx and CatalogPage.tsx. Copy rules: usted, "lentes", no long dashes,
// no medical promises, no invented numbers, SINPE Móvil or transferencia only, DELIVERY ("1 a 3 semanas"). Coatings (anti-rayones, UV) are optional paid
// extras, never "included"; every order comes with a bolsita de microfibra (no hard case, no separate cloth).
// Inline links use [texto](/ruta); FAQ answers stay plain text (they also go into FAQPage JSON-LD).
import { EXAM_DISCOUNT, FREE_SHIP } from "@/lib/site";
import { DELIVERY, type FaqItem } from "./content";

export interface GuideSection {
  id: string;
  h2: string;
  p?: string[];
  list?: string[];
  steps?: { h: string; p: string }[];
  table?: { caption: string; head: string[]; rows: string[][] };
  after?: string[];
}
export interface Guide {
  path: string;
  parent: { name: string; path: string };
  crumb: string;
  title: string;
  description: string;
  h1: string;
  /** Answer-first paragraph (40 to 60 words), the one answer engines quote. */
  answer: string;
  notice?: string;
  sections: GuideSection[];
  faq: FaqItem[];
  related: string[];
  howTo?: { name: string; totalTime: string; tools: string[]; stepsFrom: string };
  cta: { msg: string; label: string };
  updated: string;
}

const UPDATED = "2026-12-10";
const LENS_HUB = { name: "Lentes y tratamientos", path: "/lentes-y-tratamientos" };
const GUIDES_HUB = { name: "Guías", path: "/guias" };

export const GUIDES: Guide[] = [
  // ---------------------------------------------------------------- lens options
  {
    path: "/lentes-y-tratamientos/luz-azul",
    parent: LENS_HUB,
    crumb: "Filtro de luz azul",
    title: "Lentes con filtro de luz azul en Costa Rica | Lentes Pura Vida",
    description: "Qué hace el filtro de luz azul, para quién sirve y cómo pedirlo con su receta. Lentes para computadora y celular con envío a toda Costa Rica.",
    h1: "Lentes con filtro de luz azul para computadora y celular",
    answer: "El filtro de luz azul es un tratamiento que se agrega a sus lentes graduados para reducir parte de la luz azul de pantallas y luces LED. Muchas personas que pasan horas en la computadora o el celular sienten la vista menos cansada con él. En Lentes Pura Vida se pide como extra y se cotiza con su receta.",
    sections: [
      {
        id: "para-que-sirve",
        h2: "¿Para qué sirven los lentes de luz azul?",
        p: [
          "Las pantallas de computadoras, celulares y televisores emiten luz azul. El filtro refleja o absorbe una parte de esa luz antes de que llegue a sus ojos.",
          "Lo que cuentan quienes los usan: menos brillo en la pantalla y la vista menos cansada al final del día. Lo que no está demostrado: los estudios no han demostrado que el filtro proteja los ojos de enfermedades, así que no se lo prometemos.",
        ],
      },
      {
        id: "computadora",
        h2: "¿Lentes para computadora o lentes de luz azul?",
        p: [
          "En Costa Rica se les dice de las dos formas. Los lentes para computadora casi siempre son lentes graduados con filtro de luz azul y, muchas veces, [antirreflejo](/lentes-y-tratamientos/antirreflejo).",
          "Si pasa muchas horas frente a la pantalla, coméntelo en su examen de la vista: su optometrista u oftalmólogo le dice si le conviene una graduación pensada para esa distancia.",
        ],
      },
      {
        id: "para-quien",
        h2: "¿Quién los aprovecha más?",
        list: [
          "Quienes trabajan o estudian varias horas frente a la computadora.",
          "Quienes usan mucho el celular, sobre todo de noche.",
          "Estudiantes con clases o tareas en línea.",
          "Quienes ya van a pedir antirreflejo: los dos se combinan bien.",
        ],
      },
      {
        id: "como-pedir",
        h2: "¿Cómo se piden con su receta?",
        steps: [
          { h: "Escoja sus lentes", p: "Vea los modelos y agregue el que le guste al carrito." },
          { h: "Marque filtro de luz azul", p: "En las opciones del lente. Si quiere, súmele antirreflejo." },
          { h: "Mándenos su receta", p: "Escríbala al escoger sus lentes o mándela en foto por WhatsApp." },
          { h: "Reciba el total por WhatsApp", p: "Una persona le cotiza lentes, extras y envío en un solo precio." },
        ],
      },
    ],
    faq: [
      { id: "sin-aumento", q: "¿Hacen lentes de luz azul sin aumento?", a: "Nuestros lentes se hacen con receta. Si usted no usa graduación y quiere lentes con filtro de luz azul, escríbanos por WhatsApp y le decimos qué se puede hacer." },
      { id: "color", q: "¿El filtro de luz azul se nota en el lente?", a: "Algunos filtros dejan un reflejo azulado o un tono muy leve, sobre todo con ciertas luces. A la mayoría de las personas no les molesta." },
      { id: "combinar", q: "¿Se puede combinar con antirreflejo o fotocromáticos?", a: "Sí. Al escoger sus lentes puede pedir filtro de luz azul o fotocromáticos y agregarle antirreflejo. Si quiere luz azul y fotocromáticos juntos, díganos por WhatsApp. Le confirmamos la combinación en la cotización." },
      { id: "precio", q: "¿Cuánto cuesta el filtro de luz azul?", a: "Depende de su receta y del tipo de lente. Los extras no tienen un precio fijo en la página porque cada receta es distinta: una persona le manda el total por WhatsApp antes de cobrarle nada." },
    ],
    related: ["/lentes-y-tratamientos/antirreflejo", "/lentes-y-tratamientos/fotocromaticos", "/guias/como-leer-su-receta", "/guias/precio-de-lentes-graduados-en-costa-rica"],
    cta: { msg: "Hola, me interesan lentes con filtro de luz azul. ¿Me ayudan a cotizarlos?", label: "Cotizar con filtro de luz azul" },
    updated: UPDATED,
  },
  {
    path: "/lentes-y-tratamientos/fotocromaticos",
    parent: LENS_HUB,
    crumb: "Fotocromáticos",
    title: "Lentes fotocromáticos en Costa Rica | Lentes Pura Vida",
    description: "Lentes graduados que se oscurecen con el sol y se aclaran bajo techo. Cómo funcionan, cuándo convienen y en qué se diferencian de los polarizados.",
    h1: "Lentes fotocromáticos: los que se oscurecen con el sol",
    answer: "Los lentes fotocromáticos son lentes graduados que se oscurecen solos con la luz del sol y se vuelven a aclarar bajo techo. Le sirven como lentes de ver y de sol en un solo par. Un detalle: dentro del carro se oscurecen poco, porque el parabrisas bloquea la luz que los activa.",
    sections: [
      {
        id: "como-funcionan",
        h2: "¿Cómo funcionan los lentes que se oscurecen con el sol?",
        p: [
          "El lente reacciona a los rayos ultravioleta (UV) del sol. Afuera se oscurece en pocos minutos, y al entrar a una casa u oficina se aclara poco a poco. Por lo general tarda un poco más en aclararse que en oscurecerse.",
          "Qué tan oscuro se pone depende de cuánto sol haga: al mediodía en la playa se oscurece más que en una tarde nublada.",
        ],
      },
      {
        id: "para-quien",
        h2: "¿Para quién son buena idea?",
        list: [
          "Quienes entran y salen mucho durante el día y no quieren andar cambiando de lentes.",
          "Quienes caminan, esperan el bus o andan en moto con sol.",
          "Quienes quieren un solo par para todo.",
        ],
      },
      {
        id: "cuando-no",
        h2: "¿Cuándo no son la mejor opción?",
        list: [
          "Si maneja mucho de día: dentro del carro casi no se oscurecen. Para eso sirven más los [lentes de sol graduados](/lentes-y-tratamientos/lentes-de-sol-graduados).",
          "Si quiere lentes bien oscuros todo el tiempo, por ejemplo para la playa.",
          "Si le molesta que tarden un rato en aclararse al entrar.",
        ],
      },
      {
        id: "vs-polarizados",
        h2: "Fotocromáticos o polarizados: ¿cuál escoger?",
        table: {
          caption: "Diferencias entre lentes fotocromáticos y polarizados",
          head: ["", "Fotocromáticos", "Polarizados"],
          rows: [
            ["Bajo techo", "Claros, como lentes normales", "Oscuros: son lentes de sol"],
            ["Al sol", "Se oscurecen solos", "Siempre oscuros"],
            ["Dentro del carro", "Se oscurecen poco", "Funcionan bien"],
            ["Reflejo del agua y la carretera", "No lo quitan", "Lo reducen"],
            ["Un solo par para todo", "Sí", "No, son un par aparte"],
          ],
        },
        after: ["En el carrito no se pueden marcar los dos a la vez."],
      },
    ],
    faq: [
      { id: "uv", q: "¿Los fotocromáticos protegen de los rayos UV?", a: "La protección UV es un tratamiento opcional: la puede escoger al configurar sus lentes, sean fotocromáticos o no, y se suma a la cotización. Lo que agrega el fotocromático es que se oscurece con el sol." },
      { id: "tiempo", q: "¿Cuánto tardan en oscurecerse y en aclararse?", a: "Al sol se oscurecen en pocos minutos. Al entrar tardan un poco más en aclararse del todo. El tiempo exacto cambia con la cantidad de sol y la temperatura." },
      { id: "manejar", q: "¿Sirven para manejar?", a: "Dentro del carro se oscurecen poco, porque el parabrisas bloquea casi toda la luz UV. Si maneja mucho de día, le conviene más un par de lentes de sol graduados." },
      { id: "combinar", q: "¿Se pueden pedir con filtro de luz azul?", a: "Sí. En el carrito puede marcar fotocromáticos junto con filtro de luz azul y antirreflejo. Le confirmamos la combinación y el precio total por WhatsApp." },
    ],
    related: ["/lentes-y-tratamientos/lentes-de-sol-graduados", "/lentes-y-tratamientos/luz-azul", "/lentes-y-tratamientos/antirreflejo", "/guias/precio-de-lentes-graduados-en-costa-rica"],
    cta: { msg: "Hola, me interesan lentes fotocromáticos (que se oscurecen con el sol). ¿Me ayudan a cotizarlos?", label: "Cotizar fotocromáticos" },
    updated: UPDATED,
  },
  {
    path: "/lentes-y-tratamientos/antirreflejo",
    parent: LENS_HUB,
    crumb: "Antirreflejo",
    title: "Lentes con antirreflejo en Costa Rica | Lentes Pura Vida",
    description: "Para qué sirve el antirreflejo, si vale la pena para manejar de noche o usar la computadora y cómo cuidarlo. Se agrega a sus lentes con receta.",
    h1: "Lentes con antirreflejo: para qué sirven",
    answer: "El antirreflejo es una capa que quita los reflejos de la superficie del lente. Con él se ve más claro con luces de frente, como al manejar de noche o frente a la computadora, y en las fotos se le ven los ojos, no un brillo. En Lentes Pura Vida es un extra que se cotiza con su receta.",
    sections: [
      {
        id: "para-que-sirve",
        h2: "¿Para qué sirven los lentes antirreflejo?",
        list: [
          "Manejar de noche: menos destellos de los focos de otros carros y de las luces de la calle.",
          "Pantallas: menos reflejos de las luces del techo sobre el lente.",
          "Fotos y videollamadas: se le ven los ojos, no un reflejo blanco.",
          "Graduaciones altas: los lentes gruesos reflejan más, y el antirreflejo lo disimula.",
        ],
      },
      {
        id: "vale-la-pena",
        h2: "¿Vale la pena el antirreflejo?",
        p: [
          "Si usa los lentes todo el día, maneja de noche o trabaja con pantallas, la mayoría de las personas lo nota desde el primer día. Si solo usa lentes para leer un rato, puede vivir sin él.",
          "Al escoger sus lentes puede agregar antirreflejo a cada par.",
        ],
      },
      {
        id: "vs-luz-azul",
        h2: "¿Antirreflejo y filtro de luz azul son lo mismo?",
        p: ["No. El antirreflejo quita los reflejos de la superficie del lente. El [filtro de luz azul](/lentes-y-tratamientos/luz-azul) reduce parte de la luz azul de las pantallas. Son cosas distintas y se pueden pedir juntas."],
      },
      {
        id: "cuidado",
        h2: "Cómo cuidar un lente con antirreflejo",
        list: [
          "Límpielo con agua y un poco de jabón suave, y séquelo con la bolsita de microfibra que viene con sus lentes.",
          "No use alcohol, cloro, vinagre ni limpiavidrios.",
          "No lo limpie en seco con la camisa: el polvo y la arena rayan.",
          "No deje los lentes dentro del carro al sol: el calor fuerte puede dañar la capa.",
        ],
      },
    ],
    faq: [
      { id: "incluido", q: "¿El antirreflejo viene incluido?", a: "No. El antirreflejo es un tratamiento opcional, igual que el anti-rayones y la protección UV: lo marca al configurar sus lentes y se suma a la cotización." },
      { id: "noche", q: "¿El antirreflejo sirve para manejar de noche?", a: "Ayuda a ver con menos destellos de los focos y de las luces de la calle, por eso mucha gente lo pide para manejar de noche. No reemplaza una receta al día: si ve borroso de noche, hágase un examen de la vista." },
      { id: "combinar", q: "¿Se puede pedir con fotocromáticos o polarizados?", a: "Sí. El antirreflejo se puede combinar con filtro de luz azul, con fotocromáticos o con polarizados." },
    ],
    related: ["/lentes-y-tratamientos/luz-azul", "/lentes-y-tratamientos/alto-indice", "/lentes-y-tratamientos/fotocromaticos", "/guias/precio-de-lentes-graduados-en-costa-rica"],
    cta: { msg: "Hola, quiero lentes con antirreflejo. ¿Me ayudan a cotizarlos?", label: "Cotizar con antirreflejo" },
    updated: UPDATED,
  },
  {
    path: "/lentes-y-tratamientos/alto-indice",
    parent: LENS_HUB,
    crumb: "Alto índice",
    title: "Lentes de alto índice 1.67 y 1.74 | Lentes Pura Vida",
    description: "Qué son los lentes de alto índice 1.67 y 1.74, en qué se diferencian del policarbonato y cuándo valen la pena con una graduación alta.",
    h1: "Lentes de alto índice: más delgados para graduaciones altas",
    answer: "Los lentes de alto índice están hechos de un material que dobla más la luz, así que con la misma receta salen más delgados y livianos. Se usan sobre todo con graduaciones altas, cuando un lente normal saldría grueso. Los más comunes son 1.67 y 1.74: entre más alto el número, más delgado el lente.",
    sections: [
      {
        id: "que-significa",
        h2: "¿Qué significa 1.50, 1.59, 1.67 o 1.74?",
        p: ["Es el índice de refracción del material: qué tanto dobla la luz. Entre más alto, menos material se necesita para la misma graduación y más delgado sale el lente."],
        table: {
          caption: "Índices de lentes más comunes",
          head: ["Índice", "Material", "Para qué se usa"],
          rows: [
            ["1.50", "Plástico estándar", "Graduaciones bajas"],
            ["1.59", "Policarbonato", "Resiste golpes; común en niños y deporte"],
            ["1.67", "Alto índice", "Graduaciones medias y altas"],
            ["1.74", "Alto índice", "Las graduaciones más altas"],
          ],
        },
      },
      {
        id: "cuando-conviene",
        h2: "¿Cuándo vale la pena el alto índice?",
        p: [
          "Como referencia general, la diferencia se empieza a notar a partir de unas 3 o 4 dioptrías, que es el número de la esfera en su receta, con más (+) o con menos (-). El 1.74 se piensa para recetas muy altas. Con graduaciones bajas casi no hay diferencia y no vale la pena pagarla.",
          "El tamaño de los lentes también cuenta: un modelo más pequeño y de aro completo deja los bordes más delgados.",
        ],
      },
      {
        id: "vs-policarbonato",
        h2: "¿Alto índice o policarbonato: cuál es mejor?",
        p: ["Depende de lo que busca. El policarbonato resiste mejor los golpes y es más delgado que el plástico estándar, por eso se usa en niños y deporte. El alto índice 1.67 o 1.74 sale todavía más delgado, ideal para graduaciones altas. Para la mayoría de recetas bajas, ninguno de los dos hace falta."],
      },
      {
        id: "lo-necesito",
        h2: "¿Cómo saber si usted lo necesita?",
        p: ["Mándenos su receta. Si su graduación es alta, se lo recomendamos en la cotización; si no lo necesita, también se lo decimos, para que no pague de más. Si quiere entender los números, vea [cómo leer su receta](/guias/como-leer-su-receta)."],
      },
    ],
    faq: [
      { id: "rayan", q: "¿Los lentes de alto índice se rayan más?", a: "Se cuidan como cualquier lente. Si le preocupa, puede agregar el tratamiento anti-rayones al configurar sus lentes; es un extra opcional que se suma a la cotización. Límpielos con la bolsita de microfibra que viene con su pedido." },
      { id: "astigmatismo", q: "¿El alto índice sirve si tengo astigmatismo?", a: "Sí. Se hace con su receta completa, incluidos el cilindro y el eje del astigmatismo." },
      { id: "modelo", q: "¿Qué lentes me conviene escoger si mi graduación es alta?", a: "Modelos de aro completo y de tamaño mediano o pequeño esconden mejor el borde del lente. Si nos manda su receta, le recomendamos modelos." },
      { id: "precio", q: "¿Cuánto cuesta el alto índice?", a: "Depende de su receta y del índice, 1.67 o 1.74. Se lo cotizamos por WhatsApp junto con el resto del pedido, antes de cobrarle." },
    ],
    related: ["/guias/como-leer-su-receta", "/lentes-y-tratamientos/antirreflejo", "/guias/materiales", "/lentes/ninos"],
    cta: { msg: "Hola, tengo graduación alta y quiero saber si me conviene el alto índice.", label: "Preguntar por alto índice" },
    updated: UPDATED,
  },
  {
    path: "/lentes-y-tratamientos/lentes-de-sol-graduados",
    parent: LENS_HUB,
    crumb: "Lentes de sol graduados",
    title: "Lentes de sol graduados en Costa Rica | Lentes Pura Vida",
    description: "Lentes de sol con su graduación, polarizados: quitan el brillo del agua y de la carretera. Para manejar, la playa y el día a día. Envío a toda Costa Rica.",
    h1: "Lentes de sol graduados, polarizados con su receta",
    answer: "Sí, puede tener lentes de sol con su graduación. En Lentes Pura Vida los pedimos polarizados: oscuros, con su receta exacta, y quitan el brillo del agua y de la carretera. Sirven para manejar, ir a la playa y andar al sol sin tener que escoger entre ver bien o andar cómodo.",
    sections: [
      {
        id: "polarizados",
        h2: "¿Qué son los lentes polarizados?",
        p: ["Tienen un filtro que bloquea el reflejo que rebota del agua, del pavimento mojado o del capó del carro. Por eso se ve con más contraste y menos encandilamiento que con un lente oscuro común."],
      },
      {
        id: "para-que",
        h2: "¿Para qué sirven los lentes de sol graduados?",
        list: [
          "Manejar de día, sobre todo con el sol de frente o en carretera.",
          "La playa, el río y la pesca: quitan el reflejo del agua.",
          "Caminar, andar en bici o en moto.",
          "Para quien hoy se pone lentes de sol encima de los de ver, o se los cambia todo el día.",
        ],
      },
      {
        id: "vs-fotocromaticos",
        h2: "¿Polarizados o fotocromáticos?",
        p: ["Los polarizados son siempre oscuros: son un par de sol. Los [fotocromáticos](/lentes-y-tratamientos/fotocromaticos) son claros bajo techo y se oscurecen al sol, pero dentro del carro casi no cambian. Si maneja mucho, el polarizado funciona mejor. En el carrito no se marcan los dos juntos."],
      },
      {
        id: "que-modelo",
        h2: "¿Qué modelo escoger para sol?",
        p: ["Los modelos de plástico de buen tamaño y aro completo cubren más y se ven bien como lentes de sol, por ejemplo los [rectangulares](/lentes/forma/rectangulares) o los [cuadrados](/lentes/forma/cuadrados). Muchas personas piden un par de ver y otro de sol en el mismo pedido."],
      },
    ],
    faq: [
      { id: "progresivos", q: "¿Se pueden hacer lentes de sol con progresivos?", a: "En muchos casos sí. Mándenos su receta por WhatsApp y le confirmamos antes de pedir." },
      { id: "pantallas", q: "¿Los polarizados sirven para ver pantallas?", a: "Con algunas pantallas, como la del carro o la de algunos cajeros, el polarizado puede hacer que se vean oscuras según el ángulo. Es normal en este tipo de lente." },
      { id: "uv", q: "¿Los lentes de sol graduados pueden llevar protección UV?", a: "La protección UV es un tratamiento opcional: la escoge al configurar sus lentes, también en los polarizados, y se suma a la cotización." },
    ],
    related: ["/lentes-y-tratamientos/fotocromaticos", "/lentes-y-tratamientos/antirreflejo", "/lentes/forma/cuadrados", "/guias/lentes-segun-su-cara"],
    cta: { msg: "Hola, quiero lentes de sol con mi graduación. ¿Me ayudan a cotizarlos?", label: "Cotizar lentes de sol graduados" },
    updated: UPDATED,
  },
  {
    path: "/lentes-y-tratamientos/progresivos",
    parent: LENS_HUB,
    crumb: "Progresivos y bifocales",
    title: "Lentes progresivos en Costa Rica | Lentes Pura Vida",
    description: "Cómo funcionan los lentes progresivos y bifocales, cuánto cuesta acostumbrarse y qué necesita su receta. Le cotizamos el total por WhatsApp.",
    h1: "Lentes progresivos y bifocales: cómo funcionan",
    answer: "Los lentes progresivos tienen su graduación para lejos arriba, para media distancia en el centro y para leer abajo, sin línea visible. Son lo usual después de los 40, cuando cuesta leer de cerca. Los bifocales hacen algo parecido con dos zonas y una línea. Los cotizamos con su receta, que debe traer la adición (ADD).",
    sections: [
      {
        id: "que-son",
        h2: "¿Qué son los lentes progresivos?",
        p: ["Un solo lente con tres zonas que pasan de una a otra sin corte: arriba para manejar o ver televisión, al centro para la computadora y abajo para leer o ver el celular. Usted mueve los ojos, no tiene que cambiar de lentes."],
      },
      {
        id: "tipos",
        h2: "¿Progresivos, bifocales o lentes para leer?",
        table: {
          caption: "Diferencias entre progresivos, bifocales y lentes para leer",
          head: ["Tipo", "Cómo es", "Para quién"],
          rows: [
            ["Progresivos", "Lejos, media distancia y cerca, sin línea", "Quien quiere ver a todas las distancias con un solo par"],
            ["Bifocales", "Dos zonas: lejos arriba y cerca abajo, con una línea", "Quien prefiere zonas amplias y bien marcadas"],
            ["Lectura", "Una sola graduación para cerca", "Quien ve bien de lejos y solo necesita leer"],
          ],
        },
      },
      {
        id: "acostumbrarse",
        h2: "¿Cuánto cuesta acostumbrarse a los progresivos?",
        p: ["Los primeros días es normal sentir que el piso se mueve un poco al bajar gradas, o tener que buscar el punto para leer. A muchas personas les toma unos días. Ayuda mucho:"],
        list: [
          "Usarlos todo el día desde el principio, no solo un rato.",
          "Para leer, bajar la mirada, no la cabeza.",
          "Para ver a un lado, girar la cabeza en vez de solo los ojos.",
        ],
      },
      {
        id: "receta",
        h2: "¿Qué necesita su receta para progresivos?",
        list: [
          "La graduación de cada ojo: esfera, cilindro y eje.",
          "La adición (ADD): el aumento extra para ver de cerca.",
          "La distancia pupilar exacta. Si su receta no la trae, [vea cómo medirla](/guias/distancia-pupilar) o escríbanos antes de pedir.",
        ],
        after: ["Escoja lentes con altura suficiente para que quepan las tres zonas, como los [cuadrados](/lentes/forma/cuadrados). Si tiene dudas, le ayudamos a escoger."],
      },
    ],
    faq: [
      { id: "precio", q: "¿Cuál es el precio de los lentes progresivos en Costa Rica?", a: "Depende de su receta y de los extras. Nuestros lentes cuestan $30 o $45 sin graduación, y una persona le cotiza por WhatsApp el total con los progresivos y el envío, antes de cobrarle." },
      { id: "edad", q: "¿A qué edad se usan progresivos?", a: "Suelen recetarse después de los 40, cuando cuesta enfocar de cerca. Quien decide si los necesita es su optometrista u oftalmólogo, en el examen de la vista." },
      { id: "extras", q: "¿Se pueden pedir progresivos con filtro de luz azul o fotocromáticos?", a: "Sí. En el carrito escoge progresivos y marca los extras que quiera. Le confirmamos la combinación en la cotización." },
      { id: "bifocales", q: "¿Hacen bifocales?", a: "Sí. Hacemos visión sencilla, lectura, bifocales y progresivos. Si no sabe cuál le conviene, mándenos su receta y le explicamos." },
    ],
    related: ["/guias/como-leer-su-receta", "/guias/distancia-pupilar", "/lentes-y-tratamientos/luz-azul", "/guias/precio-de-lentes-graduados-en-costa-rica"],
    cta: { msg: "Hola, necesito lentes progresivos. ¿Me ayudan a cotizarlos?", label: "Cotizar progresivos" },
    updated: UPDATED,
  },

  // ---------------------------------------------------------------- guides
  {
    path: "/guias/como-leer-su-receta",
    parent: GUIDES_HUB,
    crumb: "Cómo leer su receta",
    title: "Cómo leer su receta de lentes | Lentes Pura Vida",
    description: "Qué significan OD, OI, ESF, CIL, EJE, ADD y DP en su receta de lentes, con un ejemplo leído paso a paso y los errores más comunes al pasarla.",
    h1: "Cómo leer su receta de lentes",
    answer: "Una receta de lentes trae una fila por ojo: OD es el ojo derecho y OI el izquierdo. ESF es la esfera (miopía con menos, hipermetropía con más), CIL y EJE son el astigmatismo, ADD es el aumento extra para leer y DP es la distancia pupilar. Con esos números se hacen sus lentes.",
    sections: [
      {
        id: "abreviaturas",
        h2: "¿Qué significa cada abreviatura de la receta?",
        table: {
          caption: "Abreviaturas de una receta de lentes",
          head: ["En la receta", "Qué es", "Ejemplo"],
          rows: [
            ["OD", "Ojo derecho", ""],
            ["OI (u OS)", "Ojo izquierdo", ""],
            ["ESF o SPH (esfera)", "La graduación principal. Con menos (-) es miopía: cuesta ver de lejos. Con más (+) es hipermetropía: cuesta ver de cerca.", "-1.25"],
            ["CIL o CYL (cilindro)", "La corrección del astigmatismo. Si está vacío o dice 0.00, no hay astigmatismo.", "-0.50"],
            ["EJE o AXIS", "La dirección del astigmatismo, de 0 a 180 grados. Solo va si hay cilindro.", "90"],
            ["ADD (adición)", "Aumento extra para ver de cerca. Va en recetas de lectura, bifocales y progresivos.", "+2.00"],
            ["DP o PD", "Distancia pupilar: entre el centro de una pupila y la otra, en milímetros.", "63"],
          ],
        },
      },
      {
        id: "ejemplo",
        h2: "Un ejemplo de receta, leído paso a paso",
        table: {
          caption: "Ejemplo de receta de lentes",
          head: ["", "ESF", "CIL", "EJE", "ADD"],
          rows: [
            ["OD", "-1.25", "-0.50", "90", ""],
            ["OI", "-1.00", "0.00", "", ""],
          ],
        },
        after: [
          "Esta receta dice: miopía baja en los dos ojos, un poco más en el derecho, y un astigmatismo pequeño solo en el ojo derecho. No trae adición, así que son lentes de visión sencilla.",
          "Si su receta trae un número en ADD, son lentes para leer, bifocales o [progresivos](/lentes-y-tratamientos/progresivos).",
        ],
      },
      {
        id: "paso-a-paso",
        h2: "Cómo pasar su receta al pedido, paso a paso",
        steps: [
          { h: "Busque su receta más reciente", p: "Pedimos una receta de los últimos 2 años. Si es más vieja, hágase un examen de la vista nuevo." },
          { h: "Ubique la fila de cada ojo", p: "OD es el derecho y OI (u OS) el izquierdo. No los cambie de fila." },
          { h: "Copie los números con su signo", p: "Escriba la esfera, el cilindro y el eje tal como vienen, con el signo más (+) o menos (-) y los decimales." },
          { h: "Revise si hay adición", p: "Si la receta trae ADD, anótela: es para leer, bifocales o progresivos." },
          { h: "Anote la distancia pupilar", p: "Si viene en la receta, cópiela. Si no viene, puede medirla en casa o pedirnos ayuda." },
          { h: "Escríbala o mándenos una foto", p: "Al escoger sus lentes puede escribir los números o mandarnos una foto clara por WhatsApp. Antes de pedir sus lentes, revisamos la receta con usted." },
        ],
      },
      {
        id: "errores",
        h2: "Errores comunes al leer la receta",
        list: [
          "Confundir el ojo derecho con el izquierdo.",
          "Olvidar el signo: -2.00 y +2.00 son recetas opuestas.",
          "Escribir el eje sin cilindro, o el cilindro sin eje.",
          "Usar la receta de lentes de contacto: no es la misma que la de lentes.",
          "Adivinar la distancia pupilar. Mejor [medirla](/guias/distancia-pupilar).",
        ],
      },
    ],
    faq: [
      { id: "od-oi", q: "¿Qué significa OD y OI en la receta?", a: "OD es el ojo derecho y OI el ojo izquierdo. Algunas recetas usan OS para el izquierdo, que significa lo mismo." },
      { id: "neutro", q: "¿Qué significa NEUTRO o PLANO en la esfera?", a: "Que ese ojo no necesita corrección de esfera, es decir 0.00. Igual puede tener cilindro y eje." },
      { id: "contacto", q: "¿Sirve la receta de lentes de contacto?", a: "No. La receta de lentes de contacto se mide distinto y no sirve para hacer lentes. Pídale a su optometrista u oftalmólogo la receta para lentes." },
      { id: "vigencia", q: "¿Cuánto tiempo vale una receta?", a: `Pedimos una receta de los últimos 2 años. Si es más vieja o siente que su vista cambió, lo mejor es un examen nuevo. Si nos manda el recibo del examen, le rebajamos hasta $${EXAM_DISCOUNT}.` },
      { id: "prisma", q: "¿Qué hago si mi receta trae prisma?", a: "Escríbanos por WhatsApp antes de pedir y le confirmamos si la podemos hacer." },
    ],
    related: ["/guias/distancia-pupilar", "/lentes-y-tratamientos/progresivos", "/lentes-y-tratamientos/alto-indice", "/como-funciona"],
    howTo: { name: "Cómo pasar su receta de lentes al pedido", totalTime: "PT5M", tools: ["Su receta de lentes más reciente"], stepsFrom: "paso-a-paso" },
    cta: { msg: "Hola, tengo una duda con mi receta. ¿Me ayudan a leerla?", label: "Que le ayudemos con su receta" },
    updated: UPDATED,
  },
  {
    path: "/guias/distancia-pupilar",
    parent: GUIDES_HUB,
    crumb: "Distancia pupilar",
    title: "Distancia pupilar: cómo medirla en casa | Lentes Pura Vida",
    description: "Qué es la distancia pupilar (DP), los valores normales y cómo medirla en casa con una regla y un espejo, paso a paso. Para pedir sus lentes en línea.",
    h1: "Distancia pupilar: qué es y cómo medirla en casa",
    answer: "La distancia pupilar (DP) es la distancia en milímetros entre el centro de una pupila y la otra. Sirve para centrar cada lente frente a su ojo. Muchas recetas la traen; si la suya no, puede medirla en casa en unos minutos con una regla y un espejo, o con ayuda de otra persona.",
    sections: [
      {
        id: "para-que",
        h2: "¿Para qué sirve la distancia pupilar?",
        p: ["El laboratorio usa la DP para poner el centro de cada lente justo frente a su pupila. Si queda corrido, los lentes pueden sentirse raros aunque la graduación esté bien. Con graduaciones altas y con progresivos, la DP exacta importa todavía más."],
      },
      {
        id: "normal",
        h2: "¿Cuál es la distancia pupilar normal?",
        p: [
          "No hay un número correcto: cada cara es distinta. Como referencia, en adultos suele estar entre 54 y 74 mm, y en niños es menor, más o menos entre 43 y 58 mm. Si su medida queda muy lejos de esos rangos, mídala otra vez.",
          "Si la receta trae dos números, por ejemplo 31/32, es la DP de cada ojo por separado (monocular). Mándenos los dos.",
        ],
      },
      {
        id: "como-medir",
        h2: "Cómo medir la distancia pupilar con una regla y un espejo",
        steps: [
          { h: "Consiga una regla en milímetros", p: "Una regla de escuela sirve. Póngase frente a un espejo, a unos 20 cm, con buena luz." },
          { h: "Ponga la regla sobre el puente de la nariz", p: "Derecha, sin inclinarla, y quédese quieto." },
          { h: "Cierre el ojo derecho", p: "Con el izquierdo abierto, ponga el 0 de la regla justo en el centro de su pupila izquierda." },
          { h: "Cambie de ojo sin mover la regla", p: "Cierre el izquierdo, abra el derecho y vea qué número queda en el centro de la pupila derecha. Ese número es su DP." },
          { h: "Repítalo tres veces", p: "Si le dan números distintos, use el que más se repite." },
        ],
      },
      {
        id: "con-ayuda",
        h2: "Cómo medirla con ayuda de otra persona",
        list: [
          "Siéntense frente a frente, a la misma altura.",
          "Usted mira a un punto lejano, por encima del hombro de la otra persona.",
          "La otra persona pone la regla sobre su nariz y mide del centro de una pupila al centro de la otra.",
        ],
        after: ["¿No está seguro del número? No lo adivine: escríbanos y le ayudamos. Si usa progresivos, lo más seguro es pedirle la DP a quien le hizo el examen de la vista."],
      },
    ],
    faq: [
      { id: "en-receta", q: "¿La distancia pupilar viene en la receta?", a: "A veces. Búsquela como DP o PD. Si no viene, puede medirla en casa o pedirla en el lugar donde se hizo el examen de la vista." },
      { id: "mal", q: "¿Qué pasa si la distancia pupilar está mal?", a: "Los lentes pueden sentirse incómodos aunque la graduación sea la correcta. Por eso, si tiene dudas, mídala dos o tres veces o escríbanos antes de pedir." },
      { id: "app", q: "¿Sirve medirla con una app?", a: "Algunas apps dan un número aproximado. Si usa una, compare el resultado con una medida con regla. Si los dos números se parecen, puede usarlo." },
      { id: "ninos", q: "¿La distancia pupilar de los niños se mide igual?", a: "Sí, pero es más difícil porque se mueven. Lo más seguro es que la mida quien le hace el examen de la vista." },
    ],
    related: ["/guias/como-leer-su-receta", "/lentes-y-tratamientos/progresivos", "/lentes/ninos", "/como-funciona"],
    howTo: { name: "Cómo medir la distancia pupilar en casa", totalTime: "PT5M", tools: ["Regla en milímetros", "Espejo"], stepsFrom: "como-medir" },
    cta: { msg: "Hola, no sé mi distancia pupilar. ¿Me ayudan a medirla?", label: "Que le ayudemos a medirla" },
    updated: UPDATED,
  },
  {
    path: "/guias/precio-de-lentes-graduados-en-costa-rica",
    parent: GUIDES_HUB,
    crumb: "Precio de lentes graduados",
    // Rewritten for CTR (Dec 20, 2026: position 6.4, 0 clicks). Savings in percent only, never a dollar figure.
    title: "Precio de lentes graduados en Costa Rica: hasta 60% menos",
    description: "¿Cuánto cuestan los lentes graduados en Costa Rica? Qué sube o baja el precio y cómo pagar hasta 60% menos que en la óptica. Cotice sin compromiso por WhatsApp.",
    h1: "¿Cuánto cuestan los lentes graduados en Costa Rica?",
    answer: "El precio de unos lentes graduados depende del modelo, del tipo de lente (visión sencilla, bifocal o progresivo), de su graduación y de los extras como antirreflejo o filtro de luz azul. En Lentes Pura Vida los lentes cuestan $30 o $45 sin graduación, y una persona le cotiza el total con su receta por WhatsApp.",
    sections: [
      {
        id: "que-cambia",
        h2: "¿Qué hace que unos lentes cuesten más o menos?",
        list: [
          "El modelo: en nuestra tienda, $30 o $45 sin graduación.",
          "El tipo de lente: la visión sencilla cuesta menos; los bifocales y [progresivos](/lentes-y-tratamientos/progresivos) cuestan más.",
          "Su graduación: con graduación alta puede convenir el [alto índice](/lentes-y-tratamientos/alto-indice), que es más caro.",
          "Los extras: [antirreflejo](/lentes-y-tratamientos/antirreflejo), [filtro de luz azul](/lentes-y-tratamientos/luz-azul), [fotocromáticos](/lentes-y-tratamientos/fotocromaticos) o [polarizados](/lentes-y-tratamientos/lentes-de-sol-graduados).",
          "El envío: en nuestra cotización ya va incluido.",
        ],
      },
      {
        id: "cotizacion",
        h2: "¿Cómo funciona nuestra cotización?",
        steps: [
          { h: "Escoja sus lentes", p: "Cada modelo muestra su precio sin graduación." },
          { h: "Escoja el tipo de lente y los extras", p: "Marque solo lo que quiere." },
          { h: "Mándenos su receta", p: "Escrita al escoger sus lentes o en foto por WhatsApp." },
          { h: "Reciba un solo precio total", p: "Lentes, extras y envío. Paga por SINPE Móvil o transferencia solo si está de acuerdo." },
        ],
      },
      {
        id: "por-que-menos",
        h2: "¿Por qué cuestan menos que en la óptica?",
        p: [
          "No tenemos local: sus lentes se hacen en un laboratorio óptico certificado en Estados Unidos y se los enviamos a su casa. Por eso pueden salirle hasta 60% menos que en la óptica.",
          "En Costa Rica también hay combos básicos en ópticas y outlets. Antes de comparar, revise qué incluye cada precio: tipo de lente, antirreflejo, protección UV y envío.",
        ],
      },
      {
        id: "ahorrar",
        h2: "Cómo ahorrar en sus lentes sin perder calidad",
        list: [
          "Pida solo los extras que va a usar. Si no sabe cuáles, pregúntenos.",
          `Si se hizo un examen de la vista, mándenos el recibo: le rebajamos hasta $${EXAM_DISCOUNT}.`,
          `Si pide para varias personas de la familia, el envío es gratis desde $${FREE_SHIP}.`,
        ],
      },
    ],
    faq: [
      { id: "incluye", q: "¿El precio de $30 o $45 incluye los lentes graduados?", a: "No. Es el precio de los lentes sin graduación. La graduación depende de su receta y de los extras que escoja, y se la cotizamos por WhatsApp antes de cobrarle." },
      { id: "pago", q: "¿Cómo se paga?", a: "Por SINPE Móvil o transferencia bancaria, en colones, solo después de que usted esté de acuerdo con el precio total." },
      { id: "envio", q: "¿El envío tiene costo aparte?", a: `El envío va incluido en el precio total que le cotizamos. En pedidos de $${FREE_SHIP} o más, el envío es gratis.` },
      { id: "tiempo", q: "¿Cuánto tardan en llegar?", a: `${DELIVERY[0].toUpperCase()}${DELIVERY.slice(1)} desde que hacemos el pedido al laboratorio. Coordinamos la entrega con usted por WhatsApp.` },
      { id: "total", q: "¿Por qué no ponen el precio total en la página?", a: "Porque cada receta es distinta. Preferimos que una persona revise la suya y le dé un solo precio, sin paquetes cerrados ni sorpresas." },
    ],
    related: ["/como-funciona", "/lentes-y-tratamientos", "/guias/como-leer-su-receta", "/envios-y-garantia"],
    cta: { msg: "Hola, quiero saber cuánto me salen unos lentes con mi receta.", label: "Pedir mi cotización" },
    updated: UPDATED,
  },
  {
    path: "/guias/lentes-segun-su-cara",
    parent: GUIDES_HUB,
    crumb: "Lentes según su cara",
    title: "Lentes según su cara: qué forma le queda | Lentes Pura Vida",
    description: "Qué lentes le quedan a una cara redonda, cuadrada, ovalada, alargada o de corazón, para mujer y para hombre, y cómo saber su talla.",
    h1: "Qué lentes le quedan según la forma de su cara",
    answer: "La regla más sencilla es el contraste: a una cara redonda le quedan lentes rectangulares o cuadrados, y a una cara cuadrada, lentes redondos u ovalados. Una cara ovalada luce casi cualquier forma. Más que la regla, importa que el ancho de los lentes vaya con el ancho de su cara.",
    sections: [
      {
        id: "forma",
        h2: "¿Cómo saber qué forma de cara tiene?",
        p: ["Recójase el pelo, póngase frente a un espejo y fíjese en tres cosas: qué parte es más ancha (frente, pómulos o mandíbula), si la cara es más larga que ancha y si la mandíbula es redondeada o marcada."],
      },
      {
        id: "redonda",
        h2: "Lentes para cara redonda",
        p: [
          "Mejillas llenas y mandíbula suave, casi igual de ancha que de larga. Le van lentes con ángulos, que dan definición: [rectangulares](/lentes/forma/rectangulares) o [cuadrados](/lentes/forma/cuadrados), un poco más anchos que su cara. Evite los muy redondos y pequeños.",
          "Vale igual para lentes de mujer y de hombre con cara redonda.",
        ],
      },
      {
        id: "cuadrada",
        h2: "Lentes para cara cuadrada",
        p: ["Frente ancha y mandíbula marcada. La suavizan los lentes [redondos u ovalados](/lentes/forma/redondos), o los rectangulares de esquinas redondeadas. Los muy cuadrados y gruesos marcan más la mandíbula."],
      },
      {
        id: "ovalada",
        h2: "Lentes para cara ovalada",
        p: ["Un poco más larga que ancha, con la mandíbula suave. Es la cara más fácil: le quedan casi todas las formas. Cuide que los lentes no sean más anchos que la parte más ancha de su cara."],
      },
      {
        id: "alargada",
        h2: "Lentes para cara alargada",
        p: ["Bastante más larga que ancha. Le quedan lentes con más altura, que acortan la cara a la vista: cuadrados o redondos de buen tamaño. Evite los lentes muy angostos y bajos."],
      },
      {
        id: "corazon",
        h2: "Lentes para cara de corazón",
        p: ["Frente ancha y barbilla angosta. Le van lentes que no pesen arriba: redondos, ovalados o semi al aire, como los [Craig](/lentes/craig)."],
      },
      {
        id: "talla",
        h2: "Más allá de la forma: la talla",
        p: ["Lo que más cambia cómo le quedan es el tamaño. Por dentro de la patilla de sus lentes actuales hay tres números, por ejemplo 52-18-140: ancho del lente, puente y patilla, en milímetros. Si los de su nuevo modelo están a 2 mm o menos, le va a quedar parecido."],
      },
    ],
    faq: [
      { id: "mujer-redonda", q: "¿Qué lentes le quedan a una mujer con cara redonda?", a: "Lentes con ángulos, como los rectangulares o los cuadrados, un poco más anchos que la cara. Colores como el carey o el negro dan más definición que los transparentes." },
      { id: "hombre-redonda", q: "¿Qué lentes le quedan a un hombre con cara redonda?", a: "Rectangulares o cuadrados, de aro completo y con líneas rectas. Le dan una forma más marcada a la cara." },
      { id: "no-se", q: "¿Y si no sé qué forma de cara tengo?", a: "Mándenos una foto de frente por WhatsApp, sin lentes y con buena luz, y le recomendamos modelos." },
      { id: "color", q: "¿El color de los lentes también importa?", a: "Sí. El negro y el carey se notan más y dan carácter; los transparentes y grises son más discretos. Si es su primer par, un color neutro es lo más fácil de combinar." },
    ],
    related: ["/lentes/forma/rectangulares", "/lentes/forma/cuadrados", "/lentes/forma/redondos", "/guias/materiales"],
    cta: { msg: "Hola, no sé qué lentes me quedan según mi cara. ¿Me ayudan a escoger?", label: "Que le ayudemos a escoger" },
    updated: UPDATED,
  },
  {
    path: "/guias/materiales",
    parent: GUIDES_HUB,
    crumb: "Materiales de lentes",
    title: "Materiales de lentes: plástico o metal | Lentes Pura Vida",
    description: "Lentes de plástico, acetato, metal o mixtos: ventajas y desventajas de cada material, aro completo o semi al aire, y cuál escoger según su graduación.",
    h1: "Materiales de lentes: plástico, metal o mixto",
    answer: "Los lentes se hacen sobre todo de plástico o de metal. Los de plástico, como el acetato, vienen en más colores y se sienten firmes; los de metal son delgados y discretos; los mixtos combinan los dos. En Lentes Pura Vida tenemos los tres, y todos se hacen con lentes graduados según su receta.",
    sections: [
      {
        id: "plastico",
        h2: "Lentes de plástico",
        p: ["Son la mayoría de nuestros modelos. Vienen en negro, carey, transparentes y colores, y aguantan bien el uso diario. Los de aro completo protegen el borde del lente y esconden mejor una graduación alta. [Ver lentes de plástico](/lentes?material=plastico)."],
      },
      {
        id: "acetato",
        h2: "Lentes de acetato: ventajas y desventajas",
        p: [
          "El acetato es un tipo de plástico muy usado en lentes. Ventajas: colores profundos como el carey, se siente sólido y se puede ajustar con calor. Desventajas: pesa un poco más que el metal y, con los años, puede perder brillo si pasa mucho al sol.",
          "En nuestra tienda los modelos aparecen como plástico, metal o mixto. Si quiere saber de qué plástico es un modelo en especial, pregúntenos por WhatsApp.",
        ],
      },
      {
        id: "metal",
        h2: "Lentes de metal",
        p: ["Delgados y sobrios: buenos para la oficina o si quiere que los lentes se noten poco. Tenemos modelos como [Chistopol](/lentes/chistopol), [Jerauld](/lentes/jerauld), [Brodie](/lentes/brodie) y [Craig](/lentes/craig), este último semi al aire. [Ver lentes de metal](/lentes?material=metal)."],
      },
      {
        id: "mixto",
        h2: "Lentes mixtos de plástico y metal",
        p: ["Combinan partes de plástico y de metal. Dan un aire retro y más ligero, como los [Potter](/lentes/potter), redondos."],
      },
      {
        id: "aro",
        h2: "¿Aro completo o semi al aire?",
        p: ["Con aro completo, el lente queda rodeado por todo el borde: es lo más resistente y lo que mejor esconde un lente grueso. Semi al aire quiere decir que el aro va solo arriba y deja libre el borde de abajo: se ve más liviano, pero con graduación alta el borde del lente se nota más."],
      },
      {
        id: "cual",
        h2: "¿Qué material escoger?",
        list: [
          "Para uso diario y más colores: plástico.",
          "Para un estilo discreto y sobrio: metal.",
          "Con graduación alta: aro completo y pregunte por [alto índice](/lentes-y-tratamientos/alto-indice).",
          "Para niños: materiales flexibles y resistentes. Vea [lentes para niños](/lentes/ninos).",
        ],
      },
    ],
    faq: [
      { id: "acetato-metal", q: "¿Qué es mejor, acetato o metal?", a: "Ninguno es mejor en todo. El acetato da más color y se siente firme; el metal es más delgado y discreto. Escoja según su estilo y su graduación." },
      { id: "alergia", q: "¿Los lentes de metal pueden dar alergia?", a: "A algunas personas ciertos metales les irritan la piel. Si le ha pasado antes, prefiera un modelo de plástico o pregúntenos por WhatsApp antes de pedir." },
      { id: "liviano", q: "¿Cuál es el más liviano?", a: "Cuando tenemos el dato, cada modelo muestra su peso en gramos en la sección de medidas. Compárelos ahí o pregúntenos." },
    ],
    related: ["/guias/lentes-segun-su-cara", "/lentes-y-tratamientos/alto-indice", "/lentes/hombre", "/lentes/mujer"],
    cta: { msg: "Hola, tengo una duda sobre el material de unos lentes.", label: "Preguntar por un material" },
    updated: UPDATED,
  },

  // ---------------------------------------------------------------- niños (category with no frames yet)
  {
    path: "/lentes/ninos",
    parent: { name: "Lentes", path: "/lentes" },
    crumb: "Niños",
    title: "Lentes para niños en Costa Rica: guía | Lentes Pura Vida",
    description: "Cómo elegir lentes para niños: materiales resistentes y flexibles, talla, puente y patillas, señales de que su hijo necesita lentes y la receta.",
    h1: "Lentes para niños: cómo elegirlos",
    answer: "Unos buenos lentes para niños son resistentes, flexibles y del tamaño de su cara, con un puente que no se resbale y patillas que agarren detrás de la oreja. El lente conviene que sea de policarbonato o de un material igual de resistente a los golpes. Y todo empieza con una receta reciente de un examen de la vista.",
    notice: "Los modelos para niños vienen pronto. Hoy no los tenemos en la tienda, pero si su hijo o hija necesita lentes, escríbanos y le ayudamos a elegir.",
    sections: [
      {
        id: "senales",
        h2: "¿Cómo saber si su hijo necesita lentes?",
        p: ["Los niños casi nunca dicen que ven mal, porque creen que todo el mundo ve igual. Estas señales son motivo para llevarlo a un examen de la vista:"],
        list: [
          "Se acerca mucho al celular, a la tele o al cuaderno.",
          "Entrecierra los ojos o inclina la cabeza para ver.",
          "Se queja de dolor de cabeza o de ojos cansados después de leer.",
          "Se frota mucho los ojos o le lloran.",
          "Le cuesta copiar de la pizarra o pierde el renglón al leer.",
          "Se tapa un ojo para ver mejor.",
        ],
        after: ["Estas señales no son un diagnóstico. Solo el examen de la vista dice si necesita lentes."],
      },
      {
        id: "receta",
        h2: "La receta y el examen de la vista",
        p: [
          "Para hacer lentes de niño se necesita una receta reciente de un optometrista u oftalmólogo. Nosotros no hacemos exámenes de la vista. En los niños la vista puede cambiar rápido, así que revísela con la frecuencia que le recomiende su especialista.",
          `Si nos manda el recibo del examen, le rebajamos hasta $${EXAM_DISCOUNT} en el pedido. Para entender los números, vea [cómo leer su receta](/guias/como-leer-su-receta).`,
        ],
      },
      {
        id: "que-buscar",
        h2: "¿Qué buscar en unos lentes para niños?",
        list: [
          "Material resistente y flexible: plástico flexible o bisagras con resorte, que aguanten que los doblen o se sienten encima.",
          "Lentes de policarbonato: resisten los golpes mucho mejor que el plástico estándar.",
          "Tamaño correcto: los lentes no deben ser más anchos que la cara ni tocar las mejillas.",
          "Un puente que calce: la nariz de los niños es baja y el puente debe apoyarse sin resbalar.",
          "Patillas que agarren detrás de la oreja, para que no se caigan al jugar.",
          "Pocas piezas pequeñas y tornillos bien firmes.",
        ],
      },
      {
        id: "talla",
        h2: "Medidas: cómo saber la talla",
        p: [
          "Si su hijo ya usa lentes, vea los tres números por dentro de la patilla, por ejemplo 44-16-125: ancho del lente, puente y patilla, en milímetros. Los nuevos deberían ser parecidos, con 2 mm de diferencia o menos. Si es su primer par, en el lugar donde le hagan el examen le pueden medir.",
          "La [distancia pupilar](/guias/distancia-pupilar) de un niño es menor que la de un adulto, y lo más seguro es que la mida el especialista.",
        ],
      },
      {
        id: "cuidado",
        h2: "Cómo cuidar los lentes de un niño",
        list: [
          "Enséñele a quitárselos con las dos manos.",
          "Que los guarde siempre en su bolsita de microfibra, nunca boca abajo sobre el lente.",
          "Límpielos con agua, jabón suave y la bolsita de microfibra; nunca con la camisa.",
          "Revise cada tanto que los tornillos estén firmes y que no le aprieten.",
          "Guarde una copia de la receta por si hay que reponerlos.",
        ],
      },
      {
        id: "adultos",
        h2: "Lentes para jóvenes y adultos",
        p: ["Si busca lentes para usted, o para un adolescente que ya usa talla de adulto, vea los [lentes para mujer](/lentes/mujer), [para hombre](/lentes/hombre) o [unisex](/lentes/unisex)."],
      },
    ],
    faq: [
      { id: "venden", q: "¿Venden lentes para niños?", a: "Todavía no tenemos modelos para niños en la tienda; vienen pronto. Si su hijo necesita lentes ya, escríbanos por WhatsApp y le ayudamos a elegir." },
      { id: "edad", q: "¿Desde qué edad pueden usar lentes los niños?", a: "No hay una edad mínima. Si el examen de la vista indica lentes, se pueden usar desde muy pequeños. Quien lo decide es el optometrista u oftalmólogo." },
      { id: "revision", q: "¿Cada cuánto hay que revisarle la vista a un niño?", a: "Con la frecuencia que le indique su optometrista u oftalmólogo. En los niños la graduación puede cambiar rápido, así que no deje pasar mucho tiempo, sobre todo si nota alguna señal." },
      { id: "material", q: "¿Qué material de lente es mejor para niños?", a: "El policarbonato o un material igual de resistente a los golpes, con tratamiento anti-rayones (un extra opcional). Y lentes de plástico flexible o con bisagras de resorte." },
      { id: "luz-azul", q: "¿Los lentes con filtro de luz azul son buenos para niños?", a: "Algunos niños sienten la vista menos cansada con pantallas, pero los estudios no han demostrado que el filtro proteja los ojos. Las pausas lejos de la pantalla también ayudan." },
    ],
    related: ["/guias/como-leer-su-receta", "/guias/distancia-pupilar", "/guias/materiales", "/lentes/unisex"],
    cta: { msg: "Hola, mi hijo o hija necesita lentes. ¿Me ayudan a elegir?", label: "Escríbanos y le ayudamos a elegir" },
    updated: UPDATED,
  },
];

export const guideByPath = (path: string) => GUIDES.find((g) => g.path === path)!;
export const LENS_PAGES = GUIDES.filter((g) => g.parent.path === LENS_HUB.path);
export const GUIDE_PAGES = GUIDES.filter((g) => g.parent.path === GUIDES_HUB.path);

// ---------------------------------------------------------------- shape landings (3+ frames each)
export interface ShapeLanding {
  id: string; group: "Rectangulares" | "Cuadrados" | "Redondos"; path: string; title: string; description: string;
  h1: string; intro: string; sections: GuideSection[]; faq: FaqItem[];
}
export const SHAPES: ShapeLanding[] = [
  {
    id: "rectangulares", group: "Rectangulares", path: "/lentes/forma/rectangulares",
    title: "Lentes rectangulares graduados | Lentes Pura Vida",
    description: "Lentes rectangulares de plástico y metal para graduar, hasta 60% menos que en la óptica. Van bien con caras redondas y ovaladas. Envío a toda Costa Rica.",
    h1: "Lentes rectangulares",
    intro: "La forma más clásica: líneas rectas que dan definición y se ven bien en la oficina y en la calle. Le quedan sobre todo a caras redondas y ovaladas.",
    sections: [
      { id: "a-quien", h2: "¿A quién le quedan los lentes rectangulares?", p: ["A las caras redondas, porque las líneas rectas les dan forma, y a las ovaladas, que lucen casi todo. Con cara cuadrada funcionan mejor los de esquinas suaves. Más ideas en la [guía de lentes según su cara](/guias/lentes-segun-su-cara)."] },
      { id: "material", h2: "Rectangulares de plástico o de metal", p: ["En plástico hay negro, carey, transparentes y colores, como [Bandon](/lentes/bandon), [Versus](/lentes/versus) o [District](/lentes/district). En metal son más delgados y sobrios, como [Chistopol](/lentes/chistopol), [Brodie](/lentes/brodie) o [Craig](/lentes/craig), semi al aire."] },
    ],
    faq: [
      { id: "progresivos", q: "¿Los lentes rectangulares sirven para progresivos?", a: "Sí, siempre que el lente tenga suficiente altura para las tres zonas. Si duda, mándenos su receta y le recomendamos un modelo." },
      { id: "cara-cuadrada", q: "¿Le quedan a una cara cuadrada?", a: "Pueden quedar, sobre todo los de esquinas redondeadas. Si quiere suavizar la mandíbula, los redondos son mejor opción." },
    ],
  },
  {
    id: "cuadrados", group: "Cuadrados", path: "/lentes/forma/cuadrados",
    title: "Lentes cuadrados graduados | Lentes Pura Vida",
    description: "Lentes cuadrados para graduar, con esquinas marcadas y buen alto. Van bien con caras redondas, ovaladas y alargadas. Hasta 60% menos que en la óptica.",
    h1: "Lentes cuadrados",
    intro: "Más altos que los rectangulares y con esquinas marcadas: se notan y dan carácter. Le quedan bien a caras redondas, ovaladas y alargadas.",
    sections: [
      { id: "a-quien", h2: "¿A quién le quedan los lentes cuadrados?", p: ["A las caras redondas les dan definición, y a las alargadas les quitan largo gracias a su altura. Con cara cuadrada pueden marcar mucho la mandíbula; ahí funcionan mejor los [redondos](/lentes/forma/redondos)."] },
      { id: "altura", h2: "Buena altura para progresivos", p: ["Por su altura, los cuadrados dejan espacio para las tres zonas de los [progresivos](/lentes-y-tratamientos/progresivos). Algunos favoritos: [Milo](/lentes/milo) en seis colores, [Warren](/lentes/warren) y [Grace](/lentes/grace)."] },
    ],
    faq: [
      { id: "diferencia", q: "¿Qué diferencia hay entre lentes cuadrados y rectangulares?", a: "Los cuadrados son casi igual de altos que de anchos; los rectangulares son más anchos que altos. Los cuadrados se notan más en la cara." },
      { id: "sol", q: "¿Se pueden hacer como lentes de sol graduados?", a: "Sí. Escoja el modelo y, en el color del lente, escoja Sol / tinte. Se cotiza con su receta." },
    ],
  },
  {
    id: "redondos", group: "Redondos", path: "/lentes/forma/redondos",
    title: "Lentes redondos graduados | Lentes Pura Vida",
    description: "Lentes redondos y ovalados para graduar, con aire retro. Suavizan caras cuadradas y de facciones marcadas. Hasta 60% menos que en la óptica.",
    h1: "Lentes redondos",
    intro: "Redondos y ovalados, con aire retro. Suavizan las caras cuadradas y las de facciones marcadas, en mujer y en hombre.",
    sections: [
      { id: "a-quien", h2: "¿A quién le quedan los lentes redondos?", p: ["A las caras cuadradas y a las de corazón, porque suavizan las líneas. Con cara redonda, mejor un modelo con ángulos, como los [rectangulares](/lentes/forma/rectangulares). Vea la [guía de lentes según su cara](/guias/lentes-segun-su-cara)."] },
      { id: "modelos", h2: "Redondos de plástico, metal o mixtos", p: ["[Delaware](/lentes/delaware) en carey o negro mate, [Yolo](/lentes/yolo) en negro y marrón, [Legendary](/lentes/legendary), [Potter](/lentes/potter) de plástico y metal, y [Drums](/lentes/drums), ovalados, en cinco colores."] },
    ],
    faq: [
      { id: "hombre", q: "¿Los lentes redondos le quedan a un hombre?", a: "Sí. Todos nuestros modelos son unisex. A un hombre con cara cuadrada o mandíbula marcada, los redondos le suavizan las facciones." },
      { id: "graduacion-alta", q: "¿Sirven con graduación alta?", a: "Sí, y los de aro completo esconden bien el borde del lente. Si su receta es alta, pregúntenos por el alto índice." },
    ],
  },
];

// ---------------------------------------------------------------- copy under the category grids
export interface CategoryCopy { h2: string; sections: GuideSection[]; faq: FaqItem[]; related: string[] }
export const CATEGORY_COPY: Record<"all" | "mujer" | "hombre" | "unisex", CategoryCopy> = {
  all: {
    h2: "Lentes graduados en línea, desde Costa Rica",
    sections: [
      { id: "como", h2: "Cómo funciona", p: [`Cada modelo se hace con su receta en un laboratorio óptico certificado en Estados Unidos, y una persona le cotiza el total por WhatsApp antes de cobrarle. Envío a las 7 provincias en ${DELIVERY}.`] },
      { id: "empezar", h2: "¿No sabe por dónde empezar?", list: ["[Qué lentes le quedan según su cara](/guias/lentes-segun-su-cara)", "[Cómo leer su receta](/guias/como-leer-su-receta)", "[Tipos de lentes y tratamientos](/lentes-y-tratamientos)", "[Cuánto cuestan los lentes graduados](/guias/precio-de-lentes-graduados-en-costa-rica)"] },
    ],
    faq: [
      { id: "en-linea", q: "¿Puedo comprar lentes graduados en línea en Costa Rica?", a: `Sí. Escoge el modelo aquí, nos manda su receta y una persona le cotiza el total por WhatsApp. Paga por SINPE Móvil o transferencia y le llegan en ${DELIVERY}.` },
      { id: "receta", q: "¿Necesito receta?", a: "Sí, la receta de un examen de la vista reciente, de los últimos 2 años. Si no tiene, hágase el examen donde usted confíe y después nos la manda." },
    ],
    related: ["/lentes/forma/rectangulares", "/lentes/forma/cuadrados", "/lentes/forma/redondos", "/guias"],
  },
  mujer: {
    h2: "Lentes graduados para mujer",
    sections: [
      { id: "estilos", h2: "Lentes para mujer, para todos los días", p: ["Escoja entre modelos de plástico y metal, en negro, carey, transparentes y colores como rosa, borgoña, menta o azul. Todos se hacen con su receta: visión sencilla, para leer o progresivos.", "Algunos favoritos: [District](/lentes/district) en rosa mate, [Saint Lou](/lentes/saint-lou) en borgoña, [Milo](/lentes/milo) en menta o amarillo, [Delaware](/lentes/delaware) en carey y [Grace](/lentes/grace) en azul mate."] },
      { id: "cara", h2: "Lentes para mujer con cara redonda u ovalada", p: ["Con cara redonda, los [rectangulares](/lentes/forma/rectangulares) y [cuadrados](/lentes/forma/cuadrados) dan definición. Con cara ovalada le queda casi todo, y los [redondos](/lentes/forma/redondos) le dan un aire retro. Más ideas en la [guía de lentes según su cara](/guias/lentes-segun-su-cara)."] },
      { id: "aumento", h2: "Lentes de aumento modernos para mujer", p: ["Si ya necesita lentes para leer o progresivos, no tiene que conformarse con un modelo aburrido: cualquier modelo de la tienda se puede hacer con su adición para leer. Vea cómo funcionan los [progresivos](/lentes-y-tratamientos/progresivos)."] },
    ],
    faq: [
      { id: "diferencia", q: "¿Los lentes para mujer son distintos a los de hombre?", a: "En lo técnico no: todos nuestros modelos son unisex y se hacen igual. Cambia el estilo: muchas mujeres prefieren colores como carey, rosa o transparentes, y formas redondas o cuadradas." },
      { id: "50", q: "¿Qué lentes le quedan a una mujer de 50 o 60 años?", a: "Los que le gusten y le queden de talla. A esa edad muchas personas usan progresivos: escoja lentes con altura suficiente, como los cuadrados, para que quepan las tres zonas del lente." },
      { id: "extras", q: "¿Puedo pedirlos con filtro de luz azul o fotocromáticos?", a: "Sí. En cada modelo escoge el tipo de lente y marca los extras que quiera. Se cotizan con su receta por WhatsApp." },
    ],
    related: ["/guias/lentes-segun-su-cara", "/lentes-y-tratamientos/progresivos", "/lentes-y-tratamientos/luz-azul", "/lentes/ninos"],
  },
  hombre: {
    h2: "Lentes graduados para hombre",
    sections: [
      { id: "estilos", h2: "Lentes para hombre: sobrios y resistentes", p: ["Modelos de líneas rectas en negro, gris, azul marino y carey, de plástico o de metal, pensados para usar todo el día: en la oficina, manejando o en la casa.", "En metal: [Chistopol](/lentes/chistopol), [Jerauld](/lentes/jerauld), [Brodie](/lentes/brodie) y [Craig](/lentes/craig), semi al aire. En plástico: [Bandon](/lentes/bandon), [Apollo](/lentes/apollo), [Moody](/lentes/moody) y [Corvallis](/lentes/corvallis)."] },
      { id: "cara", h2: "Lentes para hombre con cara redonda o cuadrada", p: ["Con cara redonda, los [rectangulares](/lentes/forma/rectangulares) de aro completo dan una forma más marcada. Con cara cuadrada, los [redondos](/lentes/forma/redondos) suavizan la mandíbula. Vea más en la [guía de lentes según su cara](/guias/lentes-segun-su-cara)."] },
      { id: "uso", h2: "Para manejar, la computadora y el sol", p: ["Si maneja de noche, el [antirreflejo](/lentes-y-tratamientos/antirreflejo) quita destellos de los focos. Si pasa el día frente a la computadora, muchos piden [filtro de luz azul](/lentes-y-tratamientos/luz-azul). Y para el sol, [lentes de sol graduados](/lentes-y-tratamientos/lentes-de-sol-graduados) polarizados."] },
    ],
    faq: [
      { id: "metal", q: "¿Tienen lentes de metal para hombre?", a: "Sí. Tenemos modelos rectangulares de metal en negro, de aro completo y semi al aire. Los encuentra con el filtro de material." },
      { id: "resistentes", q: "¿Qué lentes aguantan más el trabajo diario?", a: "Los de aro completo, de plástico o de metal, aguantan mejor el uso diario. Si trabaja donde los lentes se pueden golpear, pregúntenos por lentes de policarbonato." },
      { id: "progresivos", q: "¿Puedo pedir lentes para hombre con progresivos?", a: "Sí. Cualquier modelo se puede hacer con visión sencilla, para leer, bifocales o progresivos. Se cotiza con su receta." },
    ],
    related: ["/guias/lentes-segun-su-cara", "/lentes-y-tratamientos/antirreflejo", "/lentes-y-tratamientos/lentes-de-sol-graduados", "/guias/materiales"],
  },
  unisex: {
    h2: "Lentes graduados unisex",
    sections: [
      { id: "que-son", h2: "¿Qué son los lentes unisex?", p: ["Modelos que no están pensados para un solo género: formas equilibradas y colores que van con cualquier estilo. Todos los lentes de nuestra tienda son unisex, así que en una misma página encuentra opciones para usted, su pareja o su familia."] },
      { id: "escoger", h2: "Cómo escoger lentes unisex que le queden", p: ["Más que el género, importa la talla. Busque los tres números por dentro de la patilla de sus lentes actuales, por ejemplo 52-18-140, y compárelos con las medidas de cada modelo. Si están a 2 mm o menos, le va a quedar parecido.", "Por forma: [rectangulares](/lentes/forma/rectangulares), [cuadrados](/lentes/forma/cuadrados) o [redondos](/lentes/forma/redondos)."] },
      { id: "familia", h2: "Lentes para toda la familia", p: [`Si pide varios pares, puede escribir una receta distinta para cada uno al escoger sus lentes. En pedidos de $${FREE_SHIP} o más, el envío es gratis. Para los más pequeños, vea [lentes para niños](/lentes/ninos).`] },
    ],
    faq: [
      { id: "igual", q: "¿Los lentes unisex le quedan igual a hombres y mujeres?", a: "Sí, si la talla es la correcta. Lo que cambia es el estilo que cada quien prefiere: color, forma y tamaño." },
      { id: "varias-recetas", q: "¿Puedo pedir varios pares con recetas distintas?", a: "Sí. Cada par lleva su propia receta: la escribe al escoger esos lentes, o nos la manda por WhatsApp." },
      { id: "colores", q: "¿Qué colores son más fáciles de combinar?", a: "Negro, carey, gris y transparentes van con casi todo. Si quiere algo distinto, hay verde, azul, rosa, borgoña y amarillo en algunos modelos." },
    ],
    related: ["/lentes/forma/rectangulares", "/guias/lentes-segun-su-cara", "/lentes/ninos", "/guias/precio-de-lentes-graduados-en-costa-rica"],
  },
};

// ---------------------------------------------------------------- labels for related links, hubs and the sitemap
const firstSentence = (t: string) => `${t.split(". ")[0].replace(/\.$/, "")}.`;
export const PAGE_LABELS: Record<string, { label: string; blurb: string }> = {
  "/lentes": { label: "Todos los lentes", blurb: "Los modelos de la tienda, con filtros." },
  "/lentes/mujer": { label: "Lentes para mujer", blurb: "Plástico y metal, en colores y carey." },
  "/lentes/hombre": { label: "Lentes para hombre", blurb: "Sobrios, de plástico o de metal." },
  "/lentes/unisex": { label: "Lentes unisex", blurb: "Para cualquier cara y estilo." },
  "/como-funciona": { label: "Cómo funciona", blurb: "Los cuatro pasos para pedir sus lentes." },
  "/envios-y-garantia": { label: "Envíos y garantía", blurb: "A las 7 provincias, en 1 a 3 semanas." },
  "/lentes-y-tratamientos": { label: "Tipos de lentes y tratamientos", blurb: "Todas las opciones, explicadas." },
  "/guias": { label: "Todas las guías", blurb: "Receta, medidas, precios y más." },
  ...Object.fromEntries(GUIDES.map((g) => [g.path, { label: g.crumb === "Niños" ? "Lentes para niños" : g.crumb, blurb: firstSentence(g.description) }])),
  ...Object.fromEntries(SHAPES.map((s) => [s.path, { label: `Lentes ${s.id}`, blurb: firstSentence(s.intro) }])),
};

/** Every page this pass added, for the sitemap (path + content date). */
export const SEO_PAGES: { path: string; updated: string }[] = [
  { path: "/guias", updated: UPDATED },
  ...GUIDES.map((g) => ({ path: g.path, updated: g.updated })),
  ...SHAPES.map((s) => ({ path: s.path, updated: UPDATED })),
];

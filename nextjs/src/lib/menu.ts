// The top menu (desktop mega menu and the phone sheet). Plain data so both read the same links.
// Shapes go to the shape landing pages, prices to the catalog price filter, lens types to their pages.
export interface MenuLink { label: string; href: string; hint?: string; img?: string }
export interface MenuGroup { title: string; links: MenuLink[]; kind?: "pills" | "thumbs" }
export interface MenuItem { label: string; href: string; groups?: MenuGroup[]; feature?: { title: string; text: string; href: string; img?: string } }

export const MENU: MenuItem[] = [
  { label: "Mujer", href: "/lentes/mujer" },
  { label: "Hombre", href: "/lentes/hombre" },
  {
    label: "Todos los lentes",
    href: "/lentes",
    groups: [
      {
        title: "Categoría",
        links: [
          { label: "Mujer", href: "/lentes/mujer" },
          { label: "Hombre", href: "/lentes/hombre" },
          { label: "Unisex", href: "/lentes/unisex" },
          { label: "Niños", href: "/lentes/ninos" },
          { label: "Todos los lentes", href: "/lentes" },
        ],
      },
      {
        title: "Por forma",
        kind: "thumbs",
        links: [
          { label: "Rectangulares", href: "/lentes/forma/rectangulares" },
          { label: "Cuadrados", href: "/lentes/forma/cuadrados" },
          { label: "Redondos", href: "/lentes/forma/redondos" },
        ],
      },
      {
        title: "Por precio",
        kind: "pills",
        links: [
          { label: "Lentes de $30", href: "/lentes?precio=30" },
          { label: "Lentes de $45", href: "/lentes?precio=45" },
        ],
      },
    ],
    feature: { title: "Todos los modelos", text: "Precio fijo sin graduación. Los lentes se cotizan con su receta.", href: "/lentes" },
  },
  {
    label: "Tipos de lentes",
    href: "/lentes-y-tratamientos",
    groups: [
      {
        title: "Según su receta",
        links: [
          { label: "Visión sencilla", href: "/lentes-y-tratamientos#h-types", hint: "Para ver de lejos o de cerca" },
          { label: "Lectura", href: "/lentes-y-tratamientos#h-types", hint: "Para leer y el celular" },
          { label: "Progresivos", href: "/lentes-y-tratamientos/progresivos", hint: "Lejos y cerca en un solo lente" },
        ],
      },
      {
        title: "Color y tratamientos",
        links: [
          { label: "Filtro de luz azul", href: "/lentes-y-tratamientos/luz-azul", hint: "Para muchas horas de pantalla" },
          { label: "Fotocromáticos", href: "/lentes-y-tratamientos/fotocromaticos", hint: "Se oscurecen al sol" },
          { label: "Lentes de sol graduados", href: "/lentes-y-tratamientos/lentes-de-sol-graduados", hint: "Sol con su receta" },
          { label: "Antirreflejo", href: "/lentes-y-tratamientos/antirreflejo", hint: "Menos reflejos de noche" },
          { label: "Alto índice", href: "/lentes-y-tratamientos/alto-indice", hint: "Más delgados" },
        ],
      },
      {
        title: "Guías",
        links: [
          { label: "Cómo leer su receta", href: "/guias/como-leer-su-receta" },
          { label: "Distancia pupilar", href: "/guias/distancia-pupilar" },
          { label: "Todos los tipos de lentes", href: "/lentes-y-tratamientos" },
          { label: "Todas las guías", href: "/guias" },
        ],
      },
    ],
  },
  { label: "Cómo funciona", href: "/como-funciona" },
];

/** Smaller links at the bottom of the phone menu. */
export const MENU_MORE: MenuLink[] = [
  { label: "Envíos y garantía", href: "/envios-y-garantia" },
  { label: "Guías", href: "/guias" },
  { label: "Sobre nosotros", href: "/sobre-nosotros" },
];

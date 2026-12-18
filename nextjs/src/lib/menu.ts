// The top menu (desktop 4-column mega menus and the phone drawer). Plain data so both read the same links.
// Every link lands on the catalog with a real filter (?forma=, ?color=, ?destacados=1) or a lens-type note (?lente=):
// every model can be ordered with every lens type, so ?lente= explains that instead of hiding models.
export interface MenuLink { label: string; href: string }
export interface MenuGroup { title: string; links: MenuLink[] }
export interface MenuItem { label: string; href: string; groups?: MenuGroup[] }

const COLORS: [string, string][] = [
  ["Negro", "negro"], ["Carey y café", "carey"], ["Transparente", "transparente"], ["Gris", "gris"], ["Azul", "azul"], ["Verde", "verde"],
];
const SHAPES: [string, string][] = [["Rectangulares", "rectangulares"], ["Cuadrados", "cuadrados"], ["Redondos", "redondos"]];

export const MENU: MenuItem[] = [
  {
    label: "Lentes",
    href: "/lentes",
    groups: [
      {
        title: "Categorías",
        links: [
          { label: "Todos los lentes", href: "/lentes" },
          { label: "Mujer", href: "/lentes/mujer" },
          { label: "Hombre", href: "/lentes/hombre" },
          { label: "Unisex", href: "/lentes/unisex" },
          { label: "Favoritos", href: "/lentes?destacados=1" },
        ],
      },
      {
        title: "Por tipo de lente",
        links: [
          { label: "Visión sencilla", href: "/lentes?lente=vision-sencilla" },
          { label: "Progresivos", href: "/lentes?lente=progresivos" },
          { label: "Lectura", href: "/lentes?lente=lectura" },
          { label: "Filtro luz azul", href: "/lentes?lente=luz-azul" },
          { label: "Fotocromáticos", href: "/lentes?lente=fotocromaticos" },
        ],
      },
      { title: "Por forma", links: SHAPES.map(([label, id]) => ({ label, href: `/lentes?forma=${id}` })) },
      { title: "Por color", links: COLORS.map(([label, id]) => ({ label, href: `/lentes?color=${id}` })) },
    ],
  },
  {
    label: "Lentes de sol",
    href: "/lentes?lente=sol",
    groups: [
      {
        title: "Categorías",
        links: [
          { label: "Todos los lentes de sol", href: "/lentes?lente=sol" },
          { label: "Mujer", href: "/lentes/mujer?lente=sol" },
          { label: "Hombre", href: "/lentes/hombre?lente=sol" },
          { label: "Unisex", href: "/lentes/unisex?lente=sol" },
          { label: "Favoritos", href: "/lentes?lente=sol&destacados=1" },
        ],
      },
      {
        title: "Por tipo de lente",
        links: [
          { label: "Lentes de sol graduados", href: "/lentes?lente=sol" },
          { label: "Fotocromáticos", href: "/lentes?lente=fotocromaticos" },
          { label: "Progresivos de sol", href: "/lentes?lente=progresivos" },
          { label: "Visión sencilla", href: "/lentes?lente=vision-sencilla" },
          { label: "Guía de lentes de sol", href: "/lentes-y-tratamientos/lentes-de-sol-graduados" },
        ],
      },
      { title: "Por forma", links: SHAPES.map(([label, id]) => ({ label, href: `/lentes?lente=sol&forma=${id}` })) },
      { title: "Por color", links: COLORS.map(([label, id]) => ({ label, href: `/lentes?lente=sol&color=${id}` })) },
    ],
  },
  { label: "Cómo funciona", href: "/como-funciona" },
  { label: "Preguntas", href: "/como-funciona#preguntas" },
];

/** Smaller links at the bottom of the phone menu. */
export const MENU_MORE: MenuLink[] = [
  { label: "Envíos y garantía", href: "/envios-y-garantia" },
  { label: "Guías", href: "/guias" },
  { label: "Sobre nosotros", href: "/sobre-nosotros" },
];

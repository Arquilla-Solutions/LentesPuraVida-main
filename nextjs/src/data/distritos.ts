// Official Costa Rica political division: 7 provincias, 84 cantones, 494 distritos.
// Bundled locally for the checkout address cascade (provincia -> cantón -> distrito). No runtime API.
// Sources cross-checked 2026-12-16: postalcr (ryze-cr/postalcr-api public/distritos.json, 494 distritos incl.
// Pijije and Cabagra) and Santaval/lista-cantones-distritos-costa-rica (492). Cantón names match PROVINCES in lib/store.ts.

export const DISTRITOS: Record<string, Record<string, string[]>> = {
  "San José": {
    "San José": [
      "Carmen",
      "Catedral",
      "Hatillo",
      "Hospital",
      "Mata Redonda",
      "Merced",
      "Pavas",
      "San Francisco de Dos Ríos",
      "San Sebastián",
      "Uruca",
      "Zapote"
    ],
    "Escazú": [
      "Escazú",
      "San Antonio",
      "San Rafael"
    ],
    "Desamparados": [
      "Damas",
      "Desamparados",
      "Frailes",
      "Gravilias",
      "Los Guido",
      "Patarrá",
      "Rosario",
      "San Antonio",
      "San Cristóbal",
      "San Juan de Dios",
      "San Miguel",
      "San Rafael Abajo",
      "San Rafael Arriba"
    ],
    "Puriscal": [
      "Barbacoas",
      "Candelarita",
      "Chires",
      "Desamparaditos",
      "Grifo Alto",
      "Mercedes Sur",
      "San Antonio",
      "San Rafael",
      "Santiago"
    ],
    "Tarrazú": [
      "San Carlos",
      "San Lorenzo",
      "San Marcos"
    ],
    "Aserrí": [
      "Aserrí",
      "Legua",
      "Monterrey",
      "Salitrillos",
      "San Gabriel",
      "Tarbaca",
      "Vuelta de Jorco"
    ],
    "Mora": [
      "Colón",
      "Guayabo",
      "Jaris",
      "Picagres",
      "Piedras Negras",
      "Quitirrisí",
      "Tabarcia"
    ],
    "Goicoechea": [
      "Calle Blancos",
      "Guadalupe",
      "Ipís",
      "Mata de Plátano",
      "Purral",
      "Rancho Redondo",
      "San Francisco"
    ],
    "Santa Ana": [
      "Brasil",
      "Piedades",
      "Pozos",
      "Salitral",
      "Santa Ana",
      "Uruca"
    ],
    "Alajuelita": [
      "Alajuelita",
      "Concepción",
      "San Antonio",
      "San Felipe",
      "San Josecito"
    ],
    "Vázquez de Coronado": [
      "Cascajal",
      "Dulce Nombre de Jesús",
      "Patalillo",
      "San Isidro",
      "San Rafael"
    ],
    "Acosta": [
      "Cangrejal",
      "Guaitil",
      "Palmichal",
      "Sabanillas",
      "San Ignacio"
    ],
    "Tibás": [
      "Anselmo Llorente",
      "Cinco Esquinas",
      "Colima",
      "León XIII",
      "San Juan"
    ],
    "Moravia": [
      "La Trinidad",
      "San Jerónimo",
      "San Vicente"
    ],
    "Montes de Oca": [
      "Mercedes",
      "Sabanilla",
      "San Pedro",
      "San Rafael"
    ],
    "Turrubares": [
      "Carara",
      "San Juan de Mata",
      "San Luis",
      "San Pablo",
      "San Pedro"
    ],
    "Dota": [
      "Copey",
      "Jardín",
      "Santa María"
    ],
    "Curridabat": [
      "Curridabat",
      "Granadilla",
      "Sánchez",
      "Tirrases"
    ],
    "Pérez Zeledón": [
      "Barú",
      "Cajón",
      "Daniel Flores",
      "El General",
      "La Amistad",
      "Pejivalle",
      "Platanares",
      "Páramo",
      "Rivas",
      "Río Nuevo",
      "San Isidro de El General",
      "San Pedro"
    ],
    "León Cortés": [
      "Llano Bonito",
      "San Andrés",
      "San Antonio",
      "San Isidro",
      "San Pablo",
      "Santa Cruz"
    ]
  },
  "Alajuela": {
    "Alajuela": [
      "Alajuela",
      "Carrizal",
      "Desamparados",
      "Garita",
      "Guácima",
      "Río Segundo",
      "Sabanilla",
      "San Antonio",
      "San Isidro",
      "San José",
      "San Rafael",
      "Sarapiquí",
      "Tambor",
      "Turrúcares"
    ],
    "San Ramón": [
      "Alfaro",
      "Concepción",
      "Peñas Blancas",
      "Piedades Norte",
      "Piedades Sur",
      "San Isidro",
      "San Juan",
      "San Lorenzo",
      "San Rafael",
      "San Ramón",
      "Santiago",
      "Volio",
      "Zapotal",
      "Ángeles"
    ],
    "Grecia": [
      "Bolívar",
      "Grecia",
      "Puente de Piedra",
      "San Isidro",
      "San José",
      "San Roque",
      "Tacares"
    ],
    "San Mateo": [
      "Desmonte",
      "Jesús María",
      "Labrador",
      "San Mateo"
    ],
    "Atenas": [
      "Atenas",
      "Concepción",
      "Escobal",
      "Jesús",
      "Mercedes",
      "San Isidro",
      "San José",
      "Santa Eulalia"
    ],
    "Naranjo": [
      "Cirrí Sur",
      "El Rosario",
      "Naranjo",
      "Palmitos",
      "San Jerónimo",
      "San José",
      "San Juan",
      "San Miguel"
    ],
    "Palmares": [
      "Buenos Aires",
      "Candelaria",
      "Esquipulas",
      "La Granja",
      "Palmares",
      "Santiago",
      "Zaragoza"
    ],
    "Poás": [
      "Carrillos",
      "Sabana Redonda",
      "San Juan",
      "San Pedro",
      "San Rafael"
    ],
    "Orotina": [
      "Coyolar",
      "El Mastate",
      "Hacienda Vieja",
      "La Ceiba",
      "Orotina"
    ],
    "San Carlos": [
      "Aguas Zarcas",
      "Buenavista",
      "Cutris",
      "Florencia",
      "La Fortuna",
      "La Palmera",
      "La Tigra",
      "Monterrey",
      "Pital",
      "Pocosol",
      "Quesada",
      "Venado",
      "Venecia"
    ],
    "Zarcero": [
      "Brisas",
      "Guadalupe",
      "Laguna",
      "Palmira",
      "Tapesco",
      "Zapote",
      "Zarcero"
    ],
    "Sarchí": [
      "Rodríguez",
      "San Pedro",
      "Sarchí Norte",
      "Sarchí Sur",
      "Toro Amarillo"
    ],
    "Upala": [
      "Aguas Claras",
      "Bijagua",
      "Canalete",
      "Delicias",
      "Dos Ríos",
      "San José O Pizote",
      "Upala",
      "Yolillal"
    ],
    "Los Chiles": [
      "Caño Negro",
      "El Amparo",
      "Los Chiles",
      "San Jorge"
    ],
    "Guatuso": [
      "Buenavista",
      "Cote",
      "Katira",
      "San Rafael"
    ],
    "Río Cuarto": [
      "Río Cuarto",
      "Santa Isabel",
      "Santa Rita"
    ]
  },
  "Cartago": {
    "Cartago": [
      "Aguacaliente o San Francisco",
      "Carmen",
      "Corralillo",
      "Dulce Nombre",
      "Guadalupe o Arenilla",
      "Llano Grande",
      "Occidental",
      "Oriental",
      "Quebradilla",
      "San Nicolás",
      "Tierra Blanca"
    ],
    "Paraíso": [
      "Birrisito",
      "Cachí",
      "Llanos de Santa Lucía",
      "Orosi",
      "Paraíso",
      "Santiago"
    ],
    "La Unión": [
      "Concepción",
      "Dulce Nombre",
      "Río Azul",
      "San Diego",
      "San Juan",
      "San Rafael",
      "San Ramón",
      "Tres Ríos"
    ],
    "Jiménez": [
      "Juan Viñas",
      "La Victoria",
      "Pejibaye",
      "Tucurrique"
    ],
    "Turrialba": [
      "Chirripó",
      "La Isabel",
      "La Suiza",
      "Pavones",
      "Peralta",
      "Santa Cruz",
      "Santa Rosa",
      "Santa Teresita",
      "Tayutic",
      "Tres Equis",
      "Tuis",
      "Turrialba"
    ],
    "Alvarado": [
      "Capellades",
      "Cervantes",
      "Pacayas"
    ],
    "Oreamuno": [
      "Cipreses",
      "Cot",
      "Potrero Cerrado",
      "San Rafael",
      "Santa Rosa"
    ],
    "El Guarco": [
      "El Tejar",
      "Patio de Agua",
      "San Isidro",
      "Tobosi"
    ]
  },
  "Heredia": {
    "Heredia": [
      "Heredia",
      "Mercedes",
      "San Francisco",
      "Ulloa",
      "Varablanca"
    ],
    "Barva": [
      "Barva",
      "Puente Salas",
      "San José de la Montaña",
      "San Pablo",
      "San Pedro",
      "San Roque",
      "Santa Lucía"
    ],
    "Santo Domingo": [
      "Paracito",
      "Pará",
      "San Miguel",
      "San Vicente",
      "Santa Rosa",
      "Santo Domingo",
      "Santo Tomás",
      "Tures"
    ],
    "Santa Bárbara": [
      "Jesús",
      "Purabá",
      "San Juan",
      "San Pedro",
      "Santa Bárbara",
      "Santo Domingo"
    ],
    "San Rafael": [
      "Concepción",
      "San Josecito",
      "San Rafael",
      "Santiago",
      "Ángeles"
    ],
    "San Isidro": [
      "Concepción",
      "San Francisco",
      "San Isidro",
      "San José"
    ],
    "Belén": [
      "La Asunción",
      "La Ribera",
      "San Antonio"
    ],
    "Flores": [
      "Barrantes",
      "Llorente",
      "San Joaquín"
    ],
    "San Pablo": [
      "Rincón de Sabanilla",
      "San Pablo"
    ],
    "Sarapiquí": [
      "Cureña",
      "La Virgen",
      "Las Horquetas",
      "Llanuras del Gaspar",
      "Puerto Viejo"
    ]
  },
  "Guanacaste": {
    "Liberia": [
      "Cañas Dulces",
      "Curubandé",
      "Liberia",
      "Mayorga",
      "Nacascolo"
    ],
    "Nicoya": [
      "Belén de Nosarita",
      "Mansión",
      "Nicoya",
      "Nosara",
      "Quebrada Honda",
      "San Antonio",
      "Sámara"
    ],
    "Santa Cruz": [
      "Bolsón",
      "Cabo Velas",
      "Cartagena",
      "Cuajiniquil",
      "Diriá",
      "Santa Cruz",
      "Tamarindo",
      "Tempate",
      "Veintisiete de Abril"
    ],
    "Bagaces": [
      "Bagaces",
      "La Fortuna",
      "Mogote",
      "Pijije",
      "Río Naranjo"
    ],
    "Carrillo": [
      "Belén",
      "Filadelfia",
      "Palmira",
      "Sardinal"
    ],
    "Cañas": [
      "Bebedero",
      "Cañas",
      "Palmira",
      "Porozal",
      "San Miguel"
    ],
    "Abangares": [
      "Colorado",
      "Las Juntas",
      "San Juan",
      "Sierra"
    ],
    "Tilarán": [
      "Arenal",
      "Cabeceras",
      "Líbano",
      "Quebrada Grande",
      "Santa Rosa",
      "Tierras Morenas",
      "Tilarán",
      "Tronadora"
    ],
    "Nandayure": [
      "Bejuco",
      "Carmona",
      "Porvenir",
      "San Pablo",
      "Santa Rita",
      "Zapotal"
    ],
    "La Cruz": [
      "La Cruz",
      "La Garita",
      "Santa Cecilia",
      "Santa Elena"
    ],
    "Hojancha": [
      "Hojancha",
      "Huacas",
      "Matambú",
      "Monte Romo",
      "Puerto Carrillo"
    ]
  },
  "Puntarenas": {
    "Puntarenas": [
      "Acapulco",
      "Arancibia",
      "Barranca",
      "Chacarita",
      "Chira",
      "Chomes",
      "Cóbano",
      "El Roble",
      "Guacimal",
      "Isla del Coco",
      "Lepanto",
      "Manzanillo",
      "Paquera",
      "Pitahaya",
      "Puntarenas"
    ],
    "Esparza": [
      "Caldera",
      "Espíritu Santo",
      "Macacona",
      "San Jerónimo",
      "San Juan Grande",
      "San Rafael"
    ],
    "Buenos Aires": [
      "Biolley",
      "Boruca",
      "Brunka",
      "Buenos Aires",
      "Cabagra",
      "Chánguena",
      "Colinas",
      "Pilas",
      "Potrero Grande",
      "Volcán"
    ],
    "Montes de Oro": [
      "La Unión",
      "Miramar",
      "San Isidro"
    ],
    "Osa": [
      "Bahía Ballena",
      "Bahía Drake",
      "Palmar",
      "Piedras Blancas",
      "Puerto Cortés",
      "Sierpe"
    ],
    "Quepos": [
      "Naranjito",
      "Quepos",
      "Savegre"
    ],
    "Golfito": [
      "Golfito",
      "Guaycará",
      "Pavón"
    ],
    "Coto Brus": [
      "Aguabuena",
      "Gutiérrez Braun",
      "Limoncito",
      "Pittier",
      "Sabalito",
      "San Vito"
    ],
    "Parrita": [
      "Parrita"
    ],
    "Corredores": [
      "Canoas",
      "Corredor",
      "La Cuesta",
      "Laurel"
    ],
    "Garabito": [
      "Jacó",
      "Lagunillas",
      "Tárcoles"
    ],
    "Monteverde": [
      "Monteverde"
    ],
    "Puerto Jiménez": [
      "Puerto Jiménez"
    ]
  },
  "Limón": {
    "Limón": [
      "Limón",
      "Matama",
      "Río Blanco",
      "Valle La Estrella"
    ],
    "Pococí": [
      "Cariari",
      "Colorado",
      "Guápiles",
      "Jiménez",
      "La Colonia",
      "Rita",
      "Roxana"
    ],
    "Siquirres": [
      "Alegría",
      "El Cairo",
      "Florida",
      "Germania",
      "Pacuarito",
      "Reventazón",
      "Siquirres"
    ],
    "Talamanca": [
      "Bratsi",
      "Cahuita",
      "Sixaola",
      "Telire"
    ],
    "Matina": [
      "Batán",
      "Carrandí",
      "Matina"
    ],
    "Guácimo": [
      "Duacarí",
      "Guácimo",
      "Mercedes",
      "Pocora",
      "Río Jiménez"
    ]
  }
};

export const distritosOf = (province: string, canton: string): string[] => DISTRITOS[province]?.[canton] ?? [];

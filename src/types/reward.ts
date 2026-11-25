import { MonsterElement } from './monster';

export const REWARD_LEVEL_LIMITS = { min: 1, max: 5 } as const;

export const REWARD_COUNT_LIMITS = { min: 1, max: 10 } as const;

export const REWARD_CATEGORIES = [
  'oro',
  'armas',
  'proteccion',
  'periferico',
  'monturas',
  'magicos',
  'alquimia',
  'cocina',
  'materiales',
  'herramientas',
  'bienes',
  'gemas',
  'intangibles',
] as const;

export type RewardCategory = (typeof REWARD_CATEGORIES)[number];

export const REWARD_CATEGORY_LABELS: Record<RewardCategory, string> = {
  oro: 'Oro',
  armas: 'Armas',
  proteccion: 'Protección',
  periferico: 'Accesorios',
  monturas: 'Monturas y Compañeros',
  magicos: 'Objetos Mágicos',
  alquimia: 'Alquimia',
  cocina: 'Cocina y Provisiones',
  materiales: 'Materiales',
  herramientas: 'Herramientas',
  bienes: 'Bienes Varios',
  gemas: 'Gemas y Objetos de Arte',
  intangibles: 'Intangibles',
};

export interface RewardItem {
  id: string;
  category: RewardCategory;
  name: string;
  quality: number;
  description: string;
  value: number;
  element?: MonsterElement;
}

export const QUALITY_LABELS = [
  'Mediocre',
  'Regular',
  'Buena',
  'Excelente',
  'Perfecta',
  'Legendaria',
];

// Costo de aplicar la mejora número N según su nivel (x posición, 1ra, 2da...)
export const ENHANCEMENT_COST = [0, 5, 10, 20];

// Distribución de calidad del botín según el nivel de la misión
export const QUALITY_WEIGHTS: Record<number, Record<number, number>> = {
  1: { 1: 9, 2: 1 },
  2: { 1: 2, 2: 6, 3: 2 },
  3: { 2: 2, 3: 6, 4: 2 },
  4: { 3: 2, 4: 6, 5: 2 },
  5: { 4: 3, 5: 7 },
};

// Rango de oro del botín por nivel de misión (promedios de gremios)
export const GOLD_RANGES: Record<number, [number, number]> = {
  1: [30, 70],
  2: [80, 140],
  3: [180, 290],
  4: [400, 620],
  5: [900, 1400],
};

// Valor base de equipo (sin materiales) por calidad: 5/15/50/200/500
export const EQUIPMENT_VALUE = [0, 5, 15, 50, 200, 500];

export const WEAPON_STYLES: {
  label: string;
  weapons: string[];
  bono: number;
}[] = [
  {
    label: 'Desarmado',
    bono: 0,
    weapons: ['Guantes', 'Vendas', 'Nudilleras', 'Brazales', 'Tatuajes'],
  },
  {
    label: 'Pequeña',
    bono: 1,
    weapons: ['Cuchillo', 'Daga', 'Puñal', 'Estilete'],
  },
  {
    label: 'Mediana',
    bono: 2,
    weapons: ['Espada', 'Hacha de mano', 'Garrote', 'Cimitarra', 'Estoque'],
  },
  { label: 'Larga', bono: 2, weapons: ['Lanza', 'Alabarda', 'Pica'] },
  {
    label: 'Pesada',
    bono: 3,
    weapons: ['Hacha a dos manos', 'Mazo', 'Martillo de guerra', 'Espadón'],
  },
  {
    label: 'Distancia',
    bono: 2,
    weapons: ['Arco', 'Ballesta', 'Jabalina', 'Báculo', 'Varita', 'Cetro', 'Arco largo', 'Instrumento'],
  },
];

export const PROTECTION_ITEMS = [
  'Armadura ligera',
  'Armadura media',
  'Armadura pesada',
  'Túnica ligera',
  'Túnica media',
  'Túnica pesada',
  'Escudo pequeño',
  'Escudo mediano',
  'Escudo pesado',
];

export const PERIPHERAL_SLOTS = [
  { slot: 'Cabeza', items: ['Sombrero', 'Yelmo', 'Capucha', 'Corona'] },
  { slot: 'Manos', items: ['Guantelete', 'Brazalete', 'Guantes finos'] },
  { slot: 'Pies', items: ['Botas', 'Zapatos', 'Sandalias'] },
  { slot: 'Espalda', items: ['Capa', 'Manto', 'Bufanda'] },
  { slot: 'Joyería', items: ['Anillo', 'Pendientes', 'Pulsera', 'Amuleto'] },
];

export const PERIPHERAL_EFFECTS: ((level: number) => string)[] = [
  (l) => `+${l} a la Resistencia Física`,
  (l) => `+${l} a la Resistencia Mental`,
  (l) => `+${l} a la Resistencia Emocional`,
  (l) => `+${l} a la Resistencia Espiritual`,
  (l) => `+${l * 5} a la Iniciativa`,
  (l) => `+${l * 5} a las Acrobacias`,
  (l) => `+${l * 5} al Atletismo`,
  (l) => `+${l * 5} al Sigilo`,
  (l) => `+${l * 5} a la Prestidigitación`,
  (l) => `+${l * 5} a una Habilidad`,
  (l) => `+${l * 5} a un Conocimiento`,
  (l) => `+${l * 5} a una Habilidad de Creación`,
  (l) => `+${l} al Esfuerzo Máximo`,
  (l) => `+${l * 5} al Maná Máximo`,
  (l) =>
    `+${l} ${l === 1 ? 'casillero' : 'casilleros'} de movimiento`,
  () => 'Visión en la oscuridad',
  () => 'Respiración acuática',
  () => 'Oído agudo',
  () => 'Olfato de rastreo',
  () => 'Paso silencioso',
  () => 'Manos firmes',
  () => 'Impermeabilidad al clima',
  () => 'Termorregulación',
  () => 'Equilibrio sobrenatural',
  () => 'Memoria eidética',
  () => 'Lengua de plata',
  () => 'Ancla espiritual (protege el alma)',
  () => 'Percepción de corrientes de Maná',
];

export const MOUNTS_BY_QUALITY: Record<number, string[]> = {
  1: ['Mula de carga', 'Poni viejo', 'Burro', 'Yegua de labranza', 'Pony de las colinas'],
  2: [
    'Caballo de monta estándar',
    'Camello de viaje',
    'Jaca resistente',
    'Yegua veloz',
    'Rocín de batalla',
  ],
  3: [
    'Corcel de guerra',
    'Bestia entrenada',
    'Lobo gigante adiestrado',
    'Alce de batalla',
    'Jabatín montado',
  ],
  4: [
    'Caballo de guerra de élite',
    'Grifo joven',
    'Lince gigante de las nieves',
    'Aigla de guerra',
    'Rinoceronte blindado',
  ],
  5: [
    'Pegaso legendario',
    'Draco menor',
    'Unicornio de bosque',
    'Grifo anciano',
    'Mantícora domada',
  ],
};

export const MOUNT_VALUES = [0, 10, 20, 40, 80, 120];

export const MOUNT_EFFECTS: ((level: number) => string)[] = [
  () => 'Sentidos agudos',
  (l) => `+${l * 5} a la Defensa pasiva`,
  (l) => `+${l * 5} a la Iniciativa`,
  (l) =>
    `+${l} ${l === 1 ? 'casilla' : 'casillas'} extra de movimiento`,
  () => 'Inteligencia humana',
  () => 'Daño elemental en ataques naturales',
  () => 'Capacidad de vuelo',
  (l) => `Aliento mágico (Nivel ${l})`,
  () => 'Inmune al Terror',
  () => 'Carga adicional considerable',
  () => 'Incansable en los viajes',
  () => 'Salto prodigioso',
  () => 'Nado veloz',
  () => 'Pisadas silenciosas',
  () => 'Vínculo telepático con su jinete',
  () => 'Instinto de supervivencia',
  () => 'Orientación innata',
];

export const MAGIC_OBJECTS = {
  combate: {
    values: [30, 100, 300],
    items: [
      'Báculo alterador de terreno',
      'Capa de invisibilidad temporal',
      'Amuleto de proyectiles arcanos',
      'Anillo de absorción elemental',
      'Reliquia de proyección mística',
      'Guante de rayo energético',
      'Cetro de vendaval cortante',
      'Pectoral de piel de piedra',
      'Pulsera de tentáculos espirituales',
      'Casco de mirada paralizante',
      'Látigo de llamas vivas',
      'Broche del eco aturdidor',
      'Anillo de pasos sombríos',
      'Colgante del espíritu guardián',
      'Foco de simulacro ilusorio',
      'Brazalete de raíces aprehensoras',
      'Percutor de hielo punzante',
    ],
  },
  util: {
    values: [10, 40, 100],
    items: [
      'Bolsa de contención extradimensional',
      'Botas de caminar sobre el agua',
      'Piedra de luz continua',
      'Marmita de auto-cocción',
      'Brújula de rastreo mágico',
      'Cordón de amarre encantado',
      'Pluma de escritura veloz',
      'Lentes de visión arcano',
      'Cuerda de escalada autoenrollable',
      'Tienda plegable instantánea',
      'Cantimplora inagotable',
      'Manta termorreguladora',
      'Espejo de mensajería',
      'Llave maestra rúnica',
      'Frasco de oxígeno espiritual',
      'Candelabro del descanso profundo',
    ],
  },
};

export const SCROLL_POINT_EFFECTS = [
  'Abrecandados',
  'Mensaje susurrado',
  'Luz continua',
  'Pasos del viento',
  'Escudo de correr',
  'Mano espectral',
];

// Valor de un pergamino según el nivel de su efecto: 10 / 25 / 60
export const SCROLL_VALUES = [0, 10, 25, 60];

export const DOMAINS = [
  'Agua',
  'Fuego',
  'Tierra',
  'Aire',
  'Hielo',
  'Energía',
  'Mineral',
  'Sonido',
  'Luz',
  'Oscuridad',
  'Magia Corporal',
  'Magia Mental',
  'Magia del Corazón',
  'Magia del Alma',
  'Invocación Espiritual',
  'Control Espiritual',
  'Espacio',
  'Tiempo',
  'Percepción',
  'Adivinación',
  'Control Mágico',
  'Potencia Mágica',
  'Fortuna',
];

export const ELEMENTAL_DOMAIN_ELEMENTS: Record<string, MonsterElement> = {
  Agua: 'agua',
  Fuego: 'fuego',
  Tierra: 'tierra',
  Aire: 'aire',
  Hielo: 'hielo',
  Energía: 'energia',
  Mineral: 'mineral',
  Sonido: 'sonido',
  Luz: 'luz',
  Oscuridad: 'oscuridad',
};

export const PHYSICAL_ENHANCEMENTS: ((level: number) => string)[] = [
  (l) => `+${l} a la durabilidad`,
  (l) => `+${l} al bono de daño`,
  (l) => `+${l} al bono de resistencia`,
  (l) => `+${l * 5} al ataque`,
  (l) => `+${l * 5} al bloqueo`,
  (l) => `+${l * 5} a la defensa pasiva`,
  (l) => `+${l} a una maniobra de combate`,
  (l) => `+${l} a una habilidad especial`,
  (l) => `+${l} a un talento pasivo`,
  (l) => `+${l * 5} a la Tradición Mágica`,
];

export const POTION_TYPES: { name: string; desc: string }[] = [
  { name: 'Poción de Recuperación', desc: 'Restaura HP al consumirla' },
  { name: 'Tónico de Maná', desc: 'Restaura PM al consumirlo' },
  { name: 'Elixir de Dominio', desc: 'Efecto arcano de un solo uso' },
  { name: 'Veneno', desc: 'Se aplica a un arma; efecto = Calidad' },
  { name: 'Aceite imbuidor', desc: 'Imbuye un arma con un elemento temporalmente' },
  { name: 'Antídoto', desc: 'Neutraliza venenos y toxinas' },
  { name: 'Frasco de humo denso', desc: 'Nube de humo no tóxico' },
  { name: 'Fuego alquímico', desc: 'Compuesto volátil inflamable' },
  { name: 'Catalizador de extensión', desc: 'Extiende la duración de otra creación' },
  { name: 'Brebaje de coraje', desc: '+1k0 a la Resistencia al Terror' },
  { name: 'Tónico de resistencia', desc: '+1 temporal a una Resistencia' },
  { name: 'Elixir de esfuerzo', desc: 'Esfuerzo Máx. temporal = Calidad' },
];

// Valor por unidad de poción según calidad: 1/2/5/15/40
export const POTION_VALUES = [0, 1, 2, 5, 15, 40];

export const PROVISION_VALUES = [0, 1, 3, 6, 10, 20];

// Cerveza (barril) y vino (botella) por calidad 1-4
export const BEER_VALUES = [0, 0.05, 0.2, 0.5, 1];
export const WINE_VALUES = [0, 0.5, 1, 5, 20];

export const MATERIAL_CREATION_TYPES = [
  'Herrería',
  'Artesanía',
  'Sastrería',
  'Mecánica',
  'Cristal de Mana',
];

export const MATERIAL_ORGANIC_TYPES = ['Alquimia', 'Cocina'];

// Valor por unidad de material: equipo 1/3/10/40/100, orgánico 1/2/5/15/40
export const EQUIPMENT_MATERIAL_VALUES = [0, 1, 3, 10, 40, 100];
export const ORGANIC_MATERIAL_VALUES = [0, 1, 2, 5, 15, 40];

export const TOOL_TYPES = [
  'Alquimia',
  'Artesanía',
  'Cocina',
  'Encantar',
  'Herrería',
  'Mecánica',
  'Sastrería',
];

export const TOOL_VALUES = [0, 1, 5, 15, 50, 150];

export const TRADITIONS = [
  'Pacto Espiritual',
  'Devoción',
  'Palabra Verdadera',
  'Magia Rúnica',
  'Mecanomancia',
  'Canalización Artística',
  'Trance Místico',
  'Artes Marciales',
  'Encantamiento Marcial',
  'Magia de Sangre',
];

export const MISC_GOODS: { name: string; value: number }[] = [
  { name: 'Instrumento musical', value: 5 },
  { name: 'Instrumento de maestría', value: 25 },
  { name: 'Libro', value: 15 },
  { name: 'Carpa para 4', value: 10 },
  { name: 'Carro', value: 15 },
  { name: 'Carreta', value: 35 },
  { name: 'Carruaje', value: 100 },
  { name: 'Envío de mensaje regional', value: 0.5 },
  { name: 'Pasaje de transporte', value: 2 },
];

export const GEM_NAMES = [
  'Rubí',
  'Esmeralda',
  'Zafiro',
  'Perla',
  'Ópalo',
  'Amatista',
  'Diamante menor',
];

export const ART_OBJECT_NAMES = [
  'Jarrón de plata',
  'Estatua tallada',
  'Colgante de oro',
  'Cáliz repujado',
  'Máscara ceremonial',
  'Tapiz bordado',
];

// Valor de gemas/objetos de arte por calidad
export const GEM_VALUES = [0, 10, 30, 100, 250, 600];

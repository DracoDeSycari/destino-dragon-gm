// Catálogo de equipamiento para el creador de personajes.
// Espeja src/types/reward.ts del proyecto destino-dragon-gm (reglas cerradas).

export const QUALITY_LABELS = [
  '',
  'Mediocre',
  'Regular',
  'Buena',
  'Excelente',
  'Perfecta',
  'Legendaria',
] as const;

// Armas: estilos y ejemplos de armas (nombre editable igualmente).
// El escudo es un arma: bono de daño +1 y RF solo en bloqueo según su tipo.
export const WEAPON_STYLES = [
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
    twoHanded: true,
    weapons: ['Espada', 'Hacha de mano', 'Garrote', 'Cimitarra', 'Estoque'],
  },
  {
    label: 'Larga',
    bono: 2,
    weapons: ['Lanza', 'Alabarda', 'Pica'],
  },
  {
    label: 'Pesada',
    bono: 3,
    weapons: ['Hacha a dos manos', 'Mazo', 'Martillo de guerra', 'Espadón'],
  },
  {
    label: 'Distancia',
    bono: 2,
    ranged: true,
    weapons: ['Arco', 'Ballesta', 'Jabalina', 'Báculo', 'Varita', 'Cetro', 'Arco largo', 'Instrumento'],
  },
  {
    label: 'Escudo',
    bono: 1,
    shield: true,
    weapons: ['Escudo pequeño', 'Broquel', 'Rodela', 'Escudo mediano', 'Escudo pesado', 'Almófar'],
  },
] as const;

export type WeaponStyleLabel = (typeof WEAPON_STYLES)[number]['label'];

export const ARMOR_TIERS = ['Ligera', 'Media', 'Pesada'] as const;
export type ArmorTier = (typeof ARMOR_TIERS)[number];

// Armaduras: RF +1/+2/+3 con penalizador -5/-10/-15 a la Defensa pasiva.
export const ARMOR_RF: Record<ArmorTier, number> = {
  Ligera: 1,
  Media: 2,
  Pesada: 3,
};
export const ARMOR_PENALTY: Record<ArmorTier, number> = {
  Ligera: -5,
  Media: -10,
  Pesada: -15,
};

// Túnicas: Resistencia Espiritual +1/+2/+3 sin penalizador.
export const TUNIC_RE: Record<ArmorTier, number> = {
  Ligera: 1,
  Media: 2,
  Pesada: 3,
};

// Escudos: RF +1/+2/+3 con maniobra de bloqueo; no cuenta para la RF total.
export const SHIELD_RF: Record<ArmorTier, number> = {
  Ligera: 1,
  Media: 2,
  Pesada: 3,
};

export const ARMOR_PIECE_NAMES: Record<ArmorTier, string[]> = {
  Ligera: ['Cota de cuero', 'Brigandina', 'Gambesón'],
  Media: ['Cota de malla', 'Coraza ligera', 'Media armadura'],
  Pesada: ['Armadura de placas', 'Atuendo completo'],
};

export const TUNIC_PIECE_NAMES: Record<ArmorTier, string[]> = {
  Ligera: ['Túnica ligera', 'Roba de viaje'],
  Media: ['Túnica media', 'Roba encantada'],
  Pesada: ['Túnica pesada', 'Manto rúnico'],
};

export const SHIELD_PIECE_NAMES: Record<ArmorTier, string[]> = {
  Ligera: ['Escudo pequeño', 'Broquel'],
  Media: ['Escudo mediano', 'Rodela'],
  Pesada: ['Escudo pesado', 'Almófar'],
};

// Mejoras físicas (nivel 1-3, texto dinámico).
export const PHYSICAL_MEJORAS = [
  '+N a la durabilidad',
  '+N al bono de daño',
  '+N al bono de resistencia',
  '+N*5 al ataque',
  '+N*5 al bloqueo',
  '+N*5 a la defensa pasiva',
  '+N a una maniobra de combate',
  '+N a una habilidad especial',
  '+N a un talento pasivo',
  '+N*5 a la Tradición Mágica',
] as const;

// Mejoras mágicas: elemento o dominio (aplica el dominio, nivel = N).
export const MAGIC_ELEMENTS = [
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
] as const;

export const MAGIC_DOMAINS = [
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
] as const;

// Mejoras que requieren elegir un objetivo (resistencia/maniobra/etc.).
export const MEJORA_OBJETIVO_TEMPLATES = [
  '+N al bono de resistencia',
  '+N a una maniobra de combate',
  '+N a una habilidad especial',
  '+N a un talento pasivo',
  '+N*5 a la Tradición Mágica',
] as const;

export const PHYSICAL_RESIST_TARGETS = [
  'Física',
  'Mental',
  'Emocional',
  'Espiritual',
] as const;

// Ranuras de equipo periférico.
export const PERIPHERAL_SLOTS = [
  { slot: 'Cabeza', items: ['Sombrero', 'Yelmo', 'Capucha', 'Corona'] },
  { slot: 'Manos', items: ['Guantelete', 'Brazalete', 'Guantes finos'] },
  { slot: 'Pies', items: ['Botas', 'Zapatos', 'Sandalias'] },
  { slot: 'Espalda', items: ['Capa', 'Manto', 'Bufanda'] },
  { slot: 'Joyería', items: ['Anillo', 'Pendientes', 'Pulsera', 'Amuleto'] },
] as const;

// Efectos posibles de un periférico (calidad 3+; nivel N ≤ calidad - 2).
// 'resist' exige elegir tipo; 'habilidad'/'conocimiento'/'creacion' exigen
// elegir un ítem del catálogo; 'texto' requiere descripción.
export interface PerifericoEfecto {
  label: string;
  resist?: boolean;
  habilidad?: boolean;
  conocimiento?: boolean;
  creacion?: boolean;
  texto?: boolean;
  conNivel?: boolean;
}

export const PERIPHERAL_EFFECTS: PerifericoEfecto[] = [
  { label: '+N a Resistencia', resist: true, conNivel: true },
  { label: 'Iniciativa (nivel × 5)', conNivel: true },
  { label: 'Esfuerzo (nivel × 1)', conNivel: true },
  { label: 'Maná (nivel × 5)', conNivel: true },
  { label: 'Una Habilidad (nivel × 5)', habilidad: true, conNivel: true },
  { label: 'Un Conocimiento (nivel × 5)', conocimiento: true, conNivel: true },
  { label: 'Habilidades de Creación (nivel × 5)', creacion: true, conNivel: true },
  { label: 'Casilleros de movimiento (nivel × 1)', conNivel: true },
  { label: 'Ancla espiritual' },
  { label: 'Efecto mágico', texto: true },
];

// Monturas: piezas extra con calidad y efecto (reglas de piezas standard).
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

// Efectos de montura (texto dinámico con N = nivel de la mejora).
export const MOUNT_EFFECTS = [
  '+N*5 a la Defensa pasiva',
  '+N*5 a la Iniciativa',
  '+N casillas extra de movimiento',
  'Capacidad de vuelo',
  'Inmune al Terror',
  'Vínculo telepático con su jinete',
] as const;

// Entrada especial: texto libre que escribe el personaje.
export const MOUNT_CUSTOM_EFFECT = 'Texto libre (escribir)';

// Desgaste inicial = calidad × 2.
export function wearForQuality(quality: number): number {
  return Math.max(0, Math.round(quality)) * 2;
}

// Máximo de mejoras de una pieza: calidad - 1 (cero si calidad 1).
export function maxMejoras(quality: number): number {
  return Math.max(0, quality - 1);
}

// Máximo nivel de una mejora: 1-3, siempre y cuando haya lugar.
export const MEJORA_MAX_NIVEL = 3;

// Periféricos: como máximo 1 mejora, con nivel ≤ calidad - 2.
export function perifericoMaxMejoraNivel(quality: number): number {
  return Math.max(0, quality - 2);
}

// Valores anchos para modal de estilo de armas.
export const ALCANCES = ['Corto', 'Medio', 'Largo'] as const;
export type Alcance = (typeof ALCANCES)[number];

// Armas a distancia: atributo que calcula el daño del proyectil.
// Fuerza = proyectil sólido, Carisma = musical, Voluntad = mágico.
export const RANGED_DAMAGE_ATTRIBUTES = [
  { attr: 'Fuerza', detalle: 'proyectil sólido' },
  { attr: 'Carisma', detalle: 'proyectil musical' },
  { attr: 'Voluntad', detalle: 'proyectil mágico' },
] as const;
export type RangedDamageAttribute =
  (typeof RANGED_DAMAGE_ATTRIBUTES)[number]['attr'];

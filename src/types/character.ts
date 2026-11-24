export const ATTRIBUTE_KEYS = [
  'fuerza',
  'destreza',
  'inteligencia',
  'percepcion',
  'carisma',
  'coraje',
  'voluntad',
  'consciencia',
] as const;

export type AttributeKey = (typeof ATTRIBUTE_KEYS)[number];

export const ATTRIBUTE_LABELS: Record<AttributeKey, string> = {
  fuerza: 'Fuerza',
  destreza: 'Destreza',
  percepcion: 'Percepción',
  inteligencia: 'Inteligencia',
  carisma: 'Carisma',
  coraje: 'Coraje',
  voluntad: 'Voluntad',
  consciencia: 'Consciencia',
};

export const REALMS = ['Faerwin', 'Linier', 'Sycari', 'Zagfar'] as const;
export type Realm = (typeof REALMS)[number];

export const LEVEL_LIMITS = { min: 1, max: 5 } as const;

export const ATTRIBUTE_LIMITS = { min: 1, max: 5 } as const;

// Calidad de equipo, accesorios, herramientas e ítems generales, y nivel de
// material. El tope 6 solo se usa para mostrar piezas "Legendaria" (la GM no
// genera botín por encima de 5).
export const QUALITY_MAX = 6;

export const RESOURCE_LIMITS = {
  hp: { min: 1, max: 14 },
  effort: { min: 1, max: 15 },
  mana: { min: 1, max: 55 },
} as const;

export const DAMAGE_ATTRIBUTE_KEYS = [
  'fuerza',
  'carisma',
  'inteligencia',
  'voluntad',
] as const;

export type DamageAttributeKey = (typeof DAMAGE_ATTRIBUTE_KEYS)[number];

export type CharacterAttributes = Record<AttributeKey, number>;

export interface CharacterResources {
  maxHp: number;
  currentHp: number;
  maxEffort: number;
  currentEffort: number;
  maxMana: number;
  currentMana: number;
}

export interface CharacterStatuses {
  wellFedLevel: number;
  badlyFed: boolean;
  wellRested: boolean;
  badlyRested: boolean;
}

export function createEmptyStatuses(): CharacterStatuses {
  return {
    wellFedLevel: 0,
    badlyFed: false,
    wellRested: false,
    badlyRested: false,
  };
}

export const WELL_FED_MAX_LEVEL = 5;

export function effectiveMaxEffort(
  baseMax: number,
  statuses: CharacterStatuses
): number {
  return baseMax + statuses.wellFedLevel - (statuses.badlyFed ? 1 : 0);
}

export interface CharacterCoins {
  gold: number;
  silver: number;
  copper: number;
}

export function createEmptyCoins(): CharacterCoins {
  return { gold: 0, silver: 0, copper: 0 };
}

export const MATERIAL_TYPES = [
  'alquimia',
  'artesania',
  'cocina',
  'herreria',
  'mecanica',
  'sastreria',
  'cristal_mana',
] as const;

export type MaterialType = (typeof MATERIAL_TYPES)[number];

export const MATERIAL_TYPE_LABELS: Record<MaterialType, string> = {
  alquimia: 'Alquimia',
  artesania: 'Artesanía',
  cocina: 'Cocina',
  herreria: 'Herrería',
  mecanica: 'Mecánica',
  sastreria: 'Sastrería',
  cristal_mana: 'Cristal de Mana',
};

export const MATERIAL_LEVEL_LIMITS = { min: 1, max: QUALITY_MAX } as const;

export const MATERIAL_ELEMENTS = [
  'ninguna',
  'agua',
  'aire',
  'energia',
  'fuego',
  'hielo',
  'luz',
  'mineral',
  'oscuridad',
  'sonido',
  'tierra',
] as const;

export type MaterialElement = (typeof MATERIAL_ELEMENTS)[number];

export const MATERIAL_ELEMENT_LABELS: Record<MaterialElement, string> = {
  ninguna: 'Ninguna',
  agua: 'Agua',
  aire: 'Aire',
  energia: 'Energía',
  fuego: 'Fuego',
  hielo: 'Hielo',
  luz: 'Luz',
  mineral: 'Mineral',
  oscuridad: 'Oscuridad',
  sonido: 'Sonido',
  tierra: 'Tierra',
};

export interface MaterialItem {
  id: string;
  type: MaterialType;
  level: number;
  element: MaterialElement;
  quantity: number;
}

export const TOOL_TYPES = [
  'alquimia',
  'artesania',
  'cocinar',
  'encantar',
  'herreria',
  'mecanica',
  'sastreria',
] as const;

export type ToolType = (typeof TOOL_TYPES)[number];

export const TOOL_TYPE_LABELS: Record<ToolType, string> = {
  alquimia: 'Alquimia',
  artesania: 'Artesanía',
  cocinar: 'Cocinar',
  encantar: 'Encantar',
  herreria: 'Herrería',
  mecanica: 'Mecánica',
  sastreria: 'Sastrería',
};

export const TOOL_QUALITY_LIMITS = { min: 1, max: QUALITY_MAX } as const;

export const TOOL_BONUS_OPTIONS = [0, 5, 10, 15] as const;

export interface ToolItem {
  id: string;
  type: ToolType;
  quality: number;
  bonus: number;
}

// Inventario general: ítems libres con nombre a elección, calidad 1-6 y
// cantidad editable con botones (llega a 0 y se elimina).
export interface GeneralItem {
  id: string;
  name: string;
  quality: number;
  quantity: number;
}

export const GENERAL_QUALITY_LIMITS = { min: 1, max: QUALITY_MAX } as const;

// Fama de la ficha (publicada por la app Combat): título + bonificador libre
// (informativo) con nivel 1-3. Espejo EXACTO del shape de Combat.
export interface FamaItem {
  id: string;
  titulo: string;
  bonificador: string;
  nivel: number;
}

// Snapshot de combate derivado, publicado por la app Combat al guardar.
// La GM NO recalcula este bloque: solo lo valida y lo muestra.
export interface CalculosPersonaje {
  resistencias: {
    fisica: {
      base: number | null;
      equipo: number;
      total: number;
      escudoEquipado: boolean;
      escudoBono: number;
      totalConEscudo: number;
    };
    mental: { base: number | null; equipo: number; total: number };
    emocional: { base: number | null; equipo: number; total: number };
    espiritual: { base: number | null; equipo: number; total: number };
  };
  defensaPasiva: {
    base: number | null;
    equipo: number;
    armor: number;
    total: number;
  };
  danos: {
    principal: number | null;
    principalBono: number;
    secundaria: number | null;
    secundariaBono: number;
    magico: number | null;
    magicoBono: number | null;
    magicoAtributo: string | null;
  };
  recursos: {
    hp: number;
    hpMax: number;
    esfuerzo: number;
    esfuerzoMax: number;
    mana: number;
    manaMax: number;
  };
  movimiento: { total: number; fuentes: string[] };
  pool: number;
  estados: string[];
}

// Agrupaciones del personaje (ficha): cada una con nivel 0-5; las de nivel
// mayor a 0 aparecen como ficha (ListBlock con nombre + valor). Sin costo XP.
export const AGRUPACION_NAMES = [
  'Mercenarios',
  'Cazadores',
  'Asesinos',
  'Trovadores',
  'Ladrones',
  'La Antigua Orden',
] as const;

export type AgrupacionName = (typeof AGRUPACION_NAMES)[number];

export const AGRUPACION_MAX_NIVEL = 5;

export const EQUIPMENT_OPTIONS = [0, 2, 4, 6, 8, 10] as const;

export type EquipmentKey =
  | 'mainWeapon'
  | 'secondaryWeapon'
  | 'armor'
  | 'tunic'
  | 'shield'
  | 'montura';

export const EQUIPMENT_KEYS = [
  'mainWeapon',
  'secondaryWeapon',
  'armor',
  'tunic',
  'shield',
  'montura',
] as const;

export const EQUIPMENT_LABELS: Record<EquipmentKey, string> = {
  mainWeapon: 'Arma Principal',
  secondaryWeapon: 'Arma Secundaria',
  armor: 'Armadura',
  tunic: 'Túnica',
  shield: 'Escudo',
  montura: 'Montura',
};

export interface EquipmentItem {
  name: string;
  max: number;
  current: number;
  quality?: number;
  style?: string;
  twoHanded?: boolean;
  alcance?: 'Corto' | 'Medio' | 'Largo' | '';
  atributoDano?: 'Fuerza' | 'Carisma' | 'Voluntad' | '';
  tier?: 'Ligera' | 'Media' | 'Pesada' | '';
  element?: MaterialElement;
  mejoras?: EquipmentMejora[];
  // Pieza forjada por enanos: sube el tope de mejoras (calidad en vez de
  // calidad - 1). La montura nunca se forja.
  forjadoEnano?: boolean;
}

export interface EquipmentMejora {
  kind: 'fisica' | 'magica' | 'texto';
  nombre: string;
  nivel: number;
}

export interface PerifericoItem {
  id: string;
  slot: string;
  name: string;
  quality: number;
  mejoras?: EquipmentMejora[];
  // Accesorio forjado por enanos: permite una segunda mejora.
  forjadoEnano?: boolean;
  // @deprecated Formato legado (una sola mejora). Solo se lee al normalizar;
  // nunca se persiste.
  mejora?: EquipmentMejora | null;
}

export type CharacterEquipment = Record<EquipmentKey, EquipmentItem>;

export function createEmptyEquipment(
  equipment?: CharacterEquipment
): CharacterEquipment {
  const normalizeItem = (key: EquipmentKey): EquipmentItem => {
    const existing = equipment?.[key];
    const def: EquipmentItem = { name: '', max: 0, current: 0 };
    if (!existing) return def;
    return {
      ...def,
      ...existing,
      name: existing.name || '',
      max: existing.max || 0,
      current:
        existing.current === undefined ? existing.max || 0 : existing.current,
    };
  };
  return {
    mainWeapon: normalizeItem('mainWeapon'),
    secondaryWeapon: normalizeItem('secondaryWeapon'),
    armor: normalizeItem('armor'),
    tunic: normalizeItem('tunic'),
    shield: normalizeItem('shield'),
    montura: normalizeItem('montura'),
  };
}

export interface Mission {
  id: string;
  text: string;
  done: boolean;
}

export interface Character {
  id: string;
  name: string;
  race: string;
  realm: string;
  level: number;
  attributes: CharacterAttributes;
  resources: CharacterResources;
  statuses: CharacterStatuses;
  equipment: CharacterEquipment;
  periferico: PerifericoItem[];
  coins: CharacterCoins;
  materials: MaterialItem[];
  tools: ToolItem[];
  general: GeneralItem[];
  profesion: string;
  missions: Mission[];
  sheetRef: SheetRef | null;
  sheet: CharacterSheetData | null;
  // XP recibida del narrador sin invertir.
  xp: number;
  // XP ya invertida en mejoras (acumulado histórico; informativo).
  xpInvertida?: number;
  // Puntos del narrador (0-5), se gastan tras una tirada.
  interpretacion: number;
  heroismo: number;
  ancestorPowers?: Record<string, string>;
  ancestorActivo?: boolean;
  // Publicado por la app Combat; la GM NO recalcula.
  sangreDragon?: number;
  fama?: FamaItem[];
  calculos?: CalculosPersonaje;
  // Mesa: publica este personaje en la RTDB con cada guardado.
  publicarEnMesa?: boolean;
}

export interface SheetRef {
  spreadsheetId: string;
  gid: number | null;
}

export interface SheetListItem {
  name: string;
  value: number | null;
}

export const SHEET_LIST_KEYS = [
  'habilidades',
  'conocimientos',
  'estilos',
  'maniobrasMarciales',
  'maniobrasMisticas',
  'creacion',
  'especiales',
  'pasivas',
  'tradicionesMagicas',
  'dominiosMagicos',
] as const;

export type SheetListKey = (typeof SHEET_LIST_KEYS)[number];

export const SHEET_LIST_LABELS: Record<SheetListKey, string> = {
  habilidades: 'Habilidades',
  conocimientos: 'Conocimientos',
  estilos: 'Estilos',
  maniobrasMarciales: 'Maniobras Marciales',
  maniobrasMisticas: 'Maniobras Místicas',
  creacion: 'Creación',
  especiales: 'Especiales',
  pasivas: 'Pasivas',
  tradicionesMagicas: 'Tradiciones Mágicas',
  dominiosMagicos: 'Dominios Mágicos',
};

export type CharacterSheetLists = Record<SheetListKey, SheetListItem[]>;

export type SheetResistencias = {
  fisica: number | null;
  mental: number | null;
  emocional: number | null;
  espiritual: number | null;
};

export interface SheetWeapon {
  name: string;
  quality: number | null;
  damage: string;
  wear: string;
  price: string;
  effects: string;
}

export interface SheetArmor {
  name: string;
  quality: number | null;
  bonus: string;
  penalty: string;
  wear: string;
  price: string;
  effects: string;
}

export interface SheetGear {
  section: string;
  name: string;
  quality: number | null;
  effects: string;
}

export interface SheetTunic {
  name: string;
  quality: number | null;
  bonus: string;
  wear: string;
  price: string;
  effects: string;
}

export interface SheetNamedValue {
  name: string;
  value: string;
  effects: string;
}

export interface CharacterSheetData {
  resistenciasBase: SheetResistencias;
  resistenciasTotal: SheetResistencias;
  defensaPasiva: number | null;
  lists: CharacterSheetLists;
  agrupaciones: SheetListItem[];
  ancestros: SheetNamedValue | null;
  fama: SheetNamedValue | null;
  weapons: SheetWeapon[];
  armadura: SheetArmor | null;
  tunica: SheetTunic | null;
  escudo: SheetTunic | null;
  gear: SheetGear[];
}

export function createEmptySheetLists(): CharacterSheetLists {
  const lists = {} as CharacterSheetLists;
  for (const key of SHEET_LIST_KEYS) {
    lists[key] = [];
  }
  return lists;
}

export function createEmptySheetData(): CharacterSheetData {
  return {
    resistenciasBase: {
      fisica: null,
      mental: null,
      emocional: null,
      espiritual: null,
    },
    resistenciasTotal: {
      fisica: null,
      mental: null,
      emocional: null,
      espiritual: null,
    },
    defensaPasiva: null,
    lists: createEmptySheetLists(),
    agrupaciones: [],
    ancestros: null,
    fama: null,
    weapons: [],
    armadura: null,
    tunica: null,
    escudo: null,
    gear: [],
  };
}

export function createEmptyCharacter(): Character {
  return {
    id: '',
    name: '',
    race: '',
    realm: REALMS[0],
    level: LEVEL_LIMITS.min,
    attributes: {
      fuerza: ATTRIBUTE_LIMITS.min,
      destreza: ATTRIBUTE_LIMITS.min,
      inteligencia: ATTRIBUTE_LIMITS.min,
      percepcion: ATTRIBUTE_LIMITS.min,
      carisma: ATTRIBUTE_LIMITS.min,
      coraje: ATTRIBUTE_LIMITS.min,
      voluntad: ATTRIBUTE_LIMITS.min,
      consciencia: ATTRIBUTE_LIMITS.min,
    },
    resources: {
      maxHp: RESOURCE_LIMITS.hp.min,
      currentHp: RESOURCE_LIMITS.hp.min,
      maxEffort: RESOURCE_LIMITS.effort.min,
      currentEffort: RESOURCE_LIMITS.effort.min,
      maxMana: RESOURCE_LIMITS.mana.min,
      currentMana: RESOURCE_LIMITS.mana.min,
    },
    statuses: createEmptyStatuses(),
    equipment: createEmptyEquipment(),
    periferico: [],
    coins: createEmptyCoins(),
    materials: [],
    tools: [],
    general: [],
    profesion: '',
    missions: [],
    sheetRef: null,
    sheet: null,
    xp: 0,
    xpInvertida: 0,
    interpretacion: 0,
    heroismo: 0,
  };
}

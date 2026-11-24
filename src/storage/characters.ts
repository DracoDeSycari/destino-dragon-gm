import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import {
  Character,
  CharacterCoins,
  CharacterEquipment,
  CharacterSheetData,
  CharacterStatuses,
  CalculosPersonaje,
  createEmptyCoins,
  createEmptyEquipment,
  createEmptySheetData,
  createEmptyStatuses,
  EQUIPMENT_KEYS,
  EquipmentMejora,
  FamaItem,
  PerifericoItem,
  MATERIAL_ELEMENTS,  MATERIAL_LEVEL_LIMITS,
  MATERIAL_TYPES,
  MaterialItem,
  Mission,
  QUALITY_MAX,
  TOOL_BONUS_OPTIONS,
  TOOL_QUALITY_LIMITS,
  TOOL_TYPES,
  ToolItem,
  GeneralItem,
  SHEET_LIST_KEYS,
  SheetListItem,
  WELL_FED_MAX_LEVEL,
} from '../types/character';

const STORAGE_KEY = '@destino_dragon_gm/characters';

export type ImportMode = 'replace' | 'merge';

export function isCharacter(value: unknown): value is Character {
  if (typeof value !== 'object' || value === null) return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.id === 'string' &&
    typeof c.name === 'string' &&
    typeof c.race === 'string' &&
    typeof c.realm === 'string' &&
    typeof c.level === 'number' &&
    typeof c.attributes === 'object' &&
    c.attributes !== null &&
    typeof c.resources === 'object' &&
    c.resources !== null
  );
}

function normalizeStatuses(value: unknown): CharacterStatuses {
  const empty = createEmptyStatuses();
  if (typeof value !== 'object' || value === null) return empty;
  const v = value as Record<string, unknown>;
  const level = typeof v.wellFedLevel === 'number' ? v.wellFedLevel : 0;
  return {
    wellFedLevel: Math.min(
      WELL_FED_MAX_LEVEL,
      Math.max(0, Math.round(level))
    ),
    badlyFed: v.badlyFed === true,
    wellRested: v.wellRested === true,
    badlyRested: v.badlyRested === true,
  };
}

function normalizeMejora(value: unknown): EquipmentMejora | null {
  if (typeof value !== 'object' || value === null) return null;
  const m = value as Record<string, unknown>;
  if (m.kind !== 'fisica' && m.kind !== 'magica' && m.kind !== 'texto') {
    return null;
  }
  if (typeof m.nombre !== 'string' || typeof m.nivel !== 'number') return null;
  return {
    kind: m.kind,
    nombre: m.nombre.slice(0, 80),
    nivel: Math.min(3, Math.max(1, Math.round(m.nivel))),
  };
}

function normalizeMejoraLista(value: unknown): EquipmentMejora[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(normalizeMejora)
    .filter((m): m is EquipmentMejora => m !== null);
}

function normalizeEquipment(value: unknown): CharacterEquipment {
  if (typeof value !== 'object' || value === null) return createEmptyEquipment();
  const v = value as Record<string, unknown>;
  const base = createEmptyEquipment(v as CharacterEquipment);
  const out = {} as CharacterEquipment;
  for (const key of EQUIPMENT_KEYS) {
    const it = base[key];
    // Sin validación de rango: el sheet es la fuente (valores crudos),
    // salvo calidad (1-6) y nivel de mejoras (1-3).
    const max = typeof it.max === 'number' ? Math.max(0, Math.round(it.max)) : 0;
    const quality =
      typeof it.quality === 'number'
        ? Math.min(QUALITY_MAX, Math.max(0, Math.round(it.quality)))
        : undefined;
    const mejoras = Array.isArray(it.mejoras)
      ? normalizeMejoraLista(it.mejoras)
      : undefined;
    out[key] = {
      ...it,
      name: it.name.slice(0, 40),
      max,
      current:
        typeof it.current === 'number'
          ? Math.min(max, Math.max(0, Math.round(it.current)))
          : max,
      quality,
      mejoras,
      forjadoEnano: it.forjadoEnano === true,
    };
  }
  return out;
}

function normalizePeriferico(value: unknown): PerifericoItem[] {
  if (!Array.isArray(value)) return [];
  const out: PerifericoItem[] = [];
  for (const raw of value) {
    if (typeof raw !== 'object' || raw === null) continue;
    const v = raw as Record<string, unknown>;
    const name = typeof v.name === 'string' ? v.name.trim().slice(0, 40) : '';
    if (typeof v.id !== 'string' || v.id === '' || name === '') continue;
    const quality =
      typeof v.quality === 'number'
        ? Math.min(QUALITY_MAX, Math.max(1, Math.round(v.quality)))
        : 1;
    const mejorasGuardadas = Array.isArray(v.mejoras)
      ? normalizeMejoraLista(v.mejoras)
      : [];
    const legado = normalizeMejora(v.mejora);
    const mejoras =
      Array.isArray(v.mejoras) || !legado ? mejorasGuardadas : [legado];
    out.push({
      id: v.id,
      slot: typeof v.slot === 'string' ? v.slot : '',
      name,
      quality,
      mejoras,
      forjadoEnano: v.forjadoEnano === true,
    });
  }
  return out;
}

function normalizeCoins(value: unknown): CharacterCoins {
  const empty = createEmptyCoins();
  if (typeof value !== 'object' || value === null) return empty;
  const v = value as Record<string, unknown>;
  const norm = (x: unknown) =>
    typeof x === 'number' && Number.isFinite(x) ? Math.max(0, Math.round(x)) : 0;
  return { gold: norm(v.gold), silver: norm(v.silver), copper: norm(v.copper) };
}

function normalizeTools(value: unknown): ToolItem[] {
  if (!Array.isArray(value)) return [];
  const out: ToolItem[] = [];
  for (const raw of value) {
    if (typeof raw !== 'object' || raw === null) continue;
    const v = raw as Record<string, unknown>;
    const type = TOOL_TYPES.find((t) => t === v.type);
    if (!type || typeof v.id !== 'string' || v.id === '') continue;
    const quality =
      typeof v.quality === 'number' && Number.isFinite(v.quality)
        ? Math.min(
            TOOL_QUALITY_LIMITS.max,
            Math.max(TOOL_QUALITY_LIMITS.min, Math.round(v.quality))
          )
        : TOOL_QUALITY_LIMITS.min;
    const bonus = findToolBonus(v.bonus);
    out.push({ id: v.id, type, quality, bonus });
  }
  return out;
}

function normalizeMaterials(value: unknown): MaterialItem[] {
  if (!Array.isArray(value)) return [];
  const out: MaterialItem[] = [];
  for (const raw of value) {
    if (typeof raw !== 'object' || raw === null) continue;
    const v = raw as Record<string, unknown>;
    const type = MATERIAL_TYPES.find((t) => t === v.type);
    const element = MATERIAL_ELEMENTS.find((e) => e === v.element);
    if (!type || !element || typeof v.id !== 'string') continue;
    const level =
      typeof v.level === 'number'
        ? Math.min(
            MATERIAL_LEVEL_LIMITS.max,
            Math.max(MATERIAL_LEVEL_LIMITS.min, Math.round(v.level))
          )
        : MATERIAL_LEVEL_LIMITS.min;
    const quantity =
      typeof v.quantity === 'number' && Number.isFinite(v.quantity)
        ? Math.max(0, Math.round(v.quantity))
        : 0;
    if (quantity <= 0) continue;
    out.push({ id: v.id, type, level, element, quantity });
  }
  return out;
}

type SheetNamedLike = { name: unknown };

// Inventario general: ítems libres (nombre + calidad 1-6 + cantidad ≥ 1);
// se descartan los que quedan sin cantidad y los sin nombre.
function normalizeGeneral(value: unknown): GeneralItem[] {
  if (!Array.isArray(value)) return [];
  const out: GeneralItem[] = [];
  for (const raw of value) {
    if (typeof raw !== 'object' || raw === null) continue;
    const v = raw as Record<string, unknown>;
    if (typeof v.id !== 'string' || typeof v.name !== 'string') continue;
    const name = v.name.trim();
    if (name === '') continue;
    const quality =
      typeof v.quality === 'number' && Number.isFinite(v.quality)
        ? Math.min(QUALITY_MAX, Math.max(1, Math.round(v.quality)))
        : 1;
    const quantity =
      typeof v.quantity === 'number' && Number.isFinite(v.quantity)
        ? Math.max(0, Math.round(v.quantity))
        : 0;
    if (quantity <= 0) continue;
    out.push({ id: v.id, name, quality, quantity });
  }
  return out;
}

function findToolBonus(value: unknown): number {
  const found = TOOL_BONUS_OPTIONS.find((b) => b === value);
  return found ?? 0;
}

function normalizeSheetRef(value: unknown): Character['sheetRef'] {
  if (typeof value !== 'object' || value === null) return null;
  const v = value as Record<string, unknown>;
  if (typeof v.spreadsheetId !== 'string' || v.spreadsheetId === '') return null;
  return {
    spreadsheetId: v.spreadsheetId,
    gid: typeof v.gid === 'number' && Number.isFinite(v.gid) ? v.gid : null,
  };
}

function normalizeSheetListItems(value: unknown): SheetListItem[] {
  if (!Array.isArray(value)) return [];
  const out: SheetListItem[] = [];
  for (const raw of value) {
    if (typeof raw !== 'object' || raw === null) continue;
    const v = raw as Record<string, unknown>;
    if (typeof v.name !== 'string' || v.name.trim() === '') continue;
    out.push({
      name: v.name.trim(),
      value:
        typeof v.value === 'number' && Number.isFinite(v.value)
          ? v.value
          : null,
    });
  }
  return out;
}

function normalizeSheetData(value: unknown): CharacterSheetData | null {
  if (typeof value !== 'object' || value === null) return null;
  const data = createEmptySheetData();
  const v = value as Record<string, unknown>;
  const normTetra = (input: unknown): CharacterSheetData['resistenciasBase'] => {
    const base = data.resistenciasBase;
    if (typeof input !== 'object' || input === null) return base;
    const r = input as Record<string, unknown>;
    const pick = (key: string, fallback: number | null) =>
      typeof r[key] === 'number' && Number.isFinite(r[key] as number)
        ? (r[key] as number)
        : fallback;
    return {
      fisica: pick('fisica', base.fisica),
      mental: pick('mental', base.mental),
      emocional: pick('emocional', base.emocional),
      espiritual: pick('espiritual', base.espiritual),
    };
  };
  data.resistenciasBase = normTetra(v.resistenciasBase);
  data.resistenciasTotal = normTetra(v.resistenciasTotal);
  data.defensaPasiva =
    typeof v.defensaPasiva === 'number' && Number.isFinite(v.defensaPasiva)
      ? v.defensaPasiva
      : null;
  if (typeof v.lists === 'object' && v.lists !== null) {
    const lists = v.lists as Record<string, unknown>;
    for (const key of SHEET_LIST_KEYS) {
      data.lists[key] = normalizeSheetListItems(lists[key]);
    }
  }
  data.agrupaciones = normalizeSheetListItems(v.agrupaciones);
  if (Array.isArray(v.weapons)) {
    data.weapons = (v.weapons as CharacterSheetData['weapons']).filter(
      (w) => typeof w?.name === 'string' && w.name.trim() !== ''
    );
  }
  if (
    typeof v.armadura === 'object' &&
    v.armadura !== null &&
    typeof (v.armadura as SheetListItem).name === 'string'
  ) {
    data.armadura = v.armadura as CharacterSheetData['armadura'];
  }
  if (
    typeof v.tunica === 'object' &&
    v.tunica !== null &&
    typeof (v.tunica as SheetNamedLike).name === 'string'
  ) {
    data.tunica = v.tunica as CharacterSheetData['tunica'];
  }
  if (
    typeof v.escudo === 'object' &&
    v.escudo !== null &&
    typeof (v.escudo as SheetNamedLike).name === 'string'
  ) {
    data.escudo = v.escudo as CharacterSheetData['escudo'];
  }
  if (Array.isArray(v.gear)) {
    data.gear = (v.gear as CharacterSheetData['gear']).filter(
      (g) => typeof g?.name === 'string' && g.name.trim() !== ''
    );
  }
  if (
    typeof v.ancestros === 'object' &&
    v.ancestros !== null &&
    typeof (v.ancestros as SheetNamedLike).name === 'string'
  ) {
    data.ancestros = v.ancestros as CharacterSheetData['ancestros'];
  }
  if (
    typeof v.fama === 'object' &&
    v.fama !== null &&
    typeof (v.fama as SheetNamedLike).name === 'string'
  ) {
    data.fama = v.fama as CharacterSheetData['fama'];
  }
  return data;
}

function normalizeMissions(value: unknown): Mission[] {
  if (!Array.isArray(value)) return [];
  const out: Mission[] = [];
  for (const raw of value) {
    if (typeof raw !== 'object' || raw === null) continue;
    const v = raw as Record<string, unknown>;
    const text =
      typeof v.text === 'string' ? v.text.trim().slice(0, 200) : '';
    if (typeof v.id !== 'string' || v.id === '' || text === '') continue;
    out.push({ id: v.id, text, done: v.done === true });
  }
  return out;
}

function clampNarrador(value: unknown): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return Math.min(5, Math.max(0, Math.round(n)));
}

function normalizeSangreDragon(value: unknown): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return Math.min(5, Math.max(0, Math.round(n)));
}

function normalizeFamaLista(value: unknown): FamaItem[] {
  if (!Array.isArray(value)) return [];
  const out: FamaItem[] = [];
  for (const raw of value) {
    if (typeof raw !== 'object' || raw === null) continue;
    const v = raw as Record<string, unknown>;
    if (typeof v.id !== 'string' || v.id === '') continue;
    const titulo = typeof v.titulo === 'string' ? v.titulo.trim() : '';
    if (titulo === '') continue;
    const bonificador =
      typeof v.bonificador === 'string' ? v.bonificador.trim() : '';
    const nivel =
      typeof v.nivel === 'number' && Number.isFinite(v.nivel)
        ? Math.min(3, Math.max(1, Math.round(v.nivel)))
        : 1;
    out.push({ id: v.id, titulo, bonificador, nivel });
  }
  return out;
}

function normalizeCalculos(value: unknown): CalculosPersonaje | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const v = value as Record<string, unknown>;
  const hasObject = (key: string) =>
    typeof v[key] === 'object' && v[key] !== null;
  if (
    !hasObject('resistencias') ||
    !hasObject('defensaPasiva') ||
    !hasObject('danos') ||
    !hasObject('recursos') ||
    !hasObject('movimiento')
  ) {
    return undefined;
  }
  // La RTDB no conserva arrays vacios ni nulls: al leer, `fuentes`, `estados`
  // y los danos sin valor llegan ausentes. Se restauran como vacio/null para
  // que el render no reciba `undefined`; ningun valor se recalcula.
  const mov = v.movimiento as Record<string, unknown>;
  const danos = v.danos as Record<string, unknown>;
  const numero = (x: unknown): number =>
    typeof x === 'number' && Number.isFinite(x) ? x : 0;
  const numeroONull = (x: unknown): number | null =>
    typeof x === 'number' && Number.isFinite(x) ? x : null;
  const textoONull = (x: unknown): string | null =>
    typeof x === 'string' ? x : null;
  return {
    ...(value as CalculosPersonaje),
    danos: {
      ...(danos as CalculosPersonaje['danos']),
      principal: numeroONull(danos.principal),
      principalBono: numero(danos.principalBono),
      secundaria: numeroONull(danos.secundaria),
      secundariaBono: numero(danos.secundariaBono),
      magico: numeroONull(danos.magico),
      magicoBono: numeroONull(danos.magicoBono),
      magicoAtributo: textoONull(danos.magicoAtributo),
    },
    movimiento: {
      total: numero(mov.total),
      fuentes: Array.isArray(mov.fuentes) ? (mov.fuentes as string[]) : [],
    },
    estados: Array.isArray(v.estados) ? (v.estados as string[]) : [],
  };
}

export function withDefaults(character: Character): Character {
  return {
    ...character,
    statuses: normalizeStatuses(character.statuses),
    equipment: normalizeEquipment(character.equipment),
    periferico: normalizePeriferico(character.periferico),
    coins: normalizeCoins(character.coins),
    materials: normalizeMaterials(character.materials),
    tools: normalizeTools(character.tools),
    general: normalizeGeneral(character.general),
    sangreDragon: normalizeSangreDragon(character.sangreDragon),
    fama: normalizeFamaLista(character.fama),
    calculos: normalizeCalculos(character.calculos),
    profesion:
      typeof character.profesion === 'string' ? character.profesion : '',
    missions: normalizeMissions(character.missions),
    sheetRef: normalizeSheetRef(character.sheetRef),
    sheet: normalizeSheetData(character.sheet),
    xp:
      typeof character.xp === 'number' && Number.isFinite(character.xp)
        ? Math.max(0, Math.round(character.xp))
        : 0,
    xpInvertida:
      typeof character.xpInvertida === 'number' &&
      Number.isFinite(character.xpInvertida)
        ? Math.max(0, Math.round(character.xpInvertida))
        : 0,
    interpretacion: clampNarrador(character.interpretacion),
    heroismo: clampNarrador(character.heroismo),
    publicarEnMesa: character.publicarEnMesa === true,
  };
}

export function createCharacterId(): string {
  return randomUUID();
}

export function createPerifericoId(): string {
  return `peri-${randomUUID()}`;
}

export async function getCharacters(): Promise<Character[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isCharacter).map(withDefaults);
  } catch {
    return [];
  }
}

export async function saveCharacter(character: Character): Promise<void> {
  const characters = await getCharacters();
  const index = characters.findIndex((c) => c.id === character.id);
  if (index >= 0) {
    characters[index] = character;
  } else {
    characters.push(character);
  }
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(characters));
}

export async function deleteCharacter(id: string): Promise<void> {
  const characters = await getCharacters();
  const filtered = characters.filter((c) => c.id !== id);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export async function importCharacters(
  incoming: Character[],
  mode: ImportMode
): Promise<number> {
  const valid = incoming.filter(isCharacter);
  if (mode === 'replace') {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(valid));
    return valid.length;
  }
  const current = await getCharacters();
  const byId = new Map(current.map((c) => [c.id, c]));
  for (const character of valid) {
    byId.set(character.id, character);
  }
  const merged = Array.from(byId.values());
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  return merged.length;
}

export async function exportCharacters(): Promise<string> {
  const characters = await getCharacters();
  return JSON.stringify(characters, null, 2);
}

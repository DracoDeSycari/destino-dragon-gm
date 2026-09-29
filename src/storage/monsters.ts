import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import {
  buildMonster,
  categoryOfType,
  MONSTER_CATEGORY_KEYS,
  MONSTER_ELEMENTS,
  MONSTER_LEVEL_LIMITS,
  MONSTER_POOL_LIMITS,
  MONSTER_TYPES_BY_CATEGORY,
  Monster,
  MonsterCategory,
  MonsterElement,
  sortedMonsterTypeKeys,
} from '../types/monster';

const STORAGE_KEY = '@destino_dragon_gm/monsters';

function isMonster(value: unknown): value is Monster {
  if (typeof value !== 'object' || value === null) return false;
  const m = value as Record<string, unknown>;
  return (
    typeof m.id === 'string' &&
    typeof m.name === 'string' &&
    typeof m.type === 'string' &&
    typeof m.element === 'string' &&
    typeof m.level === 'number' &&
    typeof m.pool === 'number' &&
    typeof m.damageBonus === 'number' &&
    typeof m.resistanceBonus === 'number'
  );
}

function normalizeMonster(raw: unknown): Monster | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const v = raw as Record<string, unknown>;
  if (typeof v.id !== 'string' || v.id === '') return null;
  const element = MONSTER_ELEMENTS.find(
    (e): e is MonsterElement => e === v.element
  );
  let category = MONSTER_CATEGORY_KEYS.find(
    (c): c is MonsterCategory => c === v.category
  );
  let type = typeof v.type === 'string' ? v.type : '';
  if (!category) {
    // Compatibilidad: en versiones viejas el "tipo" era la categoría actual.
    const legacy = categoryOfType(type);
    if (!legacy) return null;
    category = legacy;
    type = sortedMonsterTypeKeys(legacy)[0];
  } else if (MONSTER_TYPES_BY_CATEGORY[category][type] === undefined) {
    type = sortedMonsterTypeKeys(category)[0];
  }
  if (!element) return null;
  const name = typeof v.name === 'string' ? v.name : '';
  const level =
    typeof v.level === 'number' && Number.isFinite(v.level)
      ? Math.min(
          MONSTER_LEVEL_LIMITS.max,
          Math.max(MONSTER_LEVEL_LIMITS.min, Math.round(v.level))
        )
      : MONSTER_LEVEL_LIMITS.min;
  const storedPool =
    typeof v.pool === 'number' && Number.isFinite(v.pool)
      ? Math.round(v.pool)
      : level * 2;
  const pool = Math.min(
    MONSTER_POOL_LIMITS.max,
    Math.max(MONSTER_POOL_LIMITS.min, storedPool)
  );
  const stored =
    typeof v.damageBonus === 'number' && Number.isFinite(v.damageBonus)
      ? Math.round(v.damageBonus)
      : null;
  const damageBonus = Math.min(pool, Math.max(0, stored ?? pool));
  return buildMonster({
    id: v.id,
    name,
    type,
    category,
    element,
    level,
    pool,
    damageBonus,
  });
}

export function createMonsterId(): string {
  return randomUUID();
}

export async function getMonsters(): Promise<Monster[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: Monster[] = [];
    for (const item of parsed) {
      if (!isMonster(item)) continue;
      const normalized = normalizeMonster(item);
      if (normalized) out.push(normalized);
    }
    return out;
  } catch {
    return [];
  }
}

export async function saveMonster(monster: Monster): Promise<void> {
  const monsters = await getMonsters();
  const index = monsters.findIndex((m) => m.id === monster.id);
  if (index >= 0) {
    monsters[index] = monster;
  } else {
    monsters.push(monster);
  }
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(monsters));
}

export async function deleteMonster(id: string): Promise<void> {
  const monsters = await getMonsters();
  const filtered = monsters.filter((m) => m.id !== id);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

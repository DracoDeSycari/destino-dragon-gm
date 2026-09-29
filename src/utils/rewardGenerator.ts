import { randomUUID } from 'expo-crypto';
import {
  MONSTER_ELEMENTS,
  MONSTER_ELEMENT_LABELS,
  MonsterElement,
} from '../types/monster';
import {
  ART_OBJECT_NAMES,
  BEER_VALUES,
  DOMAINS,
  ELEMENTAL_DOMAIN_ELEMENTS,
  ENHANCEMENT_COST,
  EQUIPMENT_MATERIAL_VALUES,
  EQUIPMENT_VALUE,
  GEM_NAMES,
  GEM_VALUES,
  GOLD_RANGES,
  MAGIC_OBJECTS,
  MATERIAL_CREATION_TYPES,
  MATERIAL_ORGANIC_TYPES,
  MISC_GOODS,
  MOUNTS_BY_QUALITY,
  MOUNT_EFFECTS,
  MOUNT_VALUES,
  ORGANIC_MATERIAL_VALUES,
  PERIPHERAL_EFFECTS,
  PERIPHERAL_SLOTS,
  PHYSICAL_ENHANCEMENTS,
  PROTECTION_ITEMS,
  PROVISION_VALUES,
  POTION_TYPES,
  POTION_VALUES,
  QUALITY_LABELS,
  QUALITY_WEIGHTS,
  RewardCategory,
  RewardItem,
  SCROLL_POINT_EFFECTS,
  SCROLL_VALUES,
  TOOL_TYPES,
  TOOL_VALUES,
  TRADITIONS,
  WEAPON_STYLES,
  WINE_VALUES,
} from '../types/reward';
import { CATALOGO } from '../data/catalogo';

export function formatGold(value: number): string {
  if (value <= 0) return '—';
  if (value >= 1) {
    const rounded = Math.round(value * 10) / 10;
    return `${rounded} po`;
  }
  const silver = value * 10;
  if (silver >= 1) return `${Math.round(silver)} pp`;
  return `${Math.round(silver * 10)} pc`;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function pickWeighted(weights: Record<number, number>): number {
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;
  for (const [value, weight] of Object.entries(weights)) {
    roll -= weight;
    if (roll < 0) return Number(value);
  }
  return Number(Object.keys(weights)[0]);
}

function pickQuality(level: number): number {
  return pickWeighted(QUALITY_WEIGHTS[level] ?? QUALITY_WEIGHTS[1]);
}

function enhancementLevel(): number {
  return pickWeighted({ 1: 2, 2: 3, 3: 4 });
}

function qualityLabel(quality: number): string {
  return QUALITY_LABELS[quality - 1] ?? '';
}

// Las mejoras con objetivo (maniobra, habilidad especial, talento pasivo,
// Tradición Mágica) llevan el objetivo al azar de la lista correspondiente;
// formato igual al creador de personajes: 'mejora → objetivo'.
// En esta app ninguna mejora incluye texto libre: todo es pregenerado.
function withTarget(text: string): string {
  if (text.includes('maniobra de combate')) {
    return `${text} → ${pick(CATALOGO.maniobrasMarciales)}`;
  }
  if (text.includes('habilidad especial')) {
    return `${text} → ${pick(CATALOGO.especiales)}`;
  }
  if (text.includes('talento pasivo')) {
    return `${text} → ${pick(CATALOGO.pasivas)}`;
  }
  if (text.includes('a la Tradición Mágica')) {
    return `${text} → ${pick(CATALOGO.tradicionesMagicas)}`;
  }
  return text;
}

function applyEnhancements(
  quality: number,
  hasChance: number
): { lines: string[]; value: number } {
  const max = quality - 1;
  if (max < 1 || Math.random() >= hasChance) {
    return { lines: ['Sin mejoras'], value: 0 };
  }
  const weights: Record<number, number> = { 0: 4 };
  if (max >= 2) weights[1] = 3;
  if (max >= 3) weights[2] = 2;
  if (max >= 4) weights[3] = 1;
  const offset = pickWeighted(weights);
  const count = max - offset;
  const lines: string[] = [];
  let value = 0;
  for (let i = 1; i <= count; i++) {
    const level = enhancementLevel();
    let text: string;
    if (Math.random() < 0.4) {
      if (Math.random() < 0.5) {
        const element = pick(MONSTER_ELEMENTS.filter((e) => e !== 'ninguna'));
        const label = MONSTER_ELEMENT_LABELS[element];
        text = `Propiedad elemental de ${label} (Nivel ${level})`;
      } else {
        text = `Efecto de ${pick(DOMAINS)} (Nivel ${level})`;
      }
    } else {
      text = withTarget(pick(PHYSICAL_ENHANCEMENTS)(level));
    }
    lines.push(`${text} [${qualityLabel(level)}]`);
    value += ENHANCEMENT_COST[level] * i;
  }
  return { lines, value };
}

function generateWeapon(level: number): RewardItem {
  const quality = pickQuality(level);
  const style = pick(WEAPON_STYLES);
  const name = pick(style.weapons);
  const { lines, value } = applyEnhancements(quality, 0.75);
  return {
    id: randomUUID(),
    category: 'armas',
    name: `${name} (${style.label}) · Calidad ${quality}`,
    quality,
    description: `Arma ${style.label.toLowerCase()} · ${lines.join(' · ')}`,
    value: EQUIPMENT_VALUE[quality] + value,
  };
}

function generateProtection(level: number): RewardItem {
  const quality = pickQuality(level);
  const name = pick(PROTECTION_ITEMS);
  const isTunic = name.startsWith('Túnica');
  const { lines, value } = applyEnhancements(quality, 0.75);
  const prefix = isTunic
    ? 'Bono a la Resistencia Espiritual · '
    : '';
  return {
    id: randomUUID(),
    category: 'proteccion',
    name: `${name} · Calidad ${quality}`,
    quality,
    description: `${prefix}${lines.join(' · ')}`,
    value: EQUIPMENT_VALUE[quality] + value,
  };
}

function generatePeripheral(level: number): RewardItem {
  const quality = pickQuality(level);
  const slot = pick(PERIPHERAL_SLOTS);
  const name = `${pick(slot.items)} (${slot.slot}) · Calidad ${quality}`;
  const lines: string[] = [];
  let value = 0;
  if (quality >= 3 && Math.random() < 0.6) {
    const levelMax = quality - 2;
    const enhancement = Math.max(1, pickWeighted({
      [levelMax]: 4,
      ...(levelMax >= 2 ? { [levelMax - 1]: 2 } : {}),
    }));
    lines.push(`${pick(PERIPHERAL_EFFECTS)(enhancement)} [${qualityLabel(enhancement)}]`);
    value += ENHANCEMENT_COST[enhancement];
  } else {
    lines.push('Sin mejoras');
  }
  return {
    id: randomUUID(),
    category: 'periferico',
    name,
    quality,
    description: lines.join(' · '),
    value: EQUIPMENT_VALUE[quality] + value,
  };
}

function generateMount(level: number): RewardItem {
  const quality = pickQuality(level);
  const name = `${pick(MOUNTS_BY_QUALITY[quality])} · Calidad ${quality}`;
  const lines: string[] = [];
  let value = 0;
  const max = quality - 1;
  if (max >= 1 && Math.random() < 0.6) {
    const offset = pickWeighted({ 0: 3, 1: 2, 2: 1 });
    const count = Math.max(1, Math.min(max, max - offset));
    for (let i = 1; i <= count; i++) {
      const levelEnh = enhancementLevel();
      lines.push(`${pick(MOUNT_EFFECTS)(levelEnh)} [${qualityLabel(levelEnh)}]`);
      value += ENHANCEMENT_COST[levelEnh] * i;
    }
  } else {
    lines.push('Sin entrenamientos');
  }
  return {
    id: randomUUID(),
    category: 'monturas',
    name,
    quality,
    description: lines.join(' · '),
    value: MOUNT_VALUES[quality] + value,
  };
}

function generateMagicObject(level: number): RewardItem {
  const kind = pickWeighted({ 1: 4, 2: 4, 3: 2 });
  if (kind === 3) {
    const effectLevel = pickWeighted({ 1: 3, 2: 3, 3: 2 });
    const isDomain = Math.random() < 0.7;
    let name: string;
    let element: MonsterElement | undefined;
    if (isDomain) {
      const domain = pick(DOMAINS);
      element = ELEMENTAL_DOMAIN_ELEMENTS[domain];
      name = `Pergamino de ${domain} · Nivel ${effectLevel}`;
    } else {
      name = `Pergamino: ${pick(SCROLL_POINT_EFFECTS)} · Nivel ${effectLevel}`;
    }
    return {
      id: randomUUID(),
      category: 'magicos',
      name,
      quality: effectLevel,
      description: 'Pergamino de un solo uso',
      value: SCROLL_VALUES[effectLevel],
      element,
    };
  }
  const quality = Math.max(3, Math.min(5, pickQuality(level)));
  const isCombat = kind === 1;
  const group = isCombat ? MAGIC_OBJECTS.combate : MAGIC_OBJECTS.util;
  const tier = quality - 3;
  return {
    id: randomUUID(),
    category: 'magicos',
    name: `${pick(group.items)} (${isCombat ? 'Combate' : 'Útil'}) · Calidad ${quality}`,
    quality,
    description: `Objeto mágico ${isCombat ? 'de combate' : 'útil'}`,
    value: group.values[tier],
  };
}

function generateAlchemy(level: number): RewardItem {
  const quality = pickQuality(level);
  const type = pick(POTION_TYPES);
  const parts = [type.desc, `Lote de 3 · Efecto nivel ${quality}`];
  let element: MonsterElement | undefined;
  if (type.name === 'Elixir de Dominio') {
    const domain = pick(DOMAINS);
    element = ELEMENTAL_DOMAIN_ELEMENTS[domain];
    parts.push(`Dominio de ${domain}`);
  }
  return {
    id: randomUUID(),
    category: 'alquimia',
    name: `${type.name} · Calidad ${quality}`,
    quality,
    description: parts.join(' · '),
    value: POTION_VALUES[quality] * 3,
    element,
  };
}

function generateCooking(level: number): RewardItem {
  const kind = pickWeighted({ 1: 4, 2: 3, 3: 3 });
  if (kind === 1) {
    const quality = pickQuality(level);
    return {
      id: randomUUID(),
      category: 'cocina',
      name: `Banquete · Calidad ${quality}`,
      quality,
      description: `Bien alimentado: +${quality} Esfuerzo Máx. para todo el grupo`,
      value: POTION_VALUES[quality],
    };
  }
  if (kind === 2) {
    const quality = pickQuality(level);
    const total = PROVISION_VALUES[quality];
    return {
      id: randomUUID(),
      category: 'cocina',
      name: `Provisiones · Calidad ${Math.min(quality, 4)}`,
      quality,
      description: 'Lote de 10 raciones de viaje',
      value: total,
    };
  }
  const isBeer = Math.random() < 0.5;
  const quality = randomInt(1, 4);
  const social = [-5, 0, 5, 10][quality - 1];
  const value = isBeer ? BEER_VALUES[quality] : WINE_VALUES[quality];
  return {
    id: randomUUID(),
    category: 'cocina',
    name: `${isBeer ? 'Barril de cerveza' : 'Botella de vino'} · Calidad ${quality}`,
    quality,
    description: `${social > 0 ? '+' : ''}${social} a tiradas sociales aplicables`,
    value,
  };
}

function generateMaterial(level: number): RewardItem {
  const quality = pickQuality(level);
  const isOrganic = Math.random() < 0.35;
  const type = isOrganic
    ? pick(MATERIAL_ORGANIC_TYPES)
    : pick(MATERIAL_CREATION_TYPES);
  const unit = isOrganic
    ? ORGANIC_MATERIAL_VALUES[quality]
    : EQUIPMENT_MATERIAL_VALUES[quality];
  const quantity = pickWeighted({ 1: 3, 2: 4, 3: 2 });
  const element = pick(MONSTER_ELEMENTS);
  return {
    id: randomUUID(),
    category: 'materiales',
    name: `Material de ${type} · Calidad ${quality}`,
    quality,
    description: `${MONSTER_ELEMENT_LABELS[element]} · ${quantity} ${
      quantity === 1 ? 'unidad' : 'unidades'
    }`,
    value: unit * quantity,
    element,
  };
}

function generateTool(level: number): RewardItem {
  const quality = pickQuality(level);
  const isMagic = Math.random() < 0.5;
  const maxBonus = 15;
  const bonus = pickWeighted({ 0: 2, 5: 3, 10: 3, 15: 4 });
  let name: string;
  let description: string;
  let value = TOOL_VALUES[quality];
  if (isMagic) {
    const tradition = pick(TRADITIONS);
    name = `Herramientas mágicas (${tradition}) · Calidad ${quality}`;
    description =
      bonus > 0
        ? `+${bonus} a las tiradas de la Tradición ${tradition}`
        : 'Sin bonificador';
  } else {
    const type = pick(TOOL_TYPES);
    name = `Herramientas de ${type} · Calidad ${quality}`;
    description =
      bonus > 0
        ? `+${bonus} a las tiradas de ${type}`
        : 'Sin bonificador';
  }
  if (bonus > 0) {
    value += ENHANCEMENT_COST[bonus / 5];
  }
  return {
    id: randomUUID(),
    category: 'herramientas',
    name,
    quality,
    description,
    value,
  };
}

function generateMisc(level: number): RewardItem {
  const good = pick(MISC_GOODS);
  return {
    id: randomUUID(),
    category: 'bienes',
    name: good.name,
    quality: 0,
    description: 'Bien de uso o comercio',
    value: good.value,
  };
}

function generateGem(level: number): RewardItem {
  const quality = pickQuality(level);
  const isGem = Math.random() < 0.5;
  const name = isGem ? pick(GEM_NAMES) : pick(ART_OBJECT_NAMES);
  return {
    id: randomUUID(),
    category: 'gemas',
    name: `${name} · Calidad ${quality}`,
    quality,
    description: isGem ? 'Gema para comerciar' : 'Objeto de arte para comerciar',
    value: GEM_VALUES[quality],
  };
}

function generateIntangible(level: number): RewardItem {
  const kind = pickWeighted({ 1: 3, 2: 3, 3: 3, 4: 2, 5: 2 });
  switch (kind) {
    case 1: {
      const quality = level;
      return {
        id: randomUUID(),
        category: 'intangibles',
        name: 'Favor de Gremio',
        quality: 0,
        description: `Objeto o servicio de Calidad ${quality} sin costo`,
        value: EQUIPMENT_VALUE[quality],
      };
    }
    case 2:
      return {
        id: randomUUID(),
        category: 'intangibles',
        name: 'Contacto influyente',
        quality: 0,
        description: 'Un aliado con poder en ciudad o reino',
        value: 0,
      };
    case 3:
      return {
        id: randomUUID(),
        category: 'intangibles',
        name: 'Información valiosa',
        quality: 0,
        description: 'Mapa, secreto o rumor de un tesoro',
        value: 0,
      };
    case 4: {
      const levelEnh = enhancementLevel();
      return {
        id: randomUUID(),
        category: 'intangibles',
        name: 'Servicio de mejora',
        quality: 0,
        description: `Mejora ${qualityLabel(levelEnh)} aplicada sin costo`,
        value: ENHANCEMENT_COST[levelEnh],
      };
    }
    default: {
      const workshop = pickWeighted({ 1: 3, 2: 2, 3: 1 });
      const days = 5;
      const daily = [1, 10, 50][workshop - 1];
      const names = ['Taller rústico', 'Taller gremial', 'Forja de élite'];
      return {
        id: randomUUID(),
        category: 'intangibles',
        name: `${names[workshop - 1]} (${days} días)`,
        quality: 0,
        description: `Acceso de ${days} días (hasta Calidad ${workshop + 1})`,
        value: daily * days,
      };
    }
  }
}

const GENERATORS: Record<
  Exclude<RewardCategory, 'oro'>,
  (level: number) => RewardItem
> = {
  armas: generateWeapon,
  proteccion: generateProtection,
  periferico: generatePeripheral,
  monturas: generateMount,
  magicos: generateMagicObject,
  alquimia: generateAlchemy,
  cocina: generateCooking,
  materiales: generateMaterial,
  herramientas: generateTool,
  bienes: generateMisc,
  gemas: generateGem,
  intangibles: generateIntangible,
};

const CATEGORY_WEIGHTS: Record<string, number> = {
  armas: 3,
  proteccion: 3,
  periferico: 2,
  monturas: 1,
  magicos: 2,
  alquimia: 3,
  cocina: 2,
  materiales: 3,
  herramientas: 2,
  bienes: 2,
  gemas: 2,
  intangibles: 1,
};

const ALL_REWARD_CATEGORIES: Exclude<RewardCategory, 'oro'>[] = [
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
];

function pickCategory(
  pool: Exclude<RewardCategory, 'oro'>[]
): Exclude<RewardCategory, 'oro'> {
  const total = pool.reduce((sum, item) => sum + (CATEGORY_WEIGHTS[item] ?? 1), 0);
  let roll = Math.random() * total;
  for (const item of pool) {
    roll -= CATEGORY_WEIGHTS[item] ?? 1;
    if (roll < 0) return item;
  }
  return pool[pool.length - 1];
}

function generateGold(level: number): RewardItem {
  const [min, max] = GOLD_RANGES[level] ?? GOLD_RANGES[1];
  return {
    id: randomUUID(),
    category: 'oro',
    name: 'Oro',
    quality: 0,
    description: 'Botín en monedas de oro',
    value: randomInt(min, max),
  };
}

export function generateReward(
  level: number,
  category: RewardCategory
): RewardItem {
  if (category === 'oro') return generateGold(level);
  return GENERATORS[category as Exclude<RewardCategory, 'oro'>](level);
}

export function generateRewards(
  level: number,
  count: number,
  categories: RewardCategory[]
): { gold: RewardItem; rewards: RewardItem[] } {
  const gold = generateGold(level);
  const selected = categories.filter((c) => c !== 'oro');
  const pool = selected.length > 0 ? selected : ALL_REWARD_CATEGORIES;
  const rewards: RewardItem[] = [];
  for (let i = 0; i < count; i++) {
    rewards.push(generateReward(level, pickCategory(pool)));
  }
  return { gold, rewards };
}

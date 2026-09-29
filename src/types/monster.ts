export const MONSTER_CATEGORIES = {
  aberracion: 'Aberración',
  bestia: 'Bestia',
  celestial: 'Celestial',
  constructo: 'Constructo',
  dragon: 'Dragón',
  elemental: 'Elemental',
  espiritu: 'Espíritu',
  feerico: 'Feérico',
  gigante: 'Gigante',
  hongo: 'Hongo',
  humanoide: 'Humanoide',
  infernal: 'Infernal',
  limo: 'Limo',
  monstruosidad: 'Monstruosidad',
  nomuerto: 'No-muerto',
  planta: 'Planta',
} as const;

export type MonsterCategory = keyof typeof MONSTER_CATEGORIES;

export const MONSTER_CATEGORY_KEYS = Object.keys(
  MONSTER_CATEGORIES
) as MonsterCategory[];

export type MonsterType = string;

// Tipo → etiqueta, agrupado por categoría. Las claves no llevan acentos ni
// espacios; los elementos del nombre del tipo nunca hacen referencia a un
// elemento (el elemento se elige aparte) ni a grupos (siempre individuos).
export const MONSTER_TYPES_BY_CATEGORY: Record<
  MonsterCategory,
  Record<MonsterType, string>
> = {
  aberracion: {
    abominacion: 'Abominación',
    aboleth: 'Aboleth',
    acechador_ceifador: 'Acechador Ceifador',
    bocon_barbotante: 'Bocón Barbotante',
    cerebro_viviente: 'Cerebro Viviente',
    devorador_de_mentes: 'Devorador de Mentes',
    engendro_corrupto: 'Engendro Corrupto',
    errante_estelar: 'Errante Estelar',
    horror_de_las_profundidades: 'Horror de las Profundidades',
    lamprea_ancestral: 'Lamprea Ancestral',
    larva_abisal: 'Larva Abisal',
    mimico: 'Mímico',
    ojo_terrorifico: 'Ojo Terrorífico',
    otyugh: 'Otyugh',
    pulpo_insano: 'Pulpo Insano',
    rana_abisal: 'Rana Abisal',
    tentaculo_viviente: 'Tentáculo Viviente',
    ustallu: 'Ustallu',
  },
  bestia: {
    aguila: 'Águila',
    abeja: 'Abeja',
    ajolote: 'Ajolote',
    alce: 'Alce',
    anguila: 'Anguila',
    arana: 'Araña',
    ardilla: 'Ardilla',
    armadillo: 'Armadillo',
    avestruz: 'Avestruz',
    babuino: 'Babuino',
    ballena: 'Ballena',
    bisonte: 'Bisonte',
    buho: 'Búho',
    buitre: 'Buitre',
    caballo: 'Caballo',
    caballito_de_mar: 'Caballito de Mar',
    cabra: 'Cabra',
    cachalote: 'Cachalote',
    camaleon: 'Camaleón',
    camello: 'Camello',
    cangrejo: 'Cangrejo',
    castor: 'Castor',
    ciervo: 'Ciervo',
    ciempipes: 'Ciempipés',
    cobra: 'Cobra',
    cocodrilo: 'Cocodrilo',
    condor: 'Cóndor',
    comadreja: 'Comadreja',
    conejo: 'Conejo',
    cuervo: 'Cuervo',
    delfin: 'Delfín',
    elefante: 'Elefante',
    erizo: 'Erizo',
    escarabajo: 'Escarabajo',
    escorpion: 'Escorpión',
    estegosaurio: 'Estegosaurio',
    foca: 'Foca',
    gorila: 'Gorila',
    halcon: 'Halcón',
    hiena: 'Hiena',
    hormiga: 'Hormiga',
    hipopotamo: 'Hipopótamo',
    iguana: 'Iguana',
    jabali: 'Jabalí',
    lagarto: 'Lagarto',
    langosta: 'Langosta',
    lechuza: 'Lechuza',
    leon: 'León',
    lobo: 'Lobo',
    lombriz: 'Lombriz',
    lince: 'Lince',
    mamut: 'Mamut',
    mantis: 'Mantis',
    mofeta: 'Mofeta',
    mono: 'Mono',
    mosca: 'Mosca',
    mosquito: 'Mosquito',
    mula: 'Mula',
    murcielago: 'Murciélago',
    morsa: 'Morsa',
    nutria: 'Nutria',
    orca: 'Orca',
    oveja: 'Oveja',
    pez_espada: 'Pez Espada',
    pinguino: 'Pingüino',
    pirana: 'Piraña',
    piton: 'Pitón',
    polilla: 'Polilla',
    pulpo: 'Pulpo',
    pterodactilo: 'Pterodáctilo',
    pueroespin: 'Puercoespín',
    rana: 'Rana',
    raptor: 'Raptor',
    rata: 'Rata',
    raton: 'Ratón',
    rinoceronte: 'Rinoceronte',
    salamandra: 'Salamandra',
    sanguijuela: 'Sanguijuela',
    sapo: 'Sapo',
    serpiente: 'Serpiente',
    tejon: 'Tejón',
    tiburon: 'Tiburón',
    tigre: 'Tigre',
    tigre_dientes_de_sable: 'Tigre Dientes de Sable',
    tiranosaurio: 'Tiranosaurio',
    topo: 'Topo',
    toro: 'Toro',
    tortuga: 'Tortuga',
    triceratops: 'Tricerátopo',
    vibora: 'Víbora',
    zorro: 'Zorro',
  },
  celestial: {
    angel: 'Ángel',
    arcangel: 'Arcángel',
    serafin: 'Serafín',
    querubin: 'Querubín',
    emisario_divino: 'Emisario Divino',
    custodio_celeste: 'Custodio Celeste',
    guardian_alado: 'Guardián Alado',
    unicornio: 'Unicorno',
    pegaso: 'Pegaso',
    fenix: 'Fénix',
    avatara_radiante: 'Avatara Radiante',
  },
  constructo: {
    golem: 'Gólem',
    golem_de_arcilla: 'Gólem de Arcilla',
    golem_de_piedra: 'Gólem de Piedra',
    golem_de_hierro: 'Gólem de Hierro',
    golem_de_carne: 'Gólem de Carne',
    golem_de_cristal: 'Gólem de Cristal',
    golem_de_madera: 'Gólem de Madera',
    armadura_animada: 'Armadura Animada',
    estatua_viviente: 'Estatua Viviente',
    alfombra_asfixiante: 'Alfombra Asfixiante',
    automata: 'Autómata',
    marioneta: 'Marioneta',
    homunculo: 'Homúnculo',
    muneco_de_cuerda: 'Muñeco de Cuerda',
    espantapajaros_animado: 'Espantapájaros Animado',
    guardian_runico: 'Guardián Rúnico',
    escudo_guardian: 'Escudo Guardián',
    torreta_animada: 'Torreta Animada',
  },
  dragon: {
    dragon: 'Dragón',
    dragon_ancestral: 'Dragón Ancestral',
    dragonzuelo: 'Dragonzuelo',
    dragonete: 'Dragonete',
    guiverno: 'Guiverno',
    anfiptero: 'Anfiptero',
    lindrigano: 'Lindrígano',
    drake: 'Drake',
    pseudodragon: 'Pseudodragón',
    tortuga_dragon: 'Tortuga Dragón',
    dragon_marino: 'Dragón Marino',
    dragon_de_sombra: 'Dragón de Sombra',
    dragon_espectral: 'Dragón Espectral',
    guardian_escamado: 'Guardián Escamado',
  },
  elemental: {
    elemental: 'Elemental',
    elemental_menor: 'Elemental Menor',
    elemental_mayor: 'Elemental Mayor',
    mefit: 'Mefit',
    azer: 'Azer',
    genio: 'Genio',
    silfide: 'Sílfide',
    ondina: 'Ondina',
    acechador_invisible: 'Acechador Invisible',
    tormenta_viviente: 'Tormenta Viviente',
    chispa_viviente: 'Chispa Viviente',
    basalto_viviente: 'Basalto Viviente',
    cristal_viviente: 'Cristal Viviente',
  },
  espiritu: {
    espectro: 'Espectro',
    fantasma: 'Fantasma',
    aparicion: 'Aparición',
    sombra_errante: 'Sombra Errante',
    espejismo: 'Espejismo',
    fuego_fatuo: 'Fuego Fatuo',
    espiritu_del_bosque: 'Espíritu del Bosque',
    espiritu_guardian: 'Espíritu Guardián',
    espiritu_ancestral: 'Espíritu Ancestral',
    espiritu_del_lago: 'Espíritu del Lago',
    espiritu_malevolo: 'Espíritu Malévolo',
    anima_errante: 'Ánima Errante',
    pesadilla_viviente: 'Pesadilla Viviente',
    manifestacion_eterea: 'Manifestación Etérea',
    eco_de_guerra: 'Eco de Guerra',
  },
  feerico: {
    hada: 'Hada',
    duende: 'Duende',
    duendecillo: 'Duendecillo',
    duende_oscuro: 'Duende Oscuro',
    trasgo: 'Trasgo',
    coco: 'Coco',
    satiro: 'Sátiro',
    driade: 'Dríade',
    nayade: 'Náyade',
    ninfa: 'Nínfa',
    hombre_verde: 'Hombre Verde',
    senor_del_bosque: 'Señor del Bosque',
    reina_feerica: 'Reina Feérica',
    corzo_blanco: 'Corzo Blanco',
    picaro_sombrio: 'Pícaro Sombrío',
    bribon_espinoso: 'Bribón Espinoso',
  },
  gigante: {
    gigante: 'Gigante',
    gigante_de_colina: 'Gigante de Colina',
    gigante_de_piedra: 'Gigante de Piedra',
    gigante_de_las_nubes: 'Gigante de las Nubes',
    gigante_de_la_tormenta: 'Gigante de la Tormenta',
    gigante_de_ceniza: 'Gigante de Ceniza',
    gigante_de_sombra: 'Gigante de Sombra',
    gigante_de_pantano: 'Gigante de Pantano',
    gigante_del_desierto: 'Gigante del Desierto',
    gigante_de_la_selva: 'Gigante de la Selva',
    gigante_runico: 'Gigante Rúnico',
    gigante_de_la_plaga: 'Gigante de la Plaga',
    ogro: 'Ogro',
    ogro_hechicero: 'Ogro Hechicero',
    troll: 'Troll',
    ettin: 'Ettin',
    ciclope: 'Ciclope',
  },
  hongo: {
    hongo_sapiente: 'Hongo Sapiente',
    hombre_setas: 'Hombre Setas',
    hongo_caminante: 'Hongo Caminante',
    micelio_errante: 'Micelio Errante',
    espora_viviente: 'Espora Viviente',
    devorador_fungico: 'Devorador Fúngico',
    hongo_colosal: 'Hongo Colosal',
    amanita_ancestral: 'Amanita Ancestral',
    moho_sangriento: 'Moho Sangriento',
    musgo_viviente: 'Musgo Viviente',
    putrefacto_fungico: 'Putrefacto Fúngico',
  },
  humanoide: {
    goblin: 'Goblin',
    hobgoblin: 'Hobgoblin',
    orco: 'Orco',
    gnol: 'Gnol',
    kobold: 'Kobold',
    hombre_lagarto: 'Hombre Lagarto',
    hombre_rata: 'Hombre Rata',
    hombre_serpiente: 'Hombre Serpiente',
    hombre_lobo: 'Hombre Lobo',
    hombre_oso: 'Hombre Oso',
    hombre_tigre: 'Hombre Tigre',
    hombre_jabali: 'Hombre Jabalí',
    duergar: 'Duergar',
    elfo_oscuro: 'Elfo Oscuro',
    enano_renegado: 'Enano Renegado',
    sireno: 'Sireno',
    triton: 'Tritón',
    bandido: 'Bandido',
    cabecilla_bandido: 'Cabecilla Bandido',
    ladron: 'Ladrón',
    asesino: 'Asesino',
    pirata: 'Pirata',
    mercenario: 'Mercenario',
    soldado: 'Soldado',
    guardia: 'Guardia',
    berserker: 'Berserker',
    barbaro: 'Bárbaro',
    gladiador: 'Gladiador',
    cazador: 'Cazador',
    trampero: 'Trampero',
    explorador: 'Explorador',
    ballestero: 'Ballestero',
    hechicero: 'Hechicero',
    brujo: 'Brujo',
    bruja: 'Bruja',
    nigromante: 'Nigromante',
    cultista: 'Cultista',
    sacerdote_oscuro: 'Sacerdote Oscuro',
    alquimista_loco: 'Alquimista Loco',
    caballero_caido: 'Caballero Caído',
  },
  infernal: {
    diablillo: 'Diablillo',
    demonio_menor: 'Demonio Menor',
    demonio: 'Demonio',
    demonio_alado: 'Demonio Alado',
    demonio_mayor: 'Demonio Mayor',
    diablo_barbudo: 'Diablo Barbudo',
    diablo_astado: 'Diablo Astado',
    diablo_de_la_cadena: 'Diablo de la Cadena',
    diablo_oseo: 'Diablo Óseo',
    incubo: 'Íncubo',
    sucubo: 'Súcubo',
    perro_del_infierno: 'Perro del Infierno',
    pesadilla_infernal: 'Pesadilla Infernal',
    cerbero: 'Cerbero',
  },
  limo: {
    limo_negro: 'Limo Negro',
    limo_gris: 'Limo Gris',
    gel_ocre: 'Gel Ocre',
    cubo_gelatinoso: 'Cubo Gelatinoso',
    limo_fetido: 'Limo Fétido',
    limo_acido: 'Limo Ácido',
    pudin_blanco: 'Pudín Blanco',
    pudin_rojo: 'Pudín Rojo',
    masa_proteica: 'Masa Protéica',
    amalgama_devoradora: 'Amalgama Devoradora',
  },
  monstruosidad: {
    quimera: 'Quimera',
    manticora: 'Mantícora',
    basilisco: 'Basilisco',
    hidra: 'Hidra',
    grifo: 'Grifo',
    hipogrifo: 'Hipogrifo',
    harpia: 'Harpía',
    minotauro: 'Minotauro',
    medusa: 'Medusa',
    gorgona: 'Górgona',
    esfinge: 'Esfinge',
    androesfinge: 'Andróesfinge',
    doppelganger: 'Doppelgänger',
    bulete: 'Bulete',
    ankheg: 'Ankheg',
    behir: 'Behir',
    oso_buho: 'Oso Búho',
    fiera_desplazada: 'Fiera Desplazada',
    naga: 'Naga',
    lamia: 'Lamia',
    kraken: 'Kraken',
    roc: 'Roc',
    huargo: 'Huargo',
    drider: 'Dríder',
    leocrotta: 'Leocrotta',
    catoblepas: 'Catoblepas',
    bandersnatch: 'Bandersnatch',
  },
  nomuerto: {
    esqueleto: 'Esqueleto',
    zombi: 'Zombi',
    ghoul: 'Ghoul',
    necrofago: 'Necrófago',
    vampiro: 'Vampiro',
    esbirro_vampirico: 'Esbirro Vampírico',
    liche: 'Liche',
    momia: 'Momia',
    revenante: 'Revenante',
    ahogado: 'Ahogado',
    mano_rondante: 'Mano Rondante',
    cabeza_voladora: 'Cabeza Voladora',
    jinete_sin_cabeza: 'Jinete Sin Cabeza',
    jinete_espectral: 'Jinete Espectral',
    caballero_de_la_muerte: 'Caballero de la Muerte',
    huesos_animados: 'Huesos Animados',
    muerto_famelico: 'Muerto Famélico',
    caronero_de_tumbas: 'Carroñero de Tumbas',
  },
  planta: {
    arbol_antiguo: 'Árbol Antiguo',
    arbol_errante: 'Árbol Errante',
    arbusto_vivo: 'Arbusto Vivo',
    zarza_asesina: 'Zarza Asesina',
    enredadera_estranguladora: 'Enredadera Estranguladora',
    flor_carnivora: 'Flor Carnívora',
    planta_devoradora: 'Planta Devoradora',
    hiedra_perniciosa: 'Hiedra Perniciosa',
    espinoso_errante: 'Espinoso Errante',
    mandragora: 'Mandrágora',
    cactus_cimarron: 'Cactus Cimarrón',
    yervo_venenoso: 'Yervo Venenoso',
    liana_colosal: 'Liana Colosal',
    matorral_mordedor: 'Matorral Mordedor',
    sembradio_vivo: 'Sembradío Vivo',
    trampa_ogrera: 'Trampa Ogrera',
  },
};

export const MONSTER_TYPE_LABELS: Record<MonsterType, string> = (() => {
  const out = {} as Record<MonsterType, string>;
  for (const category of MONSTER_CATEGORY_KEYS) {
    for (const [type, label] of Object.entries(
      MONSTER_TYPES_BY_CATEGORY[category]
    )) {
      out[type] = label;
    }
  }
  return out;
})();

const CATEGORY_OF_TYPE: Record<MonsterType, MonsterCategory> = (() => {
  const out = {} as Record<MonsterType, MonsterCategory>;
  for (const category of MONSTER_CATEGORY_KEYS) {
    for (const type of Object.keys(MONSTER_TYPES_BY_CATEGORY[category])) {
      out[type] = category;
    }
  }
  return out;
})();

export function categoryOfType(type: MonsterType): MonsterCategory | undefined {
  return CATEGORY_OF_TYPE[type];
}

export function sortedMonsterTypeKeys(
  category: MonsterCategory
): MonsterType[] {
  return Object.keys(MONSTER_TYPES_BY_CATEGORY[category]).sort((a, b) =>
    MONSTER_TYPES_BY_CATEGORY[category][a].localeCompare(
      MONSTER_TYPES_BY_CATEGORY[category][b],
      'es'
    )
  );
}

export const MONSTER_ELEMENTS = [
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

export type MonsterElement = (typeof MONSTER_ELEMENTS)[number];

export const MONSTER_ELEMENT_LABELS: Record<MonsterElement, string> = {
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

export const MONSTER_ELEMENT_COLORS: Record<MonsterElement, string> = {
  ninguna: '#b0b8bf',
  agua: '#2980b9',
  aire: '#4ecdc4',
  energia: '#e67e22',
  fuego: '#e74c3c',
  hielo: '#a5d8f3',
  luz: '#f4c430',
  mineral: '#6c7a89',
  oscuridad: '#34495e',
  sonido: '#9b59b6',
  tierra: '#a0642d',
};

export const MONSTER_LEVEL_LIMITS = { min: 1, max: 10 } as const;

export const MONSTER_ATTRIBUTE_LIMITS = { min: 2, max: 10 } as const;

export const MONSTER_POOL_LIMITS = { min: 0, max: 40 } as const;

export const MONSTER_DEFENSE_MIN = 10 as const;

export const MONSTER_DEFENSE_STEP = 5 as const;

export const MONSTER_LOOT_BY_LEVEL = [1, 2, 2, 3, 3, 4, 4, 5, 5, 6] as const;

export interface MonsterRoll {
  pool: number;
  keep: number;
  bonus: number;
}

export function monsterAttribute(level: number): number {
  return level <= 3 ? level + 1 : level;
}

export function monsterDefense(level: number): number {
  return 5 + level * 5;
}

export function monsterHp(level: number): number {
  return level * 2;
}

export function monsterPool(level: number): number {
  return level * 2;
}

export function monsterLoot(level: number): number {
  const index = Math.min(
    MONSTER_LEVEL_LIMITS.max,
    Math.max(MONSTER_LEVEL_LIMITS.min, Math.round(level))
  ) - 1;
  return MONSTER_LOOT_BY_LEVEL[index];
}

export function monsterRoll(level: number): MonsterRoll {
  if (level <= 1) return { pool: 4, keep: 2, bonus: 0 };
  if (level === 2) return { pool: 5, keep: 3, bonus: 0 };
  if (level === 3) return { pool: 7, keep: 4, bonus: 0 };
  if (level === 4) return { pool: 8, keep: 4, bonus: 0 };
  if (level === 5) return { pool: 10, keep: 5, bonus: 0 };
  return { pool: 10, keep: 5, bonus: (level - 5) * 5 };
}

export function monsterRollLabel(roll: MonsterRoll): string {
  const base = `${roll.pool}k${roll.keep}`;
  return roll.bonus > 0 ? `${base} +${roll.bonus}` : base;
}

export interface MonsterStats {
  attribute: number;
  defense: number;
  roll: MonsterRoll;
  pool: number;
  damageBonus: number;
  resistanceBonus: number;
  damage: number;
  resistance: number;
  hp: number;
  loot: number;
}

export function computeMonsterStats(
  level: number,
  damageBonus: number,
  pool: number
): MonsterStats {
  const safeLevel = Math.min(
    MONSTER_LEVEL_LIMITS.max,
    Math.max(MONSTER_LEVEL_LIMITS.min, Math.round(level))
  );
  const safePool = Math.min(
    MONSTER_POOL_LIMITS.max,
    Math.max(MONSTER_POOL_LIMITS.min, Math.round(pool))
  );
  const clampedDamageBonus = Math.min(
    safePool,
    Math.max(0, Math.round(damageBonus))
  );
  const resistanceBonus = safePool - clampedDamageBonus;
  const adjustment = monsterPool(safeLevel) - safePool;
  const attribute = monsterAttribute(safeLevel);
  return {
    attribute,
    defense: Math.max(
      MONSTER_DEFENSE_MIN,
      monsterDefense(safeLevel) + MONSTER_DEFENSE_STEP * adjustment
    ),
    roll: monsterRoll(safeLevel),
    pool: safePool,
    damageBonus: clampedDamageBonus,
    resistanceBonus,
    damage: attribute * (5 + clampedDamageBonus),
    resistance: attribute * (5 + resistanceBonus),
    hp: monsterHp(safeLevel),
    loot: monsterLoot(safeLevel),
  };
}

export interface Monster extends MonsterStats {
  id: string;
  name: string;
  category: MonsterCategory;
  type: MonsterType;
  element: MonsterElement;
  level: number;
}

export function buildMonster(input: {
  id: string;
  name: string;
  category: MonsterCategory;
  type: MonsterType;
  element: MonsterElement;
  level: number;
  pool: number;
  damageBonus: number;
}): Monster {
  const stats = computeMonsterStats(input.level, input.damageBonus, input.pool);
  return {
    id: input.id,
    name: input.name.trim(),
    category: input.category,
    type: input.type,
    element: input.element,
    level: Math.min(
      MONSTER_LEVEL_LIMITS.max,
      Math.max(MONSTER_LEVEL_LIMITS.min, Math.round(input.level))
    ),
    ...stats,
  };
}

export function randomMonsterTypeOf(
  category: MonsterCategory
): MonsterType {
  const types = Object.keys(MONSTER_TYPES_BY_CATEGORY[category]);
  const index = Math.floor(Math.random() * types.length);
  return types[index];
}

export function randomMonsterPair(): {
  category: MonsterCategory;
  type: MonsterType;
} {
  const category =
    MONSTER_CATEGORY_KEYS[
      Math.floor(Math.random() * MONSTER_CATEGORY_KEYS.length)
    ];
  return { category, type: randomMonsterTypeOf(category) };
}

export function randomMonsterElement(): MonsterElement {
  const index = Math.floor(Math.random() * MONSTER_ELEMENTS.length);
  return MONSTER_ELEMENTS[index];
}

export function randomPoolSplit(
  pool: number
): { damageBonus: number; resistanceBonus: number } {
  const damageBonus = Math.floor(Math.random() * (pool + 1));
  return { damageBonus, resistanceBonus: pool - damageBonus };
}

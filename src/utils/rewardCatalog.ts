import { formatGold } from './rewardGenerator';
import {
  ART_OBJECT_NAMES,
  BEER_VALUES,
  DOMAINS,
  ENHANCEMENT_COST,
  EQUIPMENT_MATERIAL_VALUES,
  GEM_NAMES,
  GEM_VALUES,
  MAGIC_OBJECTS,
  MATERIAL_CREATION_TYPES,
  MATERIAL_ORGANIC_TYPES,
  MISC_GOODS,
  MOUNTS_BY_QUALITY,
  MOUNT_VALUES,
  ORGANIC_MATERIAL_VALUES,
  PERIPHERAL_SLOTS,
  PROTECTION_ITEMS,
  PROVISION_VALUES,
  POTION_TYPES,
  POTION_VALUES,
  QUALITY_LABELS,
  RewardCategory,
  SCROLL_POINT_EFFECTS,
  TOOL_TYPES,
  TOOL_VALUES,
  TRADITIONS,
  WEAPON_STYLES,
  WINE_VALUES,
} from '../types/reward';
import {
  MONSTER_ELEMENTS,
  MONSTER_ELEMENT_LABELS,
} from '../types/monster';

export interface CatalogEntry {
  name: string;
  detail?: string;
}

export interface CatalogSection {
  icon: RewardCategory;
  title: string;
  entries: CatalogEntry[];
}

const EQUIPMENT_VALUE_TEXT = 'Calidad 1-5: 5 / 15 / 50 / 200 / 500 po';

const PHYSICAL_ENHANCEMENT_ENTRIES: CatalogEntry[] = [
  { name: '+Bono de Daño', detail: '+1 / +2 / +3' },
  { name: '+Bono de Resistencia', detail: '+1 / +2 / +3' },
  { name: '+Durabilidad', detail: '+1 / +2 / +3' },
  { name: '+Ataque', detail: '+5 / +10 / +15' },
  { name: '+Bloqueo', detail: '+5 / +10 / +15' },
  { name: '+Defensa pasiva', detail: '+5 / +10 / +15' },
  { name: 'Maniobra de combate', detail: '+1 / +2 / +3' },
  { name: 'Habilidad especial', detail: '+1 / +2 / +3' },
  { name: 'Talento pasivo', detail: '+1 / +2 / +3' },
  { name: 'Tradición Mágica', detail: '+5 / +10 / +15' },
];

const MAGIC_ENHANCEMENT_ENTRIES: CatalogEntry[] = [
  {
    name: 'Propiedad elemental',
    detail: 'Cualquiera de los 10 elementos (Nivel 1 / 2 / 3)',
  },
  {
    name: 'Efecto de Dominio',
    detail: '23 dominios (ver Alquimia), Nivel 1 / 2 / 3',
  },
];

const ENHANCEMENT_NOTE = `Mejoras: máx Calidad − 1 · ${formatGold(
  ENHANCEMENT_COST[1]
)} / ${formatGold(ENHANCEMENT_COST[2])} / ${formatGold(
  ENHANCEMENT_COST[3]
)} por nivel de mejora (× Nº de mejora)`;

const MAGIC_ENHANCEMENT_NOTE = 'Encantamiento mágico: Propiedad elemental o Efecto de Dominio';

function range5(values: number[]): string {
  return values
    .slice(1)
    .map((v) => formatGold(v))
    .join(' / ');
}

function potionValueText(): string {
  return `Calidad 1-5: ${POTION_VALUES.slice(1)
    .map((v) => formatGold(v))
    .join(' / ')} po por unidad · Lote de 3`;
}

function buildCatalog(category: RewardCategory): CatalogSection[] {
  switch (category) {
    case 'armas':
      return [
        ...WEAPON_STYLES.map((style, index) => ({
          icon: 'armas' as RewardCategory,
          title: `Armas ${style.label}`,
          entries: [
            {
              name: style.weapons.join(' · '),
              detail:
                index === 0
                  ? 'Bono de Daño base +1'
                  : index === 3
                    ? 'Bono de Daño base +3'
                    : 'Bono de Daño base +2',
            },
          ],
        })),
        { icon: 'armas', title: 'Mejoras físicas', entries: PHYSICAL_ENHANCEMENT_ENTRIES },
        { icon: 'armas', title: 'Mejoras mágicas', entries: MAGIC_ENHANCEMENT_ENTRIES },
        {
          icon: 'armas',
          title: 'Reglas de mejora',
          entries: [{ name: ENHANCEMENT_NOTE }, { name: MAGIC_ENHANCEMENT_NOTE }],
        },
        {
          icon: 'armas',
          title: 'Valor base del equipo',
          entries: [{ name: EQUIPMENT_VALUE_TEXT }],
        },
      ];
    case 'proteccion':
      return [
        {
          icon: 'proteccion',
          title: 'Armaduras (Resistencia Física)',
          entries: PROTECTION_ITEMS.filter((n) => n.startsWith('Armadura')).map(
            (name) => ({ name })
          ),
        },
        {
          icon: 'proteccion',
          title: 'Túnicas (Resistencia Espiritual)',
          entries: PROTECTION_ITEMS.filter((n) => n.startsWith('Túnica')).map(
            (name) => ({ name })
          ),
        },
        {
          icon: 'proteccion',
          title: 'Escudos',
          entries: PROTECTION_ITEMS.filter((n) => n.startsWith('Escudo')).map(
            (name) => ({ name })
          ),
        },
        { icon: 'proteccion', title: 'Mejoras físicas', entries: PHYSICAL_ENHANCEMENT_ENTRIES },
        { icon: 'proteccion', title: 'Mejoras mágicas', entries: MAGIC_ENHANCEMENT_ENTRIES },
        {
          icon: 'proteccion',
          title: 'Reglas y valor',
          entries: [
            { name: ENHANCEMENT_NOTE },
            { name: EQUIPMENT_VALUE_TEXT },
          ],
        },
      ];
    case 'periferico':
      return [
        ...PERIPHERAL_SLOTS.map((slot) => ({
          icon: 'periferico' as RewardCategory,
          title: slot.slot,
          entries: slot.items.map((item) => ({ name: item })),
        })),
        {
          icon: 'periferico',
          title: 'Mejoras (máx 1, nivel ≤ Calidad − 2)',
          entries: [
            {
              name: 'Resistencia Física · Mental · Emocional · Espiritual',
              detail: '+1 / +2 / +3',
            },
            {
              name:
                'Iniciativa · Acrobacias · Atletismo · Sigilo · Prestidigitación · Habilidades · Conocimientos · Creación',
              detail: '+5 / +10 / +15',
            },
            { name: 'Esfuerzo Máximo', detail: '+1 / +2 / +3' },
            { name: 'Maná Máximo', detail: '+5 / +10 / +15' },
            { name: 'Movimiento', detail: '+1 / +2 / +3 casilleros' },
            { name: 'Visión en la oscuridad' },
            { name: 'Respiración acuática' },
            { name: 'Oído agudo' },
            { name: 'Olfato de rastreo' },
            { name: 'Paso silencioso' },
            { name: 'Manos firmes' },
            { name: 'Impermeabilidad al clima' },
            { name: 'Termorregulación' },
            { name: 'Equilibrio sobrenatural' },
            { name: 'Memoria eidética' },
            { name: 'Lengua de plata' },
            { name: 'Ancla espiritual (protege el alma)' },
            { name: 'Percepción de corrientes de Maná' },
          ],
        },
        {
          icon: 'periferico',
          title: 'Valor base del equipo',
          entries: [{ name: EQUIPMENT_VALUE_TEXT }],
        },
      ];
    case 'monturas':
      return [
        {
          icon: 'monturas',
          title: 'Monturas por Calidad',
          entries: [1, 2, 3, 4, 5].map((q) => ({
            name: `Calidad ${q} (${QUALITY_LABELS[q - 1]})`,
            detail: `${formatGold(MOUNT_VALUES[q])} · ${MOUNTS_BY_QUALITY[q].join(' · ')}`,
          })),
        },
        {
          icon: 'monturas',
          title: 'Entrenamientos (Mejoras)',
          entries: [
            { name: 'Sentidos agudos' },
            { name: 'Defensa pasiva', detail: '+5 / +10 / +15' },
            { name: 'Iniciativa', detail: '+5 / +10 / +15' },
            { name: 'Casillas extra de movimiento', detail: '+1 / +2 / +3' },
            { name: 'Inteligencia humana' },
            { name: 'Daño elemental en ataques naturales' },
            { name: 'Capacidad de vuelo' },
            { name: 'Aliento mágico', detail: 'Efecto Nivel 1 / 2 / 3' },
            { name: 'Inmune al Terror' },
            { name: 'Carga adicional considerable' },
            { name: 'Incansable en los viajes' },
            { name: 'Salto prodigioso' },
            { name: 'Nado veloz' },
            { name: 'Pisadas silenciosas' },
            { name: 'Vínculo telepático con su jinete' },
            { name: 'Instinto de supervivencia' },
            { name: 'Orientación innata' },
            { name: ENHANCEMENT_NOTE },
          ],
        },
      ];
    case 'magicos':
      return [
        {
          icon: 'magicos',
          title: `Objetos Mágicos de Combate (${range5([
            0,
            ...MAGIC_OBJECTS.combate.values,
          ])})`,
          entries: MAGIC_OBJECTS.combate.items.map((name) => ({ name })),
        },
        {
          icon: 'magicos',
          title: `Objetos Mágicos Útiles (${range5([0, ...MAGIC_OBJECTS.util.values])})`,
          entries: MAGIC_OBJECTS.util.items.map((name) => ({ name })),
        },
        {
          icon: 'magicos',
          title: 'Pergaminos (consumibles de un solo uso)',
          entries: [
            {
              name: 'Efecto de Dominio',
              detail: 'Cualquiera de los 23 dominios (ver Alquimia)',
            },
            ...SCROLL_POINT_EFFECTS.map((effect) => ({
              name: `Pergamino: ${effect}`,
            })),
            { name: 'Valores', detail: 'Nivel 1: 10 po · Nivel 2: 25 po · Nivel 3: 60 po' },
          ],
        },
        {
          icon: 'magicos',
          title: 'Calidades',
          entries: [
            {
              name: 'Calidad 3 (Buena) / 4 (Excelente) / 5 (Perfecta)',
              detail: 'El nivel de la misión define la calidad posible',
            },
          ],
        },
      ];
    case 'alquimia':
      return [
        {
          icon: 'alquimia',
          title: 'Tipos de consumible',
          entries: POTION_TYPES.map((type) => ({
            name: type.name,
            detail: type.desc,
          })),
        },
        {
          icon: 'alquimia',
          title: 'Dominios disponibles para Elixires y Pergaminos (Nivel 1-3)',
          entries: DOMAINS.map((domain) => ({ name: domain })),
        },
        {
          icon: 'alquimia',
          title: 'Notas',
          entries: [
            {
              name: 'Los consumibles se generan en lotes de 3 unidades',
              detail: potionValueText(),
            },
          ],
        },
      ];
    case 'cocina':
      return [
        {
          icon: 'cocina',
          title: 'Banquete',
          entries: [
            {
              name: `Bien alimentado: +Esfuerzo Máx. = Calidad (1-5)`,
              detail: `Valor: ${range5(POTION_VALUES)}`,
            },
          ],
        },
        {
          icon: 'cocina',
          title: 'Provisiones',
          entries: [
            {
              name: 'Lote de 10 raciones de viaje',
              detail: `Valor por calidad: ${PROVISION_VALUES.slice(1)
                .map((v) => formatGold(v))
                .join(' / ')}`,
            },
          ],
        },
        {
          icon: 'cocina',
          title: 'Bebidas (Calidad 1-4)',
          entries: [
            {
              name: 'Cerveza (barril de 4 litros)',
              detail: BEER_VALUES.slice(1)
                .map((v) => formatGold(v))
                .join(' / '),
            },
            {
              name: 'Vino (botella de 1 litro)',
              detail: WINE_VALUES.slice(1)
                .map((v) => formatGold(v))
                .join(' / '),
            },
            { name: 'Bonos sociales', detail: '−5 / 0 / +5 / +10' },
          ],
        },
      ];
    case 'materiales': {
      const elements = MONSTER_ELEMENTS.map(
        (e) => MONSTER_ELEMENT_LABELS[e]
      ).join(' · ');
      return [
        {
          icon: 'materiales',
          title: 'Materiales de Equipo',
          entries: MATERIAL_CREATION_TYPES.map((type) => ({
            name: type,
            detail: EQUIPMENT_MATERIAL_VALUES.slice(1)
              .map((v) => formatGold(v))
              .join(' / ') + ' po por unidad',
          })),
        },
        {
          icon: 'materiales',
          title: 'Materiales Biológicos',
          entries: MATERIAL_ORGANIC_TYPES.map((type) => ({
            name: type,
            detail: ORGANIC_MATERIAL_VALUES.slice(1)
              .map((v) => formatGold(v))
              .join(' / ') + ' po por unidad',
          })),
        },
        {
          icon: 'materiales',
          title: 'Elementos posibles (Ninguna + 10)',
          entries: [{ name: elements }],
        },
        {
          icon: 'materiales',
          title: 'Cantidad',
          entries: [{ name: 'Entre 1 y 3 unidades por recompensa' }],
        },
      ];
    }
    case 'herramientas':
      return [
        {
          icon: 'herramientas',
          title: 'Herramientas de creación (bono a tiradas de la disciplina)',
          entries: TOOL_TYPES.map((type) => ({
            name: type,
            detail: 'Bono +0 / +5 / +10 / +15',
          })),
        },
        {
          icon: 'herramientas',
          title: 'Herramientas mágicas (bono a tiradas de la Tradición)',
          entries: TRADITIONS.map((t) => ({
            name: t,
            detail: 'Bono +0 / +5 / +10 / +15',
          })),
        },
        {
          icon: 'herramientas',
          title: 'Valor base',
          entries: [
            {
              name: TOOL_VALUES.slice(1)
                .map((v) => formatGold(v))
                .join(' / ') + ' po según calidad',
            },
          ],
        },
      ];
    case 'bienes':
      return [
        {
          icon: 'bienes',
          title: 'Bienes Varios',
          entries: MISC_GOODS.map((good) => ({
            name: good.name,
            detail: formatGold(good.value),
          })),
        },
      ];
    case 'gemas':
      return [
        {
          icon: 'gemas',
          title: 'Gemas',
          entries: GEM_NAMES.map((name) => ({
            name,
            detail: GEM_VALUES.slice(1)
              .map((v) => formatGold(v))
              .join(' / '),
          })),
        },
        {
          icon: 'gemas',
          title: 'Objetos de Arte',
          entries: ART_OBJECT_NAMES.map((name) => ({
            name,
            detail: GEM_VALUES.slice(1)
              .map((v) => formatGold(v))
              .join(' / '),
          })),
        },
      ];
    case 'intangibles':
      return [
        {
          icon: 'intangibles',
          title: 'Intangibles',
          entries: [
            {
              name: 'Favor de Gremio',
              detail: 'Objeto o servicio de Calidad = Nivel de misión, sin costo',
            },
            { name: 'Contacto influyente', detail: 'Un aliado con poder en ciudad o reino' },
            { name: 'Información valiosa', detail: 'Mapa, secreto o rumor de un tesoro' },
            {
              name: 'Servicio de mejora',
              detail: 'Nivel 1 / 2 / 3 sin costo (5 / 10 / 20 po de valor)',
            },
            {
              name: 'Días de taller (5 días)',
              detail: 'Rústico 5 po · Gremial 50 po · Élite 250 po',
            },
          ],
        },
      ];
    default:
      return [];
  }
}

export function getRewardCatalog(category: RewardCategory): CatalogSection[] {
  return buildCatalog(category);
}

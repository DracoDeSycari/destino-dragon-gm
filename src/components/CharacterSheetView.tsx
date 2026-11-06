import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ATTRIBUTE_LABELS,
  AttributeKey,
  Character,
  EquipmentItem,
  EQUIPMENT_KEYS,
  EQUIPMENT_LABELS,
  MATERIAL_ELEMENT_LABELS,
  MATERIAL_TYPE_LABELS,
  SHEET_LIST_KEYS,
  SHEET_LIST_LABELS,
  SheetListKey,
  TOOL_TYPE_LABELS,
} from '../types/character';
import {
  CompendioKey,
  findCompendioDescription,
} from '../data/compendio';
import { QUALITY_LABELS } from '../data/equipo';

const QUADRANT_ROWS: {
  left: [AttributeKey, AttributeKey];
  right: [AttributeKey, AttributeKey];
}[] = [
  {
    left: ['fuerza', 'destreza'],
    right: ['inteligencia', 'percepcion'],
  },
  {
    left: ['carisma', 'coraje'],
    right: ['voluntad', 'consciencia'],
  },
];

// Orden de lectura de la ficha (puede no coincidir con SHEET_LIST_KEYS).
const LIST_DISPLAY_ORDER: SheetListKey[] = [
  'habilidades',
  'conocimientos',
  'creacion',
  'estilos',
  'maniobrasMarciales',
  'maniobrasMisticas',
  'especiales',
  'pasivas',
  'tradicionesMagicas',
  'dominiosMagicos',
];

const RESISTENCIAS: { key: 'fisica' | 'mental' | 'emocional' | 'espiritual'; label: string }[] = [
  { key: 'fisica', label: 'Física' },
  { key: 'mental', label: 'Mental' },
  { key: 'emocional', label: 'Emocional' },
  { key: 'espiritual', label: 'Espiritual' },
];

// El "atributo" de cada resistencia: promedio piso de su pareja,
// igual que en la página de combate.
const RESIST_ATTR_PARES: Record<
  'fisica' | 'mental' | 'emocional' | 'espiritual',
  [AttributeKey, AttributeKey]
> = {
  fisica: ['fuerza', 'destreza'],
  mental: ['inteligencia', 'percepcion'],
  emocional: ['carisma', 'coraje'],
  espiritual: ['voluntad', 'consciencia'],
};

const COMPENDIO_LISTS: SheetListKey[] = [
  'maniobrasMarciales',
  'maniobrasMisticas',
  'especiales',
  'pasivas',
];

function ListBlock(props: {
  title: string;
  items: { name: string; value: number | null }[];
  compendioKey?: CompendioKey | null;
  onEntryPress?: (entry: { name: string; description: string }) => void;
}) {
  if (props.items.length === 0) return null;
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{props.title}</Text>
      <View style={styles.chipsWrap}>
        {props.items.map((item, index) => {
          const description = props.compendioKey
            ? findCompendioDescription(props.compendioKey, item.name)
            : null;
          if (!props.onEntryPress || !description) {
            return (
              <View key={index} style={styles.chip}>
                <Text style={styles.chipName}>{item.name}</Text>
                {item.value !== null && (
                  <Text style={styles.chipValue}>{item.value}</Text>
                )}
              </View>
            );
          }
          return (
            <Pressable
              key={index}
              style={({ pressed }) => [
                styles.chip,
                styles.chipPressable,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                props.onEntryPress!({ name: item.name, description });
              }}
              accessibilityLabel={`Ver descripción de ${item.name}`}
            >
              <Text style={styles.chipName}>{item.name}</Text>
              {item.value !== null && (
                <Text style={styles.chipValue}>{item.value}</Text>
              )}
              <Text style={styles.chipInfo}>ⓘ</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Tarjeta simple de filas (inventarios, fama, misiones): título + una fila por
// ítem con sus detalles. Sin acordeones: el repo no tiene ese patrón.
function RowsCard(props: {
  title: string;
  rows: { key: string; name: string; details: string[] }[];
  emptyText?: string;
}) {
  if (props.rows.length === 0 && !props.emptyText) return null;
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{props.title}</Text>
      {props.rows.length === 0 ? (
        <Text style={styles.emptyText}>{props.emptyText}</Text>
      ) : (
        props.rows.map((row) => (
          <View key={row.key} style={styles.equipmentRow}>
            <Text style={styles.equipmentName}>{row.name}</Text>
            {row.details.length > 0 && (
              <Text style={styles.equipmentDetails}>
                {row.details.join(' · ')}
              </Text>
            )}
          </View>
        ))
      )}
    </View>
  );
}

const COMPENDIO_TITLES: Record<CompendioKey, string> = {
  maniobrasMarciales: 'Maniobras Marciales',
  maniobrasMisticas: 'Maniobras Místicas',
  especiales: 'Especiales',
  pasivas: 'Pasivas',
};

function compendioKeyOfTitle(title: string): CompendioKey | null {
  for (const key of Object.keys(COMPENDIO_TITLES) as CompendioKey[]) {
    if (COMPENDIO_TITLES[key] === title) return key;
  }
  return null;
}

// Las mejoras guardan el texto con la plantilla sin rellenar ("N*5", "N");
// acá se muestra ya calculado (nivel 1 → "+5", nivel 2 → "+10", etc.).
function fillMejoraTexto(nombre: string, nivel: number): string {
  return nombre
    .replace('N*5', String(nivel * 5))
    .replace('N', String(nivel));
}

export default function CharacterSheetView(props: {
  character: Character;
  onCharacterChange?: (character: Character) => void;
  onEditExperiencia?: () => void;
}) {
  const character = props.character;
  const sheet = character.sheet;
  const calculos = character.calculos;
  const [compendioEntry, setCompendioEntry] = useState<{
    name: string;
    description: string;
  } | null>(null);

  if (!sheet) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.emptyText}>
            Este personaje no tiene ficha: se creó sin datos de hoja.
          </Text>
        </View>
      </ScrollView>
    );
  }

  const listKeys = LIST_DISPLAY_ORDER.filter(
    (key: SheetListKey) => sheet.lists[key].length > 0
  );

  const weaponRows = sheet.weapons.map((w) => ({
    name: w.name,
    details: [
      w.quality !== null ? `Calidad ${w.quality}` : '',
      w.damage ? `Daño ${w.damage}` : '',
      w.wear ? `Desgaste ${w.wear}` : '',
      w.price ? `${w.price} oro` : '',
      w.effects,
    ].filter((s) => s !== ''),
  }));
  const armorPieceRows = [sheet.armadura, sheet.tunica, sheet.escudo]
    .filter((piece) => piece !== null)
    .map((piece) => ({
      name: piece.name,
      details: [
        piece.quality !== null ? `Calidad ${piece.quality}` : '',
        piece.bonus ? `Bono ${piece.bonus}` : '',
        'penalty' in piece && piece.penalty
          ? `Penalizador ${piece.penalty}`
          : '',
        piece.wear ? `Desgaste ${piece.wear}` : '',
        piece.price ? `${piece.price} oro` : '',
        piece.effects,
      ].filter((s) => s !== ''),
    }));
  const gearRows = sheet.gear.map((g) => ({
    name: `${g.name} (${g.section})`,
    details: [
      g.quality !== null ? `Calidad ${g.quality}` : '',
      g.effects,
    ].filter((s) => s !== ''),
  }));

  const toolRows = character.tools.map((tool) => ({
    key: tool.id,
    name: TOOL_TYPE_LABELS[tool.type] ?? tool.type,
    details: [`Calidad ${tool.quality}`, `Bono +${tool.bonus}`],
  }));
  const materialRows = character.materials.map((material) => ({
    key: material.id,
    name: MATERIAL_TYPE_LABELS[material.type] ?? material.type,
    details: [
      `Nivel ${material.level}`,
      MATERIAL_ELEMENT_LABELS[material.element] ?? material.element,
      `×${material.quantity}`,
    ],
  }));
  const generalRows = character.general.map((item) => ({
    key: item.id,
    name: item.name,
    details: [`Calidad ${item.quality}`, `×${item.quantity}`],
  }));
  const famaRows = (character.fama ?? []).map((item) => ({
    key: item.id,
    name: item.titulo,
    details:
      item.bonificador !== ''
        ? [item.bonificador, `Nivel ${item.nivel}`]
        : [`Nivel ${item.nivel}`],
  }));
  const missionRows = character.missions.map((mission) => ({
    key: mission.id,
    name: mission.text,
    details: [mission.done ? 'Hecha' : 'Pendiente'],
  }));
  const hasInventory =
    toolRows.length + materialRows.length + generalRows.length > 0;
  const coins = character.coins;
  const hasCoins = coins.gold > 0 || coins.silver > 0 || coins.copper > 0;
  const hasNarrador =
    character.interpretacion > 0 || character.heroismo > 0;
  const hasXp = character.xp > 0 || (character.xpInvertida ?? 0) > 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Datos</Text>
        {QUADRANT_ROWS.map((row, rowIndex) => (
          <View
            key={rowIndex}
            style={[styles.quadRow, rowIndex > 0 && styles.quadRowSecond]}
          >
            <View style={styles.quadrant}>
              {row.left.map((key) => (
                <View key={key} style={styles.quadItem}>
                  <Text style={styles.gridLabel}>
                    {ATTRIBUTE_LABELS[key]}
                  </Text>
                  <Text style={styles.gridValue}>
                    {character.attributes[key]}
                  </Text>
                </View>
              ))}
            </View>
            <View style={styles.quadrant}>
              {row.right.map((key) => (
                <View key={key} style={styles.quadItem}>
                  <Text style={styles.gridLabel}>
                    {ATTRIBUTE_LABELS[key]}
                  </Text>
                  <Text style={styles.gridValue}>
                    {character.attributes[key]}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ))}
        {(character.sangreDragon ?? 0) > 0 && (
          <View
            style={styles.datoSangre}
            accessible
            accessibilityLabel="Sangre de Dragón del personaje"
          >
            <Text style={styles.gridLabel}>Sangre de Dragón</Text>
            <Text style={styles.gridValue}>{character.sangreDragon}</Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Resistencias y Defensa</Text>
        <View style={styles.grid}>
          {RESISTENCIAS.map((r) => {
            const [a, b] = RESIST_ATTR_PARES[r.key];
            if (calculos) {
              const calc = calculos.resistencias[r.key];
              const escudo =
                r.key === 'fisica' ? calculos.resistencias.fisica : null;
              return (
                <View key={r.key} style={styles.gridItem}>
                  <Text style={styles.gridLabel}>{r.label}</Text>
                  <Text style={styles.gridValue}>{calc.total}</Text>
                  <Text style={styles.gridHint}>
                    base {calc.base ?? '—'} · bono{' '}
                    {calc.equipo > 0 ? `+${calc.equipo}` : calc.equipo}
                  </Text>
                  {escudo?.escudoEquipado && (
                    <Text style={styles.gridHint}>
                      con escudo {escudo.totalConEscudo} · bono escudo +
                      {escudo.escudoBono}
                    </Text>
                  )}
                </View>
              );
            }
            return (
              <View key={r.key} style={styles.gridItem}>
                <Text style={styles.gridLabel}>{r.label}</Text>
                <Text style={styles.gridValue}>
                  {sheet.resistenciasTotal[r.key] ?? '—'}
                </Text>
                <Text style={styles.gridHint}>
                  base{' '}
                  {Math.floor(
                    (character.attributes[a] + character.attributes[b]) / 2
                  )}
                </Text>
              </View>
            );
          })}
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>Defensa pasiva</Text>
            <Text style={styles.gridValue}>
              {calculos
                ? calculos.defensaPasiva.total
                : (sheet.defensaPasiva ?? '—')}
            </Text>
            {calculos && (
              <Text style={styles.gridHint}>
                base {calculos.defensaPasiva.base ?? '—'} · bono{' '}
                {calculos.defensaPasiva.equipo > 0
                  ? `+${calculos.defensaPasiva.equipo}`
                  : calculos.defensaPasiva.equipo}
                {calculos.defensaPasiva.armor !== 0
                  ? ` · armadura ${calculos.defensaPasiva.armor}`
                  : ''}
              </Text>
            )}
          </View>
        </View>
      </View>

      {calculos && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Personaje calculado</Text>
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>PV</Text>
              <Text style={styles.gridValue}>
                {calculos.recursos.hp}/{calculos.recursos.hpMax}
              </Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Esfuerzo</Text>
              <Text style={styles.gridValue}>
                {calculos.recursos.esfuerzo}/{calculos.recursos.esfuerzoMax}
              </Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Maná</Text>
              <Text style={styles.gridValue}>
                {calculos.recursos.mana}/{calculos.recursos.manaMax}
              </Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Dño. P</Text>
              <Text style={styles.gridValue}>
                {calculos.danos.principal ?? '—'}
              </Text>
              {calculos.danos.principal !== null && (
                <Text style={styles.gridHint}>
                  Bono +{calculos.danos.principalBono}
                </Text>
              )}
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Dño. S</Text>
              <Text style={styles.gridValue}>
                {calculos.danos.secundaria ?? '—'}
              </Text>
              {calculos.danos.secundaria !== null && (
                <Text style={styles.gridHint}>
                  Bono +{calculos.danos.secundariaBono}
                </Text>
              )}
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Dño. M</Text>
              <Text style={styles.gridValue}>
                {calculos.danos.magico ?? '—'}
              </Text>
              {calculos.danos.magico !== null && (
                <Text style={styles.gridHint}>
                  {calculos.danos.magicoAtributo
                    ? `${calculos.danos.magicoAtributo} · `
                    : ''}
                  Bono +{calculos.danos.magicoBono ?? 0}
                </Text>
              )}
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Movimiento</Text>
              <Text style={styles.gridValue}>{calculos.movimiento.total}</Text>
              {calculos.movimiento.fuentes.length > 0 && (
                <Text style={styles.gridHint}>
                  {calculos.movimiento.fuentes.join(' · ')}
                </Text>
              )}
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Estados</Text>
              <Text style={styles.equipmentDetails}>
                {calculos.estados.length > 0
                  ? calculos.estados.join(' · ')
                  : 'Sin estados'}
              </Text>
            </View>
          </View>
        </View>
      )}

      {listKeys.map((key) => (
        <ListBlock
          key={key}
          title={SHEET_LIST_LABELS[key]}
          items={sheet.lists[key]}
          compendioKey={compendioKeyOfTitle(SHEET_LIST_LABELS[key])}
          onEntryPress={setCompendioEntry}
        />
      ))}

      {sheet.agrupaciones.length > 0 && (
        <ListBlock title="Agrupaciones" items={sheet.agrupaciones} />
      )}

      {/* Equipo nativo (creado con la app) */}
      {(() => {
        const piezas = EQUIPMENT_KEYS.map((key) => ({
          key,
          label: EQUIPMENT_LABELS[key],
          item: character.equipment[key],
        })).filter(
          ({ item }) => (item.quality ?? 0) > 0 || item.name.trim() !== ''
        );
        if (piezas.length === 0 && (character.periferico?.length ?? 0) === 0) {
          return null;
        }
        const describe = (item: EquipmentItem): string => {
          const parts: string[] = [];
          if (item.quality && item.quality > 0) {
            parts.push(
              `Q${item.quality} (${QUALITY_LABELS[item.quality] ?? ''})`
            );
          }
          if (item.style) parts.push(item.style);
          if (item.tier) parts.push(item.tier);
          if (item.alcance) parts.push(`Alcance ${item.alcance}`);
          // Armas a distancia: atributo y elemento del proyectil.
          if (item.style === 'Distancia' && item.atributoDano) {
            parts.push(`Daño con ${item.atributoDano}`);
          }
          if (
            item.style === 'Distancia' &&
            item.element &&
            item.element !== 'ninguna'
          ) {
            parts.push(`Elemento ${MATERIAL_ELEMENT_LABELS[item.element]}`);
          }
          if (item.style === 'Mediana' && item.twoHanded) {
            parts.push('A dos manos (Daño +3)');
          }
          parts.push(`Desgaste ${item.current}/${item.max}`);
          return parts.join(' · ');
        };
        return (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Equipo del personaje</Text>
            {piezas.map(({ key, label, item }) => (
              <View key={key} style={styles.equipmentRow}>
                <Text style={styles.equipmentName}>
                  {item.name.trim() || label}
                </Text>
                <Text style={styles.equipmentDetails}>{describe(item)}</Text>
                {(item.mejoras?.length ?? 0) > 0 && (
                  <Text style={styles.equipmentDetails}>
                    Mejoras:{' '}
                    {item.mejoras!
                      .map((m) => `${fillMejoraTexto(m.nombre, m.nivel)} (Nv${m.nivel})`)
                      .join(', ')}
                  </Text>
                )}
              </View>
            ))}
            <Text style={styles.cardTitle}>Accesorios</Text>
            {character.periferico.length === 0 && (
              <Text style={styles.equipmentDetails}>Sin accesorios.</Text>
            )}
            {character.periferico.map((p) => (
              <View key={p.id} style={styles.equipmentRow}>
                <Text style={styles.equipmentName}>
                  {p.name} ({p.slot} · Q{p.quality})
                </Text>
                {(p.mejoras?.length ?? 0) > 0 && (
                  <Text style={styles.equipmentDetails}>
                    Mejoras:{' '}
                    {p.mejoras!
                      .map((m) => `${fillMejoraTexto(m.nombre, m.nivel)} (Nv${m.nivel})`)
                      .join(', ')}
                  </Text>
                )}
              </View>
            ))}
          </View>
        );
      })()}

      {(() => {
        // Cuando existe equipo creado por la app (alguna pieza con equipo o
        // algún periférico), prevalece el equipo de la app: la sección del
        // Google Sheet queda oculta (vuelve si se borra todo el equipo).
        const hasAppEquipment =
          EQUIPMENT_KEYS.some(
            (key) =>
              (character.equipment[key]?.quality ?? 0) > 0 ||
              character.equipment[key].name.trim() !== ''
          ) || character.periferico.length > 0;
        if (hasAppEquipment) return null;
        return (
          weaponRows.length + armorPieceRows.length + gearRows.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Equipo de la hoja</Text>
              {[...weaponRows, ...armorPieceRows, ...gearRows].map(
                (row, index) => (
                  <View key={index} style={styles.equipmentRow}>
                    <Text style={styles.equipmentName}>{row.name}</Text>
                    {row.details.length > 0 && (
                      <Text style={styles.equipmentDetails}>
                        {row.details.join(' · ')}
                      </Text>
                    )}
                  </View>
                )
              )}
            </View>
          )
        );
      })()}

      {hasInventory && (
        <>
          <RowsCard
            title="Herramientas"
            rows={toolRows}
            emptyText="Sin herramientas."
          />
          <RowsCard
            title="Materiales"
            rows={materialRows}
            emptyText="Sin materiales."
          />
          <RowsCard
            title="Inventario general"
            rows={generalRows}
            emptyText="Sin inventario general."
          />
        </>
      )}

      <RowsCard title="Fama" rows={famaRows} />
      <RowsCard title="Misiones" rows={missionRows} />

      {hasCoins && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Monedas</Text>
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Oro</Text>
              <Text style={styles.gridValue}>{coins.gold}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Plata</Text>
              <Text style={styles.gridValue}>{coins.silver}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Cobre</Text>
              <Text style={styles.gridValue}>{coins.copper}</Text>
            </View>
          </View>
        </View>
      )}

      {hasNarrador && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Puntos del narrador</Text>
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Interpretación</Text>
              <Text style={styles.gridValue}>
                {character.interpretacion}/5
              </Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Heroísmo</Text>
              <Text style={styles.gridValue}>{character.heroismo}/5</Text>
            </View>
          </View>
        </View>
      )}

      {hasXp && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Experiencia</Text>
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Sin invertir</Text>
              <Text style={styles.gridValue}>
                {character.xp ?? 0} XP
              </Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Invertida</Text>
              <Text style={styles.gridValue}>
                {character.xpInvertida ?? 0} XP
              </Text>
            </View>
          </View>
          <Text style={styles.cardNote}>
            Las 150 XP de creación no cuentan.
          </Text>
        </View>
      )}

      <Modal
        visible={compendioEntry !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setCompendioEntry(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setCompendioEntry(null)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalCardTitle}>{compendioEntry?.name}</Text>
            <ScrollView style={styles.modalScroll}>
              <Text style={styles.modalDescription}>
                {compendioEntry?.description}
              </Text>
            </ScrollView>
            <Pressable
              style={({ pressed }) => [
                styles.modalCloseButton,
                pressed && styles.pressed,
              ]}
              onPress={() => setCompendioEntry(null)}
            >
              <Text style={styles.modalCloseButtonText}>Listo</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1e4ea',
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2c3e50',
    marginBottom: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridItem: {
    minWidth: 88,
    flexGrow: 1,
    backgroundColor: '#f5f6fa',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  quadRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quadRowSecond: {
    marginTop: 10,
  },
  quadrant: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#f5f6fa',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  quadItem: {
    flex: 1,
    alignItems: 'center',
  },
  datoSangre: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#f5f6fa',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  gridLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7f8c8d',
  },
  gridValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2c3e50',
    marginTop: 2,
  },
  gridHint: {
    fontSize: 11,
    color: '#95a5a6',
    marginTop: 1,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#eef2f9',
    borderWidth: 1,
    borderColor: '#d7dfeb',
  },
  chipName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#34495e',
  },
  chipValue: {
    minWidth: 18,
    fontSize: 13,
    fontWeight: '800',
    color: '#2f6fed',
    textAlign: 'center',
  },
  chipPressable: {
    borderColor: '#a9c3f5',
  },
  pressed: {
    opacity: 0.6,
  },
  chipInfo: {
    fontSize: 12,
    color: '#2f6fed',
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
  },
  modalCardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2c3e50',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalScroll: {
    maxHeight: 320,
  },
  modalDescription: {
    fontSize: 15,
    lineHeight: 22,
    color: '#34495e',
  },
  modalCloseButton: {
    backgroundColor: '#2f6fed',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  modalCloseButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  equipmentRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eef1f5',
  },
  equipmentName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2c3e50',
  },
  equipmentDetails: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 2,
  },
  emptyText: {
    fontSize: 14,
    color: '#7f8c8d',
    lineHeight: 20,
  },
  cardNote: {
    fontSize: 12,
    color: '#95a5a6',
    marginTop: 8,
  },
});

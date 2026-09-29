import { useCallback, useLayoutEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SelectModal, SelectOption } from '../components/SelectModal';
import { MonsterIcon } from '../components/MonsterIcon';
import { showAlert } from '../utils/alerts';
import {
  createMonsterId,
  getMonsters,
  saveMonster,
} from '../storage/monsters';
import {
  buildMonster,
  computeMonsterStats,
  MONSTER_CATEGORIES,
  MONSTER_CATEGORY_KEYS,
  MONSTER_ELEMENT_LABELS,
  MONSTER_ELEMENTS,
  MONSTER_LEVEL_LIMITS,
  MONSTER_POOL_LIMITS,
  MONSTER_TYPES_BY_CATEGORY,
  MonsterCategory,
  MonsterElement,
  MonsterType,
  monsterPool,
  monsterRollLabel,
  randomMonsterElement,
  randomMonsterPair,
  randomMonsterTypeOf,
  randomPoolSplit,
  sortedMonsterTypeKeys,
  MONSTER_DEFENSE_MIN,
  MONSTER_DEFENSE_STEP,
} from '../types/monster';
import { BuilderScreenProps } from '../types/navigation';

function StatRow(props: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{props.label}</Text>
      <Text
        style={[styles.statValue, props.valueColor && { color: props.valueColor }]}
      >
        {props.value}
      </Text>
    </View>
  );
}

function LevelChip(props: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.levelChip,
        props.selected && styles.levelChipSelected,
        pressed && styles.pressed,
      ]}
      onPress={props.onPress}
    >
      <Text
        style={[
          styles.levelChipText,
          props.selected && styles.levelChipTextSelected,
        ]}
      >
        {props.label}
      </Text>
    </Pressable>
  );
}

function PoolChip(props: {
  label: string;
  value: number;
  color: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      disabled={props.disabled}
      style={({ pressed }) => [
        styles.poolChip,
        { borderColor: props.color },
        props.disabled && styles.poolChipDisabled,
        pressed && !props.disabled && styles.pressed,
      ]}
      onPress={props.onPress}
      accessibilityLabel={`Mover un punto del pool a ${props.label}`}
    >
      <Text style={styles.poolChipLabel}>{props.label}</Text>
      <Text
        style={[
          styles.poolChipValue,
          { color: props.color },
          props.disabled && styles.poolChipTextDisabled,
        ]}
      >
        +{props.value}
      </Text>
    </Pressable>
  );
}

export default function MonsterBuilderScreen({ route, navigation }: BuilderScreenProps) {
  const monsterId = route.params?.monsterId;
  const [name, setName] = useState('');
  const [pair, setPair] = useState<{ category: MonsterCategory; type: MonsterType }>(
    () => randomMonsterPair()
  );
  const [element, setElement] = useState<MonsterElement>(() =>
    randomMonsterElement()
  );
  const [level, setLevel] = useState<number>(MONSTER_LEVEL_LIMITS.min);
  const [pool, setPool] = useState<number>(() =>
    monsterPool(MONSTER_LEVEL_LIMITS.min)
  );
  const [damageBonus, setDamageBonus] = useState(() => randomPoolSplit(2).damageBonus);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      if (monsterId) {
        getMonsters().then((monsters) => {
          if (!active) return;
          const found = monsters.find((m) => m.id === monsterId);
          if (found) {
            setName(found.name);
            setPair({ category: found.category, type: found.type });
            setElement(found.element);
            setLevel(found.level);
            setPool(found.pool);
            setDamageBonus(found.damageBonus);
          }
        });
      }
      return () => {
        active = false;
      };
    }, [monsterId])
  );

  const stats = computeMonsterStats(level, damageBonus, pool);
  const { category, type } = pair;
  const editing = monsterId != null;

  useLayoutEffect(() => {
    navigation.setOptions({
      title: editing ? 'Editar Monstruo' : 'Nuevo Monstruo',
    });
  }, [editing, navigation]);

  const changeLevel = (nextLevel: number) => {
    const nextPool = monsterPool(nextLevel);
    setLevel(nextLevel);
    setPool(nextPool);
    setDamageBonus((prev) => Math.min(prev, nextPool));
  };

  const changeCategory = (nextCategory: MonsterCategory) => {
    setPair({ category: nextCategory, type: randomMonsterTypeOf(nextCategory) });
  };

  const changeType = (nextType: MonsterType) => {
    setPair({ category, type: nextType });
  };

  const regenerate = () => {
    setPair(randomMonsterPair());
    setElement(randomMonsterElement());
    setDamageBonus(randomPoolSplit(stats.pool).damageBonus);
  };

  const increaseDefense = () => {
    if (pool <= MONSTER_POOL_LIMITS.min) return;
    const nextPool = pool - 1;
    setPool(nextPool);
    setDamageBonus((prev) => Math.min(prev, nextPool));
  };

  const decreaseDefense = () => {
    if (
      pool + 1 > MONSTER_POOL_LIMITS.max ||
      stats.defense - MONSTER_DEFENSE_STEP < MONSTER_DEFENSE_MIN
    ) {
      return;
    }
    setPool(pool + 1);
  };

  const defensePlusEnabled = pool > MONSTER_POOL_LIMITS.min;
  const defenseMinusEnabled =
    stats.defense - MONSTER_DEFENSE_STEP >= MONSTER_DEFENSE_MIN &&
    pool + 1 <= MONSTER_POOL_LIMITS.max;

  const handleSave = () => {
    if (saving) return;
    if (name.trim() === '') {
      showAlert('Falta el nombre', 'Ingresá el nombre del monstruo.');
      return;
    }
    setSaving(true);
    const monster = buildMonster({
      id: monsterId ?? createMonsterId(),
      name,
      category,
      type,
      element,
      level,
      pool: stats.pool,
      damageBonus: stats.damageBonus,
    });
    saveMonster(monster)
      .then(() => {
        if (editing) {
          navigation.goBack();
        } else {
          navigation.replace('Library');
        }
      })
      .catch(() => {
        showAlert('Error', 'No se pudo guardar el monstruo.');
      })
      .finally(() => setSaving(false));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Identidad</Text>
      <View style={styles.card}>
        <View style={styles.identityIconRow}>
          <MonsterIcon
            category={category}
            type={type}
            element={element}
            size={72}
          />
        </View>
        <Text style={styles.fieldLabel}>Nombre</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Nombre del monstruo…"
          placeholderTextColor="#95a5a6"
          maxLength={40}
        />
        <Text style={styles.fieldLabel}>Categoría</Text>
        <SelectModal
          options={MONSTER_CATEGORY_KEYS.map(
            (value): SelectOption<MonsterCategory> => ({
              label: MONSTER_CATEGORIES[value],
              value,
            })
          )}
          value={category}
          onSelect={changeCategory}
        />
        <Text style={styles.fieldLabel}>Tipo</Text>
        <View style={styles.typeRow}>
          <SelectModal
            options={sortedMonsterTypeKeys(category).map(
              (value): SelectOption<MonsterType> => ({
                label: MONSTER_TYPES_BY_CATEGORY[category][value],
                value,
              })
            )}
            value={type}
            onSelect={changeType}
            containerStyle={styles.typeSelect}
          />
          <Pressable
            style={({ pressed }) => [
              styles.randomTypeButton,
              pressed && styles.pressed,
            ]}
            onPress={() =>
              setPair({ category, type: randomMonsterTypeOf(category) })
            }
            accessibilityLabel="Elegir tipo al azar dentro de la categoría"
          >
            <Text style={styles.randomTypeButtonText}>🎲</Text>
          </Pressable>
        </View>
        <Text style={styles.fieldLabel}>Elemento</Text>
        <SelectModal
          options={MONSTER_ELEMENTS.map(
            (value): SelectOption<MonsterElement> => ({
              label: MONSTER_ELEMENT_LABELS[value],
              value,
            })
          )}
          value={element}
          onSelect={setElement}
        />
        <Pressable
          style={({ pressed }) => [
            styles.secondaryButton,
            styles.regenerateButton,
            pressed && styles.pressed,
          ]}
          onPress={regenerate}
          accessibilityLabel="Regenerar categoría, tipo, elemento y división del pool"
        >
          <Text style={styles.secondaryButtonText}>🎲 Regenerar</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Nivel</Text>
      <View style={styles.card}>
        <View style={styles.levelRow}>
          {Array.from(
            { length: MONSTER_LEVEL_LIMITS.max },
            (_, i) => i + MONSTER_LEVEL_LIMITS.min
          ).map((value) => (
            <LevelChip
              key={value}
              label={String(value)}
              selected={level === value}
              onPress={() => changeLevel(value)}
            />
          ))}
        </View>
        <Text style={styles.cardHint}>
          Los datos se generan automáticamente según el nivel.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Estadísticas</Text>
      <View style={styles.card}>
        <StatRow
          label="Atributo"
          value={String(stats.attribute)}
        />
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Defensa</Text>
          <View style={styles.defenseControls}>
            <Pressable
              disabled={!defenseMinusEnabled}
              style={({ pressed }) => [
                styles.defenseButton,
                !defenseMinusEnabled && styles.defenseButtonDisabled,
                pressed && defenseMinusEnabled && styles.pressed,
              ]}
              onPress={decreaseDefense}
              accessibilityLabel="Bajar defensa en 5 y sumar 1 al pool"
            >
              <Text
                style={[
                  styles.defenseButtonText,
                  !defenseMinusEnabled && styles.defenseButtonTextDisabled,
                ]}
              >
                −
              </Text>
            </Pressable>
            <Text style={styles.statValue}>{stats.defense}</Text>
            <Pressable
              disabled={!defensePlusEnabled}
              style={({ pressed }) => [
                styles.defenseButton,
                !defensePlusEnabled && styles.defenseButtonDisabled,
                pressed && defensePlusEnabled && styles.pressed,
              ]}
              onPress={increaseDefense}
              accessibilityLabel="Subir defensa en 5 y restar 1 del pool"
            >
              <Text
                style={[
                  styles.defenseButtonText,
                  !defensePlusEnabled && styles.defenseButtonTextDisabled,
                ]}
              >
                +
              </Text>
            </Pressable>
          </View>
        </View>
        <StatRow
          label="HP"
          value={String(stats.hp)}
          valueColor="#c0392b"
        />
        <StatRow
          label="Loot"
          value={String(stats.loot)}
          valueColor="#b8860b"
        />
        <StatRow
          label="Tirada"
          value={monsterRollLabel(stats.roll)}
          valueColor="#2f6fed"
        />
      </View>

      <Text style={styles.sectionTitle}>Pool</Text>
      <View style={styles.card}>
        <StatRow label="Pool" value={String(stats.pool)} />
        <Text style={styles.fieldLabel}>Bono de Daño y de Resistencia</Text>
        <View style={styles.poolChipRow}>
          <PoolChip
            label="Daño"
            color="#c0392b"
            value={stats.damageBonus}
            disabled={stats.damageBonus >= stats.pool}
            onPress={() => setDamageBonus(stats.damageBonus + 1)}
          />
          <PoolChip
            label="Resistencia"
            color="#2980b9"
            value={stats.resistanceBonus}
            disabled={stats.resistanceBonus >= stats.pool}
            onPress={() => setDamageBonus(stats.damageBonus - 1)}
          />
        </View>
        <View style={styles.resultRow}>
          <View style={[styles.resultBox, styles.damageBox]}>
            <Text style={styles.resultLabel}>Daño</Text>
            <Text style={styles.resultValue}>{stats.damage}</Text>
          </View>
          <View style={[styles.resultBox, styles.resistanceBox]}>
            <Text style={styles.resultLabel}>Resistencia</Text>
            <Text style={styles.resultValue}>{stats.resistance}</Text>
          </View>
        </View>
      </View>

      <Pressable
        disabled={saving}
        style={({ pressed }) => [
          styles.primaryButton,
          saving && styles.buttonDisabled,
          pressed && !saving && styles.pressed,
        ]}
        onPress={handleSave}
        accessibilityLabel="Guardar monstruo"
      >
        <Text style={styles.primaryButtonText}>
          {editing ? 'Guardar Cambios' : 'Guardar Monstruo'}
        </Text>
      </Pressable>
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2c3e50',
    marginTop: 20,
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1e4ea',
    padding: 16,
  },
  cardHint: {
    fontSize: 13,
    color: '#7f8c8d',
    marginBottom: 12,
    lineHeight: 18,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#34495e',
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#dcdde1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2c3e50',
    backgroundColor: '#ffffff',
  },
  levelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  identityIconRow: {
    alignItems: 'center',
    marginBottom: 12,
  },
  typeSelect: {
    flex: 1,
  },
  randomTypeButton: {
    width: 50,
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cfd6e0',
    backgroundColor: '#eef2f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  randomTypeButtonText: {
    fontSize: 20,
  },
  levelChip: {
    minWidth: 44,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#cfd6e0',
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  levelChipSelected: {
    backgroundColor: '#2f6fed',
    borderColor: '#2f6fed',
  },
  levelChipText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#34495e',
  },
  levelChipTextSelected: {
    color: '#ffffff',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eef1f5',
  },
  defenseControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  defenseButton: {
    width: 44,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#eef2f9',
    borderWidth: 1,
    borderColor: '#cfd6e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  defenseButtonDisabled: {
    backgroundColor: '#e9edf2',
    borderColor: '#e9edf2',
  },
  defenseButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2f6fed',
    lineHeight: 22,
  },
  defenseButtonTextDisabled: {
    color: '#aab2bd',
  },
  statLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#34495e',
  },
  statValue: {
    fontSize: 17,
    fontWeight: '800',
    color: '#2c3e50',
  },
  resultRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  poolChipRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  poolChip: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 2,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  poolChipDisabled: {
    borderColor: '#e1e4ea',
  },
  poolChipLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7f8c8d',
  },
  poolChipValue: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
  },
  poolChipTextDisabled: {
    color: '#aab2bd',
  },
  resultBox: {
    flex: 1,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  damageBox: {
    backgroundColor: '#fdecea',
  },
  resistanceBox: {
    backgroundColor: '#e8f0fe',
  },
  resultLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7f8c8d',
  },
  resultValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2c3e50',
    marginTop: 2,
  },
  regenerateButton: {
    marginTop: 16,
  },
  secondaryButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cfd6e0',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#2f6fed',
    fontSize: 16,
    fontWeight: '700',
  },
  primaryButton: {
    backgroundColor: '#2f6fed',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.7,
  },
});

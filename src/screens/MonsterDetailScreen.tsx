import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RollResult } from '../components/DiceRollView';
import { MonsterIcon } from '../components/MonsterIcon';
import { confirmAlert, showAlert } from '../utils/alerts';
import {
  createMonsterId,
  deleteMonster,
  getMonsters,
  saveMonster,
} from '../storage/monsters';
import { InitiativeRoll, rollInitiative } from '../utils/dice';
import {
  MONSTER_CATEGORIES,
  MONSTER_ELEMENT_LABELS,
  MONSTER_TYPE_LABELS,
  Monster,
  monsterRollLabel,
} from '../types/monster';
import { DetailScreenProps } from '../types/navigation';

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

export default function MonsterDetailScreen({
  route,
  navigation,
}: DetailScreenProps) {
  const { monsterId } = route.params;
  const [monster, setMonster] = useState<Monster | null>(null);
  const [roll, setRoll] = useState<InitiativeRoll | null>(null);
  const [rollKey, setRollKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getMonsters().then((monsters) => {
        if (!active) return;
        const found = monsters.find((m) => m.id === monsterId) ?? null;
        setMonster(found);
        setRoll(null);
        if (found) {
          navigation.setOptions({
            title: `${found.name} · Nivel ${found.level}`,
          });
        }
      });
      return () => {
        active = false;
      };
    }, [monsterId, navigation])
  );

  if (!monster) {
    return (
      <View style={styles.missingContainer}>
        <Text style={styles.missingText}>Monstruo no encontrado.</Text>
      </View>
    );
  }

  const handleRoll = () => {
    setRoll(
      rollInitiative(monster.roll.pool, 0, {
        keepCount: monster.roll.keep,
        flatModifier: monster.roll.bonus,
      })
    );
    setRollKey((prev) => prev + 1);
  };

  const goToEdit = () => {
    navigation.navigate('Builder', { monsterId: monster.id });
  };

  const handleDuplicate = async () => {
    const copy = {
      ...monster,
      id: createMonsterId(),
      name: `${monster.name} (copia)`,
    };
    try {
      await saveMonster(copy);
      navigation.replace('Builder', { monsterId: copy.id });
    } catch {
      showAlert('Error', 'No se pudo duplicar el monstruo.');
    }
  };

  const confirmDelete = () => {
    confirmAlert(
      'Eliminar monstruo',
      `¿Seguro que querés eliminar a ${monster.name}? Esta acción no se puede deshacer.`,
      () => {
        deleteMonster(monster.id)
          .then(() => navigation.goBack())
          .catch(() =>
            showAlert('Error', 'No se pudo eliminar el monstruo.')
          );
      }
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>Datos</Text>
      <View style={styles.card}>
        <View style={styles.iconRow}>
          <MonsterIcon
            category={monster.category}
            type={monster.type}
            element={monster.element}
            size={72}
          />
        </View>
        <StatRow
          label="Categoría"
          value={MONSTER_CATEGORIES[monster.category]}
        />
        <StatRow label="Tipo" value={MONSTER_TYPE_LABELS[monster.type]} />
        <StatRow
          label="Elemento"
          value={MONSTER_ELEMENT_LABELS[monster.element]}
        />
        <StatRow label="Nivel" value={String(monster.level)} />
      </View>

      <Text style={styles.sectionTitle}>Estadísticas</Text>
      <View style={styles.card}>
        <StatRow label="Atributo" value={String(monster.attribute)} />
        <StatRow label="Defensa" value={String(monster.defense)} />
        <StatRow label="HP" value={String(monster.hp)} valueColor="#c0392b" />
        <StatRow label="Loot" value={String(monster.loot)} valueColor="#b8860b" />
      </View>

      <Text style={styles.sectionTitle}>Tirada</Text>
      <Pressable
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
        onPress={handleRoll}
        accessibilityLabel={`Tirar dados: ${monsterRollLabel(monster.roll)}`}
      >
        <View style={styles.rollHeader}>
          <Text style={styles.rollValue}>
            {monsterRollLabel(monster.roll)}
          </Text>
          <Text style={styles.rollHint}>
            {roll ? 'Tocá para volver a tirar' : 'Tocá para tirar los dados'}
          </Text>
        </View>
        {roll && (
          <RollResult
            key={rollKey}
            roll={roll}
            modifierLabel="Bonificador"
            totalLabel="Total Tirada"
            showEquipmentWear
          />
        )}
      </Pressable>

      <Text style={styles.sectionTitle}>Pool y Bonos</Text>
      <View style={styles.card}>
        <StatRow label="Pool" value={String(monster.pool)} />
        <StatRow label="Bono de Daño" value={`+${monster.damageBonus}`} />
        <StatRow
          label="Bono de Resistencia"
          value={`+${monster.resistanceBonus}`}
        />
        <View style={styles.resultRow}>
          <View style={[styles.resultBox, styles.damageBox]}>
            <Text style={styles.resultLabel}>Daño</Text>
            <Text style={styles.resultValue}>{monster.damage}</Text>
          </View>
          <View style={[styles.resultBox, styles.resistanceBox]}>
            <Text style={styles.resultLabel}>Resistencia</Text>
            <Text style={styles.resultValue}>{monster.resistance}</Text>
          </View>
        </View>
      </View>

      <View style={styles.buttonRow}>
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.pressed,
          ]}
          onPress={goToEdit}
          accessibilityLabel="Editar monstruo"
        >
          <Text style={styles.actionButtonText}>✎ Editar</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.pressed,
          ]}
          onPress={() => {
            void handleDuplicate();
          }}
          accessibilityLabel="Duplicar monstruo"
        >
          <Text style={styles.actionButtonText}>⧉ Duplicar</Text>
        </Pressable>
      </View>

      <Pressable
        style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
        onPress={confirmDelete}
        accessibilityLabel="Eliminar monstruo"
      >
        <Text style={styles.deleteButtonText}>✕ Eliminar Monstruo</Text>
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
  missingContainer: {
    flex: 1,
    backgroundColor: '#f5f6fa',
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingText: {
    fontSize: 16,
    color: '#7f8c8d',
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
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eef1f5',
  },
  iconRow: {
    alignItems: 'center',
    marginBottom: 12,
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
  rollHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rollValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#2f6fed',
  },
  rollHint: {
    fontSize: 12,
    color: '#95a5a6',
  },
  resultRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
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
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cfd6e0',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#2f6fed',
    fontSize: 16,
    fontWeight: '700',
  },
  deleteButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#c0392b',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  deleteButtonText: {
    color: '#c0392b',
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
});

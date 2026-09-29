import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';import {
  deleteMonster,
  getMonsters,
} from '../storage/monsters';
import { MonsterIcon } from '../components/MonsterIcon';
import { confirmAlert, showAlert } from '../utils/alerts';
import {
  MONSTER_ELEMENT_LABELS,
  MONSTER_TYPE_LABELS,
  Monster,
  monsterRollLabel,
} from '../types/monster';
import { LibraryScreenProps } from '../types/navigation';

export default function MonsterLibraryScreen({
  navigation,
}: LibraryScreenProps) {
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getMonsters().then((list) => {
        if (active) {
          setMonsters(list);
          setLoading(false);
        }
      });
      return () => {
        active = false;
      };
    }, [])
  );

  const removeMonster = async (id: string) => {
    try {
      await deleteMonster(id);
      setMonsters((prev) => prev.filter((m) => m.id !== id));
    } catch {
      showAlert('Error', 'No se pudo eliminar el monstruo.');
    }
  };

  const confirmDelete = (monster: Monster) => {
    confirmAlert(
      'Eliminar monstruo',
      `¿Seguro que querés eliminar a ${monster.name}? Esta acción no se puede deshacer.`,
      () => {
        void removeMonster(monster.id);
      }
    );
  };

  const renderItem = ({ item }: { item: Monster }) => (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={() => navigation.navigate('Detail', { monsterId: item.id })}
    >
      <View style={styles.cardIcon}>
        <MonsterIcon
          category={item.category}
          type={item.type}
          element={item.element}
          size={48}
        />
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardName}>{item.name}</Text>
        <Text style={styles.cardSubtitle}>
          {MONSTER_TYPE_LABELS[item.type]} ·{' '}
          {MONSTER_ELEMENT_LABELS[item.element]} · Nivel {item.level}
        </Text>
        <Text style={styles.cardRoll}>
          Tirada {monsterRollLabel(item.roll)} · Defensa {item.defense}
        </Text>
      </View>
      <View style={styles.cardActions}>
        <Pressable
          style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
          onPress={() => confirmDelete(item)}
          hitSlop={8}
          accessibilityLabel={`Eliminar a ${item.name}`}
        >
          <Text style={styles.deleteButtonText}>✕</Text>
        </Pressable>
      </View>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={monsters}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          loading ? null : (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No hay monstruos todavía.</Text>
              <Text style={styles.emptyHint}>
                Creá el primero desde la Construcción de Monstruos.
              </Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e1e4ea',
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardBody: {
    flex: 1,
  },
  cardIcon: {
    marginRight: 12,
  },
  cardActions: {
    marginLeft: 12,
  },
  cardPressed: {
    opacity: 0.7,
  },
  cardName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2c3e50',
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#7f8c8d',
    marginTop: 4,
  },
  cardRoll: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2f6fed',
    marginTop: 8,
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fdecea',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: '#c0392b',
    fontSize: 16,
    fontWeight: '700',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
  },
  emptyHint: {
    fontSize: 14,
    color: '#95a5a6',
    marginTop: 4,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});

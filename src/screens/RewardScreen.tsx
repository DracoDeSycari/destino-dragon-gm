import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RewardIcon } from '../components/RewardIcon';
import {
  MONSTER_ELEMENT_COLORS,
} from '../types/monster';
import {
  REWARD_CATEGORIES,
  REWARD_CATEGORY_LABELS,
  REWARD_COUNT_LIMITS,
  REWARD_LEVEL_LIMITS,
  RewardCategory,
  RewardItem,
} from '../types/reward';
import { RewardScreenProps } from '../types/navigation';
import { generateRewards, generateReward, formatGold } from '../utils/rewardGenerator';

function LevelChip(props: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.chip,
        props.selected && styles.chipSelected,
        pressed && styles.pressed,
      ]}
      onPress={props.onPress}
    >
      <Text
        style={[
          styles.chipText,
          props.selected && styles.chipTextSelected,
        ]}
      >
        {props.label}
      </Text>
    </Pressable>
  );
}

function StepperChip(props: {
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      disabled={props.disabled}
      style={({ pressed }) => [
        styles.chip,
        props.disabled && styles.chipDisabled,
        pressed && !props.disabled && styles.pressed,
      ]}
      onPress={props.onPress}
    >
      <Text
        style={[
          styles.chipText,
          props.disabled && styles.chipTextDisabled,
        ]}
      >
        {props.label}
      </Text>
    </Pressable>
  );
}

function RewardCard(props: {
  item: RewardItem;
  onReroll: () => void;
  highlight?: boolean;
}) {
  const item = props.item;
  const tint = item.element
    ? MONSTER_ELEMENT_COLORS[item.element]
    : props.highlight
      ? '#b8860b'
      : '#2c3e50';
  return (
    <View style={[styles.card, props.highlight && styles.cardGold]}>
      <View style={styles.cardIcon}>
        <RewardIcon category={item.category} size={44} tint={tint} />
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardName}>{item.name}</Text>
        <Text style={styles.cardDescription}>{item.description}</Text>
      </View>
      <View style={styles.cardActions}>
        <Text style={styles.cardValue}>{formatGold(item.value)}</Text>
        <Pressable
          style={({ pressed }) => [
            styles.rerollButton,
            pressed && styles.pressed,
          ]}
          onPress={props.onReroll}
          accessibilityLabel="Regenerar esta recompensa"
        >
          <Text style={styles.rerollButtonText}>🎲</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function RewardScreen({ navigation }: RewardScreenProps) {
  const [level, setLevel] = useState<number>(REWARD_LEVEL_LIMITS.min);
  const [count, setCount] = useState<number>(3);
  const [categories, setCategories] = useState<RewardCategory[]>([]);
  const [gold, setGold] = useState<RewardItem | null>(null);
  const [rewards, setRewards] = useState<RewardItem[]>([]);

  const allSelected = categories.length === 0;

  const toggleCategory = (value: RewardCategory) => {
    setCategories((prev) =>
      prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value]
    );
  };

  const handleGenerate = () => {
    const result = generateRewards(level, count, categories);
    setGold(result.gold);
    setRewards(result.rewards);
  };

  const handleReroll = useCallback(
    (id: string) => {
      setRewards((prev) =>
        prev.map((item) =>
          item.id === id ? generateReward(level, item.category) : item
        )
      );
    },
    [level]
  );

  const categoryOptions: RewardCategory[] = REWARD_CATEGORIES.filter(
    (c) => c !== 'oro'
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable
        style={({ pressed }) => [
          styles.catalogButton,
          pressed && styles.pressed,
        ]}
        onPress={() => navigation.navigate('RewardCatalog')}
        accessibilityLabel="Ver catálogo de recompensas"
      >
        <Text style={styles.catalogButtonText}>
          📋 Catálogo de Recompensas
        </Text>
      </Pressable>

      <Text style={styles.sectionTitle}>Nivel de Misión</Text>
      <View style={styles.card}>
        <View style={styles.chipRow}>
          {Array.from(
            { length: REWARD_LEVEL_LIMITS.max },
            (_, i) => i + REWARD_LEVEL_LIMITS.min
          ).map((value) => (
            <LevelChip
              key={value}
              label={String(value)}
              selected={level === value}
              onPress={() => setLevel(value)}
            />
          ))}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Cantidad</Text>
      <View style={styles.card}>
        <View style={styles.chipRow}>
          <StepperChip
            label="−1"
            disabled={count <= REWARD_COUNT_LIMITS.min}
            onPress={() => setCount(count - 1)}
          />
          <Text style={styles.countValue}>{count}</Text>
          <StepperChip
            label="+1"
            disabled={count >= REWARD_COUNT_LIMITS.max}
            onPress={() => setCount(count + 1)}
          />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Categorías</Text>
      <View style={styles.card}>
        <View style={styles.chipRow}>
          <LevelChip
            label="🎲 Todas"
            selected={allSelected}
            onPress={() => setCategories([])}
          />
          {categoryOptions.map((value) => (
            <LevelChip
              key={value}
              label={REWARD_CATEGORY_LABELS[value]}
              selected={categories.includes(value)}
              onPress={() => toggleCategory(value)}
            />
          ))}
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.generateButton,
          pressed && styles.pressed,
        ]}
        onPress={handleGenerate}
        accessibilityLabel="Generar recompensas"
      >
        <Text style={styles.generateButtonText}>🎲 Generar Recompensas</Text>
      </Pressable>

      {gold && (
        <>
          <Text style={styles.sectionTitle}>Recompensa</Text>
          <RewardCard item={gold} highlight onReroll={handleGenerate} />
          {rewards.map((item) => (
            <RewardCard
              key={item.id}
              item={item}
              onReroll={() => handleReroll(item.id)}
            />
          ))}
        </>
      )}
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
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minWidth: 44,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#cfd6e0',
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  chipSelected: {
    backgroundColor: '#2f6fed',
    borderColor: '#2f6fed',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#34495e',
  },
  chipTextSelected: {
    color: '#ffffff',
  },
  chipDisabled: {
    backgroundColor: '#e9edf2',
    borderColor: '#e9edf2',
  },
  chipTextDisabled: {
    color: '#aab2bd',
  },
  countValue: {
    minWidth: 50,
    fontSize: 26,
    fontWeight: '800',
    color: '#2c3e50',
    textAlign: 'center',
  },
  generateButton: {
    backgroundColor: '#2f6fed',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  catalogButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cfd6e0',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 4,
  },
  catalogButtonText: {
    color: '#2f6fed',
    fontSize: 15,
    fontWeight: '700',
  },
  generateButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  cardGold: {
    borderColor: '#d4af37',
    backgroundColor: '#fdf9ec',
  },
  cardIcon: {
    marginRight: 12,
  },
  cardBody: {
    flex: 1,
  },
  cardActions: {
    alignItems: 'flex-end',
    gap: 8,
    marginLeft: 8,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2c3e50',
  },
  cardDescription: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 4,
    lineHeight: 17,
  },
  cardValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#b8860b',
  },
  rerollButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#eef2f9',
    borderWidth: 1,
    borderColor: '#cfd6e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rerollButtonText: {
    fontSize: 16,
  },
  pressed: {
    opacity: 0.7,
  },
});

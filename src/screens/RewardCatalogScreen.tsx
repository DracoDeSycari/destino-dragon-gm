import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RewardIcon } from '../components/RewardIcon';
import {
  REWARD_CATEGORIES,
  REWARD_CATEGORY_LABELS,
  RewardCategory,
} from '../types/reward';
import { CatalogSection, getRewardCatalog } from '../utils/rewardCatalog';

const CATEGORY_OPTIONS: RewardCategory[] = REWARD_CATEGORIES.filter(
  (c) => c !== 'oro'
);

function CategoryChip(props: {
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
        style={[styles.chipText, props.selected && styles.chipTextSelected]}
      >
        {props.label}
      </Text>
    </Pressable>
  );
}

function SectionBlock(props: { section: CatalogSection }) {
  const section = props.section;
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <RewardIcon category={section.icon} size={28} />
        <Text style={styles.sectionTitle}>{section.title}</Text>
      </View>
      {section.entries.map((entry, index) => (
        <View
          key={`${entry.name}-${index}`}
          style={styles.entryRow}
        >
          <View style={styles.entryBody}>
            <Text style={styles.entryName}>{entry.name}</Text>
            {entry.detail ? (
              <Text style={styles.entryDetail}>{entry.detail}</Text>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}

export default function RewardCatalogScreen() {
  const [category, setCategory] = useState<RewardCategory | 'todas'>('todas');
  const sections =
    category === 'todas'
      ? CATEGORY_OPTIONS.flatMap((c) => getRewardCatalog(c))
      : getRewardCatalog(category);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Categoría</Text>
      <View style={styles.card}>
        <View style={styles.chipRow}>
          <CategoryChip
            label="Todas"
            selected={category === 'todas'}
            onPress={() => setCategory('todas')}
          />
          {CATEGORY_OPTIONS.map((value) => (
            <CategoryChip
              key={value}
              label={REWARD_CATEGORY_LABELS[value]}
              selected={category === value}
              onPress={() => setCategory(value)}
            />
          ))}
        </View>
      </View>

      {sections.map((section, index) => (
        <SectionBlock
          key={`${section.title}-${index}`}
          section={section}
        />
      ))}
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#34495e',
    marginBottom: 6,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1e4ea',
    padding: 14,
    marginBottom: 16,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#cfd6e0',
    backgroundColor: '#ffffff',
  },
  chipSelected: {
    backgroundColor: '#2f6fed',
    borderColor: '#2f6fed',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#34495e',
  },
  chipTextSelected: {
    color: '#ffffff',
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1e4ea',
    padding: 14,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2c3e50',
    flex: 1,
  },
  entryRow: {
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#eef1f5',
  },
  entryBody: {
    flex: 1,
  },
  entryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#34495e',
  },
  entryDetail: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 2,
    lineHeight: 16,
  },
  pressed: {
    opacity: 0.7,
  },
});

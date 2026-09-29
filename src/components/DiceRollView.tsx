import { StyleSheet, Text, View } from 'react-native';
import { InitiativeRoll } from '../utils/dice';

function DiceChip(props: { value: number; kept: boolean }) {
  const isTen = props.value === 10;
  const isOne = props.value === 1;
  return (
    <View
      style={[
        styles.chip,
        isTen && styles.chipTen,
        isOne && styles.chipOne,
        props.kept && styles.chipKeptBorder,
      ]}
    >
      <Text style={[styles.chipText, isTen && styles.chipTextTen]}>
        {props.value}
      </Text>
    </View>
  );
}

function InitialDiceRow(props: { dice: number[]; keepCount: number }) {
  const sorted = [...props.dice].sort((a, b) => b - a);
  const keep = Math.min(Math.max(0, props.keepCount), sorted.length);
  return (
    <View style={styles.chipsRow}>
      {sorted.map((value, index) => (
        <DiceChip key={index} value={value} kept={index < keep} />
      ))}
    </View>
  );
}

function ExtraDiceRow(props: { dice: number[] }) {
  if (props.dice.length === 0) {
    return null;
  }
  const sorted = [...props.dice].sort((a, b) => b - a);
  return (
    <View style={styles.chipsRow}>
      {sorted.map((value, index) => (
        <DiceChip key={index} value={value} kept={false} />
      ))}
    </View>
  );
}

export function RollBreakdown(props: {
  roll: InitiativeRoll;
  modifierLabel: string;
  showEquipmentWear?: boolean;
}) {
  const roll = props.roll;
  const initialOnes = roll.initialDice.filter((d) => d === 1).length;
  const initialTens = roll.initialDice.filter((d) => d === 10).length;
  const equipmentWear = props.showEquipmentWear && initialOnes > initialTens;
  return (
    <View>
      <Text style={styles.rollLabel}>
        Dados iniciales ({roll.initialDice.length})
      </Text>
      <InitialDiceRow
        dice={roll.initialDice}
        keepCount={roll.keptDice.length}
      />
      <Text style={styles.rollLabel}>
        Mantiene los {roll.keptDice.length} mejores = {roll.keptTotal}
      </Text>
      <Text style={styles.rollLabel}>
        Explosiones: {roll.explosions}
        {roll.cancelledExplosions > 0
          ? ` (canceladas por 1s: ${roll.cancelledExplosions})`
          : ''}
      </Text>
      {equipmentWear && (
        <Text style={[styles.rollLabel, styles.rollLabelDanger]}>
          Desgaste de equipo
        </Text>
      )}
      {roll.extraDice.length > 0 && (
        <>
          <Text style={styles.rollLabel}>
            Dados extra (se suman siempre) = {roll.extraTotal}
          </Text>
          <ExtraDiceRow dice={roll.extraDice} />
          {roll.extraCancellations > 0 && (
            <Text style={styles.rollLabel}>
              1s extra anularon {roll.extraCancellations} explosión(es) en
              cadena
            </Text>
          )}
        </>
      )}
      {roll.flatModifier !== 0 && (
        <Text style={styles.rollLabel}>
          {props.modifierLabel}: {roll.flatModifier}
        </Text>
      )}
    </View>
  );
}

export function RollResult(props: {
  roll: InitiativeRoll;
  modifierLabel: string;
  totalLabel: string;
  showEquipmentWear?: boolean;
}) {
  return (
    <View style={styles.rollResult}>
      <RollBreakdown
        roll={props.roll}
        modifierLabel={props.modifierLabel}
        showEquipmentWear={props.showEquipmentWear}
      />
      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>{props.totalLabel}</Text>
        <Text style={styles.totalValue}>{props.roll.total}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rollResult: {
    marginTop: 16,
  },
  rollLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7f8c8d',
    marginTop: 8,
    marginBottom: 4,
  },
  rollLabelDanger: {
    color: '#e74c3c',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    minWidth: 36,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#ecf0f1',
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  chipTen: {
    backgroundColor: '#27ae60',
  },
  chipOne: {
    backgroundColor: '#fadbd8',
  },
  chipKeptBorder: {
    borderColor: '#2f6fed',
  },
  chipText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2c3e50',
  },
  chipTextTen: {
    color: '#ffffff',
  },
  totalBox: {
    marginTop: 16,
    backgroundColor: '#f5f6fa',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7f8c8d',
  },
  totalValue: {
    fontSize: 34,
    fontWeight: '800',
    color: '#2c3e50',
  },
});

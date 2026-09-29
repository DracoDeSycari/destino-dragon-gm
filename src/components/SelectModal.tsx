import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export interface SelectOption<T extends string | number> {
  label: string;
  value: T;
}

export function SelectModal<T extends string | number>(props: {
  options: SelectOption<T>[];
  value: T;
  onSelect: (value: T) => void;
  style?: object;
  containerStyle?: object;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);
  const selected = props.options.find((option) => option.value === props.value);
  return (
    <View style={props.containerStyle}>
      <Pressable
        style={({ pressed }) => [
          styles.select,
          props.style,
          pressed && styles.selectPressed,
        ]}
        onPress={() => setVisible(true)}
        accessibilityLabel={selected ? selected.label : 'Seleccionar'}
      >
        <Text style={styles.selectText} numberOfLines={1}>
          {selected ? selected.label : (props.placeholder ?? 'Seleccionar')}
        </Text>
        <Text style={styles.arrow}>▼</Text>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
          <Pressable style={styles.card} onPress={() => {}}>
            <ScrollView style={styles.list}>
              {props.options.map((option) => {
                const active = option.value === props.value;
                return (
                  <Pressable
                    key={String(option.value)}
                    style={({ pressed }) => [
                      styles.option,
                      active && styles.optionActive,
                      pressed && styles.optionPressed,
                    ]}
                    onPress={() => {
                      props.onSelect(option.value);
                      setVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        active && styles.optionTextActive,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  select: {
    height: 50,
    borderWidth: 1,
    borderColor: '#dcdde1',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectPressed: {
    opacity: 0.7,
  },
  selectText: {
    fontSize: 16,
    color: '#2c3e50',
    flex: 1,
    marginRight: 8,
  },
  arrow: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 8,
    maxHeight: '70%',
    alignSelf: 'stretch',
  },
  list: {
    flexGrow: 0,
  },
  option: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  optionActive: {
    backgroundColor: '#2f6fed',
  },
  optionPressed: {
    backgroundColor: '#eef2f9',
  },
  optionText: {
    fontSize: 16,
    color: '#2c3e50',
  },
  optionTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
});

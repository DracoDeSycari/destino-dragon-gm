// Mesas: lista de mesas propias + crear nueva. El código se comparte con
// los jugadores (WhatsApp) para que se unan desde destino-dragon-combat.
import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { borrarMesa, crearMesa, getMesas } from '../utils/mesa';
import { MesasScreenProps } from '../types/navigation';

export default function MesasScreen({ navigation }: MesasScreenProps) {
  const [mesas, setMesas] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [creando, setCreando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getMesas().then((codigos) => {
        if (active) {
          setMesas(codigos);
          setLoading(false);
        }
      });
      return () => {
        active = false;
      };
    }, [])
  );

  const handleCrear = async () => {
    if (creando) return;
    setCreando(true);
    try {
      const codigo = await crearMesa();
      setMesas((prev) => (prev.includes(codigo) ? prev : [...prev, codigo]));
      navigation.navigate('Mesa', { codigo });
    } catch (error) {
      Alert.alert(
        'No se pudo crear la mesa',
        error instanceof Error ? error.message : 'Error de conexión con Firebase.'
      );
    } finally {
      setCreando(false);
    }
  };

  const confirmarBorrar = (codigo: string) => {
    Alert.alert(
      'Borrar mesa',
      `Se elimina la mesa ${codigo} y los personajes publicados en ella (los jugadores conservan sus copias locales).`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: () => {
            void borrarMesa(codigo).then(() =>
              setMesas((prev) => prev.filter((m) => m !== codigo))
            );
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={mesas}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          loading ? null : (
            <Text style={styles.empty}>
              No tenés mesas. Creá una y compartí el código con tus jugadores.
            </Text>
          )
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable
              style={({ pressed }) => [
                styles.cardMain,
                pressed && styles.pressed,
              ]}
              onPress={() => navigation.navigate('Mesa', { codigo: item })}
              accessibilityLabel={`Abrir mesa ${item}`}
            >
              <Text style={styles.cardCodigo}>{item}</Text>
              <Text style={styles.cardHint}>Ver personajes de la mesa →</Text>
            </Pressable>
            <Pressable
              style={styles.cardDelete}
              onPress={() => confirmarBorrar(item)}
              hitSlop={8}
              accessibilityLabel={`Borrar mesa ${item}`}
            >
              <Text style={styles.cardDeleteText}>✕</Text>
            </Pressable>
          </View>
        )}
      />
      <Pressable
        disabled={creando}
        style={({ pressed }) => [
          styles.createButton,
          creando && styles.createDisabled,
          pressed && styles.pressed,
        ]}
        onPress={() => {
          void handleCrear();
        }}
        accessibilityLabel="Crear mesa nueva"
      >
        {creando ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.createText}>+ Crear mesa</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  content: {
    padding: 16,
    paddingBottom: 24,
  },
  empty: {
    fontSize: 14,
    color: '#95a5a6',
    textAlign: 'center',
    marginTop: 24,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1e4ea',
    marginBottom: 10,
  },
  cardMain: {
    flex: 1,
    padding: 16,
  },
  cardCodigo: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2c3e50',
    letterSpacing: 2,
  },
  cardHint: {
    fontSize: 13,
    color: '#7d8a9b',
    marginTop: 2,
  },
  cardDelete: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardDeleteText: {
    color: '#c0392b',
    fontSize: 16,
    fontWeight: '700',
  },
  createButton: {
    margin: 16,
    marginTop: 0,
    backgroundColor: '#2f6fed',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  createDisabled: {
    opacity: 0.5,
  },
  createText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.6,
  },
});

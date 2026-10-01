// Mesas: lista de mesas propias + crear nueva. El código se comparte con
// los jugadores (WhatsApp) para que se unan desde destino-dragon-combat.
import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  borrarMesa,
  crearMesa,
  getMesas,
  getNombresMesas,
  nombrarMesa,
} from '../utils/mesa';
import { confirmAlert, showAlert } from '../utils/alerts';
import { MesasScreenProps } from '../types/navigation';

interface NombreModalState {
  codigo: string;
  renombrar: boolean;
}

export default function MesasScreen({ navigation }: MesasScreenProps) {
  const insets = useSafeAreaInsets();
  const [mesas, setMesas] = useState<string[]>([]);
  const [nombres, setNombres] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [creando, setCreando] = useState(false);
  const [nombreModal, setNombreModal] = useState<NombreModalState | null>(null);
  const [nombreInput, setNombreInput] = useState('');
  const [guardandoNombre, setGuardandoNombre] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getMesas(), getNombresMesas()]).then(
        ([codigos, mapaNombres]) => {
          if (active) {
            setMesas(codigos);
            setNombres(mapaNombres);
            setLoading(false);
          }
        }
      );
      return () => {
        active = false;
      };
    }, [])
  );

  const cerrarModal = () => {
    setNombreModal(null);
    setNombreInput('');
  };

  // Crear: al cerrar el modal de nombre (por cualquier camino) se abre la mesa.
  const cerrarModalYNavegar = (codigo: string) => {
    cerrarModal();
    navigation.navigate('Mesa', { codigo });
  };

  const descartarModal = (codigo: string, renombrar: boolean) => {
    if (guardandoNombre) return;
    if (renombrar) cerrarModal();
    else cerrarModalYNavegar(codigo);
  };

  const handleCrear = async () => {
    if (creando) return;
    setCreando(true);
    try {
      const codigo = await crearMesa();
      setMesas((prev) => (prev.includes(codigo) ? prev : [...prev, codigo]));
      setNombreInput('');
      setNombreModal({ codigo, renombrar: false });
    } catch (error) {
      showAlert(
        'No se pudo crear la mesa',
        error instanceof Error
          ? error.message
          : 'Error de conexión con Firebase.'
      );
    } finally {
      setCreando(false);
    }
  };

  const abrirRenombrar = (codigo: string) => {
    setNombreInput(nombres[codigo] ?? '');
    setNombreModal({ codigo, renombrar: true });
  };

  const guardarNombre = () => {
    if (!nombreModal || guardandoNombre) return;
    const nombre = nombreInput.trim();
    if (!nombre) return;
    const { codigo, renombrar } = nombreModal;
    setGuardandoNombre(true);
    void nombrarMesa(codigo, nombre)
      .then(() => {
        setGuardandoNombre(false);
        setNombres((prev) => ({ ...prev, [codigo]: nombre }));
        if (renombrar) cerrarModal();
        else cerrarModalYNavegar(codigo);
      })
      .catch((error: unknown) => {
        setGuardandoNombre(false);
        showAlert(
          'No se pudo guardar el nombre',
          error instanceof Error
            ? error.message
            : 'Error de conexión con Firebase.'
        );
      });
  };

  const confirmarBorrar = (codigo: string) => {
    confirmAlert(
      'Borrar mesa',
      `Se elimina la mesa ${codigo} y los personajes publicados en ella (los jugadores conservan sus copias locales).`,
      () => {
        void borrarMesa(codigo).then(() => {
          setMesas((prev) => prev.filter((m) => m !== codigo));
          setNombres((prev) => {
            const resto = { ...prev };
            delete resto[codigo];
            return resto;
          });
        });
      }
    );
  };

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 16) }]}>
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
        renderItem={({ item }) => {
          const nombre = nombres[item];
          return (
            <View style={styles.card}>
              <Pressable
                style={({ pressed }) => [styles.cardMain, pressed && styles.pressed]}
                onPress={() => navigation.navigate('Mesa', { codigo: item })}
                accessibilityLabel={`Abrir mesa ${item}`}
              >
                <Text
                  style={[styles.cardNombre, !nombre && styles.cardNombreVacio]}
                >
                  {nombre ?? 'Sin nombre'}
                </Text>
                <Text style={styles.cardCodigo}>{item}</Text>
                <Text style={styles.cardHint}>Ver personajes de la mesa →</Text>
              </Pressable>
              <View style={styles.cardActions}>
                <Pressable
                  style={styles.cardEdit}
                  onPress={() => abrirRenombrar(item)}
                  hitSlop={8}
                  accessibilityLabel={`Renombrar mesa ${nombre ?? item}`}
                >
                  <Text style={styles.cardEditText}>✎</Text>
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
            </View>
          );
        }}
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

      <Modal
        visible={nombreModal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (nombreModal) descartarModal(nombreModal.codigo, nombreModal.renombrar);
        }}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => {
            if (nombreModal) descartarModal(nombreModal.codigo, nombreModal.renombrar);
          }}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>
              {nombreModal?.renombrar ? 'Renombrar mesa' : 'Nombrá la mesa'}
            </Text>
            <Text style={styles.modalHint}>
              Un nombre ayuda a tus jugadores a confirmar que es la mesa
              correcta.
            </Text>
            <TextInput
              style={styles.nombreInput}
              value={nombreInput}
              onChangeText={setNombreInput}
              placeholder="Ej: Mesa de los viernes"
              placeholderTextColor="#95a5a6"
              maxLength={40}
              autoFocus
              editable={!guardandoNombre}
            />
            <View style={styles.modalButtonRow}>
              <Pressable
                disabled={guardandoNombre}
                style={({ pressed }) => [
                  styles.modalSecondaryButton,
                  guardandoNombre && styles.modalButtonDisabled,
                  pressed && !guardandoNombre && styles.pressed,
                ]}
                onPress={() => {
                  if (nombreModal) {
                    descartarModal(nombreModal.codigo, nombreModal.renombrar);
                  }
                }}
              >
                <Text style={styles.modalSecondaryButtonText}>
                  {nombreModal?.renombrar ? 'Cancelar' : 'Omitir'}
                </Text>
              </Pressable>
              <Pressable
                disabled={guardandoNombre || nombreInput.trim() === ''}
                style={({ pressed }) => [
                  styles.modalPrimaryButton,
                  (guardandoNombre || nombreInput.trim() === '') &&
                    styles.modalButtonDisabled,
                  pressed && !guardandoNombre && styles.pressed,
                ]}
                onPress={guardarNombre}
                accessibilityLabel="Guardar nombre de la mesa"
              >
                {guardandoNombre ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.modalPrimaryButtonText}>Guardar</Text>
                )}
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  cardNombre: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2c3e50',
  },
  cardNombreVacio: {
    color: '#95a5a6',
    fontWeight: '600',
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
  cardActions: {
    flexDirection: 'column',
    gap: 0,
    marginRight: 2,
  },
  cardEdit: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardEditText: {
    color: '#7d8a9b',
    fontSize: 16,
    fontWeight: '700',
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
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2c3e50',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalHint: {
    fontSize: 13,
    color: '#7f8c8d',
    lineHeight: 19,
    marginBottom: 12,
  },
  nombreInput: {
    borderWidth: 1,
    borderColor: '#dcdde1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#2c3e50',
    backgroundColor: '#ffffff',
  },
  modalButtonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  modalPrimaryButton: {
    flex: 1,
    backgroundColor: '#2f6fed',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  modalSecondaryButton: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cfd6e0',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  modalButtonDisabled: {
    opacity: 0.6,
  },
  modalPrimaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  modalSecondaryButtonText: {
    color: '#34495e',
    fontSize: 16,
    fontWeight: '600',
  },
});

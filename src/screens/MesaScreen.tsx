// Mesa activa: personajes publicados en vivo (RTDB) + botón "Actualizar"
// que importa el personaje a este dispositivo (reemplazo completo).
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {
  getNombreMesa,
  getUltimaImportacion,
  guardarPersonajeImportado,
  personajeDesdeSnapshot,
  suscribirPersonajes,
} from '../utils/mesa';
import { Character } from '../types/character';
import { MesaScreenProps } from '../types/navigation';

function formatoFecha(ts: number | undefined | null): string {
  if (!ts) return '—';
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${String(d.getDate()).padStart(2, '0')}/${String(
    d.getMonth() + 1
  ).padStart(2, '0')} ${hh}:${mm}`;
}

export default function MesaScreen({ navigation, route }: MesaScreenProps) {
  const { codigo } = route.params;
  const [personajes, setPersonajes] = useState<
    { id: string; character: Character; publicada?: number }[]
  >([]);
  const [importes, setImportes] = useState<Record<string, number>>({});
  const [conectado, setConectado] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const copiadoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);

  const copiarCodigo = () => {
    void Clipboard.setStringAsync(codigo).then(() => {
      if (!mounted.current) return;
      if (copiadoTimer.current) clearTimeout(copiadoTimer.current);
      setCopiado(true);
      copiadoTimer.current = setTimeout(() => {
        if (mounted.current) setCopiado(false);
      }, 1800);
    });
  };

  useEffect(() => {
    return () => {
      mounted.current = false;
      if (copiadoTimer.current) clearTimeout(copiadoTimer.current);
    };
  }, []);

  // El header muestra el nombre de la mesa si el GM le puso uno.
  useEffect(() => {
    void getNombreMesa(codigo).then((nombre) => {
      if (nombre) navigation.setOptions({ title: nombre });
    });
  }, [codigo, navigation]);

  useEffect(() => {
    let activo = true;
    let desuscribir: (() => void) | null = null;
    suscribirPersonajes(codigo, (snapshot) => {
      if (!activo) return;
      setConectado(true);
      const lista: { id: string; character: Character; publicada?: number }[] =
        [];
      for (const [id, raw] of Object.entries(snapshot)) {
        const character = personajeDesdeSnapshot(id, raw);
        if (character) {
          lista.push({
            id,
            character,
            publicada: typeof raw?.publicada === 'number' ? raw.publicada : undefined,
          });
        }
      }
      lista.sort((a, b) => a.character.name.localeCompare(b.character.name));
      setPersonajes(lista);
      void (async () => {
        const mapa: Record<string, number> = {};
        for (const item of lista) {
          mapa[item.id] = (await getUltimaImportacion(item.id)) ?? 0;
        }
        if (activo) setImportes(mapa);
      })();
    })
      .then((unsub) => {
        if (activo) desuscribir = unsub;
        else unsub();
      })
      .catch(() => {
        if (activo) setConectado(false);
      });
    return () => {
      activo = false;
      desuscribir?.();
    };
  }, [codigo]);

  const handleActualizar = (item: {
    id: string;
    character: Character;
  }) => {
    Alert.alert(
      'Actualizar personaje',
      `Se importa ${item.character.name} a este dispositivo con el estado actual del jugador (reemplaza la copia local si ya existe).`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Actualizar',
          style: 'default',
          onPress: () => {
            void guardarPersonajeImportado(item.character)
              .then(() => {
                setImportes((prev) => ({
                  ...prev,
                  [item.id]: Date.now(),
                }));
                Alert.alert(
                  'Personaje actualizado',
                  `${item.character.name} quedó guardado con la ficha del jugador.`
                );
              })
              .catch(() =>
                Alert.alert('Error', 'No se pudo guardar el personaje.')
              );
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Pressable
        style={styles.header}
        onLongPress={copiarCodigo}
        accessibilityLabel={`Código de mesa ${codigo}`}
        accessibilityHint="Mantené presionado para copiar el código"
      >
        <Text style={styles.codigo}>{codigo}</Text>
        {copiado ? (
          <Text style={styles.copiado}>✓ Código copiado</Text>
        ) : (
          <Text style={styles.estado}>
            {conectado ? 'Sincronizando en vivo' : 'Sin conexión con la mesa'}
          </Text>
        )}
        <Text style={styles.headerHint}>
          Mantené presionado para copiar el código
        </Text>
      </Pressable>
      <FlatList
        data={personajes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Todavía no hay personajes publicados. Pasale el código {codigo} a
            tus jugadores: se unen desde "Mesa" en la app de combate y activan
            "Publicar en mesa" en la ficha de cada personaje.
          </Text>
        }
        renderItem={({ item }) => {
          const importado = importes[item.id] || 0;
          const desactualizado =
            item.publicada !== undefined && item.publicada > importado;
          return (
            <View style={styles.card}>
              <Pressable
                style={({ pressed }) => [styles.cardMain, pressed && styles.pressed]}
                onPress={() =>
                  navigation.navigate('Personaje', {
                    codigo,
                    characterId: item.id,
                  })
                }
                accessibilityLabel={`Ver ficha de ${item.character.name}`}
              >
                <Text style={styles.cardName}>{item.character.name}</Text>
                <Text style={styles.cardSub}>
                  {item.character.race || '—'} · {item.character.realm || '—'} ·
                  Nivel {item.character.level}
                  {item.character.profesion ? ` · ${item.character.profesion}` : ''}
                </Text>
                <Text
                  style={[
                    styles.cardEstado,
                    desactualizado && styles.cardEstadoViejo,
                  ]}
                >
                  {importado
                    ? `Importado ${formatoFecha(importado)}`
                    : 'No importado todavía'}
                  {desactualizado ? ' · hay versión nueva del jugador' : ''}
                </Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.actualizarButton,
                  desactualizado && styles.actualizarButtonNueva,
                  pressed && styles.pressed,
                ]}
                onPress={() => handleActualizar(item)}
                accessibilityLabel={`Actualizar ${item.character.name}`}
              >
                <Text
                  style={[
                    styles.actualizarText,
                    desactualizado && styles.actualizarTextNueva,
                  ]}
                >
                  Actualizar
                </Text>
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  header: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e4ea',
    padding: 14,
    alignItems: 'center',
  },
  codigo: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2c3e50',
    letterSpacing: 2,
  },
  estado: {
    fontSize: 12,
    color: '#7d8a9b',
    marginTop: 2,
  },
  copiado: {
    fontSize: 12,
    fontWeight: '700',
    color: '#27ae60',
    marginTop: 2,
  },
  headerHint: {
    fontSize: 11,
    color: '#b6bec8',
    marginTop: 3,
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
    lineHeight: 20,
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
    padding: 14,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2c3e50',
  },
  cardSub: {
    fontSize: 13,
    color: '#7d8a9b',
    marginTop: 2,
  },
  cardEstado: {
    fontSize: 11,
    color: '#27ae60',
    marginTop: 4,
  },
  cardEstadoViejo: {
    color: '#d4a017',
  },
  actualizarButton: {
    backgroundColor: '#eef3f9',
    borderWidth: 1,
    borderColor: '#c7d2e1',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 12,
  },
  actualizarButtonNueva: {
    backgroundColor: '#2f6fed',
    borderColor: '#2f6fed',
  },
  actualizarText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#34686f',
  },
  actualizarTextNueva: {
    color: '#ffffff',
  },
  pressed: {
    opacity: 0.6,
  },
});

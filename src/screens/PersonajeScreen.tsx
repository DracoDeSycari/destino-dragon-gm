// Ficha del personaje publicado por un jugador, tal cual se ve en la app de
// combate, en solo lectura, con el botón "Actualizar" para importarla.
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CharacterSheetView from '../components/CharacterSheetView';
import {
  getUltimaImportacion,
  guardarPersonajeImportado,
  personajeDesdeSnapshot,
  suscribirPersonajes,
} from '../utils/mesa';
import { showAlert } from '../utils/alerts';
import { Character } from '../types/character';
import { PersonajeScreenProps } from '../types/navigation';

function formatoFecha(ts: number | null): string {
  if (!ts) return '';
  return new Date(ts).toLocaleString();
}

export default function PersonajeScreen({
  navigation,
  route,
}: PersonajeScreenProps) {
  const { codigo, characterId } = route.params;
  const insets = useSafeAreaInsets();
  const [character, setCharacter] = useState<Character | null>(null);
  const [cargando, setCargando] = useState(true);
  const [ultimaImportacion, setUltimaImportacion] = useState<number | null>(
    null
  );
  const [publicada, setPublicada] = useState<number | null>(null);

  // Suscripción en vivo: la ficha mostrada es la última publicada.
  useEffect(() => {
    let activo = true;
    let desuscribir: (() => void) | null = null;
    suscribirPersonajes(codigo, (snapshot) => {
      if (!activo) return;
      const raw = snapshot[characterId];
      const character = personajeDesdeSnapshot(characterId, raw);
      setCharacter(character);
      setPublicada(
        raw && typeof raw.publicada === 'number' ? raw.publicada : null
      );
      setCargando(false);
      if (character) {
        navigation.setOptions({
          title: `${character.name} · Nivel ${character.level}`,
        });
      }
    })
      .then((unsub) => {
        if (activo) desuscribir = unsub;
        else unsub();
      })
      .catch(() => setCargando(false));
    void getUltimaImportacion(characterId).then((ts) => {
      if (activo) setUltimaImportacion(ts);
    });
    return () => {
      activo = false;
      desuscribir?.();
    };
  }, [codigo, characterId, navigation]);

  const handleActualizar = () => {
    if (!character) return;
    Alert.alert(
      'Actualizar personaje',
      'Importa la ficha publicada a este dispositivo (reemplaza la copia local si ya existe).',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Actualizar',
          onPress: () => {
            void guardarPersonajeImportado(character)
              .then(() => setUltimaImportacion(Date.now()))
              .catch(() =>
                showAlert('Error', 'No se pudo guardar el personaje.')
              );
          },
        },
      ]
    );
  };

  if (cargando) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator />
      </View>
    );
  }
  if (!character) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>
          Este personaje no está publicado en la mesa (o dejó de publicarse).
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CharacterSheetView character={character} />
      <View
        style={[
          styles.footer,
          { paddingBottom: 12 + Math.max(insets.bottom, 8) },
        ]}
      >
        <Text style={styles.footerHint}>
          {publicada ? `Publicada ${formatoFecha(publicada)}` : ''}
          {ultimaImportacion
            ? ` · importada ${formatoFecha(ultimaImportacion)}`
            : ''}
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.actualizarButton,
            pressed && styles.pressed,
          ]}
          onPress={handleActualizar}
          accessibilityLabel="Actualizar personaje"
        >
          <Text style={styles.actualizarText}>Actualizar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 14,
    color: '#95a5a6',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#e1e4ea',
    backgroundColor: '#ffffff',
    padding: 12,
  },
  footerHint: {
    fontSize: 11,
    color: '#95a5a6',
    textAlign: 'center',
    marginBottom: 8,
  },
  actualizarButton: {
    backgroundColor: '#2f6fed',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  actualizarText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.6,
  },
});

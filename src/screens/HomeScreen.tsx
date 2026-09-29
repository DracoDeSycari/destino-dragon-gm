import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { HomeScreenProps } from '../types/navigation';

export default function HomeScreen({ navigation }: HomeScreenProps) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require('../../assets/logo-gm.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Pressable
          style={({ pressed }) => [
            styles.sectionButton,
            pressed && styles.pressed,
          ]}
          onPress={() => navigation.navigate('Builder', undefined)}
          accessibilityLabel="Ir a Construcción de Monstruos"
        >
          <Text style={styles.sectionTitle}>🎲 Construcción de Monstruos</Text>
          <Text style={styles.sectionHint}>
            Elegí el nivel y generá un monstruo al azar, listo para guardar.
          </Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.sectionButton,
            pressed && styles.pressed,
          ]}
          onPress={() => navigation.navigate('Library')}
          accessibilityLabel="Ir a Biblioteca de Monstruos"
        >
          <Text style={styles.sectionTitle}>📖 Biblioteca de Monstruos</Text>
          <Text style={styles.sectionHint}>
            Consultá, editá, duplicá y tirá los dados de tus monstruos.
          </Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.sectionButton,
            pressed && styles.pressed,
          ]}
          onPress={() => navigation.navigate('Rewards')}
          accessibilityLabel="Ir a Recompensas"
        >
          <Text style={styles.sectionTitle}>🎁 Recompensas</Text>
          <Text style={styles.sectionHint}>
            Oro y botín aleatorio según el nivel de la misión.
          </Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.sectionButton,
            pressed && styles.pressed,
          ]}
          onPress={() => navigation.navigate('Mesas')}
          accessibilityLabel="Ir a Mesas"
        >
          <Text style={styles.sectionTitle}>🃏 Mesas</Text>
          <Text style={styles.sectionHint}>
            Creá una mesa, compartí el código y seguí las fichas de tus
            jugadores en vivo.
          </Text>
        </Pressable>
      </View>
      <View style={styles.footer}>
        <Text style={styles.versionText}>
          Destino Dragón GM por Gonzalo Cufré · v{Constants.expoConfig?.version ?? '—'}
        </Text>
        <Text style={styles.creditsText}>
          Iconos de criaturas por Lorc, Delapouite &amp; contributors (game-icons.net) · CC BY 3.0
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  content: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    gap: 16,
  },
  logo: {
    width: 170,
    height: 193,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sectionButton: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e1e4ea',
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2c3e50',
  },
  sectionHint: {
    fontSize: 13,
    color: '#7f8c8d',
    marginTop: 6,
    lineHeight: 18,
  },
  footer: {
    padding: 16,
    paddingBottom: 32,
  },
  versionText: {
    fontSize: 12,
    color: '#95a5a6',
    textAlign: 'center',
  },
  creditsText: {
    fontSize: 10,
    color: '#b6bec8',
    textAlign: 'center',
    marginTop: 4,
  },
  pressed: {
    opacity: 0.7,
  },
});

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import MonsterBuilderScreen from './src/screens/MonsterBuilderScreen';
import MonsterDetailScreen from './src/screens/MonsterDetailScreen';
import MonsterLibraryScreen from './src/screens/MonsterLibraryScreen';
import RewardScreen from './src/screens/RewardScreen';
import RewardCatalogScreen from './src/screens/RewardCatalogScreen';
import HomeScreen from './src/screens/HomeScreen';
import MesasScreen from './src/screens/MesasScreen';
import MesaScreen from './src/screens/MesaScreen';
import PersonajeScreen from './src/screens/PersonajeScreen';
import { RootStackParamList } from './src/types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Destino Dragón GM' }}
        />
        <Stack.Screen
          name="Builder"
          component={MonsterBuilderScreen}
          options={{ title: 'Nuevo Monstruo' }}
        />
        <Stack.Screen
          name="Library"
          component={MonsterLibraryScreen}
          options={{ title: 'Biblioteca de Monstruos' }}
        />
        <Stack.Screen
          name="Detail"
          component={MonsterDetailScreen}
          options={{ title: 'Monstruo' }}
        />
        <Stack.Screen
          name="Rewards"
          component={RewardScreen}
          options={{ title: 'Recompensas' }}
        />
        <Stack.Screen
          name="RewardCatalog"
          component={RewardCatalogScreen}
          options={{ title: 'Catǭlogo de Recompensas' }}
        />
        <Stack.Screen
          name="Mesas"
          component={MesasScreen}
          options={{ title: 'Mesas' }}
        />
        <Stack.Screen
          name="Mesa"
          component={MesaScreen}
          options={{ title: 'Mesa' }}
        />
        <Stack.Screen
          name="Personaje"
          component={PersonajeScreen}
          options={{ title: 'Personaje' }}
        />
      </Stack.Navigator>
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}

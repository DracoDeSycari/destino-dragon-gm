import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Home: undefined;
  Builder: { monsterId?: string } | undefined;
  Library: undefined;
  Detail: { monsterId: string };
  Rewards: undefined;
  RewardCatalog: undefined;
  Mesas: undefined;
  Mesa: { codigo: string };
  Personaje: { codigo: string; characterId: string };
};

export type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;
export type BuilderScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Builder'
>;
export type LibraryScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Library'
>;
export type DetailScreenProps = NativeStackScreenProps<RootStackParamList, 'Detail'>;
export type RewardScreenProps = NativeStackScreenProps<RootStackParamList, 'Rewards'>;
export type RewardCatalogScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'RewardCatalog'
>;
export type MesasScreenProps = NativeStackScreenProps<RootStackParamList, 'Mesas'>;
export type MesaScreenProps = NativeStackScreenProps<RootStackParamList, 'Mesa'>;
export type PersonajeScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Personaje'
>;

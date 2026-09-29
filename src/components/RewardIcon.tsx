import { Image, StyleSheet } from 'react-native';
import { RewardCategory } from '../types/reward';

const CATEGORY_ICONS: Record<RewardCategory, number> = {
  oro: require('../../assets/icons/reward-oro.png'),
  armas: require('../../assets/icons/reward-armas.png'),
  proteccion: require('../../assets/icons/reward-proteccion.png'),
  periferico: require('../../assets/icons/reward-periferico.png'),
  monturas: require('../../assets/icons/reward-monturas.png'),
  magicos: require('../../assets/icons/reward-magicos.png'),
  alquimia: require('../../assets/icons/reward-alquimia.png'),
  cocina: require('../../assets/icons/reward-cocina.png'),
  materiales: require('../../assets/icons/reward-materiales.png'),
  herramientas: require('../../assets/icons/reward-herramientas.png'),
  bienes: require('../../assets/icons/reward-bienes.png'),
  gemas: require('../../assets/icons/reward-gemas.png'),
  intangibles: require('../../assets/icons/reward-intangibles.png'),
};

export function RewardIcon(props: {
  category: RewardCategory;
  size?: number;
  tint?: string;
}) {
  return (
    <Image
      source={CATEGORY_ICONS[props.category]}
      style={[
        styles.icon,
        {
          width: props.size ?? 48,
          height: props.size ?? 48,
          tintColor: props.tint ?? '#2c3e50',
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  icon: {
    resizeMode: 'contain',
  },
});

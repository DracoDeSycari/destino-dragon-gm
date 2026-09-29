import { Image, StyleSheet } from 'react-native';
import {
  MONSTER_ELEMENT_COLORS,
  MonsterCategory,
  MonsterElement,
  MonsterType,
} from '../types/monster';
import { MONSTER_TYPE_ICONS } from './monsterTypeIcons';

// Mapa estático de requires: Metro no admite requires dinámicos.
const CATEGORY_ICONS: Record<MonsterCategory, number> = {
  aberracion: require('../../assets/icons/monster-aberracion.png'),
  bestia: require('../../assets/icons/monster-bestia.png'),
  celestial: require('../../assets/icons/monster-celestial.png'),
  constructo: require('../../assets/icons/monster-constructo.png'),
  dragon: require('../../assets/icons/monster-dragon.png'),
  elemental: require('../../assets/icons/monster-elemental.png'),
  espiritu: require('../../assets/icons/monster-espiritu.png'),
  feerico: require('../../assets/icons/monster-feerico.png'),
  gigante: require('../../assets/icons/monster-gigante.png'),
  hongo: require('../../assets/icons/monster-hongo.png'),
  humanoide: require('../../assets/icons/monster-humanoide.png'),
  infernal: require('../../assets/icons/monster-infernal.png'),
  limo: require('../../assets/icons/monster-limo.png'),
  monstruosidad: require('../../assets/icons/monster-monstruosidad.png'),
  nomuerto: require('../../assets/icons/monster-nomuerto.png'),
  planta: require('../../assets/icons/monster-planta.png'),
};

export function MonsterIcon(props: {
  category: MonsterCategory;
  type?: MonsterType;
  element: MonsterElement;
  size?: number;
}) {
  const source =
    (props.type != null ? MONSTER_TYPE_ICONS[props.type] : undefined) ??
    CATEGORY_ICONS[props.category];
  return (
    <Image
      source={source}
      style={[
        styles.icon,
        {
          width: props.size ?? 48,
          height: props.size ?? 48,
          tintColor: MONSTER_ELEMENT_COLORS[props.element],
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

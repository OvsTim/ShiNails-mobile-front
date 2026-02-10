/* eslint-disable sort-keys-plus/sort-keys */
const colors = {
  /* Text & Icons */
  text: {
    white: '#FFFFFF',
    black: '#333333',
    green: '#697B48',
    red: '#FF2020',
    brownGrey: '#B1A079',
  },

  /* Background */
  background: {
    white: '#FFFFFF',
    whiteOpacity: '#FFFFFF33',
    green: '#697B48',
    card: '#F1F0E3',
    transparent: 'transparent',
    bg: '#F8F8EC',
    input: '#FFFFFF3D',
    divider: '#FFFFFF29',
    dividerLight: '#F1EBDE',
  },

  /* Stroke */
  stroke: {
    primary: '#21AAE8', // обводка не активного таба, вторичных кнопок
    primaryHover: '#1F88B7', // обводка вторичных кнопок
    primaryActive: '#E5E8ED', // обводка не активного таба, вторичной кнопки
    primaryNotActive: '#E5E8ED', // обводка не активного таба, вторичной кнопки
    accent: '#A7B0C0', // обводка акцентной карточки
    secondary: '#B7CAEF', // обводка кнопок-иконок
    tertiary: '#E8F4FF', // обводка кнопок-иконок
    quaternary: '#BEC5D2', // обводка вторичных disabled кнопок
  },

  /* Accent */
  accent: {
    green: '#92D36E', // акцентные цифры/иконки/текст
    yellow: '#F9C324', // акцентные цифры/иконки/текст
    cyan: '#21AAE8', // акцентные цифры/иконки/текст
    red: '#FF5D55', // акцентные цифры/иконки/текст
    orange: '#FFA833', // акцентные цифры/иконки/текст
    pink: '#F74897', // цвет разделителя, компонентов поиска
    purple: '#A349A3', // акцентные цифры/иконки/текст
    default: '#00ABEB', // текстовые кнопки и иконки, акцентный текст
    disabled: '#757D8D', // текстовые кнопки и иконки, акцентный текст
    grey: '#BBBBBB',
  },

  /* Gradients */
  gradient: {
    cyan: '#2255EA', // акцентные цифры/иконки
    red: '#FFFFFF', // акцентные цифры/иконки
    green: '#F1FBFF', // акцентные цифры/иконки
    dark: '#F3F3F3', // основной
  },

  /* Additional */
  link: '#1B44BB', // акцентный текст, преимущественно ссылки
  contrast: '#FFFFFF', // контрастный текст на акцентном цвете
};

type ColorTypes = keyof typeof colors;

export type {ColorTypes};
export {colors};
/* eslint-enable */

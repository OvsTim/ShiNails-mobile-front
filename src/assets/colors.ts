/* eslint-disable sort-keys-plus/sort-keys */
const colors = {
  /* Text & Icons */
  text: {
    primary: '#272F3E', // основной текст
    transparent06: '#394760', // вторичный текст
    transparent05: '#64728C', // третичный текст
    transparent04: '#A7B0C0', // текст
    transparent03: '#FFFFFF80', // текст
    transparent02: '#CAD0D9', // текст
    transparent01: '#E5E8ED', // текст
  },

  /* Background */
  background: {
    accent: '#21AAE8', // фон основных кнопок, активного таба
    accentHover: '#1F88B7', // фон основных кнопок в состоянии ховер
    accentPressed: '#217E8', // фон кнопок при нажатии
    accentDisabled: '#F9FBBB', // фон не активных кнопок
    iconButton: '#EBF4FF', // фон кнопок-иконок
    iconButtonPressed: '#D7E8FF', // фон кнопок-иконок при нажатии
    iconButtonDisabled: '#CAD0D9', // фон не активных кнопок
    secondaryPressed: '#EDF5FF', // фон не активных secondary кнопок
    secondaryDisabled: '#BEC5D2', // фон не активных secondary кнопок
    secondaryDisabled2: '#E5E8ED', // фон не активных secondary кнопок
    primary: '#FFFFFF', // основной фон
    secondary: '#F1FBFF', // фон карточек
    tertiary: '#F3F3F3', // фон приложения в уведомлениях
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

import { Platform } from 'react-native';

export const Colors = {
  // Surfaces matching the warm organic editorial aesthetic
  bgCream: '#FAF9F5',
  bgSage: '#EFF4EC',
  bgBlush: '#FBF2EC',
  bgCard: '#FFFFFF',
  bgInput: '#F5F6F1',

  // Brand greens
  forestDark: '#163623',
  forestGreen: '#2F5D34',
  oliveGreen: '#487A35',
  sageBorder: '#DCE6D6',

  // Warm accents
  terracotta: '#D47B2A',
  amberGold: '#E8A838',
  plumAccent: '#613A66',

  // Pastel icon badge backgrounds
  badgeSage: '#DCEAD4',
  badgeWarm: '#F7E8D4',
  badgeBlush: '#F6E0D8',
  badgePlum: '#EFE5F1',

  // Typography
  textPrimary: '#1D2C22',
  textSecondary: '#58645B',
  textMuted: '#838F86',
  white: '#FFFFFF',

  // Borders & states
  borderLight: '#E7E9E2',
  danger: '#C84B31',
};

export const Fonts = {
  serifBold: Platform.select({
    web: '"PlayfairDisplay_700Bold", Georgia, "Times New Roman", serif',
    default: 'PlayfairDisplay_700Bold',
  }),
  serifSemiBold: Platform.select({
    web: '"PlayfairDisplay_600SemiBold", Georgia, "Times New Roman", serif',
    default: 'PlayfairDisplay_600SemiBold',
  }),
  serifItalic: Platform.select({
    web: '"PlayfairDisplay_600SemiBold_Italic", Georgia, "Times New Roman", serif',
    default: 'PlayfairDisplay_600SemiBold_Italic',
  }),
  sansRegular: Platform.select({
    web: '"PlusJakartaSans_400Regular", -apple-system, BlinkMacSystemFont, sans-serif',
    default: 'PlusJakartaSans_400Regular',
  }),
  sansMedium: Platform.select({
    web: '"PlusJakartaSans_500Medium", -apple-system, BlinkMacSystemFont, sans-serif',
    default: 'PlusJakartaSans_500Medium',
  }),
  sansSemiBold: Platform.select({
    web: '"PlusJakartaSans_600SemiBold", -apple-system, BlinkMacSystemFont, sans-serif',
    default: 'PlusJakartaSans_600SemiBold',
  }),
  sansBold: Platform.select({
    web: '"PlusJakartaSans_700Bold", -apple-system, BlinkMacSystemFont, sans-serif',
    default: 'PlusJakartaSans_700Bold',
  }),
};

export const Shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#163623',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.06,
      shadowRadius: 14,
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: '#163623',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
  }),
  soft: Platform.select({
    ios: {
      shadowColor: '#163623',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 6,
    },
    android: {
      elevation: 1,
    },
    default: {
      shadowColor: '#163623',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 6,
    },
  }),
};

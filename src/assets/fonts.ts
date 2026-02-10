import {StyleSheet} from 'react-native';
const fonts = StyleSheet.create({
  I12: {
    fontFamily: 'Involve-Medium',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 12 * 1.4,
  },
  I14: {
    fontFamily: 'Involve-Medium',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 14 * 1.4,
  },
  I14Semibold: {
    fontFamily: 'Involve-SemiBold',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 14 * 1.4,
  },
  I16: {
    fontFamily: 'Involve-Medium',
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 16 * 1.2,
  },
  I18: {
    fontFamily: 'Involve-Medium',
    fontSize: 18,
    fontWeight: '500',
    lineHeight: 18 * 1.2,
  },
  I20: {
    fontFamily: 'Involve-Medium',
    fontSize: 20,
    fontWeight: '500',
    lineHeight: 20 * 1.2,
  },
  I22Semibold: {
    fontFamily: 'Involve-SemiBold',
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 22 * 1.2,
  },
  SF13: {
    fontFamily: 'SFUIDisplay-Medium',
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 15.51,
  },
  SF17: {
    fontFamily: 'SFUIDisplay-Medium',
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 20.29,
  },
  SF22: {
    fontFamily: 'SFUIDisplay-Medium',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 26.25,
  },
  SF24: {
    fontFamily: 'SFUIDisplay-Semibold',
    fontSize: 24,
    fontWeight: '400',
    lineHeight: 29,
  },
  SF34: {
    fontFamily: 'SFUIDisplay-Semibold',
    fontSize: 34,
    fontWeight: '700',
    lineHeight: 41,
  },
});

type FontsTypes = keyof typeof fonts;

export type {FontsTypes};
export {fonts};

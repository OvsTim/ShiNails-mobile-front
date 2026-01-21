import {StyleSheet} from 'react-native';
const fonts = StyleSheet.create({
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
  I14: {
    fontFamily: 'Involve-Medium',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: '140%',
  },
  I14Semibold: {
    fontFamily: 'Involve-SemiBold',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: '140%',
  },
  I20: {
    fontFamily: 'Involve-Medium',
    fontSize: 20,
    fontWeight: '500',
    lineHeight: '140%',
  },
});

type FontsTypes = keyof typeof fonts;

export type {FontsTypes};
export {fonts};

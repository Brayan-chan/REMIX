import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';

const mark = require('../../assets/branding/app-icon.png');

export function BrandMark({ size = 42, style }: { size?: number; style?: StyleProp<ImageStyle> }) {
  return <Image source={mark} resizeMode="contain" accessibilityLabel="Nox Music" style={[{ width: size, height: size, borderRadius: size * .24 }, style]} />;
}

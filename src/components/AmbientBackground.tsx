import { LinearGradient } from 'expo-linear-gradient';
import React, { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { paletteFor } from '../palette';

export function AmbientBackground({ seed, children }: PropsWithChildren<{ seed?: string }>) {
  const palette = paletteFor(seed);
  return <LinearGradient colors={[palette.top, palette.middle, palette.bottom]} locations={[0, .32, .72]} style={styles.fill}>
    <View style={[styles.glow, { backgroundColor: palette.glow }]} />
    {children}
  </LinearGradient>;
}
const styles = StyleSheet.create({ fill: { flex: 1, overflow: 'hidden' }, glow: { position: 'absolute', width: 330, height: 330, borderRadius: 165, opacity: .13, top: -170, right: -100 } });

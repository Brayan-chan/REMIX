import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, ImageStyle, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors, radius } from '../theme';
import { initials } from '../utils';

const palettes = [['#8D817A', '#282523'], ['#7F8985', '#252B29'], ['#9A8178', '#30231F'], ['#7D8491', '#242832'], ['#8A7C8E', '#29232C']] as const;
export function Artwork({ title, uri, size = 52, style }: { title: string; uri?: string; size?: number; style?: StyleProp<ViewStyle | ImageStyle> }) {
  if (uri) return <Image source={{ uri }} style={[{ width: size, height: size, borderRadius: Math.max(12, size * .16) }, style as StyleProp<ImageStyle>]} />;
  const sum = [...title].reduce((a, c) => a + c.charCodeAt(0), 0);
  return <LinearGradient colors={palettes[sum % palettes.length]} style={[styles.box, { width: size, height: size, borderRadius: Math.max(12, size * .16) }, style as StyleProp<ViewStyle>]}><Text style={[styles.text, { fontSize: size * .28 }]}>{initials(title)}</Text></LinearGradient>;
}
const styles = StyleSheet.create({ box: { alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 10, overflow: 'hidden' }, text: { color: colors.white, fontWeight: '800' } });


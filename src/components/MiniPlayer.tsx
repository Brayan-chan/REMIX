import { Feather, Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useMusic } from '../context/MusicContext';
import { colors, radius } from '../theme';
import { Artwork } from './Artwork';
import { PressableScale } from './PressableScale';

export function MiniPlayer() {
  const m = useMusic();
  if (!m.current) return null;
  return <View style={styles.wrap}>
    <PressableScale style={styles.info} onPress={() => router.push('/player')} accessibilityRole="button" accessibilityLabel="Abrir reproductor">
      <Artwork title={m.current.title} uri={m.current.artwork} size={48} />
      <View style={styles.copy}><Text style={styles.title} numberOfLines={1}>{m.current.title}</Text><Text style={styles.artist} numberOfLines={1}>{m.current.artist}</Text></View>
    </PressableScale>
    <PressableScale onPress={() => m.toggleFavorite(m.current!.id)} style={styles.icon}><Ionicons name={m.favorites.includes(m.current.id) ? 'heart' : 'heart-outline'} size={23} color={m.favorites.includes(m.current.id) ? colors.accent : colors.muted} /></PressableScale>
    <PressableScale onPress={m.previous} style={styles.icon}><Ionicons name="play-skip-back" size={22} color={colors.text} /></PressableScale>
    <PressableScale onPress={m.toggle} style={styles.play}><Ionicons name={m.playing ? 'pause' : 'play'} size={27} color={colors.black} /></PressableScale>
    <PressableScale onPress={m.next} style={styles.icon}><Ionicons name="play-skip-forward" size={22} color={colors.text} /></PressableScale>
    <Slider style={styles.progress} minimumValue={0} maximumValue={Math.max(1, m.duration)} value={m.position} minimumTrackTintColor={colors.accent} maximumTrackTintColor="transparent" thumbTintColor="transparent" disabled />
  </View>;
}
const styles = StyleSheet.create({
  wrap: { height: 76, marginHorizontal: 12, marginBottom: 8, borderRadius: radius.lg, backgroundColor: 'rgba(18,19,19,.94)', borderWidth: 1, borderColor: 'rgba(255,255,255,.13)', flexDirection: 'row', alignItems: 'center', padding: 9, paddingRight: 6, position: 'relative', overflow: 'hidden', shadowColor: '#000', shadowOpacity: .35, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  info: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10 }, copy: { flex: 1, minWidth: 0 },
  title: { color: colors.text, fontWeight: '700', fontSize: 14 }, artist: { color: colors.muted, fontSize: 12, marginTop: 3 }, icon: { width: 40, height: 48, alignItems: 'center', justifyContent: 'center' },
  play: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', shadowColor: '#fff', shadowOpacity: .12, shadowRadius: 10 },
  progress: { position: 'absolute', height: 12, left: 0, right: 0, bottom: -5 },
});


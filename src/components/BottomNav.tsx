import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
const tabs = [
  { label: 'Biblioteca', icon: 'library-outline', active: 'library', href: '/' },
  { label: 'Favoritos', icon: 'heart-outline', active: 'heart', href: '/favorites' },
  { label: 'Importar', icon: 'add-circle-outline', active: 'add-circle', href: '/import' },
  { label: 'Ajustes', icon: 'settings-outline', active: 'settings', href: '/settings' },
] as const;
export function BottomNav() {
  const path = usePathname();
  return <View style={styles.bar}>{tabs.map(t => { const selected = path === t.href; return <Pressable key={t.href} style={styles.tab} onPress={() => router.replace(t.href as never)} accessibilityRole="tab" accessibilityState={{ selected }}><Ionicons name={(selected ? t.active : t.icon) as any} size={25} color={selected ? colors.accent : colors.muted} /><Text style={[styles.label, selected && styles.selected]}>{t.label}</Text></Pressable>; })}</View>;
}
const styles = StyleSheet.create({ bar: { height: 70, borderTopWidth: 1, borderColor: colors.line, backgroundColor: 'rgba(8,9,9,.94)', flexDirection: 'row', paddingTop: 8 }, tab: { flex: 1, alignItems: 'center', gap: 4 }, label: { color: colors.muted, fontSize: 11, fontWeight: '600' }, selected: { color: colors.white } });


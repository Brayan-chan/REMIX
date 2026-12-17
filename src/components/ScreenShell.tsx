import React, { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { useMusic } from '../context/MusicContext';
import { AmbientBackground } from './AmbientBackground';
import { BottomNav } from './BottomNav';
import { MiniPlayer } from './MiniPlayer';
export function ScreenShell({ children }: PropsWithChildren) { const m = useMusic(); return <AmbientBackground seed={m.current?.title}><SafeAreaView style={styles.safe} edges={['top']}><View style={styles.content}>{children}</View><MiniPlayer /><BottomNav /></SafeAreaView></AmbientBackground>; }
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: 'transparent' }, content: { flex: 1 } });

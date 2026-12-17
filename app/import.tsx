import { Ionicons } from '@expo/vector-icons';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableScale } from '../src/components/PressableScale';
import { ScreenShell } from '../src/components/ScreenShell';
import { useMusic } from '../src/context/MusicContext';
import { ImportReport } from '../src/lib/library';
import { colors, radius } from '../src/theme';

const zero: ImportReport = { examined: 0, imported: 0, duplicates: 0, ignored: 0, errors: 0 };
export default function ImportScreen() {
  const m = useMusic(); const [report, setReport] = useState(zero); const [busy, setBusy] = useState(false); const [message, setMessage] = useState('Elige una opción para añadir tu música.');
  const run = async (mode: 'pick' | 'scan') => {
    setBusy(true);
    const isExpoGoScan = mode === 'scan' && Platform.OS === 'android' && Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
    setMessage(isExpoGoScan ? 'Expo Go no permite escanear todo el dispositivo. Abriendo el selector de archivos…' : mode === 'pick' ? 'Preparando tus archivos…' : 'Buscando MP3 en el dispositivo…');
    try {
      // Expo Go tiene un AndroidManifest fijo sin READ_MEDIA_AUDIO. El selector funciona
      // sin ese permiso; una development build sí utiliza el escaneo completo configurado.
      const result = mode === 'pick' || isExpoGoScan ? await m.importFiles() : await m.scanDevice(setReport);
      if (result) {
        setReport(result);
        setMessage(result.imported ? `Listo: añadimos ${result.imported} ${result.imported === 1 ? 'canción' : 'canciones'}.` : result.duplicates ? 'Todo estaba ya en tu biblioteca.' : 'No encontramos nuevos MP3.');
      }
    } catch (e) {
      const raw = e instanceof Error ? e.message : 'No pudimos completar la importación.';
      const missingNativePermission = raw.includes('not declared in AndroidManifest') || raw.includes('AUDIO permission');
      const text = missingNativePermission ? 'El escaneo completo necesita una development build de Nox Music. Mientras usas Expo Go, elige tus MP3 con “Elegir archivos MP3”.' : raw;
      setMessage(text);
      Alert.alert('No se pudo importar', text);
    } finally { setBusy(false); }
  };
  return <ScreenShell><ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
    <View style={styles.header}><PressableScale onPress={() => router.replace('/')} style={styles.back}><Ionicons name="chevron-back" size={26} color={colors.text} /></PressableScale><Text style={styles.headerTitle}>Añadir música</Text></View>
    <View style={styles.icon}><Ionicons name="musical-notes" size={36} color={colors.white} /></View><Text style={styles.title}>Tus MP3, <Text style={styles.accent}>en un solo lugar.</Text></Text><Text style={styles.subtitle}>Puedes elegir archivos concretos o dejar que Nox encuentre todos los MP3 accesibles.</Text>
    <PressableScale disabled={busy} style={[styles.primary, busy && styles.disabled]} onPress={() => run('pick')}><Ionicons name="document-outline" size={24} color={colors.black} /><Text style={styles.primaryText}>{busy ? 'Trabajando…' : 'Elegir archivos MP3'}</Text></PressableScale>
    <PressableScale disabled={busy} style={[styles.secondary, busy && styles.disabled]} onPress={() => run('scan')}><Ionicons name="search" size={24} color={colors.accent} /><Text style={styles.secondaryText}>Buscar todos en el dispositivo</Text></PressableScale>
    <View style={styles.tip}><Ionicons name="information-circle-outline" size={20} color={colors.muted} /><Text style={styles.tipText}>{Platform.OS === 'android' ? Constants.executionEnvironment === ExecutionEnvironment.StoreClient ? 'Estás usando Expo Go. La búsqueda abrirá el selector de archivos; el escaneo automático estará disponible en la development build.' : 'La búsqueda automática pedirá permiso para leer únicamente el audio. Tus archivos originales nunca se eliminan.' : 'En iPhone, usa “Elegir archivos MP3” para añadir canciones desde Archivos.'}</Text></View>
    <View style={styles.card}><Text style={styles.cardTitle}>Estado</Text><Text style={[styles.status, busy && { color: colors.accent }]}>{message}</Text><Row label="Archivos revisados" value={report.examined} /><Row label="Nuevas canciones" value={report.imported} accent /><Row label="Duplicados evitados" value={report.duplicates} /><Row label="Otros formatos" value={report.ignored} muted /><Row label="No se pudieron leer" value={report.errors} danger /></View>
    <View style={styles.card}><View style={styles.cardHead}><Ionicons name="shield-checkmark-outline" size={24} color={colors.accent} /><Text style={styles.cardTitle}>Sin copias repetidas</Text></View><Text style={styles.body}>Comparamos el contenido real de cada archivo. Aunque cambies su nombre, una canción ya importada no volverá a añadirse.</Text><Text style={styles.body}>Todo permanece en tu dispositivo. No usamos cuentas, servidores ni bases de datos externas.</Text></View>
    {m.tracks.length > 0 && <PressableScale style={styles.libraryButton} onPress={() => router.replace('/')}><Text style={styles.libraryText}>Ver biblioteca ({m.tracks.length})</Text><Ionicons name="arrow-forward" size={20} color={colors.text} /></PressableScale>}
  </ScrollView></ScreenShell>;
}
function Row({ label, value, accent, muted, danger }: { label: string; value: number; accent?: boolean; muted?: boolean; danger?: boolean }) { return <View style={styles.row}><Text style={[styles.rowLabel, muted && { color: colors.subtle }]}>{label}</Text><Text style={[styles.rowValue, accent && { color: colors.accent }, danger && value > 0 && { color: colors.danger }]}>{value}</Text></View>; }
const styles = StyleSheet.create({ content: { padding: 20, paddingBottom: 32 }, header: { height: 54, flexDirection: 'row', alignItems: 'center', marginBottom: 22 }, back: { width: 42, height: 42, marginLeft: -10, justifyContent: 'center' }, headerTitle: { color: colors.text, fontSize: 19, fontWeight: '800' }, icon: { width: 66, height: 66, borderRadius: 20, backgroundColor: 'rgba(255,255,255,.10)', borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }, title: { color: colors.text, fontSize: 38, lineHeight: 43, letterSpacing: -1.2, fontWeight: '800', marginTop: 25 }, accent: { color: '#C8C9C9' }, subtitle: { color: colors.muted, fontSize: 16, lineHeight: 23, marginTop: 14, marginBottom: 26 }, primary: { height: 58, borderRadius: radius.md, backgroundColor: colors.white, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }, primaryText: { color: colors.black, fontSize: 16, fontWeight: '800' }, secondary: { height: 58, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: 'rgba(12,13,13,.72)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 11 }, secondaryText: { color: colors.text, fontSize: 15, fontWeight: '700' }, disabled: { opacity: .55 }, tip: { flexDirection: 'row', gap: 9, marginVertical: 18, paddingHorizontal: 5 }, tipText: { color: colors.muted, flex: 1, fontSize: 12, lineHeight: 18 }, card: { backgroundColor: 'rgba(12,13,13,.76)', borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: 20, marginTop: 10 }, cardTitle: { color: colors.text, fontSize: 18, fontWeight: '800' }, cardHead: { flexDirection: 'row', alignItems: 'center', gap: 9 }, status: { color: colors.muted, fontSize: 14, lineHeight: 20, marginTop: 10, marginBottom: 15 }, row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7 }, rowLabel: { color: colors.text, fontSize: 14 }, rowValue: { color: colors.text, fontWeight: '800' }, body: { color: colors.muted, lineHeight: 20, marginTop: 13 }, libraryButton: { height: 56, borderRadius: radius.md, backgroundColor: 'rgba(12,13,13,.72)', borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 18 }, libraryText: { color: colors.text, fontWeight: '800' } });


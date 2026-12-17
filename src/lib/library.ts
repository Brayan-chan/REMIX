import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library/legacy';
import { Platform } from 'react-native';
import { Track } from '../types';

const KEY = '@nox/library/v1';
const MUSIC_DIR = `${FileSystem.documentDirectory}music/`;

export type ImportReport = { examined: number; imported: number; duplicates: number; ignored: number; errors: number };

export async function loadLibrary(): Promise<Track[]> {
  const value = await AsyncStorage.getItem(KEY);
  if (!value) return [];
  try { return JSON.parse(value) as Track[]; } catch { return []; }
}

export const saveLibrary = (tracks: Track[]) => AsyncStorage.setItem(KEY, JSON.stringify(tracks));

async function ensureDir() {
  const info = await FileSystem.getInfoAsync(MUSIC_DIR);
  if (!info.exists) await FileSystem.makeDirectoryAsync(MUSIC_DIR, { intermediates: true });
}

const cleanName = (name: string) => name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-90);
const titleFrom = (name: string) => name.replace(/\.mp3$/i, '').replace(/[_-]+/g, ' ').trim() || 'Pista sin título';

async function fingerprint(uri: string) {
  const info = await FileSystem.getInfoAsync(uri, { md5: true });
  if (!info.exists) throw new Error('El archivo ya no está disponible');
  return { hash: info.md5 || await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${uri}:${info.size}`), size: info.size || 0 };
}

async function persistOne(sourceUri: string, filename: string, existing: Track[]): Promise<{ track?: Track; duplicate: boolean }> {
  const source = await fingerprint(sourceUri);
  if (existing.some(t => t.id === source.hash || (t.size === source.size && t.filename === filename))) return { duplicate: true };
  await ensureDir();
  const destination = `${MUSIC_DIR}${source.hash.slice(0, 12)}-${cleanName(filename)}`;
  await FileSystem.copyAsync({ from: sourceUri, to: destination });
  return {
    duplicate: false,
    track: { id: source.hash, title: titleFrom(filename), artist: 'Artista desconocido', uri: destination, filename, duration: 0, size: source.size, addedAt: Date.now() },
  };
}

export async function pickAndImport(existing: Track[]) {
  const result = await DocumentPicker.getDocumentAsync({ type: ['audio/mpeg', 'audio/mp3', 'audio/*'], multiple: true, copyToCacheDirectory: true });
  if (result.canceled) return { tracks: existing, report: null };
  const report: ImportReport = { examined: result.assets.length, imported: 0, duplicates: 0, ignored: 0, errors: 0 };
  const next = [...existing];
  for (const asset of result.assets) {
    if (!asset.name.toLowerCase().endsWith('.mp3') && asset.mimeType !== 'audio/mpeg') { report.ignored++; continue; }
    try {
      const item = await persistOne(asset.uri, asset.name, next);
      if (item.duplicate) report.duplicates++; else if (item.track) { next.unshift(item.track); report.imported++; }
    } catch { report.errors++; }
  }
  await saveLibrary(next);
  return { tracks: next, report };
}

export async function scanAndImport(existing: Track[], onProgress?: (report: ImportReport) => void) {
  const report: ImportReport = { examined: 0, imported: 0, duplicates: 0, ignored: 0, errors: 0 };
  if (Platform.OS !== 'android') throw new Error('El escaneo automático está disponible en Android. En iPhone usa “Elegir archivos”.');
  const permission = await MediaLibrary.requestPermissionsAsync(false, ['audio']);
  if (!permission.granted) throw new Error('Necesitamos permiso para buscar los MP3 del dispositivo. Puedes habilitarlo en Ajustes.');
  let after: string | undefined;
  let hasNextPage = true;
  const next = [...existing];
  while (hasNextPage) {
    const page = await MediaLibrary.getAssetsAsync({ mediaType: 'audio', first: 100, after, sortBy: [MediaLibrary.SortBy.creationTime] });
    for (const asset of page.assets) {
      report.examined++;
      if (!asset.filename.toLowerCase().endsWith('.mp3')) { report.ignored++; continue; }
      try {
        const info = await MediaLibrary.getAssetInfoAsync(asset);
        const item = await persistOne(info.localUri || info.uri, asset.filename, next);
        if (item.duplicate) report.duplicates++; else if (item.track) { item.track.duration = asset.duration || 0; next.unshift(item.track); report.imported++; }
      } catch { report.errors++; }
      onProgress?.({ ...report });
    }
    after = page.endCursor;
    hasNextPage = page.hasNextPage;
  }
  await saveLibrary(next);
  return { tracks: next, report };
}

export async function removeTrackFile(track: Track) {
  await FileSystem.deleteAsync(track.uri, { idempotent: true });
}

export async function clearTrackFiles(tracks: Track[]) {
  await Promise.all(tracks.map(removeTrackFile));
  await saveLibrary([]);
}

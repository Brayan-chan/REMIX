import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import React, { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { clearTrackFiles, loadLibrary, pickAndImport, removeTrackFile, saveLibrary, scanAndImport, ImportReport } from '../lib/library';
import { RepeatMode, Track } from '../types';

type MusicValue = {
  tracks: Track[]; ready: boolean; current?: Track; currentIndex: number; playing: boolean;
  position: number; duration: number; volume: number; shuffle: boolean; repeat: RepeatMode; favorites: string[];
  play: (track: Track, queue?: Track[]) => void; toggle: () => void; next: () => void; previous: () => void;
  seek: (seconds: number) => void; setVolume: (volume: number) => void; toggleShuffle: () => void; cycleRepeat: () => void; toggleFavorite: (id: string) => void;
  importFiles: () => Promise<ImportReport | null>; scanDevice: (progress?: (r: ImportReport) => void) => Promise<ImportReport>;
  remove: (id: string) => Promise<void>; clear: () => Promise<void>; updateTrack: (id: string, patch: Partial<Track>) => Promise<void>;
};

const MusicContext = createContext<MusicValue | null>(null);
const PREFS = '@nox/preferences/v1';

export function MusicProvider({ children }: PropsWithChildren) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [queue, setQueue] = useState<Track[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [ready, setReady] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('off');
  const [volume, setVolumeState] = useState(1);
  const [favorites, setFavorites] = useState<string[]>([]);
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const handledFinish = useRef(false);
  const current = queue[currentIndex];

  useEffect(() => {
    Promise.all([loadLibrary(), AsyncStorage.getItem(PREFS)]).then(([saved, prefs]) => {
      setTracks(saved);
      if (prefs) { const p = JSON.parse(prefs); setFavorites(p.favorites || []); setShuffle(!!p.shuffle); setRepeat(p.repeat || 'off'); }
      setReady(true);
    });
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
  }, []);

  useEffect(() => { if (ready) AsyncStorage.setItem(PREFS, JSON.stringify({ favorites, shuffle, repeat })); }, [favorites, shuffle, repeat, ready]);

  const activate = useCallback((track: Track, autoplay = true) => {
    player.replace({ uri: track.uri });
    player.setActiveForLockScreen(true, { title: track.title, artist: track.artist, albumTitle: track.album, artworkUrl: track.artwork }, { showSeekBackward: true, showSeekForward: true });
    if (autoplay) player.play();
  }, [player]);

  const play = useCallback((track: Track, source = tracks) => {
    const newQueue = shuffle ? [...source].sort(() => Math.random() - .5) : source;
    setQueue(newQueue); setCurrentIndex(Math.max(0, newQueue.findIndex(t => t.id === track.id))); activate(track);
  }, [activate, shuffle, tracks]);

  const next = useCallback(() => {
    if (!queue.length) return;
    let index = repeat === 'one' ? currentIndex : currentIndex + 1;
    if (index >= queue.length) { if (repeat === 'all') index = 0; else { player.pause(); return; } }
    setCurrentIndex(index); activate(queue[index]);
  }, [activate, currentIndex, player, queue, repeat]);

  useEffect(() => {
    if (status.didJustFinish && !handledFinish.current) { handledFinish.current = true; next(); }
    if (!status.didJustFinish) handledFinish.current = false;
  }, [status.didJustFinish, next]);

  const previous = useCallback(() => {
    if (status.currentTime > 4) { player.seekTo(0); return; }
    if (!queue.length) return;
    const index = currentIndex <= 0 ? (repeat === 'all' ? queue.length - 1 : 0) : currentIndex - 1;
    setCurrentIndex(index); activate(queue[index]);
  }, [activate, currentIndex, player, queue, repeat, status.currentTime]);

  const replaceTracks = (nextTracks: Track[]) => { setTracks(nextTracks); setQueue(q => q.map(old => nextTracks.find(n => n.id === old.id)).filter(Boolean) as Track[]); };
  const importFiles = async () => { const result = await pickAndImport(tracks); replaceTracks(result.tracks); return result.report; };
  const scanDevice = async (progress?: (r: ImportReport) => void) => { const result = await scanAndImport(tracks, progress); replaceTracks(result.tracks); return result.report; };
  const remove = async (id: string) => { const target = tracks.find(t => t.id === id); if (!target) return; await removeTrackFile(target); const nextTracks = tracks.filter(t => t.id !== id); replaceTracks(nextTracks); await saveLibrary(nextTracks); };
  const clear = async () => { player.pause(); await clearTrackFiles(tracks); setTracks([]); setQueue([]); setCurrentIndex(-1); };
  const updateTrack = async (id: string, patch: Partial<Track>) => { const nextTracks = tracks.map(t => t.id === id ? { ...t, ...patch } : t); replaceTracks(nextTracks); await saveLibrary(nextTracks); };

  const value = useMemo<MusicValue>(() => ({
    tracks, ready, current, currentIndex, playing: status.playing, position: status.currentTime || 0, duration: status.duration || current?.duration || 0,
    volume, shuffle, repeat, favorites, play, toggle: () => status.playing ? player.pause() : player.play(), next, previous, seek: s => player.seekTo(s), setVolume: v => { player.volume = v; setVolumeState(v); },
    toggleShuffle: () => setShuffle(v => !v), cycleRepeat: () => setRepeat(v => v === 'off' ? 'all' : v === 'all' ? 'one' : 'off'),
    toggleFavorite: id => setFavorites(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]), importFiles, scanDevice, remove, clear, updateTrack,
  }), [tracks, ready, current, currentIndex, status.playing, status.currentTime, status.duration, volume, shuffle, repeat, favorites, play, next, previous]);
  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() { const value = useContext(MusicContext); if (!value) throw new Error('useMusic debe usarse dentro de MusicProvider'); return value; }

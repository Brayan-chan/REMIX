import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MusicProvider } from '../src/context/MusicContext';
import { colors } from '../src/theme';
export default function Layout() { return <SafeAreaProvider><MusicProvider><StatusBar style="light" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'fade' }} /></MusicProvider></SafeAreaProvider>; }


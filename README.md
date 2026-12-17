# Nox Music

Reproductor MP3 local construido con React Native, Expo SDK 58 y Bun. No requiere cuenta ni servidor: las canciones importadas y las preferencias se guardan únicamente en el dispositivo.

## Ejecutar

```bash
bun install
bun start
```

Para probar la importación automática, permisos de audio, reproducción en segundo plano y controles de pantalla bloqueada se recomienda una development build Android:

```bash
bunx expo prebuild
bun android
```

La selección manual de archivos funciona también en Expo Go. El escaneo completo es una función Android y necesita permiso de acceso al audio.

## Funciones

- Importación individual o múltiple desde el selector de archivos.
- Escaneo paginado de todos los MP3 accesibles en Android.
- Copia persistente en el almacenamiento privado de la app.
- Detección de duplicados por huella MD5 del contenido.
- Biblioteca con búsqueda, orden, favoritos y estados vacíos.
- Reproducción con cola, aleatorio, repetición, progreso y volumen.
- Minirreproductor persistente y reproductor de pantalla completa.
- Controles multimedia del sistema y reproducción en segundo plano mediante `expo-audio`.

## Verificación

```bash
bun run typecheck
./node_modules/.bin/expo export --platform android
```

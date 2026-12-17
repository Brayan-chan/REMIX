import React from 'react';
import { Pressable, PressableProps } from 'react-native';
export function PressableScale({ style, ...props }: PressableProps) {
  return <Pressable {...props} style={(state) => [typeof style === 'function' ? style(state) : style, state.pressed && { opacity: .72, transform: [{ scale: .98 }] }]} />;
}


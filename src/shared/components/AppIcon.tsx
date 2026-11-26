import React from 'react';
import { Feather } from '@react-native-vector-icons/feather';
import type { ComponentProps } from 'react';
import type { StyleProp, TextStyle } from 'react-native';

export type FeatherIconName = ComponentProps<typeof Feather>['name'];

interface AppIconProps {
  name: FeatherIconName;
  size?: number;
  color: string;
  style?: StyleProp<TextStyle>;
}

/**
 * Single icon wrapper guaranteeing Feather icons are used exclusively
 * across the entire ReadList app.
 */
export const AppIcon: React.FC<AppIconProps> = ({ name, size = 20, color, style }) => (
  <Feather name={name} size={size} color={color} style={style} />
);

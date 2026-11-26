import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { AppIcon } from './AppIcon';

interface BookCoverImageProps {
  uri: string | null;
  width: number;
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export const BookCoverImage: React.FC<BookCoverImageProps> = ({
  uri,
  width,
  height,
  borderRadius,
  style,
}) => {
  const { theme } = useTheme();
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [uri]);

  const radius = borderRadius ?? theme.radii.sm;

  if (!uri || hasError) {
    return (
      <View
        style={[
          styles.placeholder,
          {
            width,
            height,
            borderRadius: radius,
            backgroundColor: theme.colors.surfaceSubtle,
            borderColor: theme.colors.border,
          },
          style,
        ]}
      >
        <AppIcon
          name="book-open"
          size={Math.min(32, Math.round(width * 0.34))}
          color={theme.colors.textMuted}
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.imageContainer,
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: theme.colors.surfaceSubtle,
        },
        style,
      ]}
    >
      <Image
        source={{ uri }}
        style={{ width, height, borderRadius: radius }}
        resizeMode="cover"
        onError={() => setHasError(true)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  imageContainer: {
    overflow: 'hidden',
  },
});

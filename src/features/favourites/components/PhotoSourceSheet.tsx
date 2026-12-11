import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MediaSourceType } from '../../../services/mediaPermissions';
import { AppButton } from '../../../shared/components/AppButton';
import { AppIcon } from '../../../shared/components/AppIcon';
import { useTheme } from '../../../theme/ThemeContext';

interface PhotoSourceSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelectSource: (source: MediaSourceType) => void;
}

export const PhotoSourceSheet: React.FC<PhotoSourceSheetProps> = ({
  visible,
  onClose,
  onSelectSource,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[
          styles.backdrop,
          {
            backgroundColor: theme.colors.overlay,
            paddingTop: Math.max(insets.top + 16, 20),
            paddingBottom: Math.max(insets.bottom + 16, 20),
            paddingLeft: Math.max(insets.left + 16, 16),
            paddingRight: Math.max(insets.right + 16, 16),
          },
        ]}
        onPress={onClose}
      >
        <Pressable
          onPress={event => event.stopPropagation()}
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.lg,
              padding: theme.spacing.lg,
            },
          ]}
        >
          <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
            <View style={styles.headerRow}>
              <Text
                style={[
                  theme.typography.h3,
                  styles.headerTitle,
                  { color: theme.colors.textPrimary },
                ]}
              >
                Attach a Photo
              </Text>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Close photo source menu"
                style={[
                  styles.closeButton,
                  {
                    minWidth: theme.minTouchTarget,
                    minHeight: theme.minTouchTarget,
                  },
                ]}
              >
                <AppIcon name="x" size={20} color={theme.colors.textMuted} />
              </Pressable>
            </View>

            <Text
              style={[
                theme.typography.body,
                styles.subtitle,
                { color: theme.colors.textSecondary },
              ]}
            >
              Choose how you would like to attach a personal photo to this book.
            </Text>

            <AppButton
              label="Take Photo with Camera"
              icon="camera"
              variant="primary"
              fullWidth
              onPress={() => {
                onClose();
                onSelectSource('camera');
              }}
              style={styles.optionButton}
            />

            <AppButton
              label="Choose from Photo Gallery"
              icon="image"
              variant="secondary"
              fullWidth
              onPress={() => {
                onClose();
                onSelectSource('gallery');
              }}
              style={styles.optionButton}
            />

            <AppButton
              label="Cancel"
              variant="outline"
              fullWidth
              onPress={onClose}
            />
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderWidth: 1,
    maxWidth: 480,
    maxHeight: '85%',
    width: '100%',
    alignSelf: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  headerTitle: {
    flex: 1,
  },
  closeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -12,
  },
  subtitle: {
    marginBottom: 16,
  },
  optionButton: {
    marginBottom: 10,
  },
});

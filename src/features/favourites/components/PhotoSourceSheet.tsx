import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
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

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: theme.colors.overlay }]}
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
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 16,
  },
  sheet: {
    borderWidth: 1,
    maxWidth: 480,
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

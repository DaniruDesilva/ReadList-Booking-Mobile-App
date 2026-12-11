import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  launchCamera,
  launchImageLibrary,
  type ImagePickerResponse,
} from 'react-native-image-picker';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  getPermissionMessage,
  mediaPermissions,
  type MediaPermissionResult,
  type MediaSourceType,
} from '../../../services/mediaPermissions';
import { photoFileStorage } from '../../../services/photoFileStorage';
import { AppButton } from '../../../shared/components/AppButton';
import { AppIcon } from '../../../shared/components/AppIcon';
import { formatDisplayDate } from '../../../shared/utils/formatters';
import { useTheme } from '../../../theme/ThemeContext';
import {
  removeBookNote,
  removeBookPhoto,
  setBookNote,
  setBookPhoto,
} from '../slice/favouritesSlice';
import { MAX_PERSONAL_NOTE_LENGTH } from '../types/favourite.types';
import { PermissionBanner } from './PermissionBanner';
import { PhotoSourceSheet } from './PhotoSourceSheet';

interface PersonalNotePhotoSectionProps {
  workId: string;
  onAddToFavourites: () => void;
  onNoteEditorFocus?: () => void;
}

export const PersonalNotePhotoSection: React.FC<
  PersonalNotePhotoSectionProps
> = ({ workId, onAddToFavourites, onNoteEditorFocus }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();

  const favourite = useAppSelector(state =>
    state.favourites.items.find(item => item.workId === workId),
  );

  const [isEditingNote, setIsEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState(favourite?.note ?? '');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [sourceSheetVisible, setSourceSheetVisible] = useState(false);
  const [permissionBanner, setPermissionBanner] =
    useState<MediaPermissionResult | null>(null);
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);
  const [photoPreviewVisible, setPhotoPreviewVisible] = useState(false);
  const [photoLoadError, setPhotoLoadError] = useState(false);

  const savedNote = favourite?.note ?? '';
  const savedPhotoUri = favourite?.photoUri;
  const isFavourited = Boolean(favourite);

  useEffect(() => {
    if (!isFavourited) {
      setNoteDraft('');
      setIsEditingNote(false);
      setNoteError(null);
      setPermissionBanner(null);
      return;
    }
    if (!isEditingNote) {
      setNoteDraft(savedNote);
    }
  }, [isFavourited, isEditingNote, savedNote]);

  useEffect(() => {
    setPhotoLoadError(false);
  }, [savedPhotoUri]);

  if (!favourite) {
    return (
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.lg,
            padding: theme.spacing.md,
          },
        ]}
      >
        <View style={styles.sectionHeader}>
          <AppIcon
            name="bookmark"
            size={20}
            color={theme.colors.primary}
            style={styles.sectionIcon}
          />
          <Text
            style={[theme.typography.h3, { color: theme.colors.textPrimary }]}
          >
            Personal Notes & Photo
          </Text>
        </View>
        <Text
          style={[
            theme.typography.body,
            styles.lockedMessage,
            { color: theme.colors.textSecondary },
          ]}
        >
          Save this book to your Favourites to attach a personal reading note and a
          photo from your camera or gallery.
        </Text>
        <AppButton
          label="Save to Favourites to Unlock"
          icon="heart"
          variant="secondary"
          fullWidth
          onPress={onAddToFavourites}
        />
      </View>
    );
  }

  const handleSaveNote = () => {
    const cleaned = noteDraft.trim();
    if (cleaned.length === 0) {
      setNoteError('Please enter a short note before saving.');
      return;
    }
    setNoteError(null);
    dispatch(setBookNote({ workId, note: cleaned }));
    setIsEditingNote(false);
  };

  const handleRemoveNote = () => {
    Alert.alert(
      'Remove personal note?',
      'This will permanently delete your note for this book.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            dispatch(removeBookNote(workId));
            setNoteDraft('');
            setIsEditingNote(false);
          },
        },
      ],
    );
  };

  const handlePickerResponse = async (
    source: MediaSourceType,
    response: ImagePickerResponse,
  ) => {
    if (response.didCancel) {
      return;
    }

    if (response.errorCode) {
      if (response.errorCode === 'camera_unavailable') {
        setPermissionBanner({
          source,
          decision: 'unavailable',
          message: getPermissionMessage(source, 'unavailable'),
        });
        return;
      }
      if (response.errorCode === 'permission') {
        setPermissionBanner({
          source,
          decision: 'blocked',
          message: getPermissionMessage(source, 'blocked'),
        });
        return;
      }
      Alert.alert(
        'Photo could not be selected',
        response.errorMessage ?? 'Please try again.',
      );
      return;
    }

    const pickedUri = response.assets?.[0]?.uri;
    if (!pickedUri) {
      return;
    }

    setIsSavingPhoto(true);
    try {
      const previousUri = favourite.photoUri;
      const persistentUri = await photoFileStorage.saveBookPhoto(
        workId,
        pickedUri,
      );
      dispatch(setBookPhoto({ workId, photoUri: persistentUri }));
      if (previousUri && previousUri !== persistentUri) {
        await photoFileStorage.deleteBookPhoto(previousUri);
      }
    } catch {
      Alert.alert(
        'Could not save photo',
        'An error occurred while storing your photo locally. Please try again.',
      );
    } finally {
      setIsSavingPhoto(false);
    }
  };

  const handleSelectPhotoSource = async (source: MediaSourceType) => {
    setPermissionBanner(null);

    const permissionResult = await mediaPermissions.ensurePermission(source);
    if (permissionResult.decision !== 'allowed') {
      setPermissionBanner(permissionResult);
      return;
    }

    const pickerOptions = {
      mediaType: 'photo' as const,
      quality: 0.8 as const,
      maxWidth: 1600,
      maxHeight: 1600,
      selectionLimit: 1,
    };

    const response =
      source === 'camera'
        ? await launchCamera(pickerOptions)
        : await launchImageLibrary(pickerOptions);

    await handlePickerResponse(source, response);
  };

  const handleRemovePhoto = () => {
    Alert.alert(
      'Remove attached photo?',
      'This will remove the saved photo from this book.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            const existingUri = favourite.photoUri;
            dispatch(removeBookPhoto(workId));
            await photoFileStorage.deleteBookPhoto(existingUri);
          },
        },
      ],
    );
  };

  return (
    <View
      style={[
        styles.sectionCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.md,
        },
      ]}
    >
      <View style={styles.sectionHeader}>
        <AppIcon
          name="edit-3"
          size={20}
          color={theme.colors.primary}
          style={styles.sectionIcon}
        />
        <View style={styles.sectionTitleBlock}>
          <Text
            style={[theme.typography.h3, { color: theme.colors.textPrimary }]}
          >
            Personal Notes & Photo
          </Text>
          {favourite.updatedAt ? (
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.textMuted },
              ]}
            >
              Updated {formatDisplayDate(favourite.updatedAt)}
            </Text>
          ) : null}
        </View>
      </View>

      {permissionBanner ? (
        <PermissionBanner
          result={permissionBanner}
          onRetry={() => handleSelectPhotoSource(permissionBanner.source)}
          onOpenSettings={() => {
            mediaPermissions.openAppSettings();
          }}
          onDismiss={() => setPermissionBanner(null)}
        />
      ) : null}

      {/* --- PERSONAL NOTE SUBSECTION --- */}
      <View
        style={[
          styles.subSection,
          { borderBottomColor: theme.colors.border },
        ]}
      >
        <View style={styles.subHeader}>
          <AppIcon
            name="file-text"
            size={16}
            color={theme.colors.primary}
            style={styles.subIcon}
          />
          <Text
            style={[
              theme.typography.subtitle,
              { color: theme.colors.textPrimary },
            ]}
          >
            Reading Note
          </Text>
        </View>

        {isEditingNote ? (
          <View>
            <TextInput
              value={noteDraft}
              onChangeText={text => {
                setNoteDraft(text);
                if (noteError) {
                  setNoteError(null);
                }
              }}
              onFocus={onNoteEditorFocus}
              placeholder="Write a short thought, favourite quote, or reading reminder…"
              placeholderTextColor={theme.colors.textMuted}
              multiline
              maxLength={MAX_PERSONAL_NOTE_LENGTH}
              textAlignVertical="top"
              style={[
                theme.typography.body,
                styles.noteInput,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: noteError
                    ? theme.colors.error
                    : theme.colors.borderFocused,
                  borderRadius: theme.radii.md,
                  color: theme.colors.textPrimary,
                  padding: theme.spacing.sm,
                },
              ]}
            />
            <View style={styles.noteMetaRow}>
              {noteError ? (
                <Text
                  style={[
                    theme.typography.caption,
                    styles.flex,
                    { color: theme.colors.error },
                  ]}
                >
                  {noteError}
                </Text>
              ) : (
                <View style={styles.flex} />
              )}
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.textMuted },
                ]}
              >
                {noteDraft.length}/{MAX_PERSONAL_NOTE_LENGTH}
              </Text>
            </View>
            <View style={styles.inlineButtons}>
              <AppButton
                label="Save Note"
                icon="check"
                onPress={handleSaveNote}
                style={styles.flexButton}
              />
              <AppButton
                label="Cancel"
                variant="outline"
                onPress={() => {
                  setNoteDraft(favourite.note ?? '');
                  setNoteError(null);
                  setIsEditingNote(false);
                }}
                style={styles.flexButton}
              />
            </View>
          </View>
        ) : favourite.note ? (
          <View>
            <View
              style={[
                styles.noteDisplayBox,
                {
                  backgroundColor: theme.colors.surfaceSubtle,
                  borderRadius: theme.radii.md,
                  padding: theme.spacing.sm,
                },
              ]}
            >
              <Text
                style={[
                  theme.typography.body,
                  { color: theme.colors.textPrimary },
                ]}
              >
                {favourite.note}
              </Text>
            </View>
            <View style={styles.inlineButtons}>
              <AppButton
                label="Edit Note"
                icon="edit-2"
                variant="secondary"
                onPress={() => {
                  setNoteDraft(favourite.note ?? '');
                  setIsEditingNote(true);
                }}
                style={styles.flexButton}
              />
              <AppButton
                label="Remove"
                icon="trash-2"
                variant="danger"
                onPress={handleRemoveNote}
                style={styles.flexButton}
              />
            </View>
          </View>
        ) : (
          <View>
            <Text
              style={[
                theme.typography.caption,
                styles.emptyHint,
                { color: theme.colors.textSecondary },
              ]}
            >
              No personal note attached yet.
            </Text>
            <AppButton
              label="Add Note"
              icon="plus"
              variant="secondary"
              fullWidth
              onPress={() => setIsEditingNote(true)}
            />
          </View>
        )}
      </View>

      {/* --- PERSONAL PHOTO SUBSECTION --- */}
      <View style={styles.photoSection}>
        <View style={styles.subHeader}>
          <AppIcon
            name="image"
            size={16}
            color={theme.colors.accent}
            style={styles.subIcon}
          />
          <Text
            style={[
              theme.typography.subtitle,
              { color: theme.colors.textPrimary },
            ]}
          >
            Personal Photo
          </Text>
        </View>

        {favourite.photoUri ? (
          <View>
            {photoLoadError ? (
              <View
                style={[
                  styles.photoFallback,
                  {
                    borderRadius: theme.radii.md,
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.surfaceSubtle,
                  },
                ]}
              >
                <AppIcon
                  name="image"
                  size={28}
                  color={theme.colors.textMuted}
                  style={styles.photoFallbackIcon}
                />
                <Text
                  style={[
                    theme.typography.caption,
                    styles.photoFallbackText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Saved photo file could not be loaded. Tap Replace Photo to attach a new one.
                </Text>
              </View>
            ) : (
              <Pressable
                onPress={() => setPhotoPreviewVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="View full size attached photo"
                style={[
                  styles.photoContainer,
                  {
                    borderRadius: theme.radii.md,
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.surfaceSubtle,
                  },
                ]}
              >
                <Image
                  source={{ uri: favourite.photoUri }}
                  style={styles.photoPreview}
                  resizeMode="cover"
                  onError={() => setPhotoLoadError(true)}
                />
                <View
                  style={[
                    styles.zoomBadge,
                    {
                      backgroundColor: theme.colors.overlay,
                      borderRadius: theme.radii.full,
                    },
                  ]}
                >
                  <AppIcon name="maximize-2" size={14} color="#FFFFFF" />
                </View>
              </Pressable>
            )}

            <View style={styles.inlineButtons}>
              <AppButton
                label="Replace Photo"
                icon="camera"
                variant="secondary"
                loading={isSavingPhoto}
                onPress={() => setSourceSheetVisible(true)}
                style={styles.flexButton}
              />
              <AppButton
                label="Remove"
                icon="trash-2"
                variant="danger"
                disabled={isSavingPhoto}
                onPress={handleRemovePhoto}
                style={styles.flexButton}
              />
            </View>
          </View>
        ) : (
          <View>
            <Text
              style={[
                theme.typography.caption,
                styles.emptyHint,
                { color: theme.colors.textSecondary },
              ]}
            >
              Attach a photo of your book copy, bookmark, or highlighted page.
            </Text>
            <AppButton
              label="Attach Photo (Camera or Gallery)"
              icon="camera"
              variant="secondary"
              loading={isSavingPhoto}
              fullWidth
              onPress={() => setSourceSheetVisible(true)}
            />
          </View>
        )}
      </View>

      <PhotoSourceSheet
        visible={sourceSheetVisible}
        onClose={() => setSourceSheetVisible(false)}
        onSelectSource={handleSelectPhotoSource}
      />

      <Modal
        visible={photoPreviewVisible && Boolean(favourite.photoUri)}
        transparent
        animationType="fade"
        onRequestClose={() => setPhotoPreviewVisible(false)}
      >
        <View
          style={[
            styles.fullPhotoBackdrop,
            {
              backgroundColor: theme.colors.overlay,
              paddingTop: Math.max(insets.top + 16, 20),
              paddingBottom: Math.max(insets.bottom + 16, 20),
            },
          ]}
        >
          <Pressable
            onPress={() => setPhotoPreviewVisible(false)}
            accessibilityRole="button"
            accessibilityLabel="Close full photo preview"
            style={[
              styles.fullPhotoClose,
              {
                top: Math.max(insets.top + 12, 20),
                minWidth: theme.minTouchTarget,
                minHeight: theme.minTouchTarget,
                borderRadius: theme.radii.full,
                backgroundColor: theme.colors.surface,
              },
            ]}
          >
            <AppIcon name="x" size={22} color={theme.colors.textPrimary} />
          </Pressable>
          {favourite.photoUri ? (
            <Image
              source={{ uri: favourite.photoUri }}
              style={styles.fullPhotoImage}
              resizeMode="contain"
            />
          ) : null}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  sectionCard: {
    borderWidth: 1,
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIcon: {
    marginRight: 10,
  },
  sectionTitleBlock: {
    flex: 1,
  },
  lockedMessage: {
    marginBottom: 14,
  },
  subSection: {
    borderBottomWidth: 1,
    paddingBottom: 16,
    marginBottom: 16,
  },
  photoSection: {
    paddingBottom: 4,
  },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  subIcon: {
    marginRight: 8,
  },
  noteInput: {
    borderWidth: 1.5,
    minHeight: 96,
  },
  noteMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 10,
  },
  flex: {
    flex: 1,
  },
  noteDisplayBox: {
    marginBottom: 12,
  },
  emptyHint: {
    marginBottom: 10,
  },
  inlineButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  flexButton: {
    flexGrow: 1,
    minWidth: 130,
  },
  photoContainer: {
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
    position: 'relative',
  },
  photoPreview: {
    width: '100%',
    height: 210,
  },
  photoFallback: {
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  photoFallbackIcon: {
    marginBottom: 8,
  },
  photoFallbackText: {
    textAlign: 'center',
  },
  zoomBadge: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullPhotoBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  fullPhotoClose: {
    position: 'absolute',
    right: 20,
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullPhotoImage: {
    width: '100%',
    height: '78%',
  },
});

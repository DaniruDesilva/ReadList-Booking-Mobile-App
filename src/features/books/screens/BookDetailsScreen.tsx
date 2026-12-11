import React, { useRef, type ComponentRef } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
} from '../../../navigation/types';
import { photoFileStorage } from '../../../services/photoFileStorage';
import { AppButton } from '../../../shared/components/AppButton';
import { AppIcon } from '../../../shared/components/AppIcon';
import { BookCoverImage } from '../../../shared/components/BookCoverImage';
import { ErrorView, LoadingView } from '../../../shared/components/StateView';
import { formatAuthors } from '../../../shared/utils/formatters';
import { useTheme } from '../../../theme/ThemeContext';
import { PersonalNotePhotoSection } from '../../favourites/components/PersonalNotePhotoSection';
import {
  addFavourite,
  removeFavourite,
} from '../../favourites/slice/favouritesSlice';
import { useGetBookDetailsQuery } from '../api/openLibraryApi';

type Props =
  | NativeStackScreenProps<HomeStackParamList, 'BookDetails'>
  | NativeStackScreenProps<FavouritesStackParamList, 'BookDetails'>;

export const BookDetailsScreen: React.FC<Props> = ({ route }) => {
  const { workId } = route.params;
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const dispatch = useAppDispatch();
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const {
    data: book,
    isLoading,
    isError,
    refetch,
  } = useGetBookDetailsQuery(workId);

  const savedFavourite = useAppSelector(state =>
    state.favourites.items.find(item => item.workId === workId),
  );
  const isFavourite = Boolean(savedFavourite);

  const parsePublishYear = (dateStr: string | null): number | null => {
    if (!dateStr) {
      return null;
    }
    const match = dateStr.match(/\b(1\d{3}|20\d{2})\b/);
    return match ? parseInt(match[1], 10) : null;
  };

  const handleAddFavourite = () => {
    if (!book) {
      return;
    }
    dispatch(
      addFavourite({
        workId: book.workId,
        title: book.title,
        primaryAuthor: book.primaryAuthor,
        coverId: book.coverId,
        firstPublishYear: parsePublishYear(book.firstPublishDate),
      }),
    );
  };

  const handleToggleFavourite = () => {
    if (!isFavourite) {
      handleAddFavourite();
      return;
    }

    const hasAttachments = Boolean(
      savedFavourite?.note || savedFavourite?.photoUri,
    );

    if (hasAttachments) {
      Alert.alert(
        'Remove from Favourites?',
        'Removing this book from Favourites will also delete its attached personal note and photo.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: async () => {
              await photoFileStorage.deleteBookPhoto(savedFavourite?.photoUri);
              dispatch(removeFavourite(workId));
            },
          },
        ],
      );
      return;
    }

    dispatch(removeFavourite(workId));
  };

  const isWide = width >= 680;
  const isCompact = width < 360;
  const coverWidth = isCompact ? 116 : 144;
  const coverHeight = isCompact ? 172 : 212;
  const pagePadding = isCompact ? theme.spacing.sm : theme.spacing.md;

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
    >
      {isLoading ? (
        <LoadingView message="Loading book details…" />
      ) : isError || !book ? (
        <ErrorView
          title="Could not load book details"
          message="Unable to fetch this book from Open Library. Check your connection and try again."
          onRetry={refetch}
        />
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={[
              styles.scrollContent,
              { padding: pagePadding },
            ]}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.contentWrapper}>
              <View
                style={[
                  styles.heroCard,
                  isWide && styles.heroCardWide,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radii.lg,
                    padding: pagePadding,
                  },
                ]}
              >
                <View style={isWide ? styles.coverLeft : styles.coverCenter}>
                  <BookCoverImage
                    uri={book.coverUrl}
                    width={coverWidth}
                    height={coverHeight}
                    borderRadius={theme.radii.md}
                  />
                </View>

                <View style={styles.heroInfo}>
                  <Text
                    style={[
                      theme.typography.h2,
                      !isWide && styles.centerText,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    {book.title}
                  </Text>

                  <Text
                    style={[
                      theme.typography.subtitle,
                      styles.authorText,
                      !isWide && styles.centerText,
                      { color: theme.colors.primary },
                    ]}
                  >
                    {formatAuthors(book.authors)}
                  </Text>

                  <View
                    style={[
                      styles.metaBadges,
                      !isWide && styles.centerMetaBadges,
                    ]}
                  >
                    {book.firstPublishDate ? (
                      <View
                        style={[
                          styles.metaPill,
                          {
                            backgroundColor: theme.colors.surfaceSubtle,
                            borderRadius: theme.radii.full,
                          },
                        ]}
                      >
                        <AppIcon
                          name="calendar"
                          size={14}
                          color={theme.colors.textSecondary}
                          style={styles.metaPillIcon}
                        />
                        <Text
                          style={[
                            theme.typography.caption,
                            { color: theme.colors.textSecondary },
                          ]}
                        >
                          {book.firstPublishDate}
                        </Text>
                      </View>
                    ) : null}

                    {book.averageRating !== null ? (
                      <View
                        style={[
                          styles.metaPill,
                          {
                            backgroundColor: theme.colors.accentSoft,
                            borderRadius: theme.radii.full,
                          },
                        ]}
                      >
                        <AppIcon
                          name="star"
                          size={14}
                          color={theme.colors.accent}
                          style={styles.metaPillIcon}
                        />
                        <Text
                          style={[
                            theme.typography.captionMedium,
                            { color: theme.colors.accent },
                          ]}
                        >
                          {book.averageRating.toFixed(1)} ({book.ratingsCount})
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <AppButton
                    label={
                      isFavourite ? 'Saved in Favourites' : 'Add to Favourites'
                    }
                    icon="heart"
                    variant={isFavourite ? 'danger' : 'primary'}
                    fullWidth
                    onPress={handleToggleFavourite}
                    style={styles.favToggleButton}
                  />
                </View>
              </View>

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
                    name="align-left"
                    size={18}
                    color={theme.colors.primary}
                    style={styles.sectionIcon}
                  />
                  <Text
                    style={[
                      theme.typography.h3,
                      { color: theme.colors.textPrimary },
                    ]}
                  >
                    About this Book
                  </Text>
                </View>
                <Text
                  style={[
                    theme.typography.body,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {book.description}
                </Text>

                {book.subjects.length > 0 ? (
                  <View style={styles.subjectsWrap}>
                    {book.subjects.map(subject => (
                      <View
                        key={subject}
                        style={[
                          styles.subjectTag,
                          {
                            backgroundColor: theme.colors.surfaceSubtle,
                            borderRadius: theme.radii.full,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            theme.typography.caption,
                            { color: theme.colors.textSecondary },
                          ]}
                        >
                          {subject}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>

              {/* Twist Feature: Personal Notes & Photos */}
              <PersonalNotePhotoSection
                workId={workId}
                onAddToFavourites={handleAddFavourite}
                onNoteEditorFocus={() => {
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 150);
                }}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  contentWrapper: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  heroCard: {
    borderWidth: 1,
  },
  heroCardWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  coverCenter: {
    alignItems: 'center',
    marginBottom: 16,
  },
  coverLeft: {
    marginRight: 20,
  },
  heroInfo: {
    flex: 1,
  },
  centerText: {
    textAlign: 'center',
  },
  authorText: {
    marginTop: 6,
  },
  metaBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  centerMetaBadges: {
    justifyContent: 'center',
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  metaPillIcon: {
    marginRight: 6,
  },
  favToggleButton: {
    marginTop: 16,
  },
  sectionCard: {
    borderWidth: 1,
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionIcon: {
    marginRight: 8,
  },
  subjectsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  subjectTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
});

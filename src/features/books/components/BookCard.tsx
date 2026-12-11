import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { AppIcon } from '../../../shared/components/AppIcon';
import { BookCoverImage } from '../../../shared/components/BookCoverImage';
import { useTheme } from '../../../theme/ThemeContext';
import type { BookSummary } from '../types/book.types';

interface BookCardProps {
  book: BookSummary;
  isFavourite: boolean;
  onPress: (workId: string) => void;
  onToggleFavourite: (book: BookSummary) => void;
  hasNote?: boolean;
  hasPhoto?: boolean;
  isGridItem?: boolean;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  isFavourite,
  onPress,
  onToggleFavourite,
  hasNote = false,
  hasPhoto = false,
  isGridItem = false,
}) => {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const isCompact = width < 360;
  const coverWidth = isCompact ? 64 : 76;
  const coverHeight = isCompact ? 96 : 112;

  const subtitleParts: string[] = [];
  if (book.firstPublishYear) {
    subtitleParts.push(`First published ${book.firstPublishYear}`);
  }
  if (book.editionCount > 0) {
    subtitleParts.push(`${book.editionCount} editions`);
  }
  const metaLine = subtitleParts.join(' · ');

  return (
    <Pressable
      onPress={() => onPress(book.workId)}
      accessibilityRole="button"
      accessibilityLabel={`Open details for ${book.title}`}
      style={({ pressed }) => [
        styles.card,
        isGridItem && styles.gridCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.sm,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <BookCoverImage uri={book.coverUrl} width={coverWidth} height={coverHeight} />

      <View style={[styles.body, { marginLeft: theme.spacing.sm }]}>
        <View style={styles.headerRow}>
          <Text
            style={[
              theme.typography.subtitle,
              styles.title,
              { color: theme.colors.textPrimary },
            ]}
            numberOfLines={2}
          >
            {book.title}
          </Text>

          <Pressable
            onPress={() => onToggleFavourite(book)}
            accessibilityRole="button"
            accessibilityLabel={
              isFavourite
                ? `Remove ${book.title} from favourites`
                : `Add ${book.title} to favourites`
            }
            accessibilityState={{ selected: isFavourite }}
            style={({ pressed }) => [
              styles.favButton,
              {
                minWidth: theme.minTouchTarget,
                minHeight: theme.minTouchTarget,
                borderRadius: theme.radii.full,
                backgroundColor: isFavourite
                  ? theme.colors.favouriteSoft
                  : theme.colors.surfaceSubtle,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <AppIcon
              name="heart"
              size={20}
              color={
                isFavourite ? theme.colors.favourite : theme.colors.textMuted
              }
            />
          </Pressable>
        </View>

        <Text
          style={[
            theme.typography.captionMedium,
            { color: theme.colors.primary },
          ]}
          numberOfLines={1}
        >
          {book.primaryAuthor}
        </Text>

        {metaLine ? (
          <Text
            style={[
              theme.typography.caption,
              styles.metaText,
              { color: theme.colors.textSecondary },
            ]}
            numberOfLines={1}
          >
            {metaLine}
          </Text>
        ) : null}

        {book.subjects.length > 0 ? (
          <View style={styles.tagsRow}>
            {book.subjects.slice(0, 2).map(tag => (
              <View
                key={tag}
                style={[
                  styles.tag,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderRadius: theme.radii.xs,
                  },
                ]}
              >
                <Text
                  style={[
                    theme.typography.label,
                    { color: theme.colors.textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  {tag}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {hasNote || hasPhoto ? (
          <View style={styles.attachmentRow}>
            {hasNote ? (
              <View
                style={[
                  styles.attachmentPill,
                  {
                    backgroundColor: theme.colors.primarySoft,
                    borderRadius: theme.radii.xs,
                  },
                ]}
              >
                <AppIcon
                  name="file-text"
                  size={12}
                  color={theme.colors.primary}
                  style={styles.attachmentIcon}
                />
                <Text
                  style={[
                    theme.typography.label,
                    { color: theme.colors.primary },
                  ]}
                >
                  Note
                </Text>
              </View>
            ) : null}
            {hasPhoto ? (
              <View
                style={[
                  styles.attachmentPill,
                  {
                    backgroundColor: theme.colors.accentSoft,
                    borderRadius: theme.radii.xs,
                  },
                ]}
              >
                <AppIcon
                  name="image"
                  size={12}
                  color={theme.colors.accent}
                  style={styles.attachmentIcon}
                />
                <Text
                  style={[
                    theme.typography.label,
                    { color: theme.colors.accent },
                  ]}
                >
                  Photo
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    marginBottom: 12,
  },
  gridCard: {
    flex: 1,
    marginHorizontal: 6,
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    paddingRight: 8,
  },
  favButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -6,
    marginRight: -6,
  },
  metaText: {
    marginTop: 4,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    maxWidth: '100%',
  },
  attachmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  attachmentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  attachmentIcon: {
    marginRight: 4,
  },
});

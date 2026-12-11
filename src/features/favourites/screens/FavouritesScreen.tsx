import React, { useCallback } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import type { FavouritesStackParamList } from '../../../navigation/types';
import { photoFileStorage } from '../../../services/photoFileStorage';
import { ScreenHeader } from '../../../shared/components/ScreenHeader';
import { EmptyView } from '../../../shared/components/StateView';
import { useTheme } from '../../../theme/ThemeContext';
import { BookCard } from '../../books/components/BookCard';
import type { BookSummary } from '../../books/types/book.types';
import { buildCoverUrl } from '../../books/utils/openLibraryNormalizer';
import { removeFavourite } from '../slice/favouritesSlice';
import type { FavouriteItem } from '../types/favourite.types';

type Props = NativeStackScreenProps<FavouritesStackParamList, 'FavouritesList'>;

export const FavouritesScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(state => state.favourites.items);

  const numColumns = width >= 720 ? 2 : 1;

  const handleOpenDetails = useCallback(
    (workId: string) => {
      navigation.navigate('BookDetails', { workId });
    },
    [navigation],
  );

  const handleRemoveFavourite = useCallback(
    (item: FavouriteItem) => {
      const hasAttachments = Boolean(item.note || item.photoUri);
      if (hasAttachments) {
        Alert.alert(
          'Remove from Favourites?',
          'This book has a personal note or photo attached. Removing it will also delete those attachments.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Remove',
              style: 'destructive',
              onPress: async () => {
                await photoFileStorage.deleteBookPhoto(item.photoUri);
                dispatch(removeFavourite(item.workId));
              },
            },
          ],
        );
        return;
      }
      dispatch(removeFavourite(item.workId));
    },
    [dispatch],
  );

  const renderItem = useCallback(
    ({ item }: { item: FavouriteItem }) => {
      const summary: BookSummary = {
        workId: item.workId,
        title: item.title,
        authors: [item.primaryAuthor],
        primaryAuthor: item.primaryAuthor,
        coverId: item.coverId,
        coverUrl: buildCoverUrl(item.coverId, 'M'),
        firstPublishYear: item.firstPublishYear,
        subjects: [],
        editionCount: 0,
      };

      return (
        <BookCard
          book={summary}
          isFavourite
          hasNote={Boolean(item.note)}
          hasPhoto={Boolean(item.photoUri)}
          isGridItem={numColumns > 1}
          onPress={handleOpenDetails}
          onToggleFavourite={() => handleRemoveFavourite(item)}
        />
      );
    },
    [handleOpenDetails, handleRemoveFavourite, numColumns],
  );

  const subtitle =
    favourites.length === 1
      ? '1 saved book'
      : `${favourites.length} saved books`;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.colors.surface }]}
    >
      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ScreenHeader title="Favourites" subtitle={subtitle} />

        {favourites.length === 0 ? (
          <EmptyView
            icon="heart"
            title="No favourites yet"
            message="Tap the heart icon on any book in Discover to build your personal reading list and attach notes & photos."
          />
        ) : (
          <FlatList
            key={`fav-columns-${numColumns}`}
            data={favourites}
            numColumns={numColumns}
            keyExtractor={item => item.workId}
            renderItem={renderItem}
            contentContainerStyle={[
              styles.listContent,
              {
                paddingHorizontal:
                  numColumns > 1 ? theme.spacing.sm : theme.spacing.md,
                paddingTop: theme.spacing.md,
                paddingBottom: theme.spacing.xxl,
              },
            ]}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
  },
});

import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import type { HomeStackParamList } from '../../../navigation/types';
import { ScreenHeader } from '../../../shared/components/ScreenHeader';
import {
  EmptyView,
  ErrorView,
  LoadingView,
} from '../../../shared/components/StateView';
import { useTheme } from '../../../theme/ThemeContext';
import { toggleFavourite } from '../../favourites/slice/favouritesSlice';
import { photoFileStorage } from '../../../services/photoFileStorage';
import { useGetBooksBySubjectQuery } from '../api/openLibraryApi';
import { BookCard } from '../components/BookCard';
import { CategoryFilterBar } from '../components/CategoryFilterBar';
import type { BookSubjectKey, BookSummary } from '../types/book.types';

type Props = NativeStackScreenProps<HomeStackParamList, 'HomeList'>;

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const favourites = useAppSelector(state => state.favourites.items);

  const [selectedSubject, setSelectedSubject] =
    useState<BookSubjectKey>('fiction');

  const { data, isLoading, isFetching, isError, refetch } =
    useGetBooksBySubjectQuery(selectedSubject);

  const favouritesMap = useMemo(() => {
    const map = new Map<string, (typeof favourites)[number]>();
    for (const item of favourites) {
      map.set(item.workId, item);
    }
    return map;
  }, [favourites]);

  const numColumns = width >= 720 ? 2 : 1;

  const handleOpenDetails = useCallback(
    (workId: string) => {
      // Pass ONLY the workId — Details screen fetches its own data.
      navigation.navigate('BookDetails', { workId });
    },
    [navigation],
  );

  const handleToggleFavourite = useCallback(
    (book: BookSummary) => {
      const existing = favouritesMap.get(book.workId);
      const hasAttachments = Boolean(existing?.note || existing?.photoUri);

      const performToggle = async () => {
        if (existing?.photoUri) {
          await photoFileStorage.deleteBookPhoto(existing.photoUri);
        }
        dispatch(
          toggleFavourite({
            workId: book.workId,
            title: book.title,
            primaryAuthor: book.primaryAuthor,
            coverId: book.coverId,
            firstPublishYear: book.firstPublishYear,
          }),
        );
      };

      if (existing && hasAttachments) {
        Alert.alert(
          'Remove from Favourites?',
          'This book has a personal note or photo attached. Removing it will also delete those attachments.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Remove',
              style: 'destructive',
              onPress: () => {
                performToggle();
              },
            },
          ],
        );
        return;
      }

      performToggle();
    },
    [dispatch, favouritesMap],
  );

  const renderItem = useCallback(
    ({ item }: { item: BookSummary }) => {
      const saved = favouritesMap.get(item.workId);
      return (
        <BookCard
          book={item}
          isFavourite={Boolean(saved)}
          hasNote={Boolean(saved?.note)}
          hasPhoto={Boolean(saved?.photoUri)}
          isGridItem={numColumns > 1}
          onPress={handleOpenDetails}
          onToggleFavourite={handleToggleFavourite}
        />
      );
    },
    [favouritesMap, handleOpenDetails, handleToggleFavourite, numColumns],
  );

  const greetingSubtitle = user?.firstName
    ? `Welcome back, ${user.firstName} ${user.lastName}`.trim()
    : 'Explore Open Library';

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
        <ScreenHeader title="ReadList" subtitle={greetingSubtitle} />

        <CategoryFilterBar
          selected={selectedSubject}
          onSelect={setSelectedSubject}
        />

        {isLoading ? (
          <LoadingView message="Fetching books from Open Library…" />
        ) : isError ? (
          <ErrorView
            title="Could not load books"
            message="Open Library didn't respond. Check your internet connection and tap retry."
            onRetry={refetch}
          />
        ) : !data || data.length === 0 ? (
          <EmptyView
            icon="book"
            title="No books found"
            message="There are no books available in this category right now. Try selecting another genre."
            actionLabel="Retry"
            onAction={refetch}
          />
        ) : (
          <FlatList
            key={`columns-${numColumns}`}
            data={data}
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
            refreshControl={
              <RefreshControl
                refreshing={isFetching && !isLoading}
                onRefresh={() => {
                  refetch();
                }}
                tintColor={theme.colors.primary}
                colors={[theme.colors.primary]}
              />
            }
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

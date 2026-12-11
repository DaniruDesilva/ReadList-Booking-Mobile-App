import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppSelector } from '../app/hooks';
import { BookDetailsScreen } from '../features/books/screens/BookDetailsScreen';
import { HomeScreen } from '../features/books/screens/HomeScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { AppIcon } from '../shared/components/AppIcon';
import { useTheme } from '../theme/ThemeContext';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
  MainTabParamList,
} from './types';

const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const FavouritesStack = createNativeStackNavigator<FavouritesStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const HomeStackNavigator: React.FC = () => {
  const { theme } = useTheme();
  return (
    <HomeStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: { fontWeight: '600' },
        headerShadowVisible: false,
      }}
    >
      <HomeStack.Screen
        name="HomeList"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name="BookDetails"
        component={BookDetailsScreen}
        options={{ title: 'Book Details' }}
      />
    </HomeStack.Navigator>
  );
};

const FavouritesStackNavigator: React.FC = () => {
  const { theme } = useTheme();
  return (
    <FavouritesStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: { fontWeight: '600' },
        headerShadowVisible: false,
      }}
    >
      <FavouritesStack.Screen
        name="FavouritesList"
        component={FavouritesScreen}
        options={{ headerShown: false }}
      />
      <FavouritesStack.Screen
        name="BookDetails"
        component={BookDetailsScreen}
        options={{ title: 'Book Details' }}
      />
    </FavouritesStack.Navigator>
  );
};

const renderHomeTabIcon = ({
  color,
  size,
}: {
  color: string;
  size: number;
}) => <AppIcon name="book-open" color={color} size={size} />;

const renderFavouritesTabIcon = ({
  color,
  size,
}: {
  color: string;
  size: number;
}) => <AppIcon name="heart" color={color} size={size} />;

export const MainTabNavigator: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const favouritesCount = useAppSelector(state => state.favourites.items.length);

  const bottomPadding = Math.max(insets.bottom, 8);
  const tabBarHeight = 58 + bottomPadding;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBarBackground,
          borderTopColor: theme.colors.border,
          height: tabBarHeight,
          paddingBottom: bottomPadding,
          paddingTop: 6,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
        tabBarItemStyle: {
          minHeight: theme.minTouchTarget,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          title: 'Home',
          tabBarIcon: renderHomeTabIcon,
        }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStackNavigator}
        options={{
          title: 'Favourites',
          tabBarIcon: renderFavouritesTabIcon,
          tabBarBadge: favouritesCount > 0 ? favouritesCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.favourite,
            color: '#FFFFFF',
          },
        }}
      />
    </Tab.Navigator>
  );
};

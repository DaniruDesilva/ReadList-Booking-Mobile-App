import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: { registeredUsername?: string } | undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  HomeList: undefined;
  BookDetails: { workId: string };
};

export type FavouritesStackParamList = {
  FavouritesList: undefined;
  BookDetails: { workId: string };
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
};

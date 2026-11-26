import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  MAX_PERSONAL_NOTE_LENGTH,
  type FavouriteBookPayload,
  type FavouriteItem,
} from '../types/favourite.types';

export interface FavouritesState {
  items: FavouriteItem[];
  hydrated: boolean;
}

const initialState: FavouritesState = {
  items: [],
  hydrated: false,
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    hydrateFavourites(state, action: PayloadAction<FavouriteItem[]>) {
      state.items = action.payload;
      state.hydrated = true;
    },
    addFavourite(state, action: PayloadAction<FavouriteBookPayload>) {
      const exists = state.items.some(item => item.workId === action.payload.workId);
      if (!exists) {
        state.items.unshift({
          ...action.payload,
          addedAt: new Date().toISOString(),
        });
      }
    },
    removeFavourite(state, action: PayloadAction<string>) {
      state.items = state.items.filter(item => item.workId !== action.payload);
    },
    toggleFavourite(state, action: PayloadAction<FavouriteBookPayload>) {
      const index = state.items.findIndex(
        item => item.workId === action.payload.workId,
      );
      if (index >= 0) {
        state.items.splice(index, 1);
      } else {
        state.items.unshift({
          ...action.payload,
          addedAt: new Date().toISOString(),
        });
      }
    },
    setBookNote(
      state,
      action: PayloadAction<{ workId: string; note: string }>,
    ) {
      const target = state.items.find(item => item.workId === action.payload.workId);
      if (!target) {
        return;
      }
      const trimmed = action.payload.note.trim().slice(0, MAX_PERSONAL_NOTE_LENGTH);
      if (trimmed.length === 0) {
        delete target.note;
      } else {
        target.note = trimmed;
      }
      target.updatedAt = new Date().toISOString();
    },
    removeBookNote(state, action: PayloadAction<string>) {
      const target = state.items.find(item => item.workId === action.payload);
      if (!target) {
        return;
      }
      delete target.note;
      target.updatedAt = new Date().toISOString();
    },
    setBookPhoto(
      state,
      action: PayloadAction<{ workId: string; photoUri: string }>,
    ) {
      const target = state.items.find(item => item.workId === action.payload.workId);
      if (!target) {
        return;
      }
      target.photoUri = action.payload.photoUri;
      target.updatedAt = new Date().toISOString();
    },
    removeBookPhoto(state, action: PayloadAction<string>) {
      const target = state.items.find(item => item.workId === action.payload);
      if (!target) {
        return;
      }
      delete target.photoUri;
      target.updatedAt = new Date().toISOString();
    },
  },
});

export const {
  hydrateFavourites,
  addFavourite,
  removeFavourite,
  toggleFavourite,
  setBookNote,
  removeBookNote,
  setBookPhoto,
  removeBookPhoto,
} = favouritesSlice.actions;

export default favouritesSlice.reducer;

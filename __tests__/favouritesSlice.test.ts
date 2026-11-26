import favouritesReducer, {
  addFavourite,
  hydrateFavourites,
  removeBookNote,
  removeBookPhoto,
  removeFavourite,
  setBookNote,
  setBookPhoto,
  toggleFavourite,
  type FavouritesState,
} from '../src/features/favourites/slice/favouritesSlice';
import { MAX_PERSONAL_NOTE_LENGTH } from '../src/features/favourites/types/favourite.types';

const sampleBook = {
  workId: 'OL45804W',
  title: 'Fantastic Mr. Fox',
  primaryAuthor: 'Roald Dahl',
  coverId: 8739161,
  firstPublishYear: 1970,
};

const createInitialState = (): FavouritesState => ({
  items: [],
  hydrated: false,
});

describe('favouritesSlice reducer (favourites + personal notes & photos)', () => {
  it('adds and removes a book via toggleFavourite without duplicating entries', () => {
    const afterAdd = favouritesReducer(
      createInitialState(),
      toggleFavourite(sampleBook),
    );
    expect(afterAdd.items).toHaveLength(1);
    expect(afterAdd.items[0].workId).toBe('OL45804W');

    const afterDuplicateAdd = favouritesReducer(
      afterAdd,
      addFavourite(sampleBook),
    );
    expect(afterDuplicateAdd.items).toHaveLength(1);

    const afterToggleOff = favouritesReducer(
      afterDuplicateAdd,
      toggleFavourite(sampleBook),
    );
    expect(afterToggleOff.items).toHaveLength(0);
  });

  it('attaches, edits, truncates to max length, and removes a personal note', () => {
    const withBook = favouritesReducer(
      createInitialState(),
      addFavourite(sampleBook),
    );

    const withNote = favouritesReducer(
      withBook,
      setBookNote({ workId: 'OL45804W', note: '  Loved chapter 4!  ' }),
    );
    expect(withNote.items[0].note).toBe('Loved chapter 4!');
    expect(withNote.items[0].updatedAt).toBeDefined();

    const longText = 'a'.repeat(MAX_PERSONAL_NOTE_LENGTH + 40);
    const withLongNote = favouritesReducer(
      withNote,
      setBookNote({ workId: 'OL45804W', note: longText }),
    );
    expect(withLongNote.items[0].note).toHaveLength(MAX_PERSONAL_NOTE_LENGTH);

    const afterRemoveNote = favouritesReducer(
      withLongNote,
      removeBookNote('OL45804W'),
    );
    expect(afterRemoveNote.items[0].note).toBeUndefined();
  });

  it('attaches, replaces, and removes a personal photo URI on a favourited book', () => {
    const withBook = favouritesReducer(
      createInitialState(),
      addFavourite(sampleBook),
    );

    const withPhoto = favouritesReducer(
      withBook,
      setBookPhoto({
        workId: 'OL45804W',
        photoUri: 'file:///mock/documents/book_photos/OL45804W_1.jpg',
      }),
    );
    expect(withPhoto.items[0].photoUri).toBe(
      'file:///mock/documents/book_photos/OL45804W_1.jpg',
    );

    const withReplacedPhoto = favouritesReducer(
      withPhoto,
      setBookPhoto({
        workId: 'OL45804W',
        photoUri: 'file:///mock/documents/book_photos/OL45804W_2.jpg',
      }),
    );
    expect(withReplacedPhoto.items[0].photoUri).toBe(
      'file:///mock/documents/book_photos/OL45804W_2.jpg',
    );

    const withoutPhoto = favouritesReducer(
      withReplacedPhoto,
      removeBookPhoto('OL45804W'),
    );
    expect(withoutPhoto.items[0].photoUri).toBeUndefined();
  });

  it('hydrates persisted favourites and ignores note/photo updates for unknown IDs', () => {
    const hydrated = favouritesReducer(
      createInitialState(),
      hydrateFavourites([
        {
          ...sampleBook,
          addedAt: '2026-11-26T10:00:00.000Z',
          note: 'Persisted note',
          photoUri: 'file:///mock/documents/book_photos/OL45804W_1.jpg',
        },
      ]),
    );

    expect(hydrated.hydrated).toBe(true);
    expect(hydrated.items[0].note).toBe('Persisted note');

    const unchanged = favouritesReducer(
      hydrated,
      setBookNote({ workId: 'UNKNOWN_ID', note: 'Should not attach' }),
    );
    expect(unchanged.items).toHaveLength(1);
    expect(unchanged.items[0].note).toBe('Persisted note');

    const empty = favouritesReducer(unchanged, removeFavourite('OL45804W'));
    expect(empty.items).toHaveLength(0);
  });
});

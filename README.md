# ReadList — Books & Reading Discovery App

**IN3210 Mobile Applications Development — Assignment 2**  
**Student Index:** `234046H`  
**Assigned Domain (`6`):** Books & Reading (Open Library API)  
**Assigned Twist (`4`):** Personal Notes & Photos (Camera & Gallery with permissions and persistence)  
**Bonus Feature (+5 Marks):** Persisted Dark Mode Toggle  

ReadList is a cross-platform React Native (CLI + TypeScript) discovery app where signed-in users browse books from the Open Library API, inspect full book details, curate a persistent Favourites reading list, and attach personal reading notes and photos (from camera or gallery) to any favourite book.

---

## Features Implemented

- **Authentication & Secure Token Storage (DummyJSON):**
  - Login (`POST /auth/login`) and simulated Registration (`POST /users/add`, redirecting to Login) with `react-hook-form` + `zod` validation and clear inline errors.
  - Access and refresh tokens are stored **exclusively** in the OS Keychain / Android Keystore via `react-native-keychain` (never in AsyncStorage or MMKV).
  - Automatic session restoration on launch (`GET /auth/me`), signed-in user's name displayed in the Home header, and full Keychain + Redux cleanup on Logout.
- **Typed Navigation (React Navigation v7):**
  - Separate `AuthNavigator` (`Login`, `Register`) and `MainTabNavigator` (`HomeTab`, `FavouritesTab`), each containing a typed stack to `BookDetails`.
  - `BookDetails` receives **only `{ workId: string }`** via typed route params—never the full book object—and fetches its own data independently.
- **Open Library Discovery & Details:**
  - Browse curated genres (`Fiction`, `Sci-Fi`, `Fantasy`, `Mystery`, `History`, `Psychology`, `Biography`) via Open Library's Subjects API.
  - Book Details fetches `/works/{workId}.json`, enriches with author records and community ratings in parallel, and normalizes inconsistent Open Library payloads.
  - Dedicated **Loading**, **Error (with Retry)**, and **Empty** states across screens.
- **Favourites Persistence:**
  - Toggle favourites from both the Home list cards and the Book Details screen, view them in the Favourites tab (with live badge count), and persist across restarts via AsyncStorage.
- **Twist Feature — Personal Notes & Photos:**
  - Attach a short text note (up to 500 characters) and a photo (via **Camera** or **Photo Gallery**) to any favourite book.
  - View, edit/replace, and remove both note and photo directly on the Details screen; favourites cards display Note/Photo indicator pills.
  - Selected/captured photos are copied into the app's permanent Documents directory (`book_photos/`) so they reliably persist across app restarts, and old files are cleaned up on replace/removal.
  - Full Camera & Gallery permission handling (`granted`, `limited`, `denied` with retry prompt, `blocked` with **Open Settings** CTA, and `unavailable` fallback).
- **UI/UX, Accessibility & Bonus:**
  - Centralized theme tokens (`src/theme/tokens.ts`) powering Light and **Persisted Dark Mode**.
  - **Feather icons exclusively** via a single `AppIcon` wrapper (`@react-native-vector-icons/feather`).
  - Responsive 1-column (phone) / 2-column (tablet/landscape) layouts via `useWindowDimensions` and `>= 48 dp` touch targets on all interactive controls.

---

## Setup & Running Locally

### Prerequisites
- Node.js `>= 22.11` & npm
- Android Studio with Android SDK (`ANDROID_HOME` configured) and an Android emulator or USB device (for Android)
- Xcode & CocoaPods (macOS only, for iOS)

### Installation

```bash
git clone <your-public-repo-url>
cd ReadList
npm install
```

For iOS (macOS only):
```bash
cd ios && pod install && cd ..
```

### Run the App

```bash
# Start Metro bundler
npm start

# Run on Android emulator / connected device (in a second terminal)
npm run android

# Run on iOS simulator (macOS)
npm run ios
```

### Demo Credentials (DummyJSON)
Use DummyJSON's test account to sign in (also available via the **Use Demo** button on the Login screen):
- **Username:** `emilys`
- **Password:** `emilyspass`

*(Note: DummyJSON simulates `POST /users/add` without persisting newly created accounts server-side, so the Register screen validates and posts to `/users/add`, confirms registration, and redirects back to Login.)*

### Verification Commands

```bash
npm test            # Runs all 5 Jest unit test suites (18 tests)
npm run lint        # Runs ESLint (0 errors)
npx tsc --noEmit    # Strict TypeScript type-checking (0 errors)
```

---

## Screenshots

> Add your emulator/device screenshots under `docs/screenshots/` before final submission.

| Login | Home (Light / Dark) | Book Details |
| :---: | :---: | :---: |
| ![Login](docs/screenshots/login.png) | ![Home](docs/screenshots/home.png) | ![Details](docs/screenshots/details.png) |

| Favourites | Personal Notes & Photos (Twist) | Permission Denied State |
| :---: | :---: | :---: |
| ![Favourites](docs/screenshots/favourites.png) | ![Notes and Photos](docs/screenshots/twist-notes-photo.png) | ![Permissions](docs/screenshots/permission-denied.png) |

---

## Architecture Overview

ReadList uses a **feature-based folder structure** keeping API calls, Redux state, native device services, and UI components strictly decoupled:

```text
src/
├── app/                   # Root App bootstrapper, Redux store, typed hooks
├── navigation/            # Typed ParamLists, AuthNavigator, MainTabNavigator, RootNavigator
├── theme/                 # Centralized design tokens (light/dark), ThemeContext, themeSlice
├── services/              # Decoupled native adapters:
│   ├── secureTokenStorage.ts   # react-native-keychain (Keychain/Keystore ONLY)
│   ├── appStorage.ts           # AsyncStorage for non-sensitive favourites & theme
│   ├── photoFileStorage.ts     # Persistent Documents/book_photos copy & cleanup
│   └── mediaPermissions.ts     # Camera & Gallery permission checks + status mapping
├── shared/                # Reusable UI primitives (AppIcon, AppButton, AppInput, StateView, ScreenHeader)
└── features/
    ├── auth/              # DummyJSON RTK Query API, Zod schemas, authSlice, Login & Register
    ├── books/             # Open Library RTK Query API, data normalizers, Home & BookDetails
    └── favourites/        # favouritesSlice, FavouritesScreen, PersonalNotePhotoSection, PermissionBanner
```

---

## State Management Choice

ReadList uses **Redux Toolkit** paired with **RTK Query** and **`createListenerMiddleware`**:
- **RTK Query** manages all asynchronous server state (`authApi` for DummyJSON and `openLibraryApi` for Open Library). Compared to hand-written thunks or Redux-Saga, RTK Query eliminates repetitive loading/error reducer boilerplate, deduplicates concurrent fetches, and automatically caches book details by `workId`.
- **Redux Slices** (`authSlice`, `favouritesSlice`, `themeSlice`) own client and persisted domain state, while `createAsyncThunk` handles side-effectful Keychain session restoration and logout.
- **`createListenerMiddleware`** watches favourites and theme actions and persists changes to `appStorage` automatically, keeping UI components completely decoupled from persistence details.

---

## Key Decisions

> **Note:** Review and refine these in your own words before submission so they accurately reflect your personal understanding for the grading rubric and demo walkthrough.

1. **RTK Query + Listener Middleware instead of manual thunks everywhere:**  
   Splitting server data (Open Library & DummyJSON via RTK Query) from local persisted domain state (favourites, notes, photos, dark mode via Redux slices + `createListenerMiddleware`) kept every reducer pure and trivial to unit test while avoiding manual cache invalidation and loading flags across screens.

2. **Strict security split between Keychain and AsyncStorage:**  
   Authentication tokens are stored exclusively in `src/services/secureTokenStorage.ts` using `react-native-keychain` (iOS Keychain / Android Keystore), whereas non-sensitive reading list items and theme preferences live in `src/services/appStorage.ts` (`AsyncStorage`). AsyncStorage was chosen over MMKV for non-sensitive persistence to keep native Android/Windows builds lean and free of extra C++/NDK toolchain overhead while keeping sensitive credentials hardware-backed.

3. **Persisting photos into the app's Documents directory instead of saving raw picker URIs:**  
   On Android and iOS, URIs returned by camera or gallery pickers (`content://` or temporary cache paths) can expire or be cleared by the OS after an app restart. In `src/services/photoFileStorage.ts`, each chosen image is copied into `DocumentDirectoryPath/book_photos/` and that durable `file://` URI is saved in Redux/AsyncStorage. When a user replaces or removes a photo (or unfavourites a book), the old file is deleted from disk to avoid orphaned storage growth.

4. **Defensive normalization of Open Library responses + ID-only Details routing:**  
   Open Library work endpoints return `description` as either a plain `string`, an object `{ type, value }`, or `undefined`, and prefix keys like `/works/OL45804W`. Centralizing normalization in pure functions (`src/features/books/utils/openLibraryNormalizer.ts`) allowed thorough Jest unit testing and ensured `BookDetailsScreen` can load rich, reliable book metadata purely from `{ workId }`.

---

## Testing

Jest unit tests live in `__tests__/` (5 suites, 18 tests):
- `authSchemas.test.ts` — Zod Login & Register validation rules (valid inputs, trimming, length, email, password match).
- `favouritesSlice.test.ts` — Adding/removing favourites, attaching/editing/truncating/removing personal notes & photo URIs, and hydration.
- `openLibraryNormalizer.test.ts` — Work/author ID extraction, cover URL builder, heterogeneous description normalization, and DTO mapping.
- `mediaPermissions.test.ts` — Camera & Gallery permission status mapping (`granted`, `limited`, `denied`, `blocked`, `unavailable`) and user guidance messages.
- `themeSlice.test.ts` — Dark mode toggle and persistence hydration.

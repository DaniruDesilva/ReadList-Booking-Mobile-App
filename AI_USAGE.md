# AI Usage Log (`AI_USAGE.md`)

**Student Index:** `234046H`  
**Project:** ReadList (IN3210 Assignment 2)

This document records how AI coding assistants were used during the development of ReadList and highlights specific cases where AI-generated output was reviewed, corrected, or changed.

---

## How AI Tools Were Used

1. **Architecture & Phased Planning:**  
   Used AI to map the assignment rubric (`234046H`: Books & Reading + Personal Notes & Photos) into an 8-phase implementation roadmap and a decoupled feature-based folder structure separating API, state, native services, and UI.
2. **Boilerplate & Screen Scaffolding:**  
   Used AI to accelerate TypeScript interfaces, Redux Toolkit slices, RTK Query endpoint definitions, Zod schemas, and responsive StyleSheet layouts following centralized theme tokens.
3. **Unit Test Generation:**  
   Used AI to draft Jest test cases for Zod validation schemas, Redux reducers, Open Library normalizers, and permission status mapping, then verified every assertion against actual edge cases.

---

## Instances Where AI Output Was Corrected or Changed

### 1. Fixing React Native 0.88 / React 19 TypeScript & Library API Mismatches
- **What happened:** Initial generated code assumed older library signatures in three places:
  1. Importing `@react-native-vector-icons/feather` as a default export instead of its v14 named export `{ Feather }`.
  2. Passing `handleSubmit(onSubmit)` directly to `TextInput`'s `onSubmitEditing` and `refetch` directly to `RefreshControl`'s `onRefresh`, which failed strict TypeScript checks under React Native 0.88 + React 19 due to incompatible event/return types.
  3. Passing `quality: 0.85` to `react-native-image-picker`, whereas its `PhotoQuality` union type only permits tenths (`0 | 0.1 | ... | 0.8 | 0.9 | 1`).
- **Correction made:** Inspected the installed `.d.ts` definitions in `node_modules/`, switched to named `{ Feather }` inside a single `AppIcon` wrapper, wrapped callbacks cleanly (`() => { handleSubmit(onSubmit)(); }` and `() => { refetch(); }`), and updated `quality` to `0.8 as const`. Verified with `npx tsc --noEmit` (0 errors).

### 2. Ensuring Attached Photos Actually Survive App Restarts
- **What happened:** A naive implementation would persist the raw `asset.uri` returned by `react-native-image-picker` directly into AsyncStorage. On Android (`content://` URIs) and iOS (temporary cache paths), those URIs can lose read permissions or be purged by the OS after restarting the app.
- **Correction made:** Added a dedicated `src/services/photoFileStorage.ts` service using `@dr.pogodin/react-native-fs` to copy every picked or captured image into the app's persistent `DocumentDirectoryPath/book_photos/` folder before storing its `file://` URI, and added file deletion cleanup when replacing/removing photos or unfavouriting a book.

### 3. Eliminating ESLint Inline-Style Warnings and Native Screen Restoration Crashes
- **What happened:** Initial components contained minor inline styles (`{ flex: 1 }`) flagged by `@react-native/eslint-config` (`react-native/no-inline-styles`), and the default Android `MainActivity.kt` lacked `react-native-screens`' required `super.onCreate(null)` override.
- **Correction made:** Moved all layout styles into `StyleSheet.create` definitions so `npm run lint` passes with **0 errors and 0 warnings**, and updated `MainActivity.kt` to pass `null` to `super.onCreate(null)` to prevent Android fragment restoration crashes with React Navigation.

### 4. Fixing Zod v4 Metro Bundling & Android 14+ Partial Photo Permissions
- **What happened:** When testing on a physical Android 14 device (Redmi 12), Metro failed to bundle `zod` v4 (`Export namespace should be first transformed by @babel/plugin-transform-export-namespace-from`). Separately, an audit caught that Android 14's partial photo picker permission (`READ_MEDIA_VISUAL_USER_SELECTED`) was not checked alongside `READ_MEDIA_IMAGES`, and `ios/Podfile` needed `setup_permissions(['Camera', 'PhotoLibrary'])`.
- **Correction made:** Added `@babel/plugin-transform-export-namespace-from` to `babel.config.js`, declared and handled `READ_MEDIA_VISUAL_USER_SELECTED` in `AndroidManifest.xml` and `mediaPermissions.ts`, configured `setup_permissions` in `ios/Podfile`, and added unit tests covering Android 14 partial access.

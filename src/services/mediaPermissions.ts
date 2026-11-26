import { Linking, Platform } from 'react-native';
import {
  check,
  openSettings,
  PERMISSIONS,
  request,
  RESULTS,
  type Permission,
  type PermissionStatus,
} from 'react-native-permissions';

export type MediaSourceType = 'camera' | 'gallery';

export type MediaPermissionDecision =
  | 'allowed'
  | 'denied'
  | 'blocked'
  | 'unavailable';

export interface MediaPermissionResult {
  source: MediaSourceType;
  decision: MediaPermissionDecision;
  message: string;
}

/**
 * Pure helper mapping react-native-permissions statuses to user-facing decisions.
 * Exported separately so it can be unit tested cleanly without native modules.
 */
export const mapPermissionStatusToDecision = (
  status: PermissionStatus,
): MediaPermissionDecision => {
  switch (status) {
    case RESULTS.GRANTED:
    case RESULTS.LIMITED:
      return 'allowed';
    case RESULTS.BLOCKED:
      return 'blocked';
    case RESULTS.UNAVAILABLE:
      return 'unavailable';
    case RESULTS.DENIED:
    default:
      return 'denied';
  }
};

/**
 * Resolves Android 14+ (API 34+) partial photo access where the user grants
 * READ_MEDIA_VISUAL_USER_SELECTED while READ_MEDIA_IMAGES remains denied.
 */
export const resolveAndroidGalleryDecision = (
  imagesStatus: PermissionStatus,
  visualSelectedStatus?: PermissionStatus | null,
): MediaPermissionDecision => {
  if (
    visualSelectedStatus === RESULTS.GRANTED ||
    visualSelectedStatus === RESULTS.LIMITED
  ) {
    return 'allowed';
  }
  return mapPermissionStatusToDecision(imagesStatus);
};

export const getPermissionMessage = (
  source: MediaSourceType,
  decision: MediaPermissionDecision,
): string => {
  const label = source === 'camera' ? 'Camera' : 'Photo gallery';
  switch (decision) {
    case 'allowed':
      return `${label} access granted.`;
    case 'denied':
      return `${label} permission was denied. Grant permission to attach a photo to your favourite book.`;
    case 'blocked':
      return `${label} permission is disabled in device settings. Open Settings to allow ReadList access.`;
    case 'unavailable':
      return source === 'camera'
        ? 'Camera is not available on this device. Try choosing a photo from your gallery instead.'
        : 'Photo gallery access is not available on this device.';
  }
};

const getAndroidApiLevel = (): number =>
  typeof Platform.Version === 'number'
    ? Platform.Version
    : parseInt(String(Platform.Version), 10);

const resolvePlatformPermission = (source: MediaSourceType): Permission | null => {
  if (Platform.OS === 'ios') {
    return source === 'camera'
      ? PERMISSIONS.IOS.CAMERA
      : PERMISSIONS.IOS.PHOTO_LIBRARY;
  }

  if (Platform.OS === 'android') {
    if (source === 'camera') {
      return PERMISSIONS.ANDROID.CAMERA;
    }
    return getAndroidApiLevel() >= 33
      ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
      : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
  }

  return null;
};

export const mediaPermissions = {
  async ensurePermission(source: MediaSourceType): Promise<MediaPermissionResult> {
    const permission = resolvePlatformPermission(source);
    if (!permission) {
      return {
        source,
        decision: 'unavailable',
        message: getPermissionMessage(source, 'unavailable'),
      };
    }

    const isAndroid14PlusGallery =
      Platform.OS === 'android' &&
      source === 'gallery' &&
      getAndroidApiLevel() >= 34;

    const currentStatus = await check(permission);
    const currentVisualStatus = isAndroid14PlusGallery
      ? await check(PERMISSIONS.ANDROID.READ_MEDIA_VISUAL_USER_SELECTED)
      : null;

    const currentDecision = isAndroid14PlusGallery
      ? resolveAndroidGalleryDecision(currentStatus, currentVisualStatus)
      : mapPermissionStatusToDecision(currentStatus);

    if (currentDecision !== 'denied') {
      return {
        source,
        decision: currentDecision,
        message: getPermissionMessage(source, currentDecision),
      };
    }

    const requestedStatus = await request(permission);
    const requestedVisualStatus = isAndroid14PlusGallery
      ? await check(PERMISSIONS.ANDROID.READ_MEDIA_VISUAL_USER_SELECTED)
      : null;

    const requestedDecision = isAndroid14PlusGallery
      ? resolveAndroidGalleryDecision(requestedStatus, requestedVisualStatus)
      : mapPermissionStatusToDecision(requestedStatus);

    return {
      source,
      decision: requestedDecision,
      message: getPermissionMessage(source, requestedDecision),
    };
  },

  async openAppSettings(): Promise<void> {
    try {
      await openSettings('application');
    } catch {
      await Linking.openSettings();
    }
  },
};

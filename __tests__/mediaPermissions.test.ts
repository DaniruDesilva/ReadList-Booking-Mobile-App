import { RESULTS } from 'react-native-permissions';
import {
  getPermissionMessage,
  mapPermissionStatusToDecision,
} from '../src/services/mediaPermissions';

describe('mediaPermissions status mapping', () => {
  it('maps granted and limited statuses to allowed', () => {
    expect(mapPermissionStatusToDecision(RESULTS.GRANTED)).toBe('allowed');
    expect(mapPermissionStatusToDecision(RESULTS.LIMITED)).toBe('allowed');
  });

  it('maps denied, blocked, and unavailable statuses accurately', () => {
    expect(mapPermissionStatusToDecision(RESULTS.DENIED)).toBe('denied');
    expect(mapPermissionStatusToDecision(RESULTS.BLOCKED)).toBe('blocked');
    expect(mapPermissionStatusToDecision(RESULTS.UNAVAILABLE)).toBe(
      'unavailable',
    );
  });

  it('returns actionable messages for denied and blocked camera/gallery permissions', () => {
    expect(getPermissionMessage('camera', 'denied')).toContain('denied');
    expect(getPermissionMessage('gallery', 'blocked')).toContain('Settings');
    expect(getPermissionMessage('camera', 'unavailable')).toContain('gallery');
  });
});

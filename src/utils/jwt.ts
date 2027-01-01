import type { JwtPayload } from '../types/auth';

function decodeBase64Url(segment: string): string {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const paddingLength = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(paddingLength);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function parseJwtPayload(token: string): JwtPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  try {
    const decoded = decodeBase64Url(parts[1]);
    return JSON.parse(decoded) as JwtPayload;
  } catch {
    return null;
  }
}

/**
 * Extracts roles from the JWT "roles" claim, which the backend formats
 * as a bracketed string such as "[HOTEL_MANAGER]" or "[GUEST]".
 */
export function extractRolesFromToken(token: string): string[] {
  const payload = parseJwtPayload(token);
  const rawRoles = payload?.roles;

  if (typeof rawRoles !== 'string') {
    return [];
  }

  const trimmed = rawRoles.trim();
  const unwrapped =
    trimmed.startsWith('[') && trimmed.endsWith(']')
      ? trimmed.slice(1, -1)
      : trimmed;

  return unwrapped
    .split(',')
    .map((role) => role.trim())
    .filter((role) => role.length > 0);
}

export function hasHotelManagerRole(roles: string[]): boolean {
  return roles.some(
    (role) => role.replace(/^ROLE_/, '').toUpperCase() === 'HOTEL_MANAGER',
  );
}

export function formatRoleLabel(role: string): string {
  const normalized = role.replace(/^ROLE_/, '').toUpperCase();
  if (normalized === 'HOTEL_MANAGER') {
    return 'Hotel Manager';
  }
  if (normalized === 'GUEST') {
    return 'Guest';
  }
  return normalized
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

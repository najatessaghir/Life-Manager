export function getApiUrl(): string {
  const value = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!value) {
    throw new Error('Set EXPO_PUBLIC_API_URL in mobile/.env and restart Expo.');
  }
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || url.search || url.hash) {
    throw new Error('EXPO_PUBLIC_API_URL must be an HTTP(S) URL without a query or fragment.');
  }
  return value.replace(/\/+$/, '');
}

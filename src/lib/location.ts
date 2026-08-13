export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Converts a 2-letter ISO country code into a regional indicator emoji flag.
 */
export function getCountryFlagEmoji(countryCode: string): string {
  const code = (countryCode || '').toUpperCase();
  if (code.length !== 2) return '🌐';
  const codePoints = [...code].map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

/**
 * Wraps browser geolocation API in a clean Promise. [solid-srp]
 */
export function getCurrentCoordinates(timeout = 8000): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      return reject(new Error('Geolocation is not supported by this browser.'));
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        reject(error);
      },
      { timeout, enableHighAccuracy: false }
    );
  });
}

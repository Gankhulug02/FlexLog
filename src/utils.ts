/**
 * Converts various YouTube URL formats to an embed-friendly format.
 * @param url The YouTube URL to convert.
 * @returns The embed URL or undefined if invalid.
 */
export function getYouTubeEmbedUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);

  if (match && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}`;
  }
  
  return undefined;
}

/**
 * Calculates the plates needed for a given target weight.
 * Assumes a standard 45lb barbell.
 * @param targetWeight The desired total weight.
 * @returns An object with plate counts.
 */
export function calculatePlates(targetWeight: number) {
  const BAR_WEIGHT = 45;
  if (targetWeight <= BAR_WEIGHT) return {};

  let remaining = (targetWeight - BAR_WEIGHT) / 2;
  const plates = [45, 35, 25, 10, 5, 2.5];
  const result: { [key: number]: number } = {};

  for (const plate of plates) {
    const count = Math.floor(remaining / plate);
    if (count > 0) {
      result[plate] = count;
      remaining -= count * plate;
    }
  }

  return result;
}

/**
 * Formats a date to a readable string.
 */
export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

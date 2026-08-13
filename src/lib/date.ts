/**
 * Formats unix timestamp into date format: DD:MM:YYYY hh:mmam/pm (e.g. 01:09:2022 09:41am)
 */
export function format24HourDate(timestamp: number): string {
  const d = new Date(timestamp);
  const pad = (n: number) => n.toString().padStart(2, '0');
  const day = pad(d.getDate());
  const month = pad(d.getMonth() + 1);
  const year = d.getFullYear();
  const rawHours = d.getHours();
  const ampm = rawHours >= 12 ? 'pm' : 'am';
  const hours12 = rawHours % 12 === 0 ? 12 : rawHours % 12;
  const hours = pad(hours12);
  const minutes = pad(d.getMinutes());
  return `${day}:${month}:${year} ${hours}:${minutes}${ampm}`;
}

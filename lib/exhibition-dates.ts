export const exhibitionDates = [
  "2026-12-04",
  "2026-12-05",
  "2026-12-06",
  "2026-12-07",
  "2026-12-08",
] as const;

export type ExhibitionDate = (typeof exhibitionDates)[number];

const koreaDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function isExhibitionDate(value: unknown): value is ExhibitionDate {
  return exhibitionDates.some((date) => date === value);
}

export function getExhibitionDate(timestamp: number) {
  return koreaDate.format(timestamp);
}

export function getDefaultExhibitionDate() {
  const today = getExhibitionDate(Date.now());
  if (isExhibitionDate(today)) return today;
  return today < exhibitionDates[0] ? exhibitionDates[0] : exhibitionDates[4];
}

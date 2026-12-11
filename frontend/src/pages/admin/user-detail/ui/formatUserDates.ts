const DATE_FORMAT = new Intl.DateTimeFormat("uk-UA", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});


export function formatDate(isoDate: string): string {
  return DATE_FORMAT.format(new Date(isoDate));
}

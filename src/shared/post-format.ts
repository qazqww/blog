export function getTagPath(tag: string): string {
  return `tags/${tag}/index.html`;
}

export function formatDate(date: string): string {
  const [year, month, day] = date.split('-');
  if (year === undefined || month === undefined || day === undefined) {
    return date;
  }
  return `${year}. ${Number(month)}. ${Number(day)}.`;
}

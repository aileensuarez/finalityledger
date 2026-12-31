// Markdown requires an explicit preference. Browser and wildcard ties stay HTML.
export function prefersMarkdown(accept?: string | null): boolean {
  const qualities = new Map<string, number>();
  for (const range of (accept ?? '').toLowerCase().split(',')) {
    const [type, ...parameters] = range.split(';').map(part => part.trim());
    if (!type) continue;
    const q = parameters.find(part => /^q\s*=/.test(part))?.split('=')[1]?.trim() ?? '1';
    if (!/^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(q)) continue;
    qualities.set(type, Math.max(qualities.get(type) ?? 0, Number(q)));
  }
  const html = qualities.get('text/html') ?? qualities.get('text/*') ?? qualities.get('*/*') ?? 0;
  return (qualities.get('text/markdown') ?? 0) > html;
}

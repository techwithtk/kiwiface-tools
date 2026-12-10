import type { SearchEntry } from './search';

export function fileExt(name: string): string {
  const i = name.lastIndexOf('.');
  return i > 0 ? name.slice(i).toLowerCase() : '';
}

export function toolsForFile(entries: SearchEntry[], file: { name: string; type: string }): SearchEntry[] {
  const ext = fileExt(file.name);
  const mime = file.type.toLowerCase();
  return entries.filter((e) =>
    e.accepts?.some((a) => (a.startsWith('.') ? a === ext : a.endsWith('/') ? mime.startsWith(a) : a === mime)),
  );
}

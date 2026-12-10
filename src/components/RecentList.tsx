import { useEffect, useState } from 'preact/hooks';
import { getFavorites, getRecents } from '../lib/storage';
import type { SearchEntry } from '../lib/search';
import { loadIndex } from './CommandPalette';

function Section({ title, items }: { title: string; items: SearchEntry[] }) {
  return (
    <section class="grid gap-3">
      <h2 class="text-xl font-semibold">{title}</h2>
      {items.length ? (
        <ul class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => <li key={t.slug}><a class="block rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 hover:border-kiwi-500" href={`/tools/${t.slug}/`}><span class="font-medium">{t.title}</span><br /><span class="text-sm text-zinc-500">{t.summary}</span></a></li>)}
        </ul>
      ) : <p class="text-sm text-zinc-500">Nothing yet.</p>}
    </section>
  );
}

export default function RecentList() {
  const [data, setData] = useState<{ recents: SearchEntry[]; favs: SearchEntry[] } | null>(null);
  useEffect(() => {
    loadIndex().then((idx) => {
      const by = new Map(idx.map((t) => [t.slug, t]));
      const pick = (slugs: string[]) => slugs.map((s) => by.get(s)).filter(Boolean) as SearchEntry[];
      setData({ recents: pick(getRecents()), favs: pick(getFavorites()) });
    });
  }, []);
  if (!data) return <p class="text-sm text-zinc-500">Loading…</p>;
  return <div class="grid gap-10"><Section title="Favorites" items={data.favs} /><Section title="Recently used" items={data.recents} /></div>;
}

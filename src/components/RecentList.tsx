import { useEffect, useState } from 'preact/hooks';
import { getFavorites, getRecents } from '../lib/storage';
import type { SearchEntry } from '../lib/search';
import { loadIndex } from './CommandPalette';

function Section({ title, items }: { title: string; items: SearchEntry[] }) {
  return (
    <section class="grid gap-3">
      <h2 class="display text-4xl">{title}</h2>
      {items.length ? (
        <ul class="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 border-t border-line">
          {items.map((t) => <li key={t.slug} class="border-b border-line"><a class="group block py-3.5" href={`/tools/${t.slug}/`}><span class="font-semibold text-[17px] group-hover:underline underline-offset-4 decoration-kiwi-500 decoration-2">{t.title}</span><span class="block text-[15px] text-mute line-clamp-2">{t.summary}</span></a></li>)}
        </ul>
      ) : <p class="text-mute">Nothing here yet. Open any tool and it shows up here.</p>}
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

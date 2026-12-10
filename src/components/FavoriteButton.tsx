import { useEffect, useState } from 'preact/hooks';
import { getFavorites, toggleFavorite } from '../lib/storage';

export default function FavoriteButton({ slug }: { slug: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(getFavorites().includes(slug)), [slug]);
  return (
    <button type="button" aria-pressed={on} onClick={() => setOn(toggleFavorite(slug))}
      class="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer">
      {on ? '★ Favorited' : '☆ Favorite'}
    </button>
  );
}

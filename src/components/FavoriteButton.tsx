import { useEffect, useState } from 'preact/hooks';
import { getFavorites, toggleFavorite } from '../lib/storage';

export default function FavoriteButton({ slug }: { slug: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(getFavorites().includes(slug)), [slug]);
  return (
    <button type="button" aria-pressed={on} onClick={() => setOn(toggleFavorite(slug))}
      class={`rounded-xl border px-4 py-2 font-semibold cursor-pointer ${on ? 'border-kiwi-500 bg-lime text-ink' : 'border-line bg-panel hover:border-kiwi-500'}`}>
      {on ? '★ Favorited' : '☆ Favorite'}
    </button>
  );
}

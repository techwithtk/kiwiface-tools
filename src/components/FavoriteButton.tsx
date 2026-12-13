import { useEffect, useState } from 'preact/hooks';
import { getFavorites, toggleFavorite } from '../lib/storage';

export default function FavoriteButton({ slug }: { slug: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(getFavorites().includes(slug)), [slug]);
  return (
    <button type="button" aria-pressed={on} onClick={() => setOn(toggleFavorite(slug))}
      class={`rounded-full px-4 py-2 font-semibold cursor-pointer press shrink-0 ${on ? 'bg-core text-seed' : 'bg-white text-seed hover:bg-core'}`}>
      {on ? '★ Favorited' : '☆ Favorite'}
    </button>
  );
}

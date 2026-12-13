import { useState } from 'preact/hooks';

/** Moves one item to a new position. */
export function reorder<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= list.length) return list;
  const c = [...list];
  const [x] = c.splice(from, 1);
  c.splice(Math.max(0, Math.min(to, c.length)), 0, x);
  return c;
}

/**
 * Drag-and-drop ordering for a list. Spread item(i) on each list item; the arrow buttons stay
 * for keyboard and touch users.
 */
export function useDragSort<T>(set: (f: (l: T[]) => T[]) => void) {
  const [from, setFrom] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const item = (i: number) => ({
    draggable: true,
    onDragStart: (e: DragEvent) => { setFrom(i); e.dataTransfer?.setData('text/plain', String(i)); if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'; },
    onDragOver: (e: DragEvent) => { if (from === null) return; e.preventDefault(); setOver(i); },
    onDrop: (e: DragEvent) => { if (from === null) return; e.preventDefault(); set((l) => reorder(l, from, i)); setFrom(null); setOver(null); },
    onDragEnd: () => { setFrom(null); setOver(null); },
    'data-dragging': from === i ? '' : undefined,
    class: `cursor-grab active:cursor-grabbing ${from === i ? 'opacity-40' : ''} ${over === i && from !== null && from !== i ? 'ring-2 ring-kiwi-500' : ''}`,
  });
  return item;
}

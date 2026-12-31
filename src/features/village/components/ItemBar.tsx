"use client";

import type { ItemId } from "../domain/types";
import { ITEM_DETAILS } from "../content/puzzles";

const ICONS: Record<ItemId, string> = {
  matches: "🪵",
  brassKey: "🗝",
  fish: "🐟",
  starKey: "✦",
};

interface ItemBarProps {
  items: ItemId[];
  selected: ItemId | null;
  onSelect: (itemId: ItemId | null) => void;
  onInspect: (itemId: ItemId) => void;
}

export default function ItemBar({ items, selected, onSelect, onInspect }: ItemBarProps) {
  const slots = Array.from({ length: 4 }, (_, index) => items[index] ?? null);
  return (
    <nav className="item-bar" aria-label="Халаасны эд зүйлс">
      <span className="item-bar-label">ХАЛААС</span>
      {slots.map((item, index) => (
        <button
          key={item ?? `empty-${index}`}
          type="button"
          className={`item-slot ${item !== null && item === selected ? "is-selected" : ""}`}
          disabled={!item}
          aria-label={item ? `${ITEM_DETAILS[item].name}. Сонгох эсвэл дахин дарж үзэх` : "Хоосон"}
          onClick={() => {
            if (!item) return;
            if (item === selected) onInspect(item);
            else onSelect(item);
          }}
        >
          {item ? ICONS[item] : <span aria-hidden="true">·</span>}
        </button>
      ))}
      <button type="button" className="item-clear" onClick={() => onSelect(null)} aria-label="Сонголт цуцлах">
        ×
      </button>
    </nav>
  );
}

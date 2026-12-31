import { ITEM_DETAILS } from "../content/puzzles";
import type { ItemId } from "../domain/types";

interface ItemInspectProps {
  item: ItemId | null;
  onClose: () => void;
}

export default function ItemInspect({ item, onClose }: ItemInspectProps) {
  if (!item) return null;
  const detail = ITEM_DETAILS[item];
  return (
    <div className="overlay-backdrop" role="presentation" onClick={onClose}>
      <section className="paper-card" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <span className="paper-label">ХАЛААСАНД БАЙГАА НЬ</span>
        <h2>{detail.name}</h2>
        <p>{detail.description}</p>
        <p className="inspect-note">Ойроос: {detail.inspectNote}</p>
        <button className="button-primary" onClick={onClose}>Ойлголоо</button>
      </section>
    </div>
  );
}

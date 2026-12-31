interface NoteDialogProps {
  title: string;
  text: string;
  onClose: () => void;
}

export default function NoteDialog({ title, text, onClose }: NoteDialogProps) {
  return (
    <div className="overlay-backdrop" role="presentation" onClick={onClose}>
      <section className="paper-card" role="dialog" aria-modal="true" aria-labelledby="note-title" onClick={(event) => event.stopPropagation()}>
        <span className="paper-label">ОЛДСОН БИЧИГ</span>
        <h2 id="note-title">{title}</h2>
        <p>{text}</p>
        <button className="button-primary" onClick={onClose}>Эвхээд халаасаллаа</button>
      </section>
    </div>
  );
}

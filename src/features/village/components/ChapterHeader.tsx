interface ChapterHeaderProps {
  onBack?: () => void;
}

export default function ChapterHeader({ onBack }: ChapterHeaderProps) {
  if (!onBack) return null;
  return (
    <header className="chapter-header">
      <button className="header-back" onClick={onBack} aria-label="Тосгон руу буцах">←</button>
    </header>
  );
}

interface ThoughtBubbleProps {
  message: string | null;
}

export default function ThoughtBubble({ message }: ThoughtBubbleProps) {
  if (!message) return null;
  return (
    <div className="thought-bubble" role="status" aria-live="polite">
      {message}
    </div>
  );
}

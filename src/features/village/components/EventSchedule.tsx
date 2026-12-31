"use client";

import { useState } from "react";
import type { ChapterId } from "../domain/types";
import { CHAPTERS } from "../time/chapters";

const EVENT_NAMES = ["Захиа", "Морь", "Мөс", "Бэлэг"] as const;

interface EventScheduleProps {
  now: number;
  active: ChapterId[];
  progress: number;
}

export default function EventSchedule({ now, active, progress }: EventScheduleProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="event-hud-row">
      <aside className={`event-schedule ${expanded ? "is-expanded" : ""}`}>
        <button
          className="event-schedule-toggle"
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          <span>Хуваарь</span>
        </button>
        {expanded && (
          <ol className="event-schedule-list">
            {CHAPTERS.map((event, index) => {
              const isActive = active.includes(event.id);
              return (
                <li key={event.id} className={isActive ? "is-active" : ""}>
                  <span className="event-rank">#{index + 1}</span>
                  <span className="event-name">{EVENT_NAMES[index]}</span>
                  <span className="event-time">
                    {isActive ? <><i aria-hidden="true">✓</i><span className="progress-sr-only">Идэвхтэй</span></> : formatCountdown(event.startsAtMs - now)}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </aside>
      <div className="event-progress" role="status" aria-label={`${String(progress).padStart(2, "0")} / 04 алхам ассан`}>
        <span className="event-progress-dots" aria-hidden="true">
          {[0, 1, 2, 3].map((step) => <i key={step} className={step < progress ? "is-lit" : ""} />)}
        </span>
        <span>{String(progress).padStart(2, "0")} / 04</span>
      </div>
    </div>
  );
}

function formatCountdown(milliseconds: number): string {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  return [hours, minutes, remainder].map((value) => String(value).padStart(2, "0")).join(":");
}

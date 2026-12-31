"use client";

import { useEffect, useState } from "react";
import type { ChapterId } from "../domain/types";
import { CHAPTERS, getUnlockedChapters } from "./chapters";

export interface ChapterClock {
  now: number;
  unlockedChapters: ChapterId[];
  activeChapter: ChapterId | null;
  previewAll: boolean;
}

export function useChapterClock(): ChapterClock {
  const [now, setNow] = useState(() => Date.now());
  const [previewAll, setPreviewAll] = useState(false);

  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const preview = new URLSearchParams(window.location.search).get("preview") === "all";

    setPreviewAll(preview);
    refresh();
    const intervalId = window.setInterval(refresh, 1000);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const elapsedChapters = getUnlockedChapters(now);
  const unlockedChapters = previewAll
    ? CHAPTERS.map((chapter) => chapter.id)
    : elapsedChapters;

  return {
    now,
    unlockedChapters,
    activeChapter: unlockedChapters.at(-1) ?? null,
    previewAll,
  };
}

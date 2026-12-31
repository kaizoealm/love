import type { ChapterId } from "../domain/types";

export interface ChapterDefinition {
  id: ChapterId;
  title: string;
  startsAt: string;
  startsAtMs: number;
}

export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: 1,
    title: "Эхний мөр",
    startsAt: "2026-12-30T21:00:00+08:00",
    startsAtMs: Date.parse("2026-12-30T21:00:00+08:00"),
  },
  {
    id: 2,
    title: "Шөнө дундах нууц",
    startsAt: "2026-12-30T23:00:00+08:00",
    startsAtMs: Date.parse("2026-12-30T23:00:00+08:00"),
  },
  {
    id: 3,
    title: "Өдрийн цасан дохио",
    startsAt: "2026-12-31T12:00:00+08:00",
    startsAtMs: Date.parse("2026-12-31T12:00:00+08:00"),
  },
  {
    id: 4,
    title: "Сүүлчийн бэлэг",
    startsAt: "2026-12-31T20:00:00+08:00",
    startsAtMs: Date.parse("2026-12-31T20:00:00+08:00"),
  },
];

export function getUnlockedChapters(now = Date.now()): ChapterId[] {
  return CHAPTERS
    .filter((chapter) => now >= chapter.startsAtMs)
    .map((chapter) => chapter.id);
}

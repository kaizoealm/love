import type { GameState, ItemId, PuzzleId } from "./types";

export const INVENTORY_SLOT_COUNT = 4;

export const REQUIRED_PUZZLES: readonly PuzzleId[] = [
  "study-letter",
  "study-clock",
  "study-fire",
  "study-box",
  "study-drawer",
  "kitchen-grades",
  "kitchen-fridge",
  "kitchen-cat",
  "kitchen-light",
  "lake-star-1",
  "lake-star-2",
  "lake-star-3",
  "lake-key",
  "observatory-star-1",
  "observatory-star-2",
  "observatory-star-3",
  "tree-ornaments",
];

export function selectInventorySlots(
  state: GameState,
  slotCount = INVENTORY_SLOT_COUNT
): (ItemId | null)[] {
  return Array.from({ length: Math.max(0, slotCount) }, (_, index) =>
    state.inventory[index] ?? null
  );
}

export function selectSolvedProgress(state: GameState): {
  solved: number;
  total: number;
  ratio: number;
} {
  const solved = REQUIRED_PUZZLES.filter(
    (puzzleId) => state.solvedPuzzles[puzzleId] === true
  ).length;
  return {
    solved,
    total: REQUIRED_PUZZLES.length,
    ratio: solved / REQUIRED_PUZZLES.length,
  };
}

export function isFinaleReady(state: GameState): boolean {
  return REQUIRED_PUZZLES.every(
    (puzzleId) => state.solvedPuzzles[puzzleId] === true
  );
}

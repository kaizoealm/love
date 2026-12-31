import { createInitialState } from "./initialState";
import type { GameState, ItemId, LandmarkId, PuzzleId } from "./types";

const STORAGE_KEY = "tsasan-tosgon";
const STORAGE_VERSION = 1;
const ITEM_IDS: readonly ItemId[] = ["matches", "brassKey", "fish", "starKey"];
const LANDMARK_IDS: readonly LandmarkId[] = [
  "observatory",
  "study",
  "kitchen",
  "tree",
  "lake",
  "snowman",
];
const PUZZLE_IDS: readonly PuzzleId[] = [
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
const VIEWS: readonly GameState["currentView"][] = [
  "village",
  "study",
  "kitchen",
  "lake",
  "observatory",
  "tree",
];

interface SaveEnvelope {
  version: number;
  state: GameState;
}

function isGameState(value: unknown): value is GameState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<GameState>;
  if (!VIEWS.includes(candidate.currentView as GameState["currentView"])) return false;
  if (!Array.isArray(candidate.inventory)) return false;
  if (!candidate.inventory.every((item) => ITEM_IDS.includes(item))) return false;
  if (
    candidate.selectedItem !== null &&
    !ITEM_IDS.includes(candidate.selectedItem as ItemId)
  ) return false;
  if (
    candidate.giftAnswer !== null &&
    candidate.giftAnswer !== "yes" &&
    candidate.giftAnswer !== "later"
  ) return false;

  const taps = candidate.trollTapCounts;
  if (!taps || !LANDMARK_IDS.every((id) => Number.isInteger(taps[id]) && taps[id] >= 0)) {
    return false;
  }
  const puzzles = candidate.solvedPuzzles;
  if (!puzzles || typeof puzzles !== "object") return false;
  if (!Object.entries(puzzles).every(([id, solved]) =>
    PUZZLE_IDS.includes(id as PuzzleId) && solved === true
  )) return false;

  const modal = candidate.modal;
  if (
    modal !== null &&
    (!modal || typeof modal !== "object" || !["note", "puzzle", "chapter", "gift"].includes(modal.type))
  ) return false;
  return true;
}

export function loadGameState(search?: string): GameState {
  if (typeof window === "undefined") return createInitialState();

  try {
    const query = search ?? window.location.search;
    if (new URLSearchParams(query).get("reset") === "1") {
      window.localStorage.removeItem(STORAGE_KEY);
      return createInitialState();
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const saved: unknown = JSON.parse(raw);
    if (!saved || typeof saved !== "object") return createInitialState();

    const envelope = saved as Partial<SaveEnvelope>;
    return envelope.version === STORAGE_VERSION && isGameState(envelope.state)
      ? envelope.state
      : createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveGameState(state: GameState): boolean {
  if (typeof window === "undefined") return false;
  try {
    const envelope: SaveEnvelope = { version: STORAGE_VERSION, state };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedGame(): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

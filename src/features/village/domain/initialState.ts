import type { GameState, LandmarkId } from "./types";

const INITIAL_TROLL_TAP_COUNTS: Record<LandmarkId, number> = {
  observatory: 0,
  study: 0,
  kitchen: 0,
  tree: 0,
  lake: 0,
  snowman: 0,
};

export function createInitialState(): GameState {
  return {
    currentView: "village",
    inventory: [],
    selectedItem: null,
    solvedPuzzles: {},
    trollTapCounts: { ...INITIAL_TROLL_TAP_COUNTS },
    modal: null,
    giftAnswer: null,
  };
}

export const INITIAL_STATE = createInitialState();

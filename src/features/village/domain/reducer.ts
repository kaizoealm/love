import type { GameAction, GameState } from "./types";

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "COLLECT_ITEM":
      if (state.inventory.includes(action.itemId)) return state;
      return { ...state, inventory: [...state.inventory, action.itemId] };

    case "SELECT_ITEM":
      return action.itemId !== null && !state.inventory.includes(action.itemId)
        ? state
        : { ...state, selectedItem: action.itemId };

    case "SOLVE_ROOM_PUZZLE":
      if (state.solvedPuzzles[action.puzzleId]) return state;
      return {
        ...state,
        solvedPuzzles: { ...state.solvedPuzzles, [action.puzzleId]: true },
      };

    case "INCREMENT_TROLL_TAPS":
      return {
        ...state,
        trollTapCounts: {
          ...state.trollTapCounts,
          [action.landmarkId]: state.trollTapCounts[action.landmarkId] + 1,
        },
      };

    case "OPEN_MODAL":
      return { ...state, modal: action.modal };

    case "CLOSE_MODAL":
      return { ...state, modal: null };

    case "SET_GIFT_ANSWER":
      return { ...state, giftAnswer: action.answer };

    case "SET_VIEW":
      return { ...state, currentView: action.view };

    default: {
      const exhaustive: never = action;
      return exhaustive;
    }
  }
}

export type View =
  | "village"
  | "study"
  | "kitchen"
  | "lake"
  | "observatory"
  | "tree";

export type ChapterId = 1 | 2 | 3 | 4;

export type ItemId = "matches" | "brassKey" | "fish" | "starKey";

export type LandmarkId =
  | "observatory"
  | "study"
  | "kitchen"
  | "tree"
  | "lake"
  | "snowman";

export const LANDMARK_LABELS: Record<LandmarkId, string> = {
  observatory: "Оргил байшин",
  study: "Улаан байшин",
  kitchen: "Нил ягаан байшин",
  tree: "Гацуур мод",
  lake: "Хөлдүү нуур",
  snowman: "Цасан хүн",
};

export type PuzzleId =
  | "study-letter"
  | "study-clock"
  | "study-fire"
  | "study-box"
  | "study-drawer"
  | "kitchen-grades"
  | "kitchen-fridge"
  | "kitchen-cat"
  | "kitchen-light"
  | "lake-star-1"
  | "lake-star-2"
  | "lake-star-3"
  | "lake-key"
  | "observatory-star-1"
  | "observatory-star-2"
  | "observatory-star-3"
  | "tree-ornaments";

export type ModalState =
  | null
  | { type: "note"; title: string; text: string }
  | { type: "puzzle"; puzzleId: PuzzleId }
  | { type: "chapter"; chapterId: ChapterId }
  | { type: "gift" };

export type GiftAnswer = "yes" | "later" | null;

export interface GameState {
  currentView: View;
  inventory: ItemId[];
  selectedItem: ItemId | null;
  solvedPuzzles: Partial<Record<PuzzleId, true>>;
  trollTapCounts: Record<LandmarkId, number>;
  modal: ModalState;
  giftAnswer: GiftAnswer;
}

export type GameAction =
  | { type: "COLLECT_ITEM"; itemId: ItemId }
  | { type: "SELECT_ITEM"; itemId: ItemId | null }
  | { type: "SOLVE_ROOM_PUZZLE"; puzzleId: PuzzleId }
  | { type: "INCREMENT_TROLL_TAPS"; landmarkId: LandmarkId }
  | { type: "OPEN_MODAL"; modal: Exclude<ModalState, null> }
  | { type: "CLOSE_MODAL" }
  | { type: "SET_GIFT_ANSWER"; answer: Exclude<GiftAnswer, null> }
  | { type: "SET_VIEW"; view: View };

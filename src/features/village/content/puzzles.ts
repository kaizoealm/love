import type {
  GameState,
  ItemId,
  LandmarkId,
  PuzzleId,
} from "../domain/types";

export interface ItemDetail {
  name: string;
  description: string;
  inspectNote: string;
}

export const ITEM_DETAILS: Record<ItemId, ItemDetail> = {
  matches: {
    name: "Шүдэнз",
    description: "Хайрцаг нь жаахан норсон ч асаана.",
    inspectNote: "Хайрцган дээр «зуух» гэж бичжээ. Нууц биш юм байна.",
  },
  brassKey: {
    name: "Гуулин түлхүүр",
    description: "Улаан байшингийн ширээний шургуулганд таарна.",
    inspectNote: "Толгой дээр нь гурван жижиг од сийлжээ.",
  },
  fish: {
    name: "Загас",
    description: "Хөлдүү загас. Хөргөгч ажлаа хийжээ.",
    inspectNote: "Муур загас руу хараад л байна. Сэжүүр гэхэд арай л ил.",
  },
  starKey: {
    name: "Одон түлхүүр",
    description: "Нуурын мөсөн доороос олдсон.",
    inspectNote: "Од хэлбэртэй шүд нь дурангийн линзэнд яг таарна.",
  },
};

export interface PuzzleDefinition {
  landmark: LandmarkId;
  clue: string;
  answer: string | ItemId;
  requiresItems?: readonly ItemId[];
  requiresPuzzles?: readonly PuzzleId[];
  reward?: ItemId;
  inspectNote?: string;
  answerLabels?: Partial<Record<string, string>>;
}

export const PUZZLE_DEFINITIONS: Record<PuzzleId, PuzzleDefinition> = {
  "study-letter": {
    landmark: "study",
    clue: "Захианд бичсэн цагийг ханын цаг дээр тааруул.",
    answer: "21:00",
    inspectNote: "Захидлын буланд жижигхэн «21:00» гэж байна.",
  },
  "study-clock": {
    landmark: "study",
    clue: "Захианд 21:00 гэж байна.",
    answer: "21:00",
    reward: "matches",
    requiresPuzzles: ["study-letter"],
  },
  "study-fire": {
    landmark: "study",
    clue: "Цагнаас авсан шүдэнзээр зуухаа асаа.",
    answer: "matches",
    requiresItems: ["matches"],
  },
  "study-box": {
    landmark: "study",
    clue: "Цонхны цан дээрх гурван дүрсийн дарааллыг сонго.",
    answer: "❄★♥",
    reward: "brassKey",
    inspectNote: "Цан дээр ❄★♥ гэж тодорчээ. Ягаан байшингийн хуудас дарааллыг батална.",
  },
  "study-drawer": {
    landmark: "study",
    clue: "Ширээний шургуулга гуулин түлхүүрийн ховилтой таарна.",
    answer: "brassKey",
    requiresItems: ["brassKey"],
  },
  "kitchen-grades": {
    landmark: "kitchen",
    clue: "Хөргөгчний урд наасан дүнгийн хуудсыг эхлээд унш.",
    answer: "read",
    inspectNote: "Наалт дээр цас, од, зүрхийг яг энэ дарааллаар зуржээ: ❄★♥.",
  },
  "kitchen-fridge": {
    landmark: "kitchen",
    clue: "Бариулыг нь татаж хөргөгчийг нээ.",
    answer: "open",
    reward: "fish",
  },
  "kitchen-cat": {
    landmark: "kitchen",
    clue: "Хөргөгчнөөс авсан загасыг унтраалган дээрх мууранд өг.",
    answer: "fish",
    requiresItems: ["fish"],
  },
  "kitchen-light": {
    landmark: "kitchen",
    clue: "Муур хоолоо авлаа. Одоо унтраалгыг дар.",
    answer: "on",
    requiresPuzzles: ["kitchen-cat"],
  },
  "lake-star-1": {
    landmark: "lake",
    clue: "Улаан байшингийн захидалд зүүнээс эхэл гэжээ. Эхний ан цавыг дар.",
    answer: "tap",
  },
  "lake-star-2": {
    landmark: "lake",
    clue: "Захидлын дарааллын дагуу дундах ан цавыг дар.",
    answer: "tap",
    requiresPuzzles: ["lake-star-1"],
  },
  "lake-star-3": {
    landmark: "lake",
    clue: "Сүүлчийн ан цавыг дар. Гурван гэрэл дурангийн дүрсийг заана.",
    answer: "tap",
    requiresPuzzles: ["lake-star-1", "lake-star-2"],
  },
  "lake-key": {
    landmark: "lake",
    clue: "Гурван од асахад нуурын голд байгаа түлхүүр ил гарна.",
    answer: "take",
    requiresPuzzles: ["lake-star-1", "lake-star-2", "lake-star-3"],
    reward: "starKey",
  },
  "observatory-star-1": {
    landmark: "observatory",
    clue: "Нуурын гурван ан цавын дүрс оддын эхлэх цэгийг заана. Одон түлхүүрээ хэрэглэ.",
    answer: "starKey",
    requiresItems: ["starKey"],
  },
  "observatory-star-2": {
    landmark: "observatory",
    clue: "Нуур дээрх гэрлүүд гурвалжин үүсгэж байв. Дараагийн цэгийг дурангаар ол.",
    answer: "starKey",
    requiresItems: ["starKey"],
    requiresPuzzles: ["observatory-star-1"],
  },
  "observatory-star-3": {
    landmark: "observatory",
    clue: "Сүүлийн цэгийг ол. Гацуурын бөмбөлөг дээрх бичигтэй тулгана.",
    answer: "starKey",
    requiresItems: ["starKey"],
    requiresPuzzles: ["observatory-star-1", "observatory-star-2"],
  },
  "tree-ornaments": {
    landmark: "tree",
    clue: "Улаан байшингийн цаг, ягаан байшингийн хоёр аяга, нуурын ан цав, дурангийн оддыг холбо.",
    answer: "21-two-three-stars",
    requiresPuzzles: ["study-clock", "kitchen-grades", "lake-star-3", "observatory-star-3"],
    inspectNote: "Гурав дахь улаан бөмбөлөг дээр «цаг · хос · ан цав · од» гэж маажжээ.",
    answerLabels: { "21-two-three-stars": "21:00 · хоёр аяга · гурван од" },
  },
};

export function checkPuzzleSolution(
  puzzleId: PuzzleId,
  answer: string | ItemId,
  state: GameState
): boolean {
  const puzzle = PUZZLE_DEFINITIONS[puzzleId];
  if (puzzle.answer !== answer) return false;
  if (puzzle.requiresItems?.some((item) => !state.inventory.includes(item))) {
    return false;
  }
  if (
    puzzle.requiresPuzzles?.some(
      (required) => state.solvedPuzzles[required] !== true
    )
  ) {
    return false;
  }
  return true;
}

export function isChristmasTreeReady(state: GameState): boolean {
  return state.solvedPuzzles["tree-ornaments"] === true;
}

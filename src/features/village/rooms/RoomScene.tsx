"use client";

import { useState } from "react";
import type { ChapterId, GameState, ItemId, PuzzleId, View } from "../domain/types";
import { PUZZLE_DEFINITIONS } from "../content/puzzles";
import { LANTERN_PROMPTS } from "../content/letters";
import SceneFrame from "../components/SceneFrame";
import RoomDiorama from "./RoomDiorama";

const ROOMS: Record<Exclude<View, "village">, { title: string }> = {
  study: { title: "Улаан байшин" },
  kitchen: { title: "Нил ягаан байшин" },
  lake: { title: "Хөлдүү нуур" },
  observatory: { title: "Оргил байшин" },
  tree: { title: "Гацуур мод" },
};

const CHOICES: Partial<Record<PuzzleId, readonly string[]>> = {
  "study-letter": ["21:00", "18:00", "23:00"],
  "study-clock": ["21:00", "18:00", "23:00"],
  "study-box": ["❄★♥", "★♥❄", "♥❄★"],
  "kitchen-grades": ["read", "ignore", "tear"],
  "kitchen-fridge": ["open", "close", "knock"],
  "kitchen-light": ["on", "off", "ask cat"],
  "lake-star-1": ["tap", "leave"],
  "lake-star-2": ["tap", "leave"],
  "lake-star-3": ["tap", "leave"],
  "lake-key": ["take", "leave"],
  "tree-ornaments": ["21-two-three-stars", "23-three-two-stars", "18-one-three-stars"],
};

interface RoomSceneProps {
  view: View;
  state: GameState;
  waves: ChapterId[];
  onBack: () => void;
  onSolve: (puzzleId: PuzzleId, answer: string | ItemId) => boolean;
  onGift: () => void;
  onSelectItem: (itemId: ItemId | null) => void;
  onInspectItem: (itemId: ItemId) => void;
  onTrollTap: () => void;
  onBonus: (wave: ChapterId) => void;
}

export default function RoomScene(props: RoomSceneProps) {
  const [activePuzzle, setActivePuzzle] = useState<PuzzleId | null>(null);
  const room = ROOMS[props.view as keyof typeof ROOMS] ?? ROOMS.study;
  const activeDefinition = activePuzzle ? PUZZLE_DEFINITIONS[activePuzzle] : null;
  const alreadySolved = activePuzzle ? props.state.solvedPuzzles[activePuzzle] === true : false;
  const requiredItem = activeDefinition?.requiresItems?.[0];
  const itemReady = requiredItem && props.state.selectedItem === requiredItem;
  const answerOptions = activePuzzle ? CHOICES[activePuzzle] : undefined;

  const attempt = (answer: string | ItemId) => {
    if (!activePuzzle) return;
    if (props.onSolve(activePuzzle, answer)) setActivePuzzle(null);
  };
  const useSelectedItem = () => {
    if (!activePuzzle || !requiredItem) return;
    attempt(props.state.selectedItem ?? "fish");
  };

  return (
    <SceneFrame
      title={room.title}
      view={props.view}
      onBack={props.onBack}
      items={props.state.inventory}
      selectedItem={props.state.selectedItem}
      onSelectItem={props.onSelectItem}
      onInspectItem={props.onInspectItem}
    >
      <RoomDiorama view={props.view} solved={props.state.solvedPuzzles} onHotspot={setActivePuzzle} onSillTap={props.onTrollTap} />
      {props.waves.filter((wave) => roomForBonus(wave) === props.view).map((wave) => (
        <button key={wave} className={`room-bonus-object room-bonus-${wave}`} onClick={() => props.onBonus(wave)} aria-label={`${wave}-р нууц зүйл`}>
          {["", "✉", "♞", "✧", "⌁"][wave]}
        </button>
      ))}
      {props.view === "tree" && <button className="tree-gift-button" onClick={props.onGift}>Гацуурын доорх хайрцгийг нээх</button>}
      {activePuzzle && activeDefinition && (
        <section className={`mechanism-panel ${props.view === "tree" ? "tree-mechanism-panel" : ""}`} aria-live="polite">
          <div className="mechanism-heading">
            <span className="mechanism-icon">{alreadySolved ? "✓" : "◈"}</span>
            <div><b>{objectName(activePuzzle)}</b><small>{alreadySolved ? "Үүнийг нэгэнт шалгасан." : activeDefinition.clue}</small></div>
            <button aria-label="Хаах" onClick={() => setActivePuzzle(null)}>×</button>
          </div>
          {activeDefinition.inspectNote && <p className="mechanism-detail">{activeDefinition.inspectNote}</p>}
          {!alreadySolved && requiredItem ? (
            <button className={`mechanism-choice ${itemReady ? "choice-ready" : ""}`} onClick={useSelectedItem}>
              {itemReady ? `Хэрэглэх: ${props.state.selectedItem}` : `Халааснаасаа ${itemName(requiredItem)} сонго`}
            </button>
          ) : !alreadySolved && answerOptions ? (
            <div className="mechanism-choices">
              {answerOptions.map((answer) => (
                <button key={answer} className="mechanism-choice" onClick={() => attempt(answer)}>
                  {activeDefinition.answerLabels?.[answer] ?? answerLabel(answer)}
                </button>
              ))}
            </div>
          ) : !alreadySolved ? (
            <button className="mechanism-choice" onClick={() => attempt(activeDefinition.answer)}>{actionLabel(activePuzzle)}</button>
          ) : null}
          <p className="mechanism-footnote">{activePuzzle === "tree-ornaments" ? "Дөрвөн газраас олсон тэмдгээ эргэн сана." : "Буруу оролдсон ч юм эвдрэхгүй. Ихэнхдээ."}</p>
        </section>
      )}
      {props.view === "tree" && <div className="lantern-prompts"><span>Дэнлүүний цаасан дээр:</span><small>{LANTERN_PROMPTS[0]}</small></div>}
    </SceneFrame>
  );
}

function roomForBonus(wave: ChapterId): View {
  return (["village", "study", "kitchen", "lake", "tree"][wave] ?? "tree") as View;
}

function objectName(id: PuzzleId): string {
  return ({
    "study-letter": "Захидал", "study-clock": "Ханын цаг", "study-fire": "Камин зуух", "study-box": "Цантсан цонх", "study-drawer": "Ширээний шургуулга",
    "kitchen-grades": "Хөргөгчний наалт", "kitchen-fridge": "Хөргөгч", "kitchen-cat": "Муур", "kitchen-light": "Унтраалга",
    "lake-star-1": "Зүүн ан цав", "lake-star-2": "Голын ан цав", "lake-star-3": "Баруун ан цав", "lake-key": "Мөсөн доорх зүйл",
    "observatory-star-1": "Дурангийн эхний тэмдэг", "observatory-star-2": "Дурангийн хоёр дахь тэмдэг", "observatory-star-3": "Дурангийн гурав дахь тэмдэг",
    "tree-ornaments": "Гурав дахь улаан бөмбөлөг",
  } satisfies Record<PuzzleId, string>)[id];
}

function itemName(item: ItemId): string {
  return ({ matches: "шүдэнз", brassKey: "гуулин түлхүүр", fish: "загас", starKey: "одон түлхүүр" })[item];
}

function answerLabel(answer: string): string {
  if (answer === "read") return "Наалтыг унших";
  if (answer === "open") return "Бариулыг татах";
  if (answer === "tap") return "Мөсийг зөөлөн тогших";
  if (answer === "take") return "Түлхүүрийг авах";
  if (answer === "on") return "Гэрлийг асаах";
  if (answer === "leave") return "Одоохондоо орхих";
  if (answer === "21:00") return "21:00 болгох";
  if (answer === "18:00") return "18:00 болгох";
  if (answer === "23:00") return "23:00 болгох";
  return answer;
}

function actionLabel(id: PuzzleId): string {
  return id.startsWith("observatory-") ? "Оддыг дурангаар тэмдэглэх" : "Шалгаж үзэх";
}

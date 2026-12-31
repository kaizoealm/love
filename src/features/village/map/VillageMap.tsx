"use client";

import { useEffect, useState } from "react";
import type { ChapterId, GameState, ItemId, LandmarkId, View } from "../domain/types";
import SceneFrame from "../components/SceneFrame";
import EventSchedule from "../components/EventSchedule";
import WinterVillageArt from "./WinterVillageArt";

interface VillageMapProps {
  state: GameState;
  waves: ChapterId[];
  now: number;
  items: ItemId[];
  solvedCount: number;
  litRooms: { study: boolean; kitchen: boolean; lake: boolean; observatory: boolean };
  finaleReady: boolean;
  onEnter: (view: View) => void;
  onTrollTap: (landmark: LandmarkId) => void;
  onMoonTap: (tapCount: number) => void;
  onSelectItem: (item: ItemId | null) => void;
  onInspectItem: (item: ItemId) => void;
  onBonus: (wave: ChapterId) => void;
}

export default function VillageMap(props: VillageMapProps) {
  const [guide, setGuide] = useState(() => snowmanNudge(props.state));
  const solvedKey = Object.keys(props.state.solvedPuzzles).filter((key) => props.state.solvedPuzzles[key as keyof GameState["solvedPuzzles"]]).join("|");
  const wakeLevel = Number(props.litRooms.study) + Number(props.litRooms.kitchen) + Number(props.litRooms.observatory) + Number(props.finaleReady);
  const tapMoon = () => props.onMoonTap(props.state.trollTapCounts.observatory + 1);
  useEffect(() => setGuide(snowmanNudge(props.state)), [solvedKey]);
  const tapSnowman = () => {
    props.onTrollTap("snowman");
    setGuide(snowmanNudge(props.state));
  };
  return (
    <SceneFrame
      title=""
      view="village"
      items={props.items}
      selectedItem={props.state.selectedItem}
      onSelectItem={props.onSelectItem}
      onInspectItem={props.onInspectItem}
    >
      <div className="full-village">
        <WinterVillageArt
          onEnter={props.onEnter}
          onTrollTap={tapSnowman}
          onMoonTap={tapMoon}
          litLevel={wakeLevel}
          solvedCount={props.solvedCount}
          {...{
            studyLit: props.litRooms.study,
            kitchenLit: props.litRooms.kitchen,
            lakeLit: props.litRooms.lake,
            observatoryLit: props.litRooms.observatory,
            finaleReady: props.finaleReady,
          }}
        />
        <EventSchedule now={props.now} active={props.waves} progress={wakeLevel} />
        <div className="snowman-guide" role="status" aria-live="polite">{guide}</div>
        {props.waves.map((bonusWave) => (
          <button key={bonusWave} className={`bonus-object bonus-${bonusWave}`} onClick={() => props.onBonus(bonusWave)} aria-label={`${bonusWave}-р нэмэлт нууцыг шалгах`}>
            {["", "✉", "♟", "◉", "✦"][bonusWave]}
          </button>
        ))}
      </div>
    </SceneFrame>
  );
}

function snowmanNudge(state: GameState): string {
  const solved = state.solvedPuzzles;
  if (!solved["study-fire"]) return "Эхлээд тэр улаан байшин руу орж гэрэл, галаа асаачих, даарч үхлээ.";
  if (!solved["study-box"]) return "Цонхны цан дээр гурван дүрс байна. Дарааллыг нь санаад үз.";
  if (!solved["study-drawer"]) return "Гуулин түлхүүр ширээний шургуулганд таарна. Түлхүүр гэдэг ажилгүйдэх дургүй.";
  if (!solved["kitchen-grades"]) return "Одоо ягаан байшингийн хөргөгч дээрх хуудсыг унш. Наалт хүртэл дүн тавьдаг болж.";
  if (!solved["lake-star-3"]) return "Нуурын гурван ан цавыг зүүнээс нь эхэлж тогш. Мөс хариу бичихгүй ч гэрэл гаргана.";
  if (!solved["observatory-star-3"]) return "Одон түлхүүрээ аваад Оргил байшингийн дуранг гурвантаа тааруул.";
  if (!solved["tree-ornaments"]) return "Олсон цаг, хос, гурван ан цав, оддоо Гацуурын улаан бөмбөлөг дээр холбо.";
  return "За, энэ хэсэг дууслаа. Одоо бэлгийг нээж болно. Би энд харуул хийнэ, цалин авахгүй.";
}

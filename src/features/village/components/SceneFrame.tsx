import type { ReactNode } from "react";
import type { View } from "../domain/types";
import ChapterHeader from "./ChapterHeader";
import ItemBar from "./ItemBar";

interface SceneFrameProps {
  title: string;
  view: View;
  onBack?: () => void;
  children: ReactNode;
  items: Parameters<typeof ItemBar>[0]["items"];
  selectedItem: Parameters<typeof ItemBar>[0]["selected"];
  onSelectItem: Parameters<typeof ItemBar>[0]["onSelect"];
  onInspectItem: Parameters<typeof ItemBar>[0]["onInspect"];
}

export default function SceneFrame(props: SceneFrameProps) {
  return (
    <main className={`game-scene scene-${props.view}`}>
      <ChapterHeader
        onBack={props.onBack}
      />
      <section className="scene-content">
        {props.title && <h1 className="scene-title">{props.title}</h1>}
        {props.children}
      </section>
      <ItemBar
        items={props.items}
        selected={props.selectedItem}
        onSelect={props.onSelectItem}
        onInspect={props.onInspectItem}
      />
    </main>
  );
}

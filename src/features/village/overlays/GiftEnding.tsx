"use client";

import { getGiftEnding } from "../content/letters";
import type { GiftAnswer } from "../domain/types";

interface GiftEndingProps {
  answer: GiftAnswer;
  onAnswer: (answer: "yes" | "later") => void;
  onClose: () => void;
}

export default function GiftEnding({ answer, onAnswer, onClose }: GiftEndingProps) {
  const copy = getGiftEnding(answer);
  return (
    <div className="overlay-backdrop" role="presentation" onClick={onClose}>
      <section className="gift-ending" role="dialog" aria-modal="true" aria-labelledby="gift-title" onClick={(event) => event.stopPropagation()}>
        <span className="gift-stamp">12 · 31 · 20:00</span>
        <h2 id="gift-title">{answer ? copy.title : "Гацуурын доорх зүйл"}</h2>
        <p>{answer ? copy.text : "Нэг асуулт байгаа юм. Яаралгүй уншаад, хүсвэл хариулаарай."}</p>
        {!answer ? (
          <>
            <p className="gift-question">«Шинэ жилээр хамт алхах уу? Завгүй эсвэл хүсэхгүй байвал зүгээр ээ. Тайлбар хэрэггүй.»</p>
            <div className="gift-actions">
              <button className="button-primary" onClick={() => onAnswer("yes")}>Тэгье</button>
              <button className="button-quiet" onClick={() => onAnswer("later")}>Дараа ярья</button>
            </div>
          </>
        ) : (
          <button className="button-primary" onClick={onClose}>{copy.action}</button>
        )}
        {!answer && <button className="gift-dismiss" onClick={onClose}>Дараа үзье</button>}
      </section>
    </div>
  );
}

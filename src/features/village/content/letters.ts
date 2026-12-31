import type { GiftAnswer } from "../domain/types";

export const LANTERN_PROMPTS = [
  "Энэ жил өөртөө амлаж болох жижигхэн юм?",
  "Тухайн үедээ инээгээгүй ч одоо бодоход инээдтэй явдал?",
  "Тосгоноос авч явах огт хэрэггүй зүйл?",
] as const;

export const GIFT_ENDING_COPY: Record<
  Exclude<GiftAnswer, null> | "unanswered",
  { title: string; text: string; action: string }
> = {
  yes: {
    title: "За, тохирлоо.",
    text: "Тэгвэл нэг өдөр цай ууж, алхъя. Энгийн төлөвлөгөө, том зарлал хэрэггүй.",
    action: "За боллоо",
  },
  later: {
    title: "Тэгэлгүй яах вэ.",
    text: "Яарах хэрэггүй ээ. Энэ хариунд гунигтай хийл хөгжим явуулахгүй, амласан.",
    action: "Тосгон руу буцах",
  },
  unanswered: {
    title: "Хариу нь яарахгүй.",
    text: "Одоо хариулах албагүй, тайлбар ч хэрэггүй. Бэлгийг үзсэнд баярлалаа.",
    action: "Хаах",
  },
};

export function getGiftEnding(answer: GiftAnswer) {
  return GIFT_ENDING_COPY[answer ?? "unanswered"];
}

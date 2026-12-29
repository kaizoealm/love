"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";

/*
===============================================================================
SUPABASE SQL SETUP (Хэрэв хоёр утаснаас захидлуудаа бодитоор солилцох бол)
===============================================================================
create table if not exists public.village_letters (
  id uuid primary key default gen_random_uuid(),
  role text not null check (role in ('her', 'me')),
  prompt_index int not null check (prompt_index between 0 and 3),
  content text not null default '',
  unlock_at timestamptz not null default '2027-01-01T00:00:00+08:00',
  updated_at timestamptz not null default now(),
  unique (role, prompt_index)
);

alter table public.village_letters enable row level security;

create policy "read_after_midnight"
on public.village_letters for select
using (now() >= unlock_at);
===============================================================================
*/

// ============================================================================
// ТӨРЛҮҮД (TypeScript strict mode дээр алдаагүй ажиллана)
// ============================================================================
type Role = "her" | "me";
type ViewId = "lock" | "village" | "study" | "kitchen" | "lake" | "observatory" | "tree";
type RadioTrack = 0 | 1 | 2;

interface StudyState {
  letterRead: boolean;
  clockSolved: boolean;
  matches: boolean;
  fireLit: boolean;
  boxSolved: boolean;
  keyTaken: boolean;
  drawerOpened: boolean;
  completed: boolean;
}

interface KitchenState {
  gradesRead: boolean;
  fridgeOpen: boolean;
  fishTaken: boolean;
  catFed: boolean;
  switchOn: boolean;
  snacksTried: string[];
  completed: boolean;
}

interface LakeState {
  starsLit: number[];
  keyFound: boolean;
  bottleRead: boolean;
}

interface ObservatoryState {
  starsFound: number[];
  completed: boolean;
}

interface WishLantern {
  id: number;
  text: string;
  xPct: number;
  createdAt: number;
}

interface AppState {
  study: StudyState;
  kitchen: KitchenState;
  lake: LakeState;
  observatory: ObservatoryState;
  letters: { her: string[]; me: string[] };
  wishLanterns: WishLantern[];
  giftQuestion: string;
  giftAnswer: "yes" | "later" | null;
}

interface BagItem {
  id: "matches" | "brassKey" | "fish" | "starKey";
  name: string;
}

interface StarItem {
  id: number;
  x: number;
  y: number;
  title: string;
  text: string;
}

type ModalPayload =
  | { type: "note"; title: string; text: string }
  | { type: "unfinished" }
  | { type: "clock" }
  | { type: "box" }
  | { type: "openDrawer" }
  | { type: "studyNotes" }
  | { type: "grades" }
  | { type: "star"; star: StarItem }
  | { type: "bottleQuiz" }
  | { type: "lanternCompose" }
  | { type: "gift" };

// ============================================================================
// CONFIG — БҮХ ТЕКСТ, КОД, ОГНООГ ЭНЭ ХЭСГЭЭС ӨӨРЧИЛНӨ ҮҮ!
// Бэлгээ явуулахын өмнө SHOW_DEMO: false болгож, (жишээ) үгсийг солиорой.
// ============================================================================
const CONFIG = {
  APP_TITLE: "Чамд нэг нууц бий...",
  SHOW_DEMO: true,
  HER_CODE: "211226", // Эхэлсэн өдөр (жишээ)
  MY_CODE: "010101",  // Чиний буюу зохиогчийн горимын код
  CLOCK_HOUR: 21,     // Улаан байшингийн цаг дээр тааруулах цаг

  EVENTS: [
    {
      id: "footprints",
      time: "2026-12-29T00:00:00+08:00",
      dateLabel: "12/29 · 00:00",
      badge: "Од харвах шөнө",
      title: "Анхны мөр ба Од харвах шөнө",
      desc: "Тэнгэрт од харваж, нуур руу хөтлөх гэрэлт мөр гарна. Модон дээрх шар шувууг дарж үзээрэй.",
    },
    {
      id: "aurora",
      time: "2026-12-30T00:00:00+08:00",
      dateLabel: "12/30 · 00:00",
      badge: "Хойд туйлын туяа",
      title: "Хойд туйлын туяа ба Хүслийн хонх",
      desc: "Тэнгэрт Aurora туяа долгиолж, зөгнөл хэлдэг Хүслийн хонх бий болно.",
    },
    {
      id: "ice_fish",
      time: "2026-12-30T18:00:00+08:00",
      dateLabel: "12/30 · 18:00",
      badge: "Алтан загас",
      title: "Мөсөн дэнлүү ба Алтан загас",
      desc: "Зам дагуу гэрлүүд асаж, нуурын мөсөн доогуур алтан загас сэлэн шилэн лонх нээгдэнэ.",
    },
    {
      id: "lanterns",
      time: "2026-12-31T12:00:00+08:00",
      dateLabel: "12/31 · 12:00",
      badge: "Дэнлүүний өдөр",
      title: "Тэнгэрийн дэнлүү хөөргөх",
      desc: "Алтан дэнлүүнүүд хөөрч, өөрийнхөө хүслийг бичээд тэнгэр өөд нисгэх боломжтой болно ✨",
    },
    {
      id: "final_ten",
      time: "2026-12-31T23:50:00+08:00",
      dateLabel: "12/31 · 23:50",
      badge: "Алтан үдэш",
      title: "Сүүлийн 10 минут — Алтан үдэш",
      desc: "Бүх байшинг гацуур модтой холбосон баярын гэрлэн чимэглэл асаж эхэлнэ.",
    },
    {
      id: "midnight",
      time: "2027-01-01T00:00:00+08:00",
      dateLabel: "2027/01/01 · 00:00",
      badge: "Шинэ жил ✨",
      title: "Яг Шинэ жилийн шөнө ✨",
      desc: "Алтан цас, салют, хоёр талын 4 лацтай захидал болон гол бэлэг зэрэг нээгдэнэ!",
    },
  ] as const,

  LOCK: {
    hint: "Энд чиний нэртэй нэг нууц бий...",
    wrong: [
      "Өөөө биш ээ 👀",
      "Арай ч үгүй байх аа, жаахан бодоод үз!",
      "Заа, нэг шивнэх үү? Бидний эхэлсэн өдөр шүү дээ 😄",
      "Одоо бүр санаатай дарж байгаа юм уу 😂",
    ] as const,
  },

  OWL_NOTE: {
    title: "Шар шувууны захиас 🦉",
    text: "(жишээ) Энд яарах шаардлагагүй шүү. Эхлээд Улаан байшингийн дуусаагүй захидлаас эхлээд, дараа нь муур, хөлдүү нуур, оргилын оддыг тайван үзээрэй.",
  },

  MOON_LINES: [
    "Сар шивнэж байна: 'Энэ шөнө чинь инээмсэглэлээр дүүрэн байг.'",
    "Жижиг санамж: 'Халуун какао ууж байгаад үзвэл бүр дулаахан ☕'",
    "Хөөе, сар хүртэл тогшдог их сониуч хүн шүү 😄",
  ] as const,

  FORTUNES: [
    "Өнөөдрийн таамаг: Шалтгаангүй инээх мөч заавал гарч ирнэ.",
    "Дараагийн алхам чинь бодсоноос ч дулаахан байх болно.",
    "2027 оны түлхүүр үг: зөөлөн, дулаахан, хөөрхөн ✨",
    "Санамж: 'Даараагүй ээ' гэхээсээ өмнө бээлийгээ өмсөөрэй 😂",
    "Нэг сайхан гэнэтийн зүйл чамайг хүлээж байна.",
  ] as const,

  STUDY: {
    unfinishedTitle: "Дуусаагүй захидал...",
    unfinishedText: [
      "(жишээ) Ингэж их таалагдана гэж анх огт төлөвлөөгүй юм шүү. Зүгээр л дахиад нэг мессеж, тэгээд дахиад нэг... гэсээр оройны 21:00 цаг болсон ч анзаараагүй.",
      "(жишээ) Хүйтэн өдөр дулаан өрөөнд ороод ирэх шиг л чиний ярих дуу, бичсэн үгс тайван байдаг...",
    ] as const,
    windowSymbols: ["❄", "★", "♥"] as const,
    notes: [
      {
        title: "Бид яаж эхэлсэн бэ",
        text: "(жишээ) Эхэндээ энгийн л нэг яриа шиг байсан. Гэхдээ дараа нь утасныхаа дэлгэц рүү шалтгаангүй инээмсэглэж байгаагаа бариад өөрөө ч гайхсан шүү.",
      },
      {
        title: "Хэзээ мэдсэн бэ",
        text: "(жишээ) Чиний тухай бодохоор нэг л тийм дулаахан, шинэ жил дөхчихсөн юм шиг догдолсон мэдрэмж төрдөг болсон.",
      },
      {
        title: "Хэлж амжаагүй үг",
        text: "(жишээ) Үнэндээ анхандаа их сандарч байсан. Мэдэгдээгүй байгаасай гэж найдаж байна... гэхдээ лав мэдэгдчихсэн байх аа 😄",
      },
    ] as const,
  },

  REPORT_CARD: {
    title: "2026 оны албан ёсны бус дүнгийн хуудас",
    subtitle: "(Зөвхөн инээх зориулалттай хөргөгчний наалт 😄)",
    rows: [
      { label: "Инээд нь тоглоом дуусахаас өмнө гарах", grade: "A+" },
      { label: '"Даараагүй ээ" гэж хэлэх чадвар', grade: "S+" },
      { label: "Хүмүүсийн жижиг зүйлийг санах", grade: "100/100" },
      { label: "Хөөрхөн байх хичээл", grade: "Онц+++" },
      { label: "Хугацаа барих / эрт унтах", grade: "Ярилтгүй 😂" },
    ] as const,
    note: "(жишээ) Дүгнэлт: 2027 онд заавал хамт өнгөрүүлэхийг хатуу зөвлөв!",
  },

  KITCHEN_SNACKS: [
    {
      id: "cocoa",
      icon: "☕",
      name: "Халуун какао",
      title: "Анзаарсан жижиг зүйл #1",
      text: "(жишээ) Чи 'даараагүй ээ' гэдэг ч гар чинь үргэлж мөс шиг хүйтэн байдаг. Дараагийн удаа халуун какао заавал авч өгнө өө.",
    },
    {
      id: "cookie",
      icon: "🍪",
      name: "Жигнэмэг",
      title: "Анзаарсан жижиг зүйл #2",
      text: "(жишээ) Чиний инээд яг онигоо дуусахаас өмнө гарчихдаг нь үнэхээр хөөрхөн санагддаг.",
    },
    {
      id: "mandarin",
      icon: "🍊",
      name: "Мандарин",
      title: "Анзаарсан жижиг зүйл #3",
      text: "(жишээ) Шинэ жилийн хамгийн гоё үнэр бол мандарин. Чи хүмүүсийн хэлсэн жижигхэн зүйлийг ч марталгүй санадаг нь надад их таалагдсан.",
    },
    {
      id: "cake",
      icon: "🍰",
      name: "Бялуу",
      title: "Амттай завсарлага",
      text: "(жишээ) Энэ бялуу чамд зориулсан бонус! Харин гэрлээ асаахын тулд муурандаа загас өгөхөө битгий мартаарай 😄",
    },
  ] as const,

  SNOWMAN_JOKES: [
    "Би хамартайгаа нийлээд луувангийн цалинтай цасан хүн байна!",
    "Хөөе, намайг хайлтал битгий халуун цай уугаарай 😂",
    "Улаан байшингаас эхлээд гацуур мод хүртэл бүх гэрэл асахаар их дулаахан харагддаг шүү.",
  ] as const,

  LAKE_STAR_WHISPERS: [
    "Анхны туяа сэрлээ ✨",
    "Бас нэг дулаахан дурсамж гэрэлтлээ ⭐",
    "Бүх одод сэрлээ — Одон түлхүүр гарч ирж байна!",
  ] as const,

  QUIZ_2026: {
    title: "Мөсөн доорх шилэн лонх 🍾",
    subtitle: "2026 оны хөгжилтэй жижиг асуулт (аль ч хариу зөв шүү 😄)",
    question: "Хэрэв бид хоёр өвлийн орой хамт алхвал аль нь түрүүлж даарах бол?",
    options: [
      { label: "Чи (гэхдээ 'даараагүй' гэнэ)", reply: "Яг тийм 😂 Бээлийгээ мартсан ч гүрийнэ!" },
      { label: "Би (гэхдээ хэлэхгүй)", reply: "Шударга хариулт байна. Тэгвэл халуун цай хоёулаа ууя ☕" },
      { label: "Цасан хүн (тэр нүцгэн байгаа)", reply: "Хамгийн ухаалаг хариулт 😂 Цасан хүнд ороолт өгчихье!" },
    ] as const,
  },

  OBSERVATORY_STARS: [
    {
      id: 0,
      x: 280,
      y: 260,
      title: "Цастай алхалт",
      text: "(жишээ) 2027 онд хамтдаа гар хөлөө даартал цастай гудамжаар алхмаар байна.",
    },
    {
      id: 1,
      x: 910,
      y: 240,
      title: "Нөгөө нэг газар",
      text: "(жишээ) Ярьж байсан нөгөө гоё газраараа хамтдаа ороод үзье.",
    },
    {
      id: 2,
      x: 600,
      y: 640,
      title: "Бүх л жижиг яриа",
      text: "(жишээ) Өдөр болсон хамгийн энгийн, уйтгартай гэдэг жижиг зүйлсийг чинь ч сонсоод л баймаар байна.",
    },
  ] as readonly StarItem[],
  OBSERVATORY_FINAL:
    "Сүүлийн нэг зүйл үлдлээ... тэр гацуур модны доор нуучихсан байгаа шүү. Яг 00:00-д хамт нээе! ✨",

  LETTER_PROMPTS: [
    "2027 онд юу хүсэж байна? (юу ч байж болно)",
    "Бид хоёр хамтдаа хийгээсэй гэж хүсэж байгаа зүйл?",
    "Намайг мэдээсэй гэж хүсдэг нэг зүйл?",
    "Шинэ жилийн нууц захидал (дурын)",
  ] as const,

  MY_SAMPLE_LETTERS: [
    "(жишээ) 2027 он чамд үнэхээр зөөлөн, дулаахан, баяр хөөртэй жил байгаасай гэж хүсэж байна.",
    "(жишээ) Орой болсон ч салах дургүй тийм олон гоё үдшийг хамт өнгөрүүлмээр байна.",
    "(жишээ) Чамтай танилцсанаасаа хойш өдөр бүр бага зэрэг илүү сайхан болж байгаа. Үнэхээр баяртай байна шүү.",
    "(жишээ) Сүүлийн нэг хүслээ гацуур модны доорх улаан бэлгэнд нуучихсан. Яг 00:00-д нээж үзээрэй ❤️",
  ] as const,

  GIFT_QUESTION:
    "2027 оныг чиний найз залуу болж эхлүүлмээр байна. Энэ хүслийг минь биелүүлээд өгөөч? ✨",
  GIFT_YES:
    "2027 он үнэхээр гоё эхэллээ ❤️ Энэ дэлгэцийн зургийг аваад над руу явуулаарай!",
  GIFT_LATER:
    "Төвөггүй шүү, тайван бодоорой. Чамтай хамт энэ жилийг эхлүүлсэндээ аль хэдийн баяртай байна 🙂",
};

const getEventTimeMs = (id: string): number => {
  const found = CONFIG.EVENTS.find((e) => e.id === id);
  return Date.parse(found ? found.time : "2027-01-01T00:00:00+08:00");
};

const MIDNIGHT_MS = getEventTimeMs("midnight");

// ============================================================================
// ХАДГАЛАЛТ (SSR hydration алдаагүй)
// ============================================================================
const STORAGE_KEY = "village-mn-v5";

const DEFAULT_STATE: AppState = {
  study: {
    letterRead: false,
    clockSolved: false,
    matches: false,
    fireLit: false,
    boxSolved: false,
    keyTaken: false,
    drawerOpened: false,
    completed: false,
  },
  kitchen: {
    gradesRead: false,
    fridgeOpen: false,
    fishTaken: false,
    catFed: false,
    switchOn: false,
    snacksTried: [],
    completed: false,
  },
  lake: {
    starsLit: [],
    keyFound: false,
    bottleRead: false,
  },
  observatory: {
    starsFound: [],
    completed: false,
  },
  letters: {
    her: ["", "", "", ""],
    me: [...CONFIG.MY_SAMPLE_LETTERS],
  },
  wishLanterns: [],
  giftQuestion: CONFIG.GIFT_QUESTION,
  giftAnswer: null,
};

function loadSavedState(): AppState {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem("village-mn-v4");
    if (!raw) return DEFAULT_STATE;
    const p = JSON.parse(raw) as Partial<AppState> & {
      lake?: Partial<LakeState> & { starsFound?: number[] };
    };
    if (!p || typeof p !== "object") return DEFAULT_STATE;
    const legacyStars = Array.isArray(p.lake?.starsLit)
      ? p.lake.starsLit
      : Array.isArray(p.lake?.starsFound)
        ? p.lake.starsFound
        : [];
    return {
      study: { ...DEFAULT_STATE.study, ...(p.study ?? {}) },
      kitchen: {
        ...DEFAULT_STATE.kitchen,
        ...(p.kitchen ?? {}),
        snacksTried: Array.isArray(p.kitchen?.snacksTried) ? p.kitchen.snacksTried : [],
      },
      lake: {
        starsLit: legacyStars,
        keyFound: Boolean(p.lake?.keyFound),
        bottleRead: Boolean(p.lake?.bottleRead),
      },
      observatory: {
        ...DEFAULT_STATE.observatory,
        ...(p.observatory ?? {}),
        starsFound: Array.isArray(p.observatory?.starsFound) ? p.observatory.starsFound : [],
      },
      letters: {
        her:
          Array.isArray(p.letters?.her) && p.letters.her.length === 4
            ? p.letters.her
            : ["", "", "", ""],
        me:
          Array.isArray(p.letters?.me) && p.letters.me.length === 4
            ? p.letters.me
            : [...CONFIG.MY_SAMPLE_LETTERS],
      },
      wishLanterns: Array.isArray(p.wishLanterns) ? p.wishLanterns.slice(-12) : [],
      giftQuestion:
        typeof p.giftQuestion === "string" && p.giftQuestion.trim()
          ? p.giftQuestion
          : CONFIG.GIFT_QUESTION,
      giftAnswer: p.giftAnswer === "yes" || p.giftAnswer === "later" ? p.giftAnswer : null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function saveState(next: AppState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Хувийн горим / багтаамж дүүрсэн үед алгасна
  }
}

// ============================================================================
// WEB AUDIO ДУУ ЧИМЭЭНИЙ ХӨДӨЛГҮҮР (2 аятай радиотой)
// ============================================================================
class CozyAudio {
  private ctx: AudioContext | null = null;
  public muted = false;
  private radioTimer: ReturnType<typeof setInterval> | null = null;
  private track: RadioTrack = 0;
  private idx = 0;

  ensure(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    try {
      if (!this.ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  tone(freq: number, dur = 0.25, type: OscillatorType = "sine", vol = 0.045, delay = 0) {
    try {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.05);
    } catch {}
  }

  click() { this.tone(560, 0.06, "triangle", 0.032); }
  bell() {
    [784, 1175, 1568].forEach((f, i) => this.tone(f, 0.9, "sine", 0.042 - i * 0.01, i * 0.03));
  }
  cuckoo() {
    this.tone(698, 0.16, "sine", 0.055, 0);
    this.tone(554, 0.22, "sine", 0.055, 0.18);
  }
  fire() {
    this.tone(180, 0.5, "triangle", 0.048, 0);
    this.tone(260, 0.45, "sine", 0.038, 0.08);
    this.tone(392, 0.6, "sine", 0.032, 0.16);
  }
  chime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.85, "sine", 0.04, i * 0.08));
  }
  sparkle() {
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) =>
      this.tone(f, 0.82, "triangle", 0.035, i * 0.055)
    );
  }
  ripple() {
    this.tone(520, 0.35, "sine", 0.038, 0);
    this.tone(780, 0.55, "sine", 0.028, 0.07);
    this.tone(1040, 0.75, "sine", 0.022, 0.14);
  }
  crunch() {
    this.tone(320, 0.08, "square", 0.022, 0);
    this.tone(420, 0.09, "triangle", 0.028, 0.06);
  }
  meow() {
    this.tone(580, 0.14, "sine", 0.042, 0);
    this.tone(720, 0.16, "sine", 0.038, 0.09);
    this.tone(480, 0.22, "sine", 0.032, 0.19);
  }
  purr() {
    this.tone(92, 0.28, "sine", 0.042, 0);
    this.tone(112, 0.26, "sine", 0.032, 0.2);
  }
  seal() {
    this.tone(290, 0.14, "triangle", 0.045, 0);
    this.tone(587, 0.28, "sine", 0.038, 0.09);
  }
  fireworkPop() {
    this.tone(140, 0.22, "triangle", 0.05, 0);
    this.tone(660, 0.18, "sine", 0.028, 0.08);
    this.tone(988, 0.26, "sine", 0.022, 0.12);
  }

  setRadioTrack(track: RadioTrack) {
    this.track = track;
    if (this.radioTimer) {
      clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
    if (track === 0 || this.muted) return;

    const musicBox = [392, 493.88, 587.33, 493.88, 440, 523.25, 659.25, 523.25, 392, 587.33, 783.99, 659.25];
    const lofiWinter = [261.63, 329.63, 392, 349.23, 293.66, 349.23, 440, 392];
    const notes = track === 1 ? musicBox : lofiWinter;
    const tempo = track === 1 ? 420 : 620;

    this.radioTimer = setInterval(() => {
      if (this.track === 0 || this.muted) return;
      const f = notes[this.idx++ % notes.length];
      if (f === undefined) return;
      if (this.track === 1) {
        this.tone(f, 0.68, "triangle", 0.03);
        if (this.idx % 4 === 1) this.tone(f / 2, 1.0, "sine", 0.015);
      } else {
        this.tone(f, 0.9, "sine", 0.026);
        this.tone(f * 1.5, 0.75, "sine", 0.011, 0.08);
        if (this.idx % 2 === 1) this.tone(f / 2, 1.1, "triangle", 0.016);
      }
    }, tempo);
  }

  stopAll() {
    this.track = 0;
    if (this.radioTimer) {
      clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
  }
}

const sfx = new CozyAudio();

// ============================================================================
// ХАРАГДАХ БАЙДЛЫН ТУСЛАХУУД (Grain, SkyCanvas, Цүнхний икон)
// ============================================================================
function PaperGrain() {
  return (
    <svg
      className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.04] mix-blend-overlay"
      aria-hidden="true"
    >
      <filter id="mn-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#mn-grain)" />
    </svg>
  );
}

function SkyCanvas({
  lanternsOn,
  denseLanterns,
  goldenSnow,
  fireworksTrigger,
  indoors,
}: {
  lanternsOn: boolean;
  denseLanterns: boolean;
  goldenSnow: boolean;
  fireworksTrigger: number;
  indoors: boolean;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<
    { x: number; y: number; dx: number; dy: number; life: number; maxLife: number; size: number; col: string }[]
  >([]);
  const lastFireRef = useRef(0);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    let raf = 0;
    let flakes: { x: number; y: number; r: number; v: number; p: number; drift: number }[] = [];
    let lanterns: { x: number; y: number; v: number; s: number; p: number }[] = [];

    const resize = () => {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
      const count = Math.min(130, Math.floor(cv.width / 7 + 44));
      flakes = Array.from({ length: count }, () => {
        const z = Math.random();
        return {
          x: Math.random() * cv.width,
          y: Math.random() * cv.height,
          r: z * 2.3 + 0.6,
          v: z * 0.85 + 0.22,
          p: Math.random() * Math.PI * 2,
          drift: (Math.random() - 0.5) * 0.2,
        };
      });
      const lanternCount = denseLanterns ? 20 : 10;
      lanterns = Array.from({ length: lanternCount }, (_, i) => ({
        x: Math.random() * cv.width,
        y: cv.height * (0.12 + Math.random() * 0.84),
        v: 0.22 + Math.random() * 0.3,
        s: 0.62 + Math.random() * 0.58,
        p: i * 1.4,
      }));
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = (t: number) => {
      const W = cv.width;
      const H = cv.height;
      ctx.clearRect(0, 0, W, H);

      if (lanternsOn && !indoors) {
        for (const l of lanterns) {
          if (!calm) {
            l.y -= l.v;
            l.x += Math.sin(t / 2200 + l.p) * 0.25;
          }
          if (l.y < -36) {
            l.y = H + 28;
            l.x = Math.random() * W;
          }
          const g = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, 20 * l.s);
          g.addColorStop(0, "rgba(255, 226, 145, 0.92)");
          g.addColorStop(0.5, "rgba(244, 162, 68, 0.32)");
          g.addColorStop(1, "rgba(244, 162, 68, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(l.x, l.y, 20 * l.s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffe49a";
          ctx.fillRect(l.x - 3.8 * l.s, l.y - 5.5 * l.s, 7.6 * l.s, 11 * l.s);
        }
      }

      ctx.fillStyle = goldenSnow ? "#fff0be" : "#eef4ff";
      for (const f of flakes) {
        if (!calm) {
          f.y += f.v;
          f.x += Math.sin(t / 1600 + f.p) * 0.26 + f.drift;
        }
        if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
        if (f.x < -8) f.x = W + 8;
        if (f.x > W + 8) f.x = -8;
        ctx.globalAlpha = indoors ? 0.08 : 0.28 + f.r / 4.6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      sparksRef.current = sparksRef.current.filter((p) => p.life > 0);
      for (const p of sparksRef.current) {
        p.life -= 1;
        p.x += p.dx;
        p.y += p.dy;
        p.dy += 0.032;
        p.dx *= 0.985;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [lanternsOn, denseLanterns, goldenSnow, indoors]);

  useEffect(() => {
    if (fireworksTrigger <= lastFireRef.current) return;
    lastFireRef.current = fireworksTrigger;
    const cv = ref.current;
    if (!cv) return;
    const palette = ["#f4cf7a", "#ff8fa3", "#9fd8ff", "#d4f7c5", "#ffe7b3"] as const;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let b = 0; b < 5; b++) {
      timers.push(
        setTimeout(() => {
          sfx.fireworkPop();
          const x = cv.width * (0.16 + Math.random() * 0.68);
          const y = cv.height * (0.1 + Math.random() * 0.36);
          const col = palette[b % palette.length] ?? "#f4cf7a";
          for (let i = 0; i < 38; i++) {
            const a = (i / 38) * Math.PI * 2;
            const sp = 1.1 + Math.random() * 2.9;
            sparksRef.current.push({
              x, y,
              dx: Math.cos(a) * sp,
              dy: Math.sin(a) * sp,
              life: 60 + Math.random() * 22,
              maxLife: 82,
              size: 1.5 + Math.random() * 1.8,
              col,
            });
          }
        }, b * 240)
      );
    }
    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [fireworksTrigger]);

  return (
    <canvas
      ref={ref}
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
      aria-hidden="true"
    />
  );
}

function BagIcon({ id }: { id: BagItem["id"] }) {
  if (id === "matches") {
    return (
      <svg viewBox="0 0 36 36" className="h-5 w-5 shrink-0">
        <rect x="6" y="13" width="24" height="16" rx="2.5" fill="#9c3f50" stroke="#f4cf7a" strokeWidth="1.5" />
        <rect x="10" y="16.5" width="16" height="9" rx="1" fill="#fffaf0" />
        <line x1="15" y1="6" x2="15" y2="14" stroke="#e3b67a" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="15" cy="5.5" r="2.8" fill="#d94e34" />
        <line x1="21" y1="7" x2="21" y2="14" stroke="#e3b67a" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="21" cy="6.5" r="2.8" fill="#d94e34" />
      </svg>
    );
  }
  if (id === "brassKey") {
    return (
      <svg viewBox="0 0 36 36" className="h-5 w-5 shrink-0">
        <circle cx="12" cy="18" r="6" fill="none" stroke="#f4cf7a" strokeWidth="3" />
        <line x1="18" y1="18" x2="31" y2="18" stroke="#f4cf7a" strokeWidth="3" strokeLinecap="round" />
        <line x1="25" y1="18" x2="25" y2="23" stroke="#f4cf7a" strokeWidth="2.5" />
        <line x1="29" y1="18" x2="29" y2="22" stroke="#f4cf7a" strokeWidth="2.5" />
      </svg>
    );
  }
  if (id === "fish") {
    return (
      <svg viewBox="0 0 36 36" className="h-5 w-5 shrink-0">
        <path d="M9 18 C13 10, 24 10, 29 18 C24 26, 13 26, 9 18 Z" fill="#89b8d4" stroke="#e3f1fa" strokeWidth="1.2" />
        <polygon points="9,18 3,12 3,24" fill="#6d9cb8" />
        <circle cx="22.5" cy="16.5" r="1.7" fill="#1b263b" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className="h-5 w-5 shrink-0">
      <path d="M11 8 L13 13 L18 14 L14 17 L15 22 L11 19 L7 22 L8 17 L4 14 L9 13 Z" fill="#ffe07d" />
      <line x1="16" y1="18" x2="31" y2="18" stroke="#ffe07d" strokeWidth="3" strokeLinecap="round" />
      <line x1="26" y1="18" x2="26" y2="24" stroke="#ffe07d" strokeWidth="2.5" />
    </svg>
  );
}

// ============================================================================
// ҮНДСЭН КОМПОНЕНТ: WinterVillage
// ============================================================================
export default function WinterVillage() {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [view, setView] = useState<ViewId>("lock");
  const [role, setRole] = useState<Role>("her");
  const [typed, setTyped] = useState("");
  const [wrongCount, setWrongCount] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [heartGrow, setHeartGrow] = useState(false);

  const [muted, setMuted] = useState(false);
  const [radioTrack, setRadioTrack] = useState<RadioTrack>(0);
  const [thought, setThought] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalPayload | null>(null);
  const [eventsOpen, setEventsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [timeOverride, setTimeOverride] = useState<number | null>(null);
  const [fireworksTrigger, setFireworksTrigger] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [nowMs, setNowMs] = useState<number>(() => Date.parse("2026-12-28T22:00:00+08:00"));

  const thoughtTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const moonTapRef = useRef(0);

  useEffect(() => {
    const saved = loadSavedState();
    const timer = setTimeout(() => {
      setState(saved);
      setNowMs(Date.now());
      setHydrated(true);
    }, 0);
    document.title = CONFIG.APP_TITLE;

    const id = "wv-mn-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400..700;1,400..600&family=Nunito:wght@400;600;700;800&display=swap";
      document.head.appendChild(link);
    }

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    sfx.muted = muted;
    if (muted) sfx.stopAll();
    else if (radioTrack > 0) sfx.setRadioTrack(radioTrack);
  }, [muted, radioTrack]);

  useEffect(() => {
    const onMove = (e: MouseEvent | TouchEvent) => {
      const pt = "touches" in e ? e.touches[0] : e;
      if (!pt) return;
      setMousePos({
        x: Math.max(0, Math.min(1, pt.clientX / Math.max(1, window.innerWidth))),
        y: Math.max(0, Math.min(1, pt.clientY / Math.max(1, window.innerHeight))),
      });
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
    };
  }, []);

  useEffect(() => {
    return () => {
      sfx.stopAll();
      if (thoughtTimer.current) clearTimeout(thoughtTimer.current);
    };
  }, []);

  const say = useCallback((msg: string | null) => {
    if (!msg) return;
    setThought(msg);
    if (thoughtTimer.current) clearTimeout(thoughtTimer.current);
    thoughtTimer.current = setTimeout(() => setThought(null), 4000);
  }, []);

  const fireBurst = useCallback(() => setFireworksTrigger((n) => n + 1), []);

  // Одоогийн цаг + Амьд Event төлөвүүд
  const effectiveNow = timeOverride ?? nowMs;
  const evFootprints = effectiveNow >= getEventTimeMs("footprints");
  const evAurora = effectiveNow >= getEventTimeMs("aurora");
  const evIceFish = effectiveNow >= getEventTimeMs("ice_fish");
  const evLanterns = effectiveNow >= getEventTimeMs("lanterns");
  const evFinalTen = effectiveNow >= getEventTimeMs("final_ten");
  const isMidnight = effectiveNow >= MIDNIGHT_MS;

  const activeEventsCount = CONFIG.EVENTS.filter((e) => effectiveNow >= Date.parse(e.time)).length;
  const latestActiveEvent = useMemo(() => {
    let found: (typeof CONFIG.EVENTS)[number] | null = null;
    for (const ev of CONFIG.EVENTS) {
      if (effectiveNow >= Date.parse(ev.time)) found = ev;
    }
    return found;
  }, [effectiveNow]);
  const nextEvent = useMemo(
    () => CONFIG.EVENTS.find((ev) => effectiveNow < Date.parse(ev.time)) ?? null,
    [effectiveNow]
  );

  const lightsCount =
    (state.study.completed ? 1 : 0) +
    (state.kitchen.completed ? 1 : 0) +
    (state.observatory.completed ? 1 : 0);

  const lanternsOn = evLanterns || state.observatory.completed || evFinalTen || isMidnight;

  const countdownText = useMemo(() => {
    if (!hydrated) return "—";
    if (isMidnight) return "00:00";
    const diff = Math.max(0, MIDNIGHT_MS - effectiveNow);
    const total = Math.floor(diff / 1000);
    const d = Math.floor(total / 86400);
    const h = Math.floor((total % 86400) / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const p = (n: number) => String(n).padStart(2, "0");
    return d > 0 ? `${d} өдөр ${p(h)}:${p(m)}:${p(s)}` : `${p(h)}:${p(m)}:${p(s)}`;
  }, [hydrated, isMidnight, effectiveNow]);

  const bagItems = useMemo<BagItem[]>(() => {
    const arr: BagItem[] = [];
    if (state.study.matches && !state.study.fireLit) arr.push({ id: "matches", name: "Шүдэнз" });
    if (state.study.keyTaken && !state.study.drawerOpened) arr.push({ id: "brassKey", name: "Түлхүүр" });
    if (state.kitchen.fishTaken && !state.kitchen.catFed) arr.push({ id: "fish", name: "Загас" });
    if (state.lake.keyFound) arr.push({ id: "starKey", name: "Одон түлхүүр" });
    return arr;
  }, [state]);

  // Ухаалаг Романтик Хөтөч
  const guideInfo = useMemo<{ title: string; text: string; target?: ViewId; cta?: string }>(() => {
    if (view === "study") {
      if (!state.study.letterRead) {
        return { title: "1 / 5 · Эхний захидал", text: "Ширээн дээрх дуусаагүй захидлыг зөөлөн дарж уншаарай." };
      }
      if (!state.study.clockSolved) {
        return { title: "2 / 5 · Ханын цаг", text: `Захидалд дурдсанаар ханын цагийг дарж оройны ${CONFIG.CLOCK_HOUR}:00 цагт тааруулаарай.` };
      }
      if (!state.study.fireLit) {
        return { title: "3 / 5 · Дулаан гал", text: "Шүдэнзтэй болчихлоо! Камин зуухан дээр дарж өрөөгөө дулаацуулъя." };
      }
      if (!state.study.boxSolved) {
        return { title: "4 / 5 · Цонхны тэмдэг", text: "Цонхны цанан дээр гэрэлтсэн ❄ ★ ♥ тэмдгүүдийг хайрцганд оруулаарай." };
      }
      if (!state.study.drawerOpened) {
        return { title: "5 / 5 · Нууц тэмдэглэл", text: "Олсон түлхүүрээрээ ширээний шургуулгыг онгойлгоод уншаарай." };
      }
      return {
        title: "Улаан байшин гэрэлтлээ ★",
        text: "Энэ байшин дулаахан боллоо. Дараагийн алхам — Нил ягаан байшинд хөөрхөн муур хүлээж байгаа.",
        target: "kitchen",
        cta: "Нил ягаан байшин руу →",
      };
    }
    if (view === "kitchen") {
      if (!state.kitchen.fridgeOpen) {
        return { title: "1 / 4 · Хөргөгч", text: "Баруун талын хөргөгчний бариул дээр дарж нээгээрэй. Урд нь 2026 оны дүн наасан шүү 😄" };
      }
      if (!state.kitchen.fishTaken) {
        return { title: "2 / 4 · Амттай загас", text: "Хөргөгч доторх загасан жигнэмэгийг аваарай." };
      }
      if (!state.kitchen.catFed) {
        return { title: "3 / 4 · Хөөрхөн муур", text: "Загасаа унтраалган дээр сууж байгаа мууранд өгч эрхлүүлээрэй." };
      }
      if (!state.kitchen.switchOn) {
        return { title: "4 / 4 · Гэрэл асаах", text: "Муур цадаад унтлаа! Одоо гэрлийн унтраалгыг дараад өрөөгөө гэрэлтүүлээрэй." };
      }
      return {
        title: "Нил ягаан байшин гэрэлтлээ ★",
        text: "Радионы 2 аяыг солиод сонсож, амттай зүйлсээ дарж үзээрэй. Дараа нь Хөлдүү нуур руу явъя!",
        target: "lake",
        cta: "Хөлдүү нуур руу →",
      };
    }
    if (view === "lake") {
      if (state.lake.starsLit.length < 3) {
        return {
          title: `Хөлдүү нуур (${state.lake.starsLit.length}/3)`,
          text: "Мөсөн доорх 3 цантсан хэсгийг хуруугаараа зөөлөн дарж оддыг гэрэлтүүлээрэй ✨",
        };
      }
      if (!state.lake.keyFound) {
        return { title: "Одон түлхүүр гарлаа!", text: "Нуурын голд гэрэлтэж буй түлхүүр дээр дарж аваарай 🔑" };
      }
      return {
        title: "Түлхүүртэй боллоо ★",
        text: "Одоо Оргил байшингийн дуран цэлмэг болсон! Тэнд 2027 оны 3 хүсэл нуугдсан.",
        target: "observatory",
        cta: "Оргил байшин руу →",
      };
    }
    if (view === "observatory") {
      if (!state.lake.keyFound) {
        return {
          title: "Манан арилгах түлхүүр",
          text: "Хөлдүү нууран дээрх 3 одыг гэрэлтүүлээд Одон түлхүүр авч ирвэл оддын зураглал тодорно.",
          target: "lake",
          cta: "Хөлдүү нуур руу →",
        };
      }
      if (!state.observatory.completed) {
        return {
          title: `Оргил байшин (${state.observatory.starsFound.length}/3)`,
          text: "Гуулин дуран дээр дарж, тэнгэрийн 3 одыг даран холбоорой ⭐",
        };
      }
      return {
        title: "Бүх 3 гэрэл аслаа ★",
        text: "Одоо тосгоны голд байгаа Том Гацуур мод руу очоод захидлуудаа бичиж лацдаарай ✨",
        target: "tree",
        cta: "Гацуур мод руу →",
      };
    }
    if (view === "tree") {
      return isMidnight
        ? { title: "Шинэ жилийн мэнд! ✨", text: "Улаан бэлгээ нээж, хоёулангийнх нь 4 лацтай захидлыг зэрэг уншаарай ❤️" }
        : { title: "Хүлээлт ба захидлууд", text: "Өөрийн 4 асуултад хариулж лацдаад үлдээгээрэй. Яг 00:00-д хамтдаа нээнэ!" };
    }
    // village
    if (!state.study.completed) {
      return {
        title: "Алхам 1 · Улаан байшин",
        text: "Зүүн талын дулаахан Улаан байшинд нэг дуусаагүй захидал хүлээж байгаа шүү.",
        target: "study",
        cta: "Улаан байшин руу →",
      };
    }
    if (!state.kitchen.completed) {
      return {
        title: "Алхам 2 · Нил ягаан байшин",
        text: "Баруун талын Нил ягаан байшинд хөөрхөн муур, дулаахан радио, амттай зүйлс бий.",
        target: "kitchen",
        cta: "Нил ягаан байшин руу →",
      };
    }
    if (!state.lake.keyFound) {
      return {
        title: "Алхам 3 · Хөлдүү нуур",
        text: "Мөсөн доорх 3 одыг зөөлөн дарж гэрэлтүүлэн Одон түлхүүрээ аваарай.",
        target: "lake",
        cta: "Хөлдүү нуур руу →",
      };
    }
    if (!state.observatory.completed) {
      return {
        title: "Алхам 4 · Оргил байшин",
        text: "Уулын орой дээрх дурангаар 2027 оны 3 одыг холбож уншаарай.",
        target: "observatory",
        cta: "Оргил байшин руу →",
      };
    }
    return {
      title: "Бүх гэрэл аслаа ✨",
      text: isMidnight
        ? "Шинэ жилийн мэнд! Том гацуур модны доорх гол бэлгээ нээгээрэй."
        : "Том гацуур мод руу орж, 4 лацтай захидлаа бичээд 00:00 цагийг хүлээе.",
      target: "tree",
      cta: "Гацуур мод руу →",
    };
  }, [view, state, isMidnight]);

  const pressKey = useCallback(
    (k: string) => {
      if (heartGrow) return;
      sfx.click();
      setTyped((prev) => {
        if (k === "C") return "";
        if (k === "⌫") return prev.slice(0, -1);
        if (prev.length >= 6) return prev;
        const next = prev + k;
        if (next.length === 6) {
          if (next === CONFIG.HER_CODE || next === CONFIG.MY_CODE) {
            setRole(next === CONFIG.MY_CODE ? "me" : "her");
            setHeartGrow(true);
            sfx.chime();
            setTimeout(() => {
              setView("village");
              setHeartGrow(false);
            }, 800);
          } else {
            setShaking(true);
            setWrongCount((w) => w + 1);
            setTimeout(() => {
              setTyped("");
              setShaking(false);
            }, 460);
          }
        }
        return next;
      });
    },
    [heartGrow]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (modal) return setModal(null);
        if (guideOpen) return setGuideOpen(false);
        if (eventsOpen) return setEventsOpen(false);
      }
      if (view !== "lock") return;
      if (/^\d$/.test(e.key)) pressKey(e.key);
      else if (e.key === "Backspace") pressKey("⌫");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, modal, guideOpen, eventsOpen, pressKey]);

  const demoReset = () => {
    sfx.stopAll();
    setRadioTrack(0);
    setTimeOverride(null);
    setModal(null);
    setGuideOpen(false);
    setEventsOpen(false);
    setState(DEFAULT_STATE);
    try { window.localStorage.removeItem(STORAGE_KEY); } catch {}
    setView("village");
    say("Бүх ахицыг шинээр эхлүүллээ.");
  };

  const globalStyles = `
    @keyframes mnBeat { 0%,100%{transform:scale(1)} 50%{transform:scale(1.12)} }
    @keyframes mnGrow { to{transform:scale(60);opacity:0.96} }
    @keyframes mnShake { 20%{transform:translateX(-10px)} 55%{transform:translateX(10px)} 82%{transform:translateX(-5px)} }
    @keyframes mnTwinkle { 0%,100%{opacity:0.28} 50%{opacity:0.96} }
    @keyframes mnSmoke { 0%{transform:translate(0,0) scale(0.7);opacity:0} 25%{opacity:0.55} 100%{transform:translate(14px,-38px) scale(2);opacity:0} }
    @keyframes mnSteam { 0%{transform:translateY(0);opacity:0} 30%{opacity:0.65} 100%{transform:translateY(-20px) translateX(5px);opacity:0} }
    @keyframes mnAurora { 0%,100%{transform:translateX(-16px) skewX(-6deg);opacity:0.42} 50%{transform:translateX(18px) skewX(6deg);opacity:0.78} }
    @keyframes mnShoot { 0%{transform:translate(0,0);opacity:0} 4%{opacity:1} 15%{transform:translate(-150px,70px);opacity:0} 100%{opacity:0} }
    @keyframes mnSwim { 0%{transform:translateX(-46px)} 50%{transform:translateX(46px)} 100%{transform:translateX(-46px)} }
    @keyframes mnFloatNote { 0%{transform:translateY(0) scale(0.8);opacity:0} 30%{opacity:1} 100%{transform:translateY(-32px) translateX(8px) scale(1.1);opacity:0} }
    @keyframes mnLanternRise { 0%{transform:translateY(0) translateX(0);opacity:0} 10%{opacity:0.95} 90%{opacity:0.9} 100%{transform:translateY(-92vh) translateX(22px);opacity:0} }
    @keyframes mnFlicker { 0%,100%{opacity:1} 45%{opacity:0.86} 75%{opacity:0.95} }
    @keyframes mnSlideUp { 0%{transform:translateY(34px);opacity:0} 100%{transform:translateY(0);opacity:1} }
    @keyframes mnRipple { 0%{transform:scale(0.4);opacity:0.85} 100%{transform:scale(2.1);opacity:0} }
    @keyframes mnGentleBob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
    .mn-beat { animation: mnBeat 1.85s ease-in-out infinite; }
    .mn-grow { animation: mnGrow 0.9s cubic-bezier(.4,0,.2,1) forwards; }
    .mn-shake { animation: mnShake 0.42s ease-in-out; }
    .mn-twinkle { animation: mnTwinkle 2.8s ease-in-out infinite; }
    .mn-smoke { transform-box: fill-box; transform-origin: center; animation: mnSmoke 3.6s ease-out infinite; }
    .mn-steam { transform-box: fill-box; transform-origin: center; animation: mnSteam 2.4s ease-out infinite; }
    .mn-aurora { animation: mnAurora 9s ease-in-out infinite; }
    .mn-shoot { animation: mnShoot 8.5s ease-in infinite; }
    .mn-swim { animation: mnSwim 10s ease-in-out infinite; }
    .mn-note { transform-box: fill-box; transform-origin: center; animation: mnFloatNote 2.4s ease-out infinite; }
    .mn-lantern-rise { animation: mnLanternRise 13s linear forwards; }
    .mn-flicker { animation: mnFlicker 2.4s ease-in-out infinite; }
    .mn-sheet { animation: mnSlideUp 0.28s cubic-bezier(.16,1,.3,1) forwards; }
    .mn-ripple { transform-box: fill-box; transform-origin: center; animation: mnRipple 1.1s ease-out forwards; }
    .mn-bob { animation: mnGentleBob 2.8s ease-in-out infinite; }
  `;

  if (!hydrated) {
    return <div className="min-h-[100dvh] w-full bg-[#f9f1ec]" />;
  }

  // ==========================================================================
  // 1-Р ХУУДАС: ЦЭВЭРХЭН ШАРГАЛ ЗҮРХТЭЙ PIN ТҮГЖЭЭ
  // ==========================================================================
  if (view === "lock") {
    const wrongIdx = Math.min(Math.max(0, wrongCount - 1), CONFIG.LOCK.wrong.length - 1);
    const hintText =
      wrongCount === 0 ? CONFIG.LOCK.hint : (CONFIG.LOCK.wrong[wrongIdx] ?? CONFIG.LOCK.hint);

    return (
      <div
        className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#f9f1ec] p-6 text-[#3b2c2c] select-none"
        style={{ fontFamily: "'Lora', Georgia, serif" }}
      >
        <style>{globalStyles}</style>
        <PaperGrain />

        <svg
          viewBox="0 0 24 22"
          className={`mb-5 h-14 w-14 fill-[#9c3f50] ${heartGrow ? "mn-grow" : "mn-beat"}`}
          aria-hidden="true"
        >
          <path d="M12 21.5C6 16.5 1 12 1 7a5.8 5.8 0 0 1 11-2.6A5.8 5.8 0 0 1 23 7c0 5-5 9.5-11 14.5z" />
        </svg>

        <p className="mb-4 min-h-[1.8rem] max-w-xs text-center text-base italic text-[#9c3f50]">
          {hintText}
        </p>

        <div className={`mb-7 flex gap-3.5 ${shaking ? "mn-shake" : ""}`}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className={`h-3.5 w-3.5 rounded-full border transition-all duration-200 ${
                i < typed.length
                  ? "scale-110 border-[#9c3f50] bg-[#9c3f50]"
                  : "border-[#a58f90] bg-transparent"
              }`}
            />
          ))}
        </div>

        <div className="mb-8 grid grid-cols-3 gap-3.5">
          {(["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"] as const).map((k) => {
            const alt = k === "C" || k === "⌫";
            return (
              <button
                key={k}
                onClick={() => pressKey(k)}
                aria-label={k === "C" ? "Бүгдийг арилгах" : k === "⌫" ? "Буцах" : k}
                className={`h-[68px] w-[68px] rounded-full text-xl transition-transform active:scale-90 touch-manipulation ${
                  alt
                    ? "bg-[#eedddd] text-[#9c3f50]"
                    : "bg-[#fffdfb] text-[#3b2c2c] shadow-[0_6px_18px_rgba(120,70,60,0.09)]"
                }`}
              >
                {k}
              </button>
            );
          })}
        </div>

        {CONFIG.SHOW_DEMO && (
          <p className="text-[11px] text-[#8b7375]/80" style={{ fontFamily: "'Nunito', sans-serif" }}>
            Тест код: {CONFIG.HER_CODE} · Минийх: {CONFIG.MY_CODE}
          </p>
        )}
      </div>
    );
  }

  const indoors = view === "study" || view === "kitchen" || view === "observatory";

  return (
    <div
      className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-[#070b1a] text-[#eef3fb] select-none"
      style={{ fontFamily: "'Lora', Georgia, serif" }}
    >
      <style>{globalStyles}</style>
      <PaperGrain />
      <SkyCanvas
        lanternsOn={lanternsOn}
        denseLanterns={evFinalTen || isMidnight}
        goldenSnow={isMidnight}
        fireworksTrigger={fireworksTrigger}
        indoors={indoors}
      />

      {/* Хөөргөсөн хүслийн дэнлүүнүүд */}
      {view === "village" &&
        state.wishLanterns.slice(-4).map((l) => (
          <div
            key={l.id}
            className="mn-lantern-rise pointer-events-none fixed bottom-20 z-30 flex flex-col items-center"
            style={{ left: `${l.xPct}%` }}
          >
            <div className="h-9 w-7 rounded-md bg-gradient-to-t from-[#f4a244] to-[#fff1b5] shadow-[0_0_24px_rgba(255,214,112,0.85)]" />
            <span
              className="mt-1 max-w-[110px] truncate rounded-full bg-[#0a1226]/80 px-2 py-0.5 text-[10px] text-[#ffe8a3]"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              {l.text}
            </span>
          </div>
        ))}

      {/* Зөөлөн vignette */}
      <div
        className="pointer-events-none fixed inset-0 z-20"
        style={{ background: "radial-gradient(ellipse at center, transparent 52%, rgba(4,7,18,0.56) 100%)" }}
      />

      {/* Хариу үйлдлийн зөөлөн бөмбөлөг */}
      {thought && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 max-w-[88vw] -translate-x-1/2 rounded-2xl border border-[#e6d5b8]/70 bg-[#fffaf0]/95 px-4 py-2.5 text-center text-xs sm:text-sm italic text-[#3b2c2c] shadow-2xl"
        >
          {thought}
        </div>
      )}

      {/* 1. ТОСГОНЫ БОСОО (MOBILE-FIRST) ЗУРАГ */}
      {view === "village" && (
        <PortraitVillageMap
          state={state}
          lightsCount={lightsCount}
          evFootprints={evFootprints}
          evAurora={evAurora}
          evIceFish={evIceFish}
          evLanterns={evLanterns}
          evFinalTen={evFinalTen}
          isMidnight={isMidnight}
          countdownText={countdownText}
          activeEventsCount={activeEventsCount}
          latestActiveEvent={latestActiveEvent}
          nextEvent={nextEvent}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onOpenEvents={() => { sfx.click(); setEventsOpen(true); }}
          onOpenGuide={() => { sfx.click(); setGuideOpen(true); }}
          onLaunchLantern={() => { sfx.click(); setModal({ type: "lanternCompose" }); }}
          onEnter={(target) => {
            sfx.click();
            if (target === "snowman") {
              const joke = CONFIG.SNOWMAN_JOKES[Math.floor(Math.random() * CONFIG.SNOWMAN_JOKES.length)] ?? CONFIG.SNOWMAN_JOKES[0];
              say(`Цасан хүн: "${joke}"`);
              return;
            }
            if (target === "owl") {
              sfx.bell();
              setModal({ type: "note", title: CONFIG.OWL_NOTE.title, text: CONFIG.OWL_NOTE.text });
              return;
            }
            if (target === "bell") {
              sfx.bell();
              const line = CONFIG.FORTUNES[Math.floor(Math.random() * CONFIG.FORTUNES.length)] ?? CONFIG.FORTUNES[0];
              say(`Хүслийн хонх ♪ "${line}"`);
              return;
            }
            if (target === "moon") {
              const line = CONFIG.MOON_LINES[moonTapRef.current++ % CONFIG.MOON_LINES.length] ?? CONFIG.MOON_LINES[0];
              say(line);
              return;
            }
            setView(target);
          }}
        />
      )}

      {/* 2. УЛААН БАЙШИН (Бүрэн SVG өрөө) */}
      {view === "study" && (
        <StudyRoom
          state={state.study}
          bagItems={bagItems}
          mousePos={mousePos}
          muted={muted}
          guideLine={guideInfo.text}
          onToggleMute={() => setMuted((m) => !m)}
          onOpenGuide={() => { sfx.click(); setGuideOpen(true); }}
          onBack={() => { sfx.click(); setView("village"); }}
          onUpdate={(patch) => setState((s) => ({ ...s, study: { ...s.study, ...patch } }))}
          onOpenModal={setModal}
          say={say}
        />
      )}

      {/* 3. НИЛ ЯГААН БАЙШИН (Бүрэн SVG өрөө + муур + 2 аятай радио) */}
      {view === "kitchen" && (
        <KitchenRoom
          state={state.kitchen}
          bagItems={bagItems}
          mousePos={mousePos}
          radioTrack={radioTrack}
          guideLine={guideInfo.text}
          onCycleRadio={() => {
            const next = ((radioTrack + 1) % 3) as RadioTrack;
            setRadioTrack(next);
            sfx.setRadioTrack(next);
            say(
              next === 0
                ? "Радиог унтраалаа."
                : next === 1
                  ? "Радио #1: Хөгжмийн хайрцаг ♪"
                  : "Радио #2: Өвлийн намуухан Lofi ♫"
            );
          }}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onOpenGuide={() => { sfx.click(); setGuideOpen(true); }}
          onBack={() => { sfx.click(); setView("village"); }}
          onUpdate={(patch) => setState((s) => ({ ...s, kitchen: { ...s.kitchen, ...patch } }))}
          onOpenModal={setModal}
          say={say}
          onComplete={() => {
            setState((s) => ({ ...s, kitchen: { ...s.kitchen, completed: true } }));
            sfx.chime();
            fireBurst();
            say("2-р гэрэл аслаа! Нил ягаан байшин дулаахан гэрэлтлээ ✨");
          }}
        />
      )}

      {/* 4. ХӨЛДҮҮ НУУР (Романтик минималист — мөсөн дээрх 3 одыг зөөлөн дарж гэрэлтүүлнэ) */}
      {view === "lake" && (
        <FrozenLake
          state={state.lake}
          evIceFish={evIceFish}
          muted={muted}
          guideLine={guideInfo.text}
          onToggleMute={() => setMuted((m) => !m)}
          onOpenGuide={() => { sfx.click(); setGuideOpen(true); }}
          onBack={() => { sfx.click(); setView("village"); }}
          onOpenBottle={() => { sfx.sparkle(); setModal({ type: "bottleQuiz" }); }}
          onLightStar={(id) => {
            setState((s) => {
              if (s.lake.starsLit.includes(id)) return s;
              const next = [...s.lake.starsLit, id];
              const msg =
                CONFIG.LAKE_STAR_WHISPERS[Math.min(next.length - 1, CONFIG.LAKE_STAR_WHISPERS.length - 1)] ??
                "Гялалзсан од сэрлээ ✨";
              sfx.ripple();
              say(msg);
              return { ...s, lake: { ...s.lake, starsLit: next } };
            });
          }}
          onTakeKey={() => {
            setState((s) => ({ ...s, lake: { ...s.lake, keyFound: true } }));
            sfx.chime();
            fireBurst();
            say("Одон түлхүүр оллоо! Оргил байшингийн дуран цэлмэг боллоо ⭐");
          }}
        />
      )}

      {/* 5. ОРГИЛ БАЙШИН (Бүрэн SVG бөмбөгөр дээвэр + гуулин дуран) */}
      {view === "observatory" && (
        <ObservatoryRoom
          state={state.observatory}
          hasStarKey={state.lake.keyFound}
          muted={muted}
          guideLine={guideInfo.text}
          onToggleMute={() => setMuted((m) => !m)}
          onOpenGuide={() => { sfx.click(); setGuideOpen(true); }}
          onBack={() => { sfx.click(); setView("village"); }}
          onSay={say}
          onFindStar={(star) => {
            setState((s) => {
              if (s.observatory.starsFound.includes(star.id)) return s;
              const next = [...s.observatory.starsFound, star.id];
              const done = next.length === 3;
              if (done) {
                setTimeout(() => {
                  sfx.sparkle();
                  fireBurst();
                  say("3-р гэрэл аслаа! Тэнгэрийн дэнлүүнүүд хөөрч эхэллээ ✨");
                }, 400);
              }
              return {
                ...s,
                observatory: { starsFound: next, completed: done || s.observatory.completed },
              };
            });
            sfx.sparkle();
            setModal({ type: "star", star });
          }}
        />
      )}

      {/* 6. ТОМ ГАЦУУР МОД (4 хос захидал + 00:00 гол бэлэг) */}
      {view === "tree" && (
        <ChristmasTreeView
          state={state}
          role={role}
          lightsCount={lightsCount}
          isMidnight={isMidnight}
          countdownText={countdownText}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onBack={() => { sfx.click(); setView("village"); }}
          onSaveLetter={(side, idx, text) => {
            setState((s) => {
              const copy = [...s.letters[side]];
              copy[idx] = text;
              return { ...s, letters: { ...s.letters, [side]: copy } };
            });
            sfx.seal();
            say("Лацдаад гацуур модон дээр өлгөлөө 💌");
          }}
          onSaveQuestion={(q) => {
            setState((s) => ({ ...s, giftQuestion: q }));
            say("Гол асуултыг шинэчиллээ ✓");
          }}
          onOpenGift={() => {
            if (!isMidnight) {
              sfx.click();
              say("Хүүе ээ! Арай болоогүй байна шүү 😄 00:00-д хамт нээе.");
              return;
            }
            sfx.sparkle();
            setModal({ type: "gift" });
          }}
        />
      )}

      {/* УХААЛАГ ХӨТӨЧ BOTTOM SHEET */}
      {guideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/68 p-0 sm:items-center sm:p-4 backdrop-blur-sm"
          onClick={() => setGuideOpen(false)}
        >
          <div
            className="mn-sheet w-full max-w-sm rounded-t-3xl border-t border-[#f4cf7a]/45 bg-[#101a35] p-6 pb-[max(env(safe-area-inset-bottom),24px)] text-[#eef3fb] shadow-2xl sm:rounded-3xl sm:border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" />
            <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#f4cf7a]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              ✨ Романтик хөтөч
            </p>
            <h3 className="mb-2 text-lg text-[#fffaf0]">{guideInfo.title}</h3>
            <p className="mb-5 text-sm leading-relaxed text-white/80">{guideInfo.text}</p>

            {/* Нийт аялалын жижиг зураглал */}
            <div className="mb-5 grid grid-cols-4 gap-1.5 text-center text-[10px]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              {[
                { label: "Улаан", done: state.study.completed, id: "study" as const },
                { label: "Ягаан", done: state.kitchen.completed, id: "kitchen" as const },
                { label: "Нуур", done: state.lake.keyFound, id: "lake" as const },
                { label: "Оргил", done: state.observatory.completed, id: "observatory" as const },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => {
                    sfx.click();
                    setGuideOpen(false);
                    setView(st.id);
                  }}
                  className={`rounded-xl border px-1.5 py-2 transition ${
                    st.done
                      ? "border-[#f4cf7a]/60 bg-[#f4cf7a]/20 text-[#ffe8a3]"
                      : "border-white/10 bg-white/5 text-white/75"
                  }`}
                >
                  <div className="text-sm">{st.done ? "★" : "○"}</div>
                  <div className="mt-0.5 font-semibold">{st.label}</div>
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2" style={{ fontFamily: "'Nunito', sans-serif" }}>
              {guideInfo.target && guideInfo.cta && (
                <button
                  onClick={() => {
                    sfx.click();
                    const dest = guideInfo.target;
                    setGuideOpen(false);
                    if (dest) setView(dest);
                  }}
                  className="w-full rounded-full bg-[#f4cf7a] py-3 text-sm font-bold text-[#1a1523]"
                >
                  {guideInfo.cta}
                </button>
              )}
              <button
                onClick={() => setGuideOpen(false)}
                className="w-full rounded-full bg-white/10 py-2.5 text-xs font-semibold text-white/85"
              >
                Хаах
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EVENT ХУВААРЬ BOTTOM SHEET */}
      {eventsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/72 p-0 sm:items-center sm:p-4 backdrop-blur-sm"
          onClick={() => setEventsOpen(false)}
        >
          <div
            className="mn-sheet max-h-[82dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border-t border-[#f4cf7a]/35 bg-[#101a35] p-6 pb-[max(env(safe-area-inset-bottom),24px)] shadow-2xl sm:rounded-3xl sm:border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 sm:hidden" />
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-lg text-[#f4cf7a]">Тосгоны event хуваарь</h3>
                <p className="text-[11px] text-white/65" style={{ fontFamily: "'Nunito', sans-serif" }}>
                  Идэвхтэй: {activeEventsCount}/{CONFIG.EVENTS.length} · Бүх байшин нээлттэй
                </p>
              </div>
              <button
                onClick={() => setEventsOpen(false)}
                className="rounded-full px-3 py-1 text-sm text-white/70 hover:bg-white/10"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2.5 text-sm" style={{ fontFamily: "'Nunito', sans-serif" }}>
              {CONFIG.EVENTS.map((ev) => {
                const open = effectiveNow >= Date.parse(ev.time);
                return (
                  <div
                    key={ev.id}
                    className={`rounded-2xl border p-3.5 ${
                      open ? "border-[#f4cf7a]/50 bg-[#f4cf7a]/12" : "border-white/10 bg-white/5 opacity-80"
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="font-bold text-[#fffaf0]">{ev.title}</span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          open ? "bg-[#f4cf7a] text-[#1a1523]" : "bg-white/10 text-white/75"
                        }`}
                      >
                        {open ? "ИДЭВХТЭЙ" : "УДАХГҮЙ"}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#f4cf7a]">{ev.dateLabel}</p>
                    <p className="mt-1 text-xs text-white/75">{ev.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ЕРӨНХИЙ BOTTOM SHEET МОДАЛ */}
      {modal && (
        <ModalDialog
          modal={modal}
          state={state}
          onClose={() => setModal(null)}
          onReadUnfinished={() => {
            setState((s) => ({ ...s, study: { ...s.study, letterRead: true } }));
            setModal(null);
            say(`Захидалд ${CONFIG.CLOCK_HOUR}:00 цагийг дурджээ. Ханын цагийг дарж үзье!`);
          }}
          onSolveClock={() => {
            sfx.cuckoo();
            setState((s) => ({ ...s, study: { ...s.study, clockSolved: true, matches: true } }));
            setModal(null);
            say("Күү-күү! Модон шувуу шүдэнз унагалаа. Камин зуухыг асаая!");
          }}
          onSolveBox={() => {
            sfx.chime();
            setState((s) => ({ ...s, study: { ...s.study, boxSolved: true, keyTaken: true } }));
            setModal(null);
            say("Ширээний түлхүүр оллоо! Одоо шургуулгыг онгойлгоорой.");
          }}
          onFinishStudy={() => {
            setState((s) => ({ ...s, study: { ...s.study, drawerOpened: true, completed: true } }));
            sfx.chime();
            fireBurst();
            setModal({ type: "studyNotes" });
          }}
          onBottleReply={(replyText) => {
            setState((s) => ({ ...s, lake: { ...s.lake, bottleRead: true } }));
            sfx.sparkle();
            say(replyText);
            setModal(null);
          }}
          onLaunchWish={(wishText) => {
            const clean = wishText.trim();
            if (!clean) return;
            setState((s) => ({
              ...s,
              wishLanterns: [
                ...s.wishLanterns.slice(-11),
                { id: Date.now(), text: clean, xPct: 16 + Math.random() * 68, createdAt: Date.now() },
              ],
            }));
            sfx.sparkle();
            setModal(null);
            say(`"${clean}" дэнлүү тэнгэр өөд хөөрлөө ✨`);
          }}
          onAnswerGift={(ans) => {
            setState((s) => ({ ...s, giftAnswer: ans }));
            if (ans === "yes") {
              sfx.chime();
              fireBurst();
              fireBurst();
            }
          }}
        />
      )}

      {/* ТЕСТ ▾ ПАНЕЛ (CONFIG.SHOW_DEMO = false болгоход автоматаар нуугдана) */}
      {CONFIG.SHOW_DEMO && (
        <div
          className="fixed right-2.5 top-[72px] z-40 flex flex-col items-end gap-1.5"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          <button
            onClick={() => setDemoOpen((o) => !o)}
            className="rounded-full border border-white/15 bg-[#0a1226]/72 px-2.5 py-1 text-[10px] font-semibold text-white/75 backdrop-blur"
          >
            Тест {demoOpen ? "▴" : "▾"}
          </button>
          {demoOpen && (
            <div className="flex max-w-[230px] flex-wrap justify-end gap-1 rounded-2xl border border-white/15 bg-[#0a1226]/92 p-2 text-[10px] shadow-2xl backdrop-blur">
              <button onClick={() => { setTimeOverride(null); say("Бодит цагт шилжлээ."); }} className="rounded-lg bg-white/10 px-2 py-1">Одоо</button>
              <button onClick={() => { setTimeOverride(Date.parse("2026-12-29T12:00:00+08:00")); say("12/29: Од харвах шөнө & Шар шувуу."); }} className="rounded-lg bg-indigo-500/25 px-2 py-1 text-indigo-200">12/29</button>
              <button onClick={() => { setTimeOverride(Date.parse("2026-12-30T09:00:00+08:00")); say("12/30: Туяа & Хүслийн хонх."); }} className="rounded-lg bg-emerald-500/25 px-2 py-1 text-emerald-200">12/30</button>
              <button onClick={() => { setTimeOverride(Date.parse("2026-12-30T19:00:00+08:00")); say("12/30 орой: Алтан загас & Лонх."); }} className="rounded-lg bg-sky-500/25 px-2 py-1 text-sky-200">Загас</button>
              <button onClick={() => { setTimeOverride(Date.parse("2026-12-31T14:00:00+08:00")); say("12/31: Дэнлүү хөөргөх!"); }} className="rounded-lg bg-amber-500/25 px-2 py-1 text-amber-200">Дэнлүү</button>
              <button onClick={() => { setTimeOverride(Date.parse("2026-12-31T23:55:00+08:00")); say("23:55: Алтан үдэш!"); }} className="rounded-lg bg-orange-500/25 px-2 py-1 text-orange-200">23:55</button>
              <button
                onClick={() => {
                  setTimeOverride(Date.parse("2027-01-01T00:00:05+08:00"));
                  fireBurst();
                  say("00:00 Шинэ жил ✨ Гацуур мод руу орж нээгээрэй!");
                }}
                className="rounded-lg bg-rose-500/30 px-2 py-1 text-rose-200"
              >
                00:00 ✨
              </button>
              <button
                onClick={() => {
                  setState((s) => ({
                    ...s,
                    study: { letterRead: true, clockSolved: true, matches: true, fireLit: true, boxSolved: true, keyTaken: true, drawerOpened: true, completed: true },
                    kitchen: { gradesRead: true, fridgeOpen: true, fishTaken: true, catFed: true, switchOn: true, snacksTried: ["cocoa", "cookie", "mandarin"], completed: true },
                    lake: { starsLit: [0, 1, 2], keyFound: true, bottleRead: true },
                    observatory: { starsFound: [0, 1, 2], completed: true },
                  }));
                  sfx.chime();
                  fireBurst();
                  say("Бүх гэрэл аслаа! Гацуур модоо дарж үзээрэй.");
                }}
                className="rounded-lg bg-teal-500/25 px-2 py-1 text-teal-200"
              >
                Бүх гэрэл
              </button>
              <button
                onClick={() => {
                  const next: Role = role === "her" ? "me" : "her";
                  setRole(next);
                  say(`Горим: ${next === "me" ? "Би (Зохиогч)" : "Тэр"}`);
                }}
                className="rounded-lg bg-purple-500/25 px-2 py-1 text-purple-200"
              >
                {role === "her" ? "Тэр" : "Би"}
              </button>
              <button onClick={demoReset} className="rounded-lg bg-white/15 px-2 py-1">Дахин</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 1. БОСОО (MOBILE-FIRST PORTRAIT) ТОСГОНЫ ГАЗРЫН ЗУРАГ
// Бүх 6 live event + бүрэн зураглал утсан дээр огт тайрагдахгүй багтана!
// ============================================================================
function PortraitVillageMap({
  state,
  lightsCount,
  evFootprints,
  evAurora,
  evIceFish,
  evLanterns,
  evFinalTen,
  isMidnight,
  countdownText,
  activeEventsCount,
  latestActiveEvent,
  nextEvent,
  muted,
  onToggleMute,
  onOpenEvents,
  onOpenGuide,
  onLaunchLantern,
  onEnter,
}: {
  state: AppState;
  lightsCount: number;
  evFootprints: boolean;
  evAurora: boolean;
  evIceFish: boolean;
  evLanterns: boolean;
  evFinalTen: boolean;
  isMidnight: boolean;
  countdownText: string;
  activeEventsCount: number;
  latestActiveEvent: (typeof CONFIG.EVENTS)[number] | null;
  nextEvent: (typeof CONFIG.EVENTS)[number] | null;
  muted: boolean;
  onToggleMute: () => void;
  onOpenEvents: () => void;
  onOpenGuide: () => void;
  onLaunchLantern: () => void;
  onEnter: (target: "study" | "kitchen" | "lake" | "observatory" | "tree" | "snowman" | "owl" | "bell" | "moon") => void;
}) {
  const sLit = state.study.completed;
  const kLit = state.kitchen.completed;
  const oLit = state.observatory.completed;
  const partyLights = evFinalTen || isMidnight || lightsCount === 3;

  const partyBulbs = [
    [142, 368], [156, 366], [170, 364],
    [250, 364], [264, 366], [278, 368],
  ] as const;

  const iceLanterns = [
    [136, 456], [168, 492], [284, 456], [248, 492],
  ] as const;

  const footprints = [
    [96, 434], [104, 454], [96, 474], [108, 494], [102, 514], [116, 534], [112, 552],
  ] as const;

  return (
    <div className="relative mx-auto flex h-[100dvh] w-full max-w-[460px] flex-col overflow-hidden bg-gradient-to-b from-[#080d1e] via-[#162347] to-[#6a81ab] shadow-[0_0_80px_rgba(0,0,0,0.65)]">
      {/* Дээд Ил Тод Event Тууз */}
      <header className="fixed left-1/2 top-2.5 z-30 w-[calc(100%-20px)] max-w-[440px] -translate-x-1/2 space-y-1.5">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/14 bg-[#090e21]/78 px-3.5 py-2 backdrop-blur-md">
          <div className="min-w-0">
            <h1 className="truncate text-sm text-[#fff6dc]">
              {isMidnight
                ? "Шинэ жилийн мэнд! ✨"
                : evFinalTen
                  ? "Хэдхэн хором үлдлээ..."
                  : lightsCount === 3
                    ? "Тосгон бүхэлдээ гэрэлтлээ ✨"
                    : "Цасан тосгон"}
            </h1>
            <p className="text-[11px] tabular-nums text-[#f4cf7a]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              {isMidnight ? "00:00 · Бэлэг нээгдсэн" : `${countdownText} · ${lightsCount}/3 гэрэл`}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5" style={{ fontFamily: "'Nunito', sans-serif" }}>
            <button
              onClick={onOpenEvents}
              className="rounded-full border border-[#f4cf7a]/45 bg-[#f4cf7a]/18 px-2.5 py-1 text-[10px] font-bold text-[#ffe8a3]"
            >
              Event {activeEventsCount}/{CONFIG.EVENTS.length}
            </button>
            <button
              onClick={onToggleMute}
              aria-label={muted ? "Дуу нээх" : "Дуу хаах"}
              className="rounded-full bg-white/10 px-2.5 py-1 text-xs"
            >
              {muted ? "🔇" : "🔊"}
            </button>
          </div>
        </div>

        {/* ИДЭВХТЭЙ / ДАРААГИЙН EVENT ШУУД ХАРАГДАХ ТУУЗ */}
        <button
          onClick={onOpenEvents}
          className="flex w-full items-center justify-between gap-2 rounded-full border border-[#f4cf7a]/35 bg-[#101c3a]/78 px-3.5 py-1.5 text-left text-[11px] backdrop-blur-md"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          <span className="truncate font-semibold text-[#ffe8a3]">
            {latestActiveEvent
              ? `✨ Одоо: ${latestActiveEvent.badge}`
              : nextEvent
                ? `⏳ Дараагийнх: ${nextEvent.badge} (${nextEvent.dateLabel})`
                : "✨ Бүх event нээгдлээ"}
          </span>
          <span className="shrink-0 text-[10px] text-white/70">Үзэх ›</span>
        </button>
      </header>

      {/* БОСОО SVG ГАЗРЫН ЗУРАГ */}
      <svg
        viewBox="0 0 420 720"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-label="Цасан тосгон"
      >
        <defs>
          <linearGradient id="pmSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={evFinalTen ? "#0a0e29" : "#070c1c"} />
            <stop offset="46%" stopColor={evFinalTen ? "#1d2654" : "#162347"} />
            <stop offset="100%" stopColor="#263b6b" />
          </linearGradient>
          <linearGradient id="pmAurora1" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0" />
            <stop offset="35%" stopColor="#34d399" stopOpacity="0.52" />
            <stop offset="70%" stopColor="#60a5fa" stopOpacity="0.44" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="pmAurora2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f472b6" stopOpacity="0" />
            <stop offset="45%" stopColor="#f9a8d4" stopOpacity="0.3" />
            <stop offset="80%" stopColor="#5eead4" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#5eead4" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="pmMoonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff8dc" stopOpacity="0.95" />
            <stop offset="42%" stopColor="#fbe9b2" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#fbe9b2" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="pmWarmWin" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#fff4be" />
            <stop offset="68%" stopColor="#f5b64f" />
            <stop offset="100%" stopColor="#b56422" />
          </radialGradient>
          <linearGradient id="pmHill1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#90a8cc" />
            <stop offset="100%" stopColor="#5e76a3" />
          </linearGradient>
          <linearGradient id="pmHill2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d4e1f2" />
            <stop offset="100%" stopColor="#98b0d1" />
          </linearGradient>
          <filter id="pmSoftGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="pmAuroraBlur">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>

        <rect x="-80" y="-80" width="580" height="880" fill="url(#pmSky)" />

        {/* Анивчих одод */}
        {Array.from({ length: 68 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 89 + 14) % 420}
            cy={(i * 47 + 16) % 250}
            r={i % 6 === 0 ? 1.8 : 1}
            fill={i % 5 === 0 ? "#ffe8a3" : "#ffffff"}
            className={i % 3 === 0 ? "mn-twinkle" : ""}
            {...(i % 3 === 0 ? { style: { animationDelay: `${(i % 7) * 0.4}s` } } : {})}
            opacity={0.35 + (i % 6) * 0.1}
          />
        ))}

        {/* Event 2: Хойд туйлын туяа (Aurora Borealis) */}
        {evAurora && (
          <g filter="url(#pmAuroraBlur)" opacity="0.9">
            <path
              className="mn-aurora"
              d="M-20 142 Q110 72 225 130 T450 96 L450 205 Q310 165 190 198 T-20 185 Z"
              fill="url(#pmAurora1)"
            />
            <path
              className="mn-aurora"
              style={{ animationDelay: "-4s" }}
              d="M-10 168 Q125 112 250 158 T445 132 L445 224 Q280 188 160 218 T-10 206 Z"
              fill="url(#pmAurora2)"
            />
          </g>
        )}

        {/* Event 1: Харвах од */}
        {evFootprints && (
          <g className="mn-shoot" transform="translate(310 118)">
            <line x1="0" y1="0" x2="62" y2="-28" stroke="url(#pmMoonGlow)" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="0" cy="0" r="2.6" fill="#fff7d6" />
          </g>
        )}

        {/* Том сар (дарж жижиг үг уншдаг Easter egg) */}
        <g onClick={() => onEnter("moon")} className="cursor-pointer">
          <circle cx="338" cy="142" r="56" fill="url(#pmMoonGlow)" />
          <circle cx="338" cy="142" r="23" fill="#fbf0c9" />
          <circle cx="331" cy="136" r="3.8" fill="#e6d59c" opacity="0.48" />
          <circle cx="346" cy="149" r="5" fill="#e6d59c" opacity="0.38" />
        </g>

        {/* Алсын уулс */}
        <path d="M-80 350 L90 240 L210 162 L335 245 L500 340 L500 820 L-80 820 Z" fill="#1b2b52" />
        <path d="M115 268 Q210 166 305 268 L340 345 L80 345 Z" fill="#c3d4eb" />

        {/* Оргил байшин руу өгсөх зам */}
        <path
          d="M210 246 Q180 282 210 326"
          fill="none"
          stroke={oLit ? "#ffe07d" : "#8fa4c9"}
          strokeWidth="9"
          strokeDasharray="3 11"
          strokeLinecap="round"
        />

        {/* 3. ОРГИЛ БАЙШИН (Уулын орой) */}
        <g onClick={() => onEnter("observatory")} className="cursor-pointer" transform="translate(210 232)">
          <ellipse cx="0" cy="8" rx="48" ry="8" fill="#5e7399" opacity="0.45" />
          <rect x="-27" y="-48" width="54" height="56" rx="3" fill={oLit ? "#4e6d99" : "#2c3c57"} stroke="#182233" strokeWidth="2" />
          <path d="M-32 -46 Q0 -88 32 -46 Z" fill={oLit ? "#6489bd" : "#24324a"} stroke="#182233" strokeWidth="2" />
          <g transform="translate(15 -60) rotate(-28)">
            <rect width="28" height="8" rx="3" fill={oLit ? "#f4cf7a" : "#8c774d"} />
          </g>
          <circle cx="0" cy="-27" r="8" fill={oLit ? "url(#pmWarmWin)" : "#162033"} />
          <rect x="-52" y="10" width="104" height="19" rx="9.5" fill="rgba(9,14,33,0.82)" stroke={oLit ? "#f4cf7a" : "rgba(255,255,255,0.28)"} />
          <text y="23" textAnchor="middle" fontSize="10" fill={oLit ? "#ffe07d" : "#eef3fb"} style={{ fontFamily: "'Nunito', sans-serif" }}>
            {oLit ? "★ " : ""}Оргил байшин
          </text>
        </g>

        {/* Цасан толгод */}
        <path d="M-80 358 Q115 298 210 340 T500 330 L500 820 L-80 820 Z" fill="url(#pmHill1)" />
        <path d="M-80 462 Q130 412 210 444 T500 436 L500 820 L-80 820 Z" fill="url(#pmHill2)" />

        {/* Хоёр байшинг гацуур модтой холбосон зам */}
        <path d="M98 416 Q154 446 210 448" fill="none" stroke={sLit ? "#ff9f87" : "#95a9cc"} strokeWidth="8" strokeDasharray="3 10" strokeLinecap="round" />
        <path d="M322 416 Q266 446 210 448" fill="none" stroke={kLit ? "#ffe07d" : "#95a9cc"} strokeWidth="8" strokeDasharray="3 10" strokeLinecap="round" />

        {/* Event 5: Баярын гэрлэн чимэглэл */}
        {partyLights && (
          <g>
            <path d="M138 369 Q162 380 184 360" fill="none" stroke="#3a2f2e" strokeWidth="1.5" />
            <path d="M282 369 Q258 380 236 360" fill="none" stroke="#3a2f2e" strokeWidth="1.5" />
            {partyBulbs.map(([bx, by], i) => (
              <circle
                key={i}
                cx={bx}
                cy={by}
                r="3.2"
                fill={i % 3 === 0 ? "#ffe07d" : i % 3 === 1 ? "#ff8fa3" : "#7cc4ff"}
                filter="url(#pmSoftGlow)"
                className="mn-flicker"
              />
            ))}
          </g>
        )}

        {/* Event 3: Замын мөсөн дэнлүүнүүд */}
        {evIceFish && (
          <g>
            {iceLanterns.map(([lx, ly], i) => (
              <g key={i} transform={`translate(${lx} ${ly})`}>
                <rect x="-3.5" y="-7" width="7" height="9" rx="2" fill="#ffe599" filter="url(#pmSoftGlow)" />
                <rect x="-5" y="2" width="10" height="3" rx="1" fill="#4f5669" />
              </g>
            ))}
          </g>
        )}

        {/* Event 1: Улаан байшингаас Нуур руу чиглэсэн гэрэлт мөр */}
        {evFootprints && (
          <g fill="#5b7aa8" opacity="0.7">
            {footprints.map(([fx, fy], i) => (
              <g key={i} className="mn-twinkle" style={{ animationDelay: `${i * 0.3}s` }}>
                <ellipse cx={fx} cy={fy} rx="3.2" ry="4" />
                <circle cx={fx - 3.2} cy={fy - 5} r="1.3" />
                <circle cx={fx + 3.2} cy={fy - 5} r="1.3" />
              </g>
            ))}
          </g>
        )}

        {/* Гацуур моднууд */}
        <VillagePine x={38} y={376} s={0.68} />
        <VillagePine x={382} y={376} s={0.7} />
        <VillagePine x={46} y={562} s={0.82} />
        <VillagePine x={378} y={586} s={0.9} />

        {/* Event 1: Шар шувуу */}
        {evFootprints && (
          <g onClick={() => onEnter("owl")} className="cursor-pointer" transform="translate(38 344)">
            <ellipse cx="0" cy="4" rx="8.5" ry="10.5" fill="#8f6b4b" stroke="#3b2c20" strokeWidth="1.2" />
            <circle cx="0" cy="-5.5" r="6.5" fill="#a8805c" />
            <circle cx="-2.4" cy="-6" r="2" fill="#ffe599" />
            <circle cx="2.4" cy="-6" r="2" fill="#ffe599" />
            <circle cx="-2.4" cy="-6" r="1" fill="#1b1412" />
            <circle cx="2.4" cy="-6" r="1" fill="#1b1412" />
            <polygon points="-2,-3.5 2,-3.5 0,-1" fill="#e0a03a" />
          </g>
        )}

        {/* 1. УЛААН БАЙШИН (Зүүн — дуусаагүй захидал) */}
        <g onClick={() => onEnter("study")} className="cursor-pointer" transform="translate(96 406)">
          <ellipse cx="0" cy="8" rx="60" ry="11" fill={sLit ? "#a86b42" : "#5e7399"} opacity="0.4" />
          <rect x="-46" y="-5" width="92" height="10" fill="#4f5669" />
          <rect x="20" y="-82" width="15" height="32" fill={sLit ? "#7c4942" : "#3a2f33"} />
          {sLit && [0, 1.2, 2.4].map((d) => (
            <circle key={d} className="mn-smoke" style={{ animationDelay: `${d}s` }} cx="27" cy="-88" r="5" fill="#eef4ff" />
          ))}
          <rect x="-44" y="-54" width="88" height="50" fill={sLit ? "#9c3f48" : "#442c33"} stroke="#221619" strokeWidth="2" />
          <polygon points="-54,-51 0,-90 54,-51" fill={sLit ? "#6b2630" : "#2c1d24"} stroke="#1b1216" strokeWidth="2" />
          <path d="M-54 -51 L0 -90 L54 -51 L45 -51 L0 -80 L-45 -51 Z" fill="#eef4ff" />
          {sLit && [-30, -15, 0, 15, 30].map((bx) => (
            <circle key={bx} cx={bx} cy="-49" r="2.8" fill="#ffd87d" filter="url(#pmSoftGlow)" />
          ))}
          <rect x="-34" y="-36" width="19" height="19" rx="2" fill={sLit ? "url(#pmWarmWin)" : "#23304a"} stroke="#2e1e1c" strokeWidth="1.8" />
          <rect x="15" y="-36" width="19" height="19" rx="2" fill={sLit ? "url(#pmWarmWin)" : "#23304a"} stroke="#2e1e1c" strokeWidth="1.8" />
          <path d="M-8 -4 V-26 A8 8 0 0 1 8 -26 V-4 Z" fill={sLit ? "#693e2e" : "#2d1f1d"} />
          {sLit && <circle cx="0" cy="-20" r="3.6" fill="none" stroke="#3c7a52" strokeWidth="2.2" />}
          {!sLit && (
            <circle cx="0" cy="-98" r="6" fill="#ffd87d" className="mn-bob" filter="url(#pmSoftGlow)" />
          )}
          <rect x="-48" y="10" width="96" height="19" rx="9.5" fill="rgba(9,14,33,0.82)" stroke={sLit ? "#ff9f87" : "rgba(255,255,255,0.28)"} />
          <text y="23" textAnchor="middle" fontSize="10" fill={sLit ? "#ffd9a3" : "#eef3fb"} style={{ fontFamily: "'Nunito', sans-serif" }}>
            {sLit ? "★ " : ""}Улаан байшин
          </text>
        </g>

        {/* 2. НИЛ ЯГААН БАЙШИН (Баруун — хөөрхөн мууртай гал тогоо) */}
        <g onClick={() => onEnter("kitchen")} className="cursor-pointer" transform="translate(324 406)">
          <ellipse cx="0" cy="8" rx="60" ry="11" fill={kLit ? "#997049" : "#5e7399"} opacity="0.4" />
          <rect x="-46" y="-5" width="92" height="10" fill="#4f5669" />
          <rect x="-35" y="-82" width="15" height="32" fill={kLit ? "#664e6e" : "#352c3b"} />
          {kLit && [0, 1.2, 2.4].map((d) => (
            <circle key={d} className="mn-smoke" style={{ animationDelay: `${d}s` }} cx="-27" cy="-88" r="5" fill="#eef4ff" />
          ))}
          <rect x="-44" y="-54" width="88" height="50" fill={kLit ? "#7c527d" : "#42314a"} stroke="#221926" strokeWidth="2" />
          <polygon points="-54,-51 0,-90 54,-51" fill={kLit ? "#56325e" : "#2c1e33"} stroke="#1a121f" strokeWidth="2" />
          <path d="M-54 -51 L0 -90 L54 -51 L45 -51 L0 -80 L-45 -51 Z" fill="#eef4ff" />
          {kLit && [-30, -15, 0, 15, 30].map((bx, i) => (
            <circle key={bx} cx={bx} cy="-49" r="2.8" fill={i % 2 === 0 ? "#ffd87d" : "#ff9eb2"} filter="url(#pmSoftGlow)" />
          ))}
          <rect x="-34" y="-36" width="19" height="19" rx="2" fill={kLit ? "url(#pmWarmWin)" : "#23304a"} stroke="#362738" strokeWidth="1.8" />
          <rect x="15" y="-36" width="19" height="19" rx="2" fill={kLit ? "url(#pmWarmWin)" : "#23304a"} stroke="#362738" strokeWidth="1.8" />
          <path d="M-8 -4 V-26 A8 8 0 0 1 8 -26 V-4 Z" fill={kLit ? "#5e3c4c" : "#2c1f2b"} />
          {kLit && <circle cx="0" cy="-20" r="3.6" fill="none" stroke="#3c7a52" strokeWidth="2.2" />}
          {sLit && !kLit && (
            <circle cx="0" cy="-98" r="6" fill="#ffd87d" className="mn-bob" filter="url(#pmSoftGlow)" />
          )}
          <rect x="-54" y="10" width="108" height="19" rx="9.5" fill="rgba(9,14,33,0.82)" stroke={kLit ? "#f4cf7a" : "rgba(255,255,255,0.28)"} />
          <text y="23" textAnchor="middle" fontSize="9.8" fill={kLit ? "#ffe07d" : "#eef3fb"} style={{ fontFamily: "'Nunito', sans-serif" }}>
            {kLit ? "★ " : ""}Нил ягаан байшин
          </text>
        </g>

        {/* ТӨВ ТОМ ГАЦУУР МОД */}
        <g onClick={() => onEnter("tree")} className="cursor-pointer" transform="translate(210 462)">
          <ellipse cx="0" cy="14" rx="58" ry="10" fill="#5e7399" opacity="0.45" />
          {(evFinalTen || isMidnight) && (
            <circle cx="0" cy="-68" r="76" fill="#ffe07d" opacity="0.16" className="mn-flicker" />
          )}
          <rect x="-10" y="-14" width="20" height="28" fill="#5a3928" />
          <path d="M0 -122 L32 -78 H16 L46 -38 H26 L58 0 H-58 L-26 -38 H-46 L-16 -78 H-32 Z" fill={partyLights ? "#1f684c" : "#1a463a"} stroke="#0f2922" strokeWidth="2" />
          <path d="M-20 -78 L-8 -84 L-5 -78 Z M10 -38 L24 -44 L28 -38 Z M-38 0 L-22 -7 L-17 0 Z" fill="#eef4ff" opacity="0.6" />
          <circle cx="-15" cy="-66" r="7" {...(sLit ? { filter: "url(#pmSoftGlow)" } : {})} fill={sLit ? "#ff6f6f" : "#3b475e"} />
          <circle cx="18" cy="-46" r="7" {...(kLit ? { filter: "url(#pmSoftGlow)" } : {})} fill={kLit ? "#f4cf7a" : "#3b475e"} />
          <circle cx="-19" cy="-18" r="7" {...(oLit ? { filter: "url(#pmSoftGlow)" } : {})} fill={oLit ? "#7cc4ff" : "#3b475e"} />
          <path d="M0 -138 L4 -126 L16 -124 L7 -116 L9 -104 L0 -110 L-9 -104 L-7 -116 L-16 -124 L-4 -126 Z" fill={partyLights ? "#ffe07d" : "#5e6a82"} {...(partyLights ? { filter: "url(#pmSoftGlow)" } : {})} />
          <rect x="-28" y="-2" width="18" height="14" rx="2" fill="#4f7ba8" />
          <rect x="-21" y="-2" width="4" height="14" fill="#eef4ff" />
          <rect x="-12" y="-5" width="32" height="19" rx="2" fill="#9c3f50" />
          <rect x="0" y="-5" width="7" height="19" fill="#f4cf7a" />
          <rect x="-46" y="20" width="92" height="19" rx="9.5" fill="rgba(9,14,33,0.84)" stroke="#f4cf7a" />
          <text y="33" textAnchor="middle" fontSize="10" fill="#ffe07d" style={{ fontFamily: "'Nunito', sans-serif" }}>
            Гацуур мод ✨
          </text>
        </g>

        {/* Event 2: Хүслийн хонх */}
        {evAurora && (
          <g onClick={() => onEnter("bell")} className="cursor-pointer" transform="translate(342 508)">
            <ellipse cx="0" cy="18" rx="14" ry="4" fill="#5e7399" opacity="0.45" />
            <rect x="-2.5" y="-32" width="5" height="50" rx="2" fill="#5e3c28" />
            <rect x="-11" y="-34" width="24" height="4.5" rx="2" fill="#5e3c28" />
            <path d="M4 -29 L13 -29 Q17 -19 18 -15 H-1 Q0 -19 4 -29 Z" transform="translate(-8 0)" fill="#f4cf7a" stroke="#8a621c" strokeWidth="1.2" filter="url(#pmSoftGlow)" />
            <circle cx="0" cy="-13" r="2" fill="#8a621c" />
            <rect x="-32" y="20" width="64" height="16" rx="8" fill="rgba(9,14,33,0.82)" stroke="#f4cf7a" />
            <text y="31" textAnchor="middle" fontSize="9" fill="#ffe8a3" style={{ fontFamily: "'Nunito', sans-serif" }}>
              🔔 Хонх
            </text>
          </g>
        )}

        {/* ХӨЛДҮҮ НУУР (Мөсөн доогуур сэлдэг алтан загас) */}
        <g onClick={() => onEnter("lake")} className="cursor-pointer" transform="translate(152 590)">
          <ellipse cx="0" cy="0" rx="88" ry="27" fill="#7db4db" stroke="#dceeff" strokeWidth="3.5" />
          <ellipse cx="0" cy="-3" rx="68" ry="15" fill="#a8d4f2" opacity="0.65" />
          {evIceFish && (
            <g className="mn-swim">
              <ellipse cx="0" cy="3" rx="9" ry="4" fill="#ffd166" opacity="0.9" filter="url(#pmSoftGlow)" />
              <polygon points="-8,3 -15,-1 -15,7" fill="#ffbe55" opacity="0.88" />
            </g>
          )}
          <rect x="-48" y="18" width="96" height="19" rx="9.5" fill="rgba(9,14,33,0.82)" stroke={state.lake.keyFound ? "#ffe07d" : "rgba(255,255,255,0.28)"} />
          <text y="31" textAnchor="middle" fontSize="10" fill="#d8f0ff" style={{ fontFamily: "'Nunito', sans-serif" }}>
            {state.lake.keyFound ? "★ " : ""}Хөлдүү нуур
          </text>
        </g>

        {/* ЦАСАН ХҮН */}
        <g onClick={() => onEnter("snowman")} className="cursor-pointer" transform="translate(298 598)">
          <ellipse cx="0" cy="22" rx="18" ry="5" fill="#5e7399" opacity="0.45" />
          <circle cx="0" cy="8" r="14" fill="#edf4ff" stroke="#b3c5e0" strokeWidth="1.2" />
          <circle cx="0" cy="-11" r="10.5" fill="#f2f7ff" stroke="#b3c5e0" strokeWidth="1.2" />
          <circle cx="0" cy="-25" r="7.5" fill="#f7faff" stroke="#b3c5e0" strokeWidth="1.2" />
          <path d="M-7.5 -18 Q0 -14.5 7.5 -18" fill="none" stroke="#9c3f50" strokeWidth="3.8" strokeLinecap="round" />
          <rect x="-8.5" y="-32" width="17" height="3" fill="#1e2433" />
          <rect x="-5.5" y="-42" width="11" height="10" fill="#1e2433" />
          <polygon points="0,-25 6.5,-23.5 0,-22" fill="#e07a3d" />
          <circle cx="0" cy="-11" r="1.4" fill="#1e2433" />
          <circle cx="0" cy="-6" r="1.4" fill="#1e2433" />
          <line x1="-10" y1="-11" x2="-20" y2="-19" stroke="#4f3526" strokeWidth="2" />
          <line x1="10" y1="-11" x2="20" y2="-19" stroke="#4f3526" strokeWidth="2" />
        </g>
      </svg>

      {/* Доод Гар Утсанд Эвтэйхэн Товчнууд: Хөтөч + Дэнлүү */}
      <div
        className="fixed bottom-[max(env(safe-area-inset-bottom),16px)] left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5"
        style={{ fontFamily: "'Nunito', sans-serif" }}
      >
        <button
          onClick={onOpenGuide}
          className="flex items-center gap-1.5 rounded-full border border-[#f4cf7a]/65 bg-[#101c3a]/90 px-5 py-2.5 text-xs font-bold text-[#ffe8a3] shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur active:scale-95"
        >
          <span>✨</span> Хөтөч
        </button>
        {evLanterns && (
          <button
            onClick={onLaunchLantern}
            className="flex items-center gap-1.5 rounded-full border border-amber-300/65 bg-amber-400/25 px-4 py-2.5 text-xs font-bold text-[#fff1c2] shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur active:scale-95"
          >
            <span>🏮</span> Дэнлүү
          </button>
        )}
      </div>
    </div>
  );
}

function VillagePine({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="10" rx="22" ry="5" fill="#5e7399" opacity="0.4" />
      <rect x="-4" y="0" width="8" height="10" fill="#3b2b25" />
      <path d="M0 -56 L16 -32 H8 L22 -12 H11 L26 6 H-26 L-11 -12 H-22 L-8 -32 H-16 Z" fill="#1b433b" />
      <path d="M0 -56 L7 -44 L0 -47 L-7 -44 Z" fill="#dce8fa" />
    </g>
  );
}

// ============================================================================
// ӨРӨӨНИЙ ЕРӨНХИЙ ХҮРЭЭ (Дээд буцах/хөтөч + Доор жижиг заавар + Цүнх)
// ============================================================================
function RoomFrame({
  title,
  guideLine,
  progressDone,
  progressTotal,
  onBack,
  onOpenGuide,
  muted,
  onToggleMute,
  bagItems,
  children,
}: {
  title: string;
  guideLine: string;
  progressDone: number;
  progressTotal: number;
  onBack: () => void;
  onOpenGuide: () => void;
  muted: boolean;
  onToggleMute: () => void;
  bagItems: BagItem[];
  children: React.ReactNode;
}) {
  return (
    <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[520px] flex-col items-center justify-center bg-[#0d1424] px-3 pt-16 pb-24">
      <div className="fixed left-1/2 top-2.5 z-40 flex w-[calc(100%-20px)] max-w-[500px] -translate-x-1/2 items-center justify-between">
        <button
          onClick={onBack}
          className="rounded-full bg-[#fffaf0]/95 px-3.5 py-1.5 text-xs font-bold text-[#3b2c2c] shadow-lg active:scale-95"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          ← Тосгон
        </button>
        <span className="truncate px-2 text-sm text-[#ffe8a3]">{title}</span>
        <div className="flex items-center gap-1.5" style={{ fontFamily: "'Nunito', sans-serif" }}>
          <button
            onClick={onOpenGuide}
            className="rounded-full border border-[#f4cf7a]/50 bg-[#101c38]/85 px-2.5 py-1.5 text-[11px] font-bold text-[#ffe8a3] backdrop-blur"
          >
            ✨ Хөтөч
          </button>
          <button
            onClick={onToggleMute}
            className="rounded-full border border-white/15 bg-[#101c38]/85 px-2.5 py-1.5 text-xs backdrop-blur"
          >
            {muted ? "🔇" : "🔊"}
          </button>
        </div>
      </div>

      <div className="w-full overflow-hidden rounded-3xl border border-[#d6b77b]/35 shadow-[0_24px_70px_rgba(0,0,0,0.68)]">
        {children}
      </div>

      {/* Минималист ахицын цэг + 1 мөрийн зөөлөн заавар */}
      <div
        className="mt-3 w-full rounded-2xl border border-[#f4cf7a]/25 bg-[#101a35]/80 px-4 py-3 text-center backdrop-blur"
        style={{ fontFamily: "'Nunito', sans-serif" }}
      >
        <div className="mb-1.5 flex items-center justify-center gap-1.5">
          {Array.from({ length: progressTotal }, (_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i < progressDone ? "w-5 bg-[#f4cf7a]" : "w-1.5 bg-white/25"
              }`}
            />
          ))}
        </div>
        <p className="text-xs leading-relaxed text-[#ffe8a3]/92">{guideLine}</p>
      </div>

      {/* Доод цүнх */}
      <div
        className="fixed bottom-[max(env(safe-area-inset-bottom),12px)] left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-[#c9a35d]/45 bg-[#2b1e19]/92 px-3 py-1.5 shadow-2xl backdrop-blur"
        style={{ fontFamily: "'Nunito', sans-serif" }}
      >
        <span className="px-1 text-[10px] font-bold uppercase tracking-wider text-[#e5cfa3]/80">
          Цүнх
        </span>
        {bagItems.length === 0 ? (
          <span className="px-2 text-xs italic text-white/50">Хоосон</span>
        ) : (
          bagItems.map((it) => (
            <div
              key={it.id}
              className="flex items-center gap-1 rounded-xl border border-[#f4cf7a]/35 bg-white/10 px-2 py-0.5 text-[11px] text-[#fff6d6]"
            >
              <BagIcon id={it.id} />
              <span>{it.name}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 2. УЛААН БАЙШИН (Дулаан ажлын өрөө — бүрэн SVG!)
// ============================================================================
function StudyRoom({
  state,
  bagItems,
  mousePos,
  muted,
  guideLine,
  onToggleMute,
  onOpenGuide,
  onBack,
  onUpdate,
  onOpenModal,
  say,
}: {
  state: StudyState;
  bagItems: BagItem[];
  mousePos: { x: number; y: number };
  muted: boolean;
  guideLine: string;
  onToggleMute: () => void;
  onOpenGuide: () => void;
  onBack: () => void;
  onUpdate: (patch: Partial<StudyState>) => void;
  onOpenModal: (m: ModalPayload) => void;
  say: (msg: string | null) => void;
}) {
  const eyeX = (mousePos.x - 0.5) * 4;
  const eyeY = (mousePos.y - 0.5) * 3;
  const doneCount =
    (state.letterRead ? 1 : 0) +
    (state.clockSolved ? 1 : 0) +
    (state.fireLit ? 1 : 0) +
    (state.boxSolved ? 1 : 0) +
    (state.drawerOpened ? 1 : 0);

  return (
    <RoomFrame
      title="Улаан байшин"
      guideLine={guideLine}
      progressDone={doneCount}
      progressTotal={5}
      onBack={onBack}
      onOpenGuide={onOpenGuide}
      muted={muted}
      onToggleMute={onToggleMute}
      bagItems={bagItems}
    >
      <svg viewBox="0 0 600 420" className="block h-auto w-full">
        <defs>
          <radialGradient id="stWarm" cx="56%" cy="64%" r="58%">
            <stop offset="0%" stopColor="#ffae4a" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#ffae4a" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="600" height="420" fill={state.fireLit ? "#5c2a35" : "#2f1b24"} />
        {Array.from({ length: 20 }, (_, i) => (
          <rect key={i} x={i * 30} y="0" width="12" height="282" fill="#000" opacity="0.06" />
        ))}
        <rect y="282" width="600" height="138" fill={state.fireLit ? "#4d2e23" : "#241716"} />
        <line x1="0" y1="322" x2="600" y2="322" stroke="#000" opacity="0.16" strokeWidth="2" />
        <line x1="0" y1="368" x2="600" y2="368" stroke="#000" opacity="0.16" strokeWidth="2" />
        <ellipse cx="290" cy="378" rx="165" ry="26" fill={state.fireLit ? "#7c2d3b" : "#3a1e26"} opacity="0.72" />
        {state.fireLit && <rect width="600" height="420" fill="url(#stWarm)" pointerEvents="none" className="mn-flicker" />}

        {/* Цантсан цонх */}
        <g
          onClick={() => {
            if (!state.fireLit) return say("Цонх цантчихжээ. Эхлээд камин зуухандаа гал асаая!");
            say(`Цантан дунд 3 тэмдэг гэрэлтэж байна: ${CONFIG.STUDY.windowSymbols.join("  ")}`);
          }}
          className="cursor-pointer"
        >
          <path d="M44 226 V118 A62 62 0 0 1 168 118 V226 Z" fill="#132247" stroke="#c9a063" strokeWidth="7" />
          {[68, 86, 110, 134, 150].map((sx, i) => (
            <circle key={sx} cx={sx} cy={90 + i * 24} r="2" fill="#fff" className="mn-twinkle" style={{ animationDelay: `${i * 0.4}s` }} />
          ))}
          <path d="M44 226 V118 A62 62 0 0 1 168 118 V226 Z" fill="#dce9fa" opacity={state.fireLit ? 0.24 : 0.6} />
          {state.fireLit && (
            <text x="106" y="168" textAnchor="middle" fontSize="22" fill="#ffe6a3" fontWeight="bold">
              {CONFIG.STUDY.windowSymbols.join(" ")}
            </text>
          )}
        </g>

        {/* Ханын цаг */}
        <g
          onClick={() => {
            if (state.clockSolved) return say("Шувуу нэгэнт шүдэнз унагасан. Камин зуухыг асаая!");
            sfx.click();
            onOpenModal({ type: "clock" });
          }}
          className="cursor-pointer"
          transform="translate(206 105)"
        >
          <circle r="24" fill="#fffaf0" stroke="#9c7544" strokeWidth="4" />
          <line x1="0" y1="0" x2="0" y2="-13" stroke="#3b2c2c" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="0" y1="0" x2="10" y2="3" stroke="#9c3f50" strokeWidth="2" strokeLinecap="round" />
          {state.letterRead && !state.clockSolved && (
            <circle r="31" fill="none" stroke="#ffd87d" strokeWidth="2.5" strokeDasharray="5 5" className="animate-pulse" />
          )}
        </g>

        {/* Номын тавиур */}
        <g transform="translate(46 232)">
          <rect x="-2" y="12" width="128" height="8" rx="2" fill="#6b442a" />
          <rect x="78" y="-12" width="9" height="24" fill="#9c3f50" />
          <rect x="89" y="-18" width="10" height="30" fill="#4f7ba8" />
          <rect x="101" y="-10" width="9" height="22" fill="#6a8f5e" />
        </g>

        {/* Хөрөг зураг */}
        <g transform="translate(242 182)">
          <ellipse cx="0" cy="0" rx="22" ry="29" fill="#2d1e1c" stroke="#b89352" strokeWidth="3.5" />
          <ellipse cx="0" cy="-3" rx="9" ry="11" fill="#e6cbb2" />
          <circle cx="-3.5" cy="-4" r="2" fill="#fff" />
          <circle cx="3.5" cy="-4" r="2" fill="#fff" />
          <circle cx={-3.5 + (state.fireLit ? eyeX * 0.45 : 0)} cy={-4 + (state.fireLit ? eyeY * 0.45 : 0)} r="1.1" fill="#1d181a" />
          <circle cx={3.5 + (state.fireLit ? eyeX * 0.45 : 0)} cy={-4 + (state.fireLit ? eyeY * 0.45 : 0)} r="1.1" fill="#1d181a" />
        </g>

        {/* Нууц хайрцаг */}
        <g
          onClick={() => {
            if (state.boxSolved) return say("Хайрцгаас ширээний түлхүүрээ авчихсан.");
            if (!state.fireLit) return say("Тэмдгүүдийг харахын тулд эхлээд гал асаагаарай.");
            sfx.click();
            onOpenModal({ type: "box" });
          }}
          className="cursor-pointer"
          transform="translate(46 254)"
        >
          <rect width="74" height="42" rx="6" fill="#5e3c28" stroke="#c9a35d" strokeWidth="2.5" />
          <rect x="25" y="13" width="24" height="15" rx="3" fill="#f4cf7a" />
          {state.fireLit && !state.boxSolved && (
            <rect x="-5" y="-5" width="84" height="52" rx="8" fill="none" stroke="#ffd87d" strokeWidth="2.5" strokeDasharray="5 5" className="animate-pulse" />
          )}
        </g>

        {/* Камин зуух */}
        <g
          onClick={() => {
            if (state.fireLit) return say("Гал дулаахан дүрэлзэж байна.");
            if (!state.matches) return say("Шүдэнз алга... ханын цагийг шалгаад үзээрэй!");
            sfx.fire();
            onUpdate({ fireLit: true });
            say("Гал аслаа! Цонхны цанан дээр 3 тэмдэг (❄, ★, ♥) гарлаа!");
          }}
          className="cursor-pointer"
          transform="translate(272 182)"
        >
          <path d="M6 -2 Q68 18 130 -2" fill="none" stroke="#2c523b" strokeWidth="5" strokeLinecap="round" />
          {state.fireLit && [24, 52, 82, 110].map((gx) => (
            <circle key={gx} cx={gx} cy={6} r="3.2" fill="#ffe07d" />
          ))}
          <rect width="136" height="14" rx="2" fill="#6b442a" />
          <rect x="10" y="14" width="116" height="118" fill="#59504d" />
          <path d="M28 132 V68 A40 40 0 0 1 108 68 V132 Z" fill="#1a1212" />
          <rect x="44" y="114" width="48" height="10" rx="3" fill="#4f2d1e" />
          {state.fireLit && (
            <g className="mn-flicker">
              <path d="M50 114 Q52 78 68 62 Q78 86 86 72 Q96 94 86 114 Z" fill="#ff7f2a" />
              <path d="M60 114 Q62 92 68 80 Q78 96 76 114 Z" fill="#ffd966" />
            </g>
          )}
          {state.matches && !state.fireLit && (
            <circle cx="68" cy="86" r="46" fill="none" stroke="#ffd87d" strokeWidth="2.8" strokeDasharray="6 6" className="animate-pulse" />
          )}
        </g>

        {/* Тухтай сандал */}
        <g transform="translate(496 278)">
          <rect x="0" y="-42" width="44" height="58" rx="8" fill="#6b3e2e" stroke="#3b2016" strokeWidth="2" />
          <rect x="-4" y="10" width="52" height="14" rx="4" fill="#824c38" />
          <rect x="2" y="24" width="8" height="44" fill="#4f2e22" />
          <rect x="34" y="24" width="8" height="44" fill="#4f2e22" />
        </g>

        {/* Ширээ */}
        <rect x="348" y="264" width="222" height="15" rx="3" fill="#73482d" />
        <rect x="366" y="279" width="186" height="96" fill="#4f301d" />

        {/* Халуун цай */}
        <g
          onClick={() => { sfx.click(); say("Халуун цай анхилж байна ☕ Амарч уншаад суухад яг таарах нь."); }}
          className="cursor-pointer"
          transform="translate(480 242)"
        >
          <path className="mn-steam" d="M8 -2 Q4 -10 9 -18" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <path className="mn-steam" style={{ animationDelay: "1.1s" }} d="M16 -2 Q20 -10 15 -18" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <rect width="22" height="22" rx="4" fill="#e8cfa9" stroke="#8a6c45" strokeWidth="1.5" />
          <path d="M22 6 Q30 11 22 17" fill="none" stroke="#e8cfa9" strokeWidth="3.5" />
        </g>

        {/* Ширээний чийдэн */}
        <g transform="translate(514 205)">
          <rect x="12" y="42" width="22" height="16" rx="2" fill="#b89352" />
          <line x1="23" y1="18" x2="23" y2="42" stroke="#b89352" strokeWidth="4" />
          <path d="M2 18 Q23 -2 44 18 Z" fill={state.completed ? "#39b56a" : "#1e5c37"} />
          {state.completed && <circle cx="23" cy="28" r="42" fill="#ffe184" opacity="0.28" />}
        </g>

        {/* Шургуулга */}
        <g
          onClick={() => {
            if (state.drawerOpened) return onOpenModal({ type: "studyNotes" });
            if (!state.keyTaken) return say("Түгжээтэй байна. Эхлээд нууц хайрцгийг онгойлгож түлхүүрээ олоорой!");
            onOpenModal({ type: "openDrawer" });
          }}
          className="cursor-pointer"
        >
          <rect x="386" y="294" width="96" height="36" rx="3" fill={state.drawerOpened ? "#2b1910" : "#613c26"} stroke="#b89352" strokeWidth="2" />
          <circle cx="434" cy="312" r="4" fill="#f4cf7a" />
          {state.keyTaken && !state.drawerOpened && (
            <rect x="382" y="290" width="104" height="44" rx="5" fill="none" stroke="#ffd87d" strokeWidth="2.8" strokeDasharray="5 5" className="animate-pulse" />
          )}
        </g>

        {/* Дуусаагүй захидал */}
        <g
          onClick={() => { sfx.click(); onOpenModal({ type: "unfinished" }); }}
          className="cursor-pointer"
          transform="translate(384 226) rotate(-3)"
        >
          <rect width="76" height="40" rx="2" fill="#fff6e0" stroke="#c2a97e" strokeWidth="1.5" />
          <line x1="10" y1="12" x2="62" y2="12" stroke="#856552" strokeWidth="1.5" />
          <line x1="10" y1="21" x2="55" y2="21" stroke="#856552" strokeWidth="1.5" />
          <line x1="10" y1="30" x2="36" y2="30" stroke="#9c3f50" strokeWidth="1.5" />
          {!state.letterRead && (
            <rect x="-5" y="-5" width="86" height="50" rx="5" fill="none" stroke="#ffd87d" strokeWidth="2.8" strokeDasharray="5 5" className="animate-pulse" />
          )}
        </g>
      </svg>
    </RoomFrame>
  );
}

// ============================================================================
// 3. НИЛ ЯГААН БАЙШИН (Хөөрхөн муур, 2 аятай радио, 4 романтик амттан — SVG!)
// ============================================================================
function KitchenRoom({
  state,
  bagItems,
  mousePos,
  radioTrack,
  guideLine,
  onCycleRadio,
  muted,
  onToggleMute,
  onOpenGuide,
  onBack,
  onUpdate,
  onOpenModal,
  say,
  onComplete,
}: {
  state: KitchenState;
  bagItems: BagItem[];
  mousePos: { x: number; y: number };
  radioTrack: RadioTrack;
  guideLine: string;
  onCycleRadio: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onOpenGuide: () => void;
  onBack: () => void;
  onUpdate: (patch: Partial<KitchenState>) => void;
  onOpenModal: (m: ModalPayload) => void;
  say: (msg: string | null) => void;
  onComplete: () => void;
}) {
  const eyeX = (mousePos.x - 0.5) * 3.5;
  const eyeY = (mousePos.y - 0.5) * 2.5;
  const doneCount =
    (state.fridgeOpen ? 1 : 0) +
    (state.fishTaken ? 1 : 0) +
    (state.catFed ? 1 : 0) +
    (state.switchOn ? 1 : 0);

  return (
    <RoomFrame
      title="Нил ягаан байшин"
      guideLine={guideLine}
      progressDone={doneCount}
      progressTotal={4}
      onBack={onBack}
      onOpenGuide={onOpenGuide}
      muted={muted}
      onToggleMute={onToggleMute}
      bagItems={bagItems}
    >
      <svg viewBox="0 0 600 420" className="block h-auto w-full">
        <defs>
          <radialGradient id="ktWarm" cx="45%" cy="28%" r="60%">
            <stop offset="0%" stopColor="#ffe184" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#ffe184" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="600" height="420" fill={state.switchOn ? "#61406a" : "#2d2136"} />
        <rect y="286" width="600" height="134" fill={state.switchOn ? "#754c3b" : "#382725"} />
        {state.switchOn && <rect width="600" height="420" fill="url(#ktWarm)" pointerEvents="none" />}

        {state.switchOn && (
          <g>
            <path d="M16 34 Q300 84 584 34" fill="none" stroke="#3b2824" strokeWidth="2" />
            {[75, 160, 245, 330, 415, 500].map((lx, i) => (
              <circle key={lx} cx={lx} cy={52 + Math.sin(i) * 6} r="5.5" fill={i % 2 === 0 ? "#ffe07d" : "#ff9eb2"} />
            ))}
          </g>
        )}

        {/* Цонх */}
        <g transform="translate(178 68)">
          <rect width="128" height="94" rx="10" fill="#132247" stroke="#d4b48a" strokeWidth="6" />
          <line x1="64" y1="0" x2="64" y2="94" stroke="#d4b48a" strokeWidth="4" />
          <line x1="0" y1="47" x2="128" y2="47" stroke="#d4b48a" strokeWidth="4" />
          {[22, 46, 86, 108].map((sx, i) => (
            <circle key={sx} cx={sx} cy={22 + i * 16} r="1.8" fill="#fff" className="mn-twinkle" style={{ animationDelay: `${i * 0.4}s` }} />
          ))}
        </g>

        {/* Тавиур */}
        <g transform="translate(36 112)">
          <rect width="110" height="8" rx="2" fill="#8f6342" />
          <rect x="12" y="-22" width="18" height="22" rx="4" fill="#d1607a" />
          <rect x="38" y="-28" width="20" height="28" rx="4" fill="#f4cf7a" />
          <rect x="66" y="-20" width="18" height="20" rx="4" fill="#7cae7a" />
        </g>

        {/* Тавцан */}
        <rect x="24" y="246" width="350" height="18" rx="4" fill="#c9a074" />
        <rect x="34" y="264" width="330" height="92" fill="#52334a" />
        <ellipse cx="122" cy="356" rx="44" ry="12" fill="#9c3f50" opacity="0.85" />

        {/* Гэрлийн унтраалга */}
        <g
          onClick={() => {
            if (!state.catFed) {
              sfx.meow();
              return say('Муур: "Мяав... гэрэл асаалгах юм бол загас өг дөө 🐟"');
            }
            if (!state.switchOn) {
              onUpdate({ switchOn: true });
              onComplete();
            }
          }}
          className="cursor-pointer"
          transform="translate(96 184)"
        >
          <rect width="28" height="44" rx="5" fill="#c9a35d" stroke="#523e1c" strokeWidth="2" />
          <rect x="9" y="13" width="10" height="18" rx="2" fill={state.switchOn ? "#fff6d6" : "#4a3b2a"} />
          {state.catFed && !state.switchOn && (
            <rect x="-5" y="-5" width="38" height="54" rx="8" fill="none" stroke="#ffd87d" strokeWidth="2.5" strokeDasharray="4 4" className="animate-pulse" />
          )}
        </g>

        {/* Хөөрхөн муур */}
        <g
          onClick={() => {
            if (state.catFed) {
              sfx.purr();
              return say("Хррр... муур цадаад тухтай унтаж байна ❤️ (з з з)");
            }
            if (!state.fishTaken) {
              sfx.meow();
              return say('Муур: "Мяав... хөргөгчинд амттай загас бий байх шүү 🐟"');
            }
            sfx.purr();
            onUpdate({ catFed: true });
            say("Муур баяртайгаар загасаа идээд унтлаа! Одоо гэрлийн унтраалгаа дараарай.");
          }}
          transform={state.catFed ? "translate(120 344)" : "translate(110 226)"}
          className="cursor-pointer transition-transform duration-700"
        >
          <path d="M22 10 Q56 8 46 -18" fill="none" stroke="#e5b37c" strokeWidth="12" strokeLinecap="round" />
          <ellipse cx="0" cy="6" rx="28" ry="18" fill="#f5e3c8" />
          <polygon points="-15,-18 -20,-38 -5,-25" fill="#e5b37c" />
          <polygon points="15,-18 20,-38 5,-25" fill="#e5b37c" />
          <circle cx="0" cy="-14" r="18" fill="#f7e8d2" />
          <ellipse cx="-7" cy="-16" rx="4.5" ry="5" fill="#63b583" />
          <ellipse cx="7" cy="-16" rx="4.5" ry="5" fill="#63b583" />
          <circle cx={-7 + eyeX * 0.55} cy={-16 + eyeY * 0.55} r="2.3" fill="#17241c" />
          <circle cx={7 + eyeX * 0.55} cy={-16 + eyeY * 0.55} r="2.3" fill="#17241c" />
          <path d="M-8 2 L0 6 L-8 10 Z M8 2 L0 6 L8 10 Z" fill="#9c3f50" />
          {state.fishTaken && !state.catFed && (
            <circle cx="0" cy="-4" r="34" fill="none" stroke="#ffd87d" strokeWidth="2.5" strokeDasharray="5 5" className="animate-pulse" />
          )}
          {state.catFed && <text x="20" y="-26" fontSize="14" fill="#ffe8a3">з з</text>}
        </g>

        {/* Хуучин радио (2 аятай!) */}
        <g onClick={onCycleRadio} className="cursor-pointer" transform="translate(226 192)">
          <rect width="98" height="54" rx="10" fill="#8fb3a8" stroke="#456159" strokeWidth="2.5" />
          <circle cx="28" cy="27" r="16" fill="#2e201e" stroke="#e5cfa3" strokeWidth="1.5" />
          <rect x="54" y="12" width="32" height="12" rx="2" fill={radioTrack > 0 ? "#ffe596" : "#fffaf0"} />
          <text x="49" y="-6" textAnchor="middle" fontSize="10.5" fill="#f4cf7a">
            {radioTrack === 0 ? "радио дар ♪" : radioTrack === 1 ? "♪ ая #1 (дахиад)" : "♫ lofi #2"}
          </text>
          {radioTrack > 0 && (
            <>
              <text className="mn-note" x="72" y="-12" fontSize="14" fill="#ffe599">♪</text>
              <text className="mn-note" style={{ animationDelay: "1.1s" }} x="22" y="-16" fontSize="13" fill="#ffb3c1">♫</text>
            </>
          )}
        </g>

        {/* 4 Амттай зүйлс */}
        {CONFIG.KITCHEN_SNACKS.map((sn, i) => (
          <g
            key={sn.id}
            onClick={() => {
              sfx.crunch();
              if (!state.snacksTried.includes(sn.id)) {
                onUpdate({ snacksTried: [...state.snacksTried, sn.id] });
              }
              onOpenModal({ type: "note", title: sn.title, text: sn.text });
            }}
            className="cursor-pointer"
            transform={`translate(${218 + i * 42} 320)`}
          >
            <circle r="17" fill="#fffaf0" opacity="0.92" stroke="#c9a35d" strokeWidth="1.5" />
            <text y="5" textAnchor="middle" fontSize="15">{sn.icon}</text>
          </g>
        ))}

        {/* Хөргөгч */}
        <g transform="translate(410 105)">
          <rect width="150" height="248" rx="16" fill="#dce8de" stroke="#92a898" strokeWidth="3.5" />
          <line x1="0" y1="86" x2="150" y2="86" stroke="#92a898" strokeWidth="2.5" />
          <circle cx="42" cy="42" r="5" fill="#e69191" />
          <circle cx="64" cy="46" r="4.5" fill="#f4cf7a" />
          <rect
            x="124" y="112" width="14" height="58" rx="5" fill="#a8b5ab"
            className="cursor-pointer"
            onClick={() => {
              sfx.click();
              onUpdate({ fridgeOpen: !state.fridgeOpen });
            }}
          />
          {!state.fridgeOpen && (
            <rect x="119" y="106" width="24" height="70" rx="8" fill="none" stroke="#ffd87d" strokeWidth="2.5" strokeDasharray="4 4" className="animate-pulse pointer-events-none" />
          )}
          {!state.fridgeOpen ? (
            <g
              onClick={() => {
                sfx.click();
                onUpdate({ gradesRead: true });
                onOpenModal({ type: "grades" });
              }}
              transform="translate(26 112) rotate(-4)"
              className="cursor-pointer"
            >
              <rect width="74" height="88" rx="2" fill="#fffaf0" stroke="#c9b497" />
              <circle cx="37" cy="7" r="4" fill="#9c3f50" />
              <text x="37" y="28" textAnchor="middle" fontSize="8.5" fill="#9c3f50" fontWeight="bold">
                2026 ДҮН
              </text>
              <line x1="12" y1="42" x2="62" y2="42" stroke="#bbb" strokeWidth="1.5" />
              <line x1="12" y1="54" x2="54" y2="54" stroke="#bbb" strokeWidth="1.5" />
            </g>
          ) : (
            <g>
              <rect x="12" y="98" width="126" height="136" rx="8" fill="#fff6cf" stroke="#b8a87a" strokeWidth="1.5" />
              {!state.fishTaken ? (
                <g
                  transform="translate(75 168)"
                  className="cursor-pointer"
                  onClick={() => {
                    sfx.chime();
                    onUpdate({ fishTaken: true });
                    say("Загасан жигнэмэг авлаа! Одоо хөөрхөн мууранд өгөөрэй.");
                  }}
                >
                  <ellipse rx="32" ry="15" fill="#7ab0d1" stroke="#2c536b" strokeWidth="2" />
                  <text y="4" textAnchor="middle" fontSize="11" fill="#0f2533" fontWeight="bold">ЗАГАС</text>
                </g>
              ) : (
                <text x="75" y="168" textAnchor="middle" fontSize="11" fill="#63513a">Авчихсан ✓</text>
              )}
            </g>
          )}
        </g>
      </svg>
    </RoomFrame>
  );
}

// ============================================================================
// 4. ХӨЛДҮҮ НУУР — РОМАНТИК МИНИМАЛИСТ (Мөсөн доорх 3 одыг зөөлөн дарна!)
// ============================================================================
function FrozenLake({
  state,
  evIceFish,
  muted,
  guideLine,
  onToggleMute,
  onOpenGuide,
  onBack,
  onOpenBottle,
  onLightStar,
  onTakeKey,
}: {
  state: LakeState;
  evIceFish: boolean;
  muted: boolean;
  guideLine: string;
  onToggleMute: () => void;
  onOpenGuide: () => void;
  onBack: () => void;
  onOpenBottle: () => void;
  onLightStar: (id: number) => void;
  onTakeKey: () => void;
}) {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const nodes = [
    { id: 0, x: 108, y: 176 },
    { id: 1, x: 222, y: 122 },
    { id: 2, x: 248, y: 224 },
  ] as const;

  const allLit = state.starsLit.length === 3;
  const bottleReady = evIceFish || allLit;

  const handleTap = (id: number, x: number, y: number) => {
    const rid = Date.now() + id;
    setRipples((prev) => [...prev.slice(-6), { id: rid, x, y }]);
    onLightStar(id);
  };

  return (
    <RoomFrame
      title="Хөлдүү нуур"
      guideLine={guideLine}
      progressDone={state.starsLit.length + (state.keyFound ? 1 : 0)}
      progressTotal={4}
      onBack={onBack}
      onOpenGuide={onOpenGuide}
      muted={muted}
      onToggleMute={onToggleMute}
      bagItems={state.keyFound ? [{ id: "starKey", name: "Одон түлхүүр" }] : []}
    >
      <div className="relative bg-gradient-to-b from-[#0a1530] via-[#13294d] to-[#1e3d6b]">
        <svg viewBox="0 0 360 320" className="block h-auto w-full">
          <defs>
            <radialGradient id="lkIce" cx="50%" cy="46%" r="55%">
              <stop offset="0%" stopColor="#cce7ff" stopOpacity="0.92" />
              <stop offset="58%" stopColor="#72add6" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#3c6d9c" />
            </radialGradient>
            <radialGradient id="lkStarHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff3b0" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#f4cf7a" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Шөнийн тэнгэр ба цастай ой */}
          {Array.from({ length: 26 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 61 + 14) % 360}
              cy={(i * 29 + 10) % 72}
              r={i % 4 === 0 ? 1.5 : 0.9}
              fill="#fff"
              opacity="0.65"
            />
          ))}
          <VillagePine x={36} y={96} s={0.78} />
          <VillagePine x={324} y={92} s={0.82} />

          {/* Мөсөн нуур */}
          <ellipse cx="180" cy="182" rx="154" ry="96" fill="url(#lkIce)" stroke="#e4f2ff" strokeWidth="5" />
          <ellipse cx="180" cy="178" rx="126" ry="70" fill="#bce0fb" opacity="0.28" />

          {/* Мөсөн доорх зөөлөн хагарал */}
          <path d="M90 150 L145 162 L180 144 M222 188 L268 196 M112 224 L158 208" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.5" strokeLinecap="round" />

          {/* Алтан загас */}
          {evIceFish && (
            <g className="mn-swim" transform="translate(180 202)">
              <ellipse cx="0" cy="0" rx="13" ry="5.5" fill="#ffd166" opacity="0.88" />
              <polygon points="-12,0 -21,-6 -21,6" fill="#ffbe55" opacity="0.85" />
            </g>
          )}

          {/* Усны долгион */}
          {ripples.map((rp) => (
            <circle
              key={rp.id}
              cx={rp.x}
              cy={rp.y}
              r="22"
              fill="none"
              stroke="#fff4c4"
              strokeWidth="2.5"
              className="mn-ripple pointer-events-none"
            />
          ))}

          {/* 3 цантсан од (дарж гэрэлтүүлнэ) */}
          {nodes.map((n) => {
            const lit = state.starsLit.includes(n.id);
            return (
              <g
                key={n.id}
                transform={`translate(${n.x} ${n.y})`}
                onClick={() => handleTap(n.id, n.x, n.y)}
                className="cursor-pointer"
              >
                <circle r="34" fill={lit ? "url(#lkStarHalo)" : "rgba(255,255,255,0.28)"} className={lit ? "" : "animate-pulse"} />
                {lit ? (
                  <path
                    d="M0 -18 L5 -5 L18 -4 L8 5 L11 18 L0 11 L-11 18 L-8 5 L-18 -4 L-5 -5 Z"
                    fill="#ffe07d"
                    stroke="#fff9db"
                    strokeWidth="1.2"
                  />
                ) : (
                  <text y="6" textAnchor="middle" fontSize="22" fill="#e8f4ff">
                    ❄
                  </text>
                )}
              </g>
            );
          })}

          {/* Бүх 3 од асахад нуурын голд Одон түлхүүр гарч ирнэ */}
          {allLit && !state.keyFound && (
            <g transform="translate(180 174)" onClick={onTakeKey} className="cursor-pointer mn-bob">
              <circle r="38" fill="url(#lkStarHalo)" />
              <circle r="22" fill="#101c38" fillOpacity="0.55" stroke="#ffe07d" strokeWidth="2.2" />
              <text y="7" textAnchor="middle" fontSize="22">
                🔑
              </text>
            </g>
          )}
        </svg>

        {bottleReady && (
          <div className="flex justify-center pb-3">
            <button
              onClick={onOpenBottle}
              className="rounded-full border border-sky-300/60 bg-sky-400/20 px-4 py-1.5 text-xs font-bold text-sky-100 backdrop-blur active:scale-95"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              🍾 Мөсөн доорх шилэн лонх {state.bottleRead ? "✓" : "нээх!"}
            </button>
          </div>
        )}
      </div>
    </RoomFrame>
  );
}

// ============================================================================
// 5. ОРГИЛ БАЙШИН (Бүрэн SVG бөмбөгөр дээвэр + жигд гуулин дуран)
// ============================================================================
function ObservatoryRoom({
  state,
  hasStarKey,
  muted,
  guideLine,
  onToggleMute,
  onOpenGuide,
  onBack,
  onSay,
  onFindStar,
}: {
  state: ObservatoryState;
  hasStarKey: boolean;
  muted: boolean;
  guideLine: string;
  onToggleMute: () => void;
  onOpenGuide: () => void;
  onBack: () => void;
  onSay: (msg: string) => void;
  onFindStar: (star: StarItem) => void;
}) {
  const [lensOpen, setLensOpen] = useState(false);
  const [cam, setCam] = useState({ x: 600, y: 450 });
  const [lensSize, setLensSize] = useState(320);
  const [dragging, setDragging] = useState(false);
  const lensRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ active: false, sx: 0, sy: 0, cx: 600, cy: 450 });

  useEffect(() => {
    if (!lensOpen) return;
    const measure = () => {
      if (lensRef.current) setLensSize(lensRef.current.clientWidth);
    };
    const timer = setTimeout(measure, 0);
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", measure);
    };
  }, [lensOpen]);

  const nextStar = CONFIG.OBSERVATORY_STARS.find((s) => !state.starsFound.includes(s.id));
  const rimArrow = useMemo(() => {
    if (!nextStar) return null;
    const dx = nextStar.x - cam.x;
    const dy = nextStar.y - cam.y;
    const dist = Math.hypot(dx, dy);
    if (dist < lensSize * 0.4) return null;
    const angle = Math.atan2(dy, dx);
    const rad = lensSize * 0.43;
    return {
      x: lensSize / 2 + Math.cos(angle) * rad,
      y: lensSize / 2 + Math.sin(angle) * rad,
      deg: (angle * 180) / Math.PI,
    };
  }, [nextStar, cam, lensSize]);

  if (lensOpen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040814] p-4">
        <div className="mb-3 flex w-full max-w-[360px] items-center justify-between">
          <button
            onClick={() => setLensOpen(false)}
            className="rounded-full bg-[#fffaf0]/95 px-4 py-1.5 text-xs font-bold text-[#3b2c2c]"
            style={{ fontFamily: "'Nunito', sans-serif" }}
          >
            ← Буцах
          </button>
          <span className="text-xs font-bold text-[#f4cf7a]" style={{ fontFamily: "'Nunito', sans-serif" }}>
            Одод: {state.starsFound.length}/3
          </span>
        </div>

        <div
          ref={lensRef}
          className="relative h-[min(82vw,360px)] w-[min(82vw,360px)] cursor-grab overflow-hidden rounded-full border-[11px] border-[#b8924f] bg-[#081029] shadow-[0_0_60px_rgba(124,196,255,0.28)] active:cursor-grabbing touch-none"
          onPointerDown={(e) => {
            dragRef.current = { active: true, sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y };
            setDragging(true);
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active) return;
            const nx = Math.max(120, Math.min(1080, dragRef.current.cx - (e.clientX - dragRef.current.sx)));
            const ny = Math.max(120, Math.min(780, dragRef.current.cy - (e.clientY - dragRef.current.sy)));
            setCam({ x: nx, y: ny });
          }}
          onPointerUp={() => { dragRef.current.active = false; setDragging(false); }}
          onPointerLeave={() => { dragRef.current.active = false; setDragging(false); }}
        >
          <svg
            viewBox="0 0 1200 900"
            className="pointer-events-auto absolute left-0 top-0 h-[900px] w-[1200px] max-w-none"
            style={{
              transform: `translate(${lensSize / 2 - cam.x}px, ${lensSize / 2 - cam.y}px)`,
              transition: dragging ? "none" : "transform 0.45s cubic-bezier(.22,1,.36,1)",
            }}
          >
            <defs>
              <radialGradient id="obNebula1" cx="30%" cy="32%" r="36%">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#081029" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="obNebula2" cx="72%" cy="62%" r="34%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#081029" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1200" height="900" fill="#081029" />
            <rect width="1200" height="900" fill="url(#obNebula1)" />
            <rect width="1200" height="900" fill="url(#obNebula2)" />

            {Array.from({ length: 130 }, (_, i) => (
              <circle
                key={i}
                cx={(i * 137) % 1200}
                cy={(i * 89) % 900}
                r={i % 6 === 0 ? 2 : 1.1}
                fill="#fff"
                opacity={0.3 + (i % 5) * 0.14}
              />
            ))}

            {state.starsFound.length > 1 &&
              state.starsFound.map((id, idx) => {
                if (idx === 0) return null;
                const prevId = state.starsFound[idx - 1];
                const a = CONFIG.OBSERVATORY_STARS.find((s) => s.id === prevId);
                const b = CONFIG.OBSERVATORY_STARS.find((s) => s.id === id);
                if (!a || !b) return null;
                return (
                  <line key={id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#f4cf7a" strokeWidth="3" strokeDasharray="8 6" />
                );
              })}

            {CONFIG.OBSERVATORY_STARS.map((star) => {
              const found = state.starsFound.includes(star.id);
              return (
                <g
                  key={star.id}
                  transform={`translate(${star.x} ${star.y})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!hasStarKey) {
                      onSay("Хөлдүү нуураас Одон түлхүүр авахад энэ одод тодорно шүү ⭐");
                      return;
                    }
                    onFindStar(star);
                  }}
                  className="cursor-pointer"
                >
                  <circle r="48" fill={found ? "#f4cf7a" : "#7cc4ff"} opacity={hasStarKey ? 0.25 : 0.1} className="animate-pulse" />
                  <path
                    d="M0 -24 L6 -6 L24 -5 L11 6 L14 24 L0 14 L-14 24 L-11 6 L-24 -5 L-6 -6 Z"
                    fill={found ? "#ffe07d" : hasStarKey ? "#eef6ff" : "#6c82a3"}
                  />
                </g>
              );
            })}
          </svg>

          {!hasStarKey && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0b1736]/38 p-6 text-center backdrop-blur-[2px]">
              <p className="rounded-xl bg-[#090e21]/82 px-3 py-2 text-xs text-[#ffe8a3]" style={{ fontFamily: "'Nunito', sans-serif" }}>
                🔑 Хөлдүү нуураас Одон түлхүүрээ олоод ирвэл тэнгэр цэлмэг болно!
              </p>
            </div>
          )}

          {hasStarKey && rimArrow && (
            <div
              className="pointer-events-none absolute -ml-3 -mt-3 text-xl text-[#ffe07d] drop-shadow-[0_0_8px_#f4cf7a]"
              style={{
                left: rimArrow.x,
                top: rimArrow.y,
                transform: `rotate(${rimArrow.deg}deg)`,
              }}
            >
              ➤
            </div>
          )}
        </div>

        <p className="mt-3 text-[11px] text-white/65" style={{ fontFamily: "'Nunito', sans-serif" }}>
          Чирж харж болно, эсвэл доорх товчоор шууд чиглүүлээрэй:
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2" style={{ fontFamily: "'Nunito', sans-serif" }}>
          {CONFIG.OBSERVATORY_STARS.map((st, idx) => (
            <button
              key={st.id}
              onClick={() => setCam({ x: st.x, y: st.y })}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                state.starsFound.includes(st.id)
                  ? "bg-[#f4cf7a]/25 text-[#ffe8a3]"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {idx + 1}-р од {state.starsFound.includes(st.id) ? "★" : ""}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <RoomFrame
      title="Оргил байшин"
      guideLine={guideLine}
      progressDone={state.starsFound.length}
      progressTotal={3}
      onBack={onBack}
      onOpenGuide={onOpenGuide}
      muted={muted}
      onToggleMute={onToggleMute}
      bagItems={hasStarKey ? [{ id: "starKey", name: "Одон түлхүүр" }] : []}
    >
      <svg viewBox="0 0 600 420" className="block h-auto w-full">
        <defs>
          <radialGradient id="obDomeSky" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#1b2c5e" />
            <stop offset="100%" stopColor="#09112b" />
          </radialGradient>
        </defs>
        <rect width="600" height="420" fill={state.completed ? "#2d4870" : "#18243d"} />
        <path d="M120 250 V125 A180 180 0 0 1 480 125 V250 Z" fill="url(#obDomeSky)" stroke="#8a6c45" strokeWidth="10" />
        <g transform="translate(46 218)">
          <rect width="62" height="84" rx="4" fill="#fffaf0" stroke="#8a6c45" strokeWidth="2.5" />
          <circle cx="18" cy="24" r="2.2" fill="#3b4d78" />
          <circle cx="44" cy="36" r="2.2" fill="#3b4d78" />
          <circle cx="28" cy="62" r="2.2" fill="#3b4d78" />
          <path d="M18 24 L44 36 L28 62" stroke="#9c3f50" strokeWidth="1.2" fill="none" strokeDasharray="3 2" />
        </g>
        <g transform="translate(486 286)">
          <rect x="0" y="28" width="52" height="12" rx="2" fill="#9c3f50" />
          <rect x="4" y="18" width="44" height="10" rx="2" fill="#4f7ba8" />
          <rect x="14" y="-12" width="22" height="30" rx="5" fill="#ffe599" opacity="0.92" />
          <circle cx="25" cy="4" r="34" fill="#ffe599" opacity="0.22" />
        </g>
        {Array.from({ length: 35 }, (_, i) => (
          <circle key={i} cx={145 + ((i * 71) % 310)} cy={55 + ((i * 43) % 175)} r={1.4} fill="#fff" className="mn-twinkle" style={{ animationDelay: `${(i % 5) * 0.5}s` }} />
        ))}
        <g onClick={() => { sfx.click(); setLensOpen(true); }} className="cursor-pointer" transform="translate(300 265)">
          <line x1="0" y1="0" x2="-50" y2="108" stroke="#5e412d" strokeWidth="8" />
          <line x1="0" y1="0" x2="50" y2="108" stroke="#5e412d" strokeWidth="8" />
          <g transform="rotate(-30)">
            <rect x="-76" y="-16" width="155" height="32" rx="7" fill="#e0b75e" stroke="#3b2c15" strokeWidth="2" />
            <rect x="72" y="-20" width="14" height="40" rx="3" fill="#ffe599" />
          </g>
          <circle cx="0" cy="-10" r="68" fill="none" stroke="#ffd87d" strokeWidth="2.5" strokeDasharray="6 6" className="animate-pulse" />
        </g>
        <text x="300" y="396" textAnchor="middle" fontSize="12.5" fill="#ffe8a3">
          {state.completed ? CONFIG.OBSERVATORY_FINAL : "Гуулин дуран дээр дарж тэнгэр өөд шагайгаарай."}
        </text>
      </svg>
    </RoomFrame>
  );
}

// ============================================================================
// 6. ТОМ ГАЦУУР МОД (ХОЁР ТАЛЫН 4 ЛАЦТАЙ ЗАХИДАЛ + 00:00 ГОЛ БЭЛЭГ)
// ============================================================================
function ChristmasTreeView({
  state,
  role,
  lightsCount,
  isMidnight,
  countdownText,
  muted,
  onToggleMute,
  onBack,
  onSaveLetter,
  onSaveQuestion,
  onOpenGift,
}: {
  state: AppState;
  role: Role;
  lightsCount: number;
  isMidnight: boolean;
  countdownText: string;
  muted: boolean;
  onToggleMute: () => void;
  onBack: () => void;
  onSaveLetter: (side: Role, idx: number, text: string) => void;
  onSaveQuestion: (q: string) => void;
  onOpenGift: () => void;
}) {
  const [drafts, setDrafts] = useState<string[]>(() => [...state.letters[role]]);
  const [qDraft, setQDraft] = useState(state.giftQuestion);

  const otherSide: Role = role === "her" ? "me" : "her";
  const otherLabel = otherSide === "me" ? "Миний захидал" : "Түүний захидал";

  return (
    <div className="relative mx-auto min-h-[100dvh] w-full max-w-[520px] overflow-y-auto bg-gradient-to-b from-[#081029] via-[#172854] to-[#263869] px-4 pt-16 pb-20 text-center text-[#eef3fb]">
      <div className="fixed left-1/2 top-2.5 z-30 flex w-[calc(100%-20px)] max-w-[500px] -translate-x-1/2 items-center justify-between">
        <button
          onClick={onBack}
          className="rounded-full bg-[#fffaf0]/95 px-3.5 py-1.5 text-xs font-bold text-[#3b2c2c]"
          style={{ fontFamily: "'Nunito', sans-serif" }}
        >
          ← Тосгон
        </button>
        <button onClick={onToggleMute} className="rounded-full bg-[#0a1226]/70 px-3 py-1.5 text-xs">
          {muted ? "🔇" : "🔊"}
        </button>
      </div>

      <h2 className="text-2xl">
        {isMidnight ? "Шинэ жилийн мэнд! ✨" : "Гацуур мод ба нууц захидлууд"}
      </h2>
      <p className="mt-1 text-2xl tabular-nums text-[#f4cf7a]" style={{ fontFamily: "'Nunito', sans-serif" }}>
        {isMidnight ? "00:00" : countdownText}
      </p>

      <svg viewBox="0 0 300 276" className="mx-auto mt-2 w-52 max-w-[62vw]">
        <rect x="135" y="232" width="30" height="36" fill="#5a3928" />
        <path d="M150 30 L212 108 H178 L242 180 H202 L268 250 H32 L98 180 H58 L122 108 H88 Z" fill="#1f6148" stroke="#2f7a5d" strokeWidth="3" strokeLinejoin="round" />
        <path d="M150 4 L157 21 L175 23 L161 35 L165 52 L150 43 L135 52 L139 35 L125 23 L143 21 Z" fill={lightsCount === 3 || isMidnight ? "#ffe07d" : "#7e8a9e"} />
        <circle cx="150" cy="102" r="11" fill={state.study.completed ? "#ff6f6f" : "#3d495e"} />
        <circle cx="116" cy="176" r="11" fill={state.kitchen.completed ? "#f4cf7a" : "#3d495e"} />
        <circle cx="184" cy="216" r="11" fill={state.observatory.completed ? "#7cc4ff" : "#3d495e"} />
      </svg>

      <button onClick={onOpenGift} className={`mx-auto -mt-3 block ${isMidnight ? "animate-bounce" : ""}`}>
        <svg viewBox="0 0 100 76" className="mx-auto w-24">
          <rect x="10" y="26" width="80" height="48" rx="4" fill="#9c3f50" />
          <rect x="5" y="16" width="90" height="16" rx="4" fill="#b75063" />
          <rect x="43" y="16" width="14" height="58" fill="#f4cf7a" />
        </svg>
        <span className="text-xs text-[#f4cf7a]" style={{ fontFamily: "'Nunito', sans-serif" }}>
          {isMidnight ? "Чамд нэг хүсэл байна. Нээгээрэй ✨" : "Чамд зориулсан бэлэг · 00:00-д нээгдэнэ"}
        </span>
      </button>

      <div className="mx-auto mt-7 space-y-4 text-left">
        {CONFIG.LETTER_PROMPTS.map((prompt, idx) => {
          const isSaved = Boolean((state.letters[role][idx] ?? "").trim());
          return (
            <div key={idx} className="rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur">
              <p className="mb-3 text-xs font-bold text-[#f4cf7a]" style={{ fontFamily: "'Nunito', sans-serif" }}>
                {idx + 1}. {prompt}
              </p>

              {!isMidnight ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-[#fffaf0] p-3 text-[#3b2c2c]">
                    <div className="mb-1.5 flex items-center justify-between" style={{ fontFamily: "'Nunito', sans-serif" }}>
                      <p className="text-[11px] font-bold text-[#9c3f50]">
                        {role === "me" ? "Миний захидал (Засах)" : "Чиний захидал"}
                      </p>
                      {isSaved && <span className="text-[10px] font-bold text-emerald-700">Лацдагдсан ✓</span>}
                    </div>
                    <textarea
                      rows={2}
                      value={drafts[idx] ?? ""}
                      onChange={(e) => {
                        const next = [...drafts];
                        next[idx] = e.target.value;
                        setDrafts(next);
                      }}
                      placeholder="Энд бичээрэй..."
                      className="w-full resize-none rounded-lg border border-[#e6d5b8] bg-white p-2 text-xs outline-none focus:border-[#9c3f50]"
                    />
                    <button
                      onClick={() => onSaveLetter(role, idx, drafts[idx] ?? "")}
                      className="mt-2 w-full rounded-full bg-[#9c3f50] py-2 text-xs font-bold text-[#fffaf0]"
                      style={{ fontFamily: "'Nunito', sans-serif" }}
                    >
                      {isSaved ? "Засаад дахин лацдах" : "Лацдаад өлгөх"}
                    </button>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-dashed border-[#f4cf7a]/45 bg-[#101c3a]/70 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">💌</span>
                      <p className="text-xs font-bold text-[#ffe8a3]" style={{ fontFamily: "'Nunito', sans-serif" }}>
                        {otherLabel}
                      </p>
                    </div>
                    <p className="text-[11px] italic text-white/65">00:00-д нээгдэнэ 🔒</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="rounded-xl bg-[#fffaf0] p-3.5 text-[#3b2c2c] shadow">
                    <p className="mb-1 text-[11px] font-bold text-[#9c3f50]" style={{ fontFamily: "'Nunito', sans-serif" }}>Тэр:</p>
                    <p className="text-sm">{state.letters.her[idx] || "(бичээгүй байна)"}</p>
                  </div>
                  <div className="rounded-xl bg-[#fff3d6] p-3.5 text-[#3b2c2c] shadow">
                    <p className="mb-1 text-[11px] font-bold text-[#8a5b14]" style={{ fontFamily: "'Nunito', sans-serif" }}>Би:</p>
                    <p className="text-sm">{state.letters.me[idx] || CONFIG.MY_SAMPLE_LETTERS[idx]}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {role === "me" && !isMidnight && (
          <div className="rounded-2xl border border-[#f4cf7a]/40 bg-[#101c3a]/75 p-4">
            <p className="mb-2 text-xs font-bold text-[#f4cf7a]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              Модны доорх гол асуултыг засах (Зөвхөн Миний горимд):
            </p>
            <div className="flex gap-2">
              <input
                value={qDraft}
                onChange={(e) => setQDraft(e.target.value)}
                className="flex-1 rounded-full bg-white/10 px-4 py-2 text-xs text-white outline-none"
              />
              <button
                onClick={() => onSaveQuestion(qDraft)}
                className="rounded-full bg-[#f4cf7a] px-4 py-2 text-xs font-bold text-[#2b2030]"
              >
                Хадгалах
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// МОДАЛ ХАРИЛЦАХ ЦОНХНУУД (Утсан дээр Bottom Sheet хэлбэрээр гарна)
// ============================================================================
function ModalDialog({
  modal,
  state,
  onClose,
  onReadUnfinished,
  onSolveClock,
  onSolveBox,
  onFinishStudy,
  onBottleReply,
  onLaunchWish,
  onAnswerGift,
}: {
  modal: ModalPayload;
  state: AppState;
  onClose: () => void;
  onReadUnfinished: () => void;
  onSolveClock: () => void;
  onSolveBox: () => void;
  onFinishStudy: () => void;
  onBottleReply: (replyText: string) => void;
  onLaunchWish: (wishText: string) => void;
  onAnswerGift: (ans: "yes" | "later") => void;
}) {
  const [hour, setHour] = useState(18);
  const [pick, setPick] = useState<string[]>(["", "", ""]);
  const [lanternText, setLanternText] = useState("");

  const handAngle = ((hour % 12) / 12) * 360;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="mn-sheet relative max-h-[85dvh] w-full max-w-sm overflow-y-auto rounded-t-3xl border-t border-[#e3d2b4] bg-[#fffaf0] p-6 pb-[max(env(safe-area-inset-bottom),24px)] pt-8 text-[#3b2c2c] shadow-2xl sm:rounded-2xl sm:border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute left-1/2 top-0 h-4 w-20 -translate-x-1/2 bg-[#b9ccd8]/80" />

        {modal.type === "note" && (
          <>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#9c3f50]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              {modal.title}
            </p>
            <p className="mb-5 text-sm leading-relaxed">{modal.text}</p>
            <button onClick={onClose} className="w-full rounded-full bg-[#f4cf7a] py-2.5 text-sm font-bold text-[#2b2030]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              Ойлголоо ♡
            </button>
          </>
        )}

        {modal.type === "unfinished" && (
          <>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#9c3f50]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              {CONFIG.STUDY.unfinishedTitle}
            </p>
            <div className="mb-5 space-y-3 text-sm leading-relaxed">
              {CONFIG.STUDY.unfinishedText.map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <button onClick={onReadUnfinished} className="w-full rounded-full bg-[#9c3f50] py-2.5 text-sm font-bold text-[#fffaf0]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              Цагийг шалгах ({CONFIG.CLOCK_HOUR}:00)
            </button>
          </>
        )}

        {modal.type === "clock" && (
          <div className="text-center">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#9c3f50]" style={{ fontFamily: "'Nunito', sans-serif" }}>Ханын цаг</p>
            <p className="mb-3 text-xs italic text-gray-600">Захидалд оройны {CONFIG.CLOCK_HOUR}:00 цаг гэсэн байсан.</p>
            <svg viewBox="0 0 120 120" className="mx-auto mb-2 h-28 w-28">
              <circle cx="60" cy="60" r="52" fill="#fffdf6" stroke="#9c7544" strokeWidth="6" />
              <line x1="60" y1="60" x2="60" y2="20" stroke="#9c3f50" strokeWidth="2.5" strokeLinecap="round" />
              <g transform={`rotate(${handAngle} 60 60)`}>
                <line x1="60" y1="60" x2="60" y2="30" stroke="#3b2c2c" strokeWidth="4.2" strokeLinecap="round" />
              </g>
              <circle cx="60" cy="60" r="4" fill="#9c3f50" />
            </svg>
            <p className="mb-3 text-3xl font-bold tabular-nums">{String(hour).padStart(2, "0")}:00</p>
            <div className="mb-4 flex justify-center gap-3">
              <button onClick={() => setHour((h) => (h + 23) % 24)} className="rounded-full bg-[#eedddd] px-4 py-2 text-sm font-bold text-[#9c3f50]">-1 цаг</button>
              <button onClick={() => setHour((h) => (h + 1) % 24)} className="rounded-full bg-[#eedddd] px-4 py-2 text-sm font-bold text-[#9c3f50]">+1 цаг</button>
            </div>
            <button
              onClick={() => { if (hour === CONFIG.CLOCK_HOUR) onSolveClock(); else setHour(CONFIG.CLOCK_HOUR); }}
              className="w-full rounded-full bg-[#f4cf7a] py-2.5 text-sm font-bold text-[#2b2030]"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              {hour === CONFIG.CLOCK_HOUR ? "Цагийг баталгаажуулах!" : `${CONFIG.CLOCK_HOUR}:00 болгох`}
            </button>
          </div>
        )}

        {modal.type === "box" && (
          <div className="text-center">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#9c3f50]" style={{ fontFamily: "'Nunito', sans-serif" }}>Нууц хайрцаг</p>
            <p className="mb-3 text-xs italic text-gray-600">Цонхны цанан дээрх 3 тэмдэг: ❄ ★ ♥</p>
            <div className="mb-4 flex justify-center gap-2">
              {pick.map((val, i) => {
                const match = val === CONFIG.STUDY.windowSymbols[i];
                return (
                  <button
                    key={i}
                    onClick={() => {
                      const opts = ["❄", "★", "♥"] as const;
                      const next = [...pick];
                      next[i] = opts[(opts.indexOf(val as (typeof opts)[number]) + 1) % opts.length] ?? "❄";
                      setPick(next);
                    }}
                    className={`flex h-14 w-14 items-center justify-center rounded-xl border-2 bg-white text-2xl transition-colors ${
                      match ? "border-emerald-600 bg-emerald-50" : "border-[#c9a35d]"
                    }`}
                  >
                    {val || "?"}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => {
                if (pick.join("") === CONFIG.STUDY.windowSymbols.join("")) onSolveBox();
                else setPick([...CONFIG.STUDY.windowSymbols]);
              }}
              className="w-full rounded-full bg-[#9c3f50] py-2.5 text-sm font-bold text-[#fffaf0]"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              {pick.join("") === CONFIG.STUDY.windowSymbols.join("") ? "Онгойлгох!" : "Зөв тэмдэг тааруулах"}
            </button>
          </div>
        )}

        {modal.type === "openDrawer" && (
          <div className="text-center">
            <p className="mb-3 text-sm leading-relaxed">Ширээний түлхүүр яг таарлаа! Дотор нь 3 жижиг тэмдэглэл байна.</p>
            <button onClick={onFinishStudy} className="w-full rounded-full bg-[#f4cf7a] py-2.5 text-sm font-bold text-[#2b2030]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              Нээж унших ✨
            </button>
          </div>
        )}

        {modal.type === "studyNotes" && (
          <>
            <div className="mb-5 space-y-4">
              {CONFIG.STUDY.notes.map((n) => (
                <div key={n.title}>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#9c3f50]" style={{ fontFamily: "'Nunito', sans-serif" }}>{n.title}</p>
                  <p className="text-sm leading-relaxed">{n.text}</p>
                </div>
              ))}
            </div>
            <button onClick={onClose} className="w-full rounded-full bg-[#f4cf7a] py-2.5 text-sm font-bold text-[#2b2030]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              1-р гэрэл аслаа ✨
            </button>
          </>
        )}

        {modal.type === "grades" && (
          <>
            <p className="text-center text-xs font-bold tracking-wide text-[#9c3f50]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              {CONFIG.REPORT_CARD.title}
            </p>
            <p className="mb-3 text-center text-[11px] italic text-[#7a645a]">{CONFIG.REPORT_CARD.subtitle}</p>
            <div className="mb-4 divide-y divide-[#e6d5b8] border-y border-[#e6d5b8] text-xs" style={{ fontFamily: "'Nunito', sans-serif" }}>
              {CONFIG.REPORT_CARD.rows.map((r) => (
                <div key={r.label} className="flex items-center justify-between gap-2 py-2">
                  <span>{r.label}</span>
                  <span className="font-bold text-[#9c3f50]">{r.grade}</span>
                </div>
              ))}
            </div>
            <p className="mb-4 text-xs italic text-[#5e4a44]">{CONFIG.REPORT_CARD.note}</p>
            <button onClick={onClose} className="w-full rounded-full bg-[#f4cf7a] py-2 text-sm font-bold text-[#2b2030]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              Хаах 😄
            </button>
          </>
        )}

        {modal.type === "bottleQuiz" && (
          <div className="text-center">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#9c3f50]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              {CONFIG.QUIZ_2026.title}
            </p>
            <p className="mb-3 text-[11px] italic text-gray-500">{CONFIG.QUIZ_2026.subtitle}</p>
            <p className="mb-4 text-sm font-semibold leading-relaxed">{CONFIG.QUIZ_2026.question}</p>
            <div className="space-y-2" style={{ fontFamily: "'Nunito', sans-serif" }}>
              {CONFIG.QUIZ_2026.options.map((op) => (
                <button
                  key={op.label}
                  onClick={() => onBottleReply(op.reply)}
                  className="w-full rounded-xl border border-[#c9a35d] bg-white px-4 py-2.5 text-left text-xs font-semibold hover:bg-[#fff3d6]"
                >
                  {op.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {modal.type === "lanternCompose" && (
          <div className="text-center">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#9c3f50]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              🏮 Тэнгэрийн дэнлүү
            </p>
            <p className="mb-3 text-xs italic text-gray-600">
              Богино хүслээ бичээд тэнгэр рүү нисгээд үзээрэй!
            </p>
            <input
              maxLength={32}
              value={lanternText}
              onChange={(e) => setLanternText(e.target.value)}
              placeholder="Жишээ нь: Илүү их инээе ✨"
              className="mb-4 w-full rounded-full border border-[#d6c2a2] bg-white px-4 py-2.5 text-center text-sm outline-none focus:border-[#9c3f50]"
            />
            <button
              onClick={() => onLaunchWish(lanternText)}
              className="w-full rounded-full bg-[#f4cf7a] py-2.5 text-sm font-bold text-[#2b2030]"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              Дэнлүүгээ хөөргөх ✨
            </button>
          </div>
        )}

        {modal.type === "star" && (
          <div className="text-center">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#9c3f50]" style={{ fontFamily: "'Nunito', sans-serif" }}>2027 онд</p>
            <h4 className="mb-2 text-xl">{modal.star.title}</h4>
            <p className="mb-5 text-sm leading-relaxed">{modal.star.text}</p>
            <button onClick={onClose} className="w-full rounded-full bg-[#f4cf7a] py-2.5 text-sm font-bold text-[#2b2030]" style={{ fontFamily: "'Nunito', sans-serif" }}>
              Одод руу буцах
            </button>
          </div>
        )}

        {modal.type === "gift" && (
          <div className="text-center">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#9c3f50]" style={{ fontFamily: "'Nunito', sans-serif" }}>Дахиад нэг хүсэл</p>
            {state.giftAnswer === "yes" ? (
              <>
                <p className="mb-5 text-base leading-relaxed">{CONFIG.GIFT_YES}</p>
                <button onClick={onClose} className="w-full rounded-full bg-[#f4cf7a] py-2.5 text-sm font-bold text-[#2b2030]" style={{ fontFamily: "'Nunito', sans-serif" }}>
                  Гацуур мод руу буцах
                </button>
              </>
            ) : state.giftAnswer === "later" ? (
              <>
                <p className="mb-5 text-base leading-relaxed">{CONFIG.GIFT_LATER}</p>
                <button onClick={onClose} className="w-full rounded-full bg-[#f4cf7a] py-2.5 text-sm font-bold text-[#2b2030]" style={{ fontFamily: "'Nunito', sans-serif" }}>
                  Гацуур мод руу буцах
                </button>
              </>
            ) : (
              <>
                <p className="mb-6 text-lg leading-relaxed">{state.giftQuestion}</p>
                <div className="flex flex-wrap justify-center gap-3" style={{ fontFamily: "'Nunito', sans-serif" }}>
                  <button onClick={() => onAnswerGift("yes")} className="rounded-full bg-[#f4cf7a] px-6 py-2.5 text-sm font-bold text-[#2b2030]">
                    Хүслийг биелүүллээ ✨
                  </button>
                  <button onClick={() => onAnswerGift("later")} className="rounded-full border border-[#9c3f50] px-6 py-2.5 text-sm font-bold text-[#9c3f50]">
                    Жаахан бодоод үзье
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
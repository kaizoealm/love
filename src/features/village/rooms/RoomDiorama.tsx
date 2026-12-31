"use client";

import type { CSSProperties } from "react";
import type { PuzzleId, View } from "../domain/types";

interface RoomDioramaProps {
  view: View;
  solved: Partial<Record<PuzzleId, true>>;
  onHotspot: (id: PuzzleId) => void;
  onSillTap: () => void;
}

const OBJECTS: Partial<Record<View, { id: PuzzleId; label: string; x: number; y: number; mark: string }[]>> = {
  study: [
    { id: "study-letter", label: "Захидал", x: 19, y: 58, mark: "✉" },
    { id: "study-clock", label: "Цаг", x: 48, y: 19, mark: "◷" },
    { id: "study-fire", label: "Зуух", x: 80, y: 54, mark: "♨" },
    { id: "study-box", label: "Цанат цонх", x: 20, y: 22, mark: "❄" },
    { id: "study-drawer", label: "Шургуулга", x: 50, y: 66, mark: "▤" },
  ],
  kitchen: [
    { id: "kitchen-grades", label: "Наалт", x: 18, y: 45, mark: "▧" },
    { id: "kitchen-fridge", label: "Хөргөгч", x: 78, y: 42, mark: "▯" },
    { id: "kitchen-cat", label: "Муур", x: 49, y: 64, mark: "♟" },
    { id: "kitchen-light", label: "Унтраалга", x: 23, y: 25, mark: "◉" },
  ],
  lake: [
    { id: "lake-star-1", label: "Ан цав 1", x: 23, y: 55, mark: "✦" },
    { id: "lake-star-2", label: "Ан цав 2", x: 50, y: 43, mark: "✦" },
    { id: "lake-star-3", label: "Ан цав 3", x: 77, y: 55, mark: "✦" },
    { id: "lake-key", label: "Мөсөн доорх зүйл", x: 51, y: 72, mark: "⌑" },
  ],
  observatory: [
    { id: "observatory-star-1", label: "Дуран · 1", x: 23, y: 34, mark: "✧" },
    { id: "observatory-star-2", label: "Дуран · 2", x: 50, y: 22, mark: "✧" },
    { id: "observatory-star-3", label: "Дуран · 3", x: 76, y: 35, mark: "✧" },
  ],
  tree: [{ id: "tree-ornaments", label: "Улаан бөмбөлөг", x: 51, y: 44, mark: "●" }],
};

const ROOM_COLORS: Partial<Record<View, { wall: string; floor: string; accent: string }>> = {
  study: { wall: "#403536", floor: "#382d29", accent: "#b3544f" },
  kitchen: { wall: "#393744", floor: "#362d32", accent: "#9a7391" },
  lake: { wall: "#203942", floor: "#345560", accent: "#8eb8bc" },
  observatory: { wall: "#1d2c37", floor: "#283941", accent: "#c5a873" },
  tree: { wall: "#182b30", floor: "#283b38", accent: "#a94e45" },
};

export default function RoomDiorama({ view, solved, onHotspot, onSillTap }: RoomDioramaProps) {
  const colors = ROOM_COLORS[view] ?? ROOM_COLORS.study!;
  const objects = OBJECTS[view] ?? [];
  return (
    <div className={`room-diorama diorama-${view}`}>
      <svg viewBox="0 0 390 720" preserveAspectRatio="xMidYMid slice" className="diorama-art" aria-hidden="true">
        <defs>
          <linearGradient id="room-wall" x2=".15" y2="1"><stop stopColor="#526267" stopOpacity=".4" /><stop offset=".08" stopColor={colors.wall} /><stop offset=".82" stopColor="#202d32" /><stop offset="1" stopColor="#131e23" /></linearGradient>
          <linearGradient id="room-window" x2="0" y2="1"><stop stopColor="#fff0b5" /><stop offset=".45" stopColor="#f4d18c" /><stop offset="1" stopColor="#a9573f" /></linearGradient>
          <linearGradient id="room-floor" x2="0" y2="1"><stop stopColor={colors.floor} /><stop offset="1" stopColor="#171e21" /></linearGradient>
          <radialGradient id="lamp-pool"><stop stopColor="#f1c879" stopOpacity=".24" /><stop offset="1" stopColor="#e9b86c" stopOpacity="0" /></radialGradient>
          <filter id="room-glow"><feGaussianBlur stdDeviation="9" /></filter>
          <filter id="room-paper"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" /><feColorMatrix type="saturate" values="0" /></filter>
          <filter id="room-ink" x="-.03" y="-.03" width="1.06" height="1.06">
            <feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="7" result="wobble" />
            <feDisplacementMap in="SourceGraphic" in2="wobble" scale="1.3" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g transform="scale(1 2.4)">
        <rect width="390" height="300" fill="url(#room-wall)" />
        <ellipse cx="199" cy="102" rx="188" ry="142" fill="url(#lamp-pool)" />
        <path d="M0 222H390V300H0Z" fill="url(#room-floor)" stroke="#10191c" strokeWidth="3" />
        <path d="M0 218Q100 206 192 221T390 215" fill="none" stroke="#dacba7" strokeOpacity=".38" strokeWidth="3" />
        <path d="M0 246q100-8 195 2t195-2M0 274q96-7 195 2t195-2M74 225v75m81-76v76m87-77v77m81-78v78" fill="none" stroke="#d0aa78" strokeOpacity=".2" strokeWidth="1.5" filter="url(#room-ink)" />
        <path d="m8 258 15-8m3 14 15-8m42 21 15-8m9 12 13-7m81-18 15-8m6 15 13-7m68 20 15-8m10 13 12-6m-335 32 14-7m66 5 12-6m92 3 14-7m97 4 14-7" fill="none" stroke="#e0c89d" strokeOpacity=".18" strokeWidth="1.2" />
        <path d="M15 18h360M13 25h364M14 31v181m18-179v177m18-178v177m18-177v176m18-177v177m18-176v175m18-174v174m18-173v173m18-171v171m18-170v170m18-169v169m18-168v168m18-167v167m18-166v166m18-165v165m18-164v164m18-163v163m18-162v162m18-161v161" fill="none" stroke="#090f13" strokeOpacity=".2" strokeWidth="1" />
        <path d="M15 18h360M13 25h364M14 32h362" stroke="#a9b5a8" strokeOpacity=".18" strokeWidth="2" />
        <rect x="28" y="30" width="106" height="94" fill="#111e24" stroke="#191d1b" strokeWidth="12" filter="url(#room-ink)" />
        <rect x="31" y="33" width="100" height="88" fill="#765e4b" stroke="#a28765" strokeWidth="3" filter="url(#room-ink)" />
        <rect x="39" y="40" width="84" height="75" fill={view === "lake" || view === "observatory" ? "#152a41" : "url(#room-window)"} stroke="#241f1d" strokeWidth="2" />
        <path d="M81 40v75M39 78h84" stroke="#715e4b" strokeWidth="5" />
        <path d="M43 44 59 44 45 63ZM119 49 119 68 104 48ZM44 108l16-15-2 22m61-2-15-15 17-2" fill="none" stroke="#dce8e7" strokeOpacity=".58" strokeWidth="2" />
        <circle cx="54" cy="58" r="2" fill="#eff0de" /><circle cx="106" cy="93" r="2" fill="#eff0de" />
        <path d="M34 128h95M25 29h113" stroke="#10181b" strokeWidth="4" filter="url(#room-ink)" />
        <path d="m38 32 13-8m4 8 13-8m4 8 13-8m4 8 13-8m4 8 13-8m4 8 10-6" fill="none" stroke="#d6c6a9" strokeOpacity=".55" strokeWidth="1.4" />
        {view === "study" && <g><ellipse cx="253" cy="220" rx="88" ry="28" fill="url(#lamp-pool)" /><path d="M185 229V132h135v97" fill="#654634" stroke="#171617" strokeWidth="9" /><path d="M194 222V139h117v83" fill="#75503a" stroke="#b48b64" strokeWidth="2" /><path d="M204 224v-57a49 49 0 0 1 98 0v57" fill="#171515" stroke="#090d0e" strokeWidth="4" /><ellipse cx="252" cy="220" rx="38" ry="9" fill="#df7540" filter="url(#room-glow)" /><path d="M225 220q5-40 27-54 21 24 29 54" fill="#ed934a" stroke="#81462f" strokeWidth="2" /><path d="M237 220q3-23 15-33 12 16 15 33" fill="#ffe1a0" /></g>}
        {view === "kitchen" && <g><ellipse cx="302" cy="139" rx="74" ry="126" fill="url(#lamp-pool)" /><rect x="259" y="88" width="100" height="140" rx="8" fill="#9ea99f" stroke="#171e20" strokeWidth="10" /><rect x="267" y="96" width="84" height="124" rx="4" fill="#c6cabc" stroke="#58615d" strokeWidth="3" /><path d="M259 151h100" stroke="#7d8981" strokeWidth="5" /><path d="M347 116v22" stroke="#534d43" strokeWidth="4" /><path d="M0 205h196v14H0z" fill="#78604b" stroke="#281e19" strokeWidth="3" /><path d="M0 208h196m-176 11v36m154-36v36" stroke="#c09a6d" strokeOpacity=".5" strokeWidth="2" /><path d="M20 219v36m154-36v36" stroke="#533f32" strokeWidth="8" />
          <path d="M198 204q4-27 28-29l14 12 13-13 12 7q13 13 9 31l-13 3-6-12-29 1-9 13-17-1Z" fill="#292b29" stroke="#b48b6a" strokeWidth="2" /><path d="M218 188h4m20 0h4" stroke="#e2c47f" strokeWidth="3" /><path d="M203 215q27 13 55 0" fill="none" stroke="#aa8b68" strokeWidth="3" />
        </g>}
        {view === "lake" && <g><ellipse cx="211" cy="209" rx="148" ry="53" fill="#4d7b85" stroke="#182f39" strokeWidth="11" /><ellipse cx="211" cy="209" rx="142" ry="47" fill="#4d7b85" stroke="#bfd3cb" strokeWidth="3" /><path d="m93 208 35-22 26 24 28-14 32 19 34-28 29 20" fill="none" stroke="#e0efea" strokeOpacity=".82" strokeWidth="4" /><path d="m121 204 9 10m64-6 7 11m53-30-10 15M104 181l18-6m118 53 24 3" stroke="#203c45" strokeWidth="2" /></g>}
        {view === "observatory" && <g><ellipse cx="286" cy="167" rx="98" ry="95" fill="url(#lamp-pool)" /><path d="M205 227a76 76 0 0 1 152 0" fill="#62777a" stroke="#171e21" strokeWidth="13" /><path d="M213 225a68 68 0 0 1 136 0" fill="#7d8983" stroke="#c3a976" strokeWidth="3" /><path d="m280 157 47-61 24 18-47 62" fill="#b99b6d" stroke="#201e1a" strokeWidth="10" /><path d="m286 155 43-55 14 10-43 57" fill="#d0b57f" stroke="#514633" strokeWidth="3" /><circle cx="340" cy="106" r="8" fill="#e1c889" stroke="#302920" strokeWidth="2" /></g>}
        {view === "tree" && <g><ellipse cx="263" cy="154" rx="111" ry="143" fill="url(#lamp-pool)" /><path d="m240 55 54 74h-30l67 84H195l67-84h-30z" fill="#1e5042" stroke="#0d211d" strokeWidth="8" /><path d="m240 55 54 74h-30l67 84H195l67-84h-30z" fill="none" stroke="#74927e" strokeOpacity=".52" strokeWidth="2" /><path d="M255 212h30v40h-30z" fill="#6c4a31" stroke="#231d18" strokeWidth="4" /><path d="M246 126q29 18 58 0M224 169q44 17 88 0" fill="none" stroke="#d8c084" strokeWidth="3" /></g>}
        <rect width="390" height="300" filter="url(#room-paper)" opacity=".035" />
        </g>
      </svg>
      <div className="diorama-grain" />
      {objects.map((object) => {
        const style = { left: `${object.x}%`, top: `${object.y}%` } satisfies CSSProperties;
        const complete = solved[object.id] === true;
        return (
          <button key={object.id} className={`diorama-hotspot ${complete ? "is-solved" : ""}`} style={style} onClick={() => onHotspot(object.id)} aria-label={`${object.label}${complete ? " — шалгасан" : ""}`}>
            <span>{complete ? "✓" : object.mark}</span><small>{object.label}</small>
          </button>
        );
      })}
      <button className="diorama-shutter" onClick={onSillTap} aria-label="Цонхны хаалт тогших">цонхны хаалт · тогш</button>
    </div>
  );
}

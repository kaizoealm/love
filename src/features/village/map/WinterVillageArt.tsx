"use client";

import type { KeyboardEvent } from "react";
import type { LandmarkId, View } from "../domain/types";
import { LANDMARK_LABELS } from "../domain/types";

const REFERENCE_STYLES = '.lyr{transition:opacity 1.4s ease}@keyframes fall{from{transform:translateY(-844px)}to{transform:translateY(0)}}@keyframes twk{50%{opacity:.45}}@keyframes smoke{50%{transform:translateY(-7px)}}@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}';

interface ArtProps {
  onEnter: (view: View) => void;
  onTrollTap: (id: LandmarkId) => void;
  onMoonTap: () => void;
  litLevel: number;
  solvedCount: number;
  studyLit: boolean;
  kitchenLit: boolean;
  lakeLit: boolean;
  observatoryLit: boolean;
  finaleReady: boolean;
}

const HOTSPOTS: { id: LandmarkId; view?: View; x: number; y: number; width: number; height: number }[] = [
  { id: "observatory", view: "observatory", x: 168, y: 365, width: 52, height: 50 },
  { id: "study", view: "study", x: 36, y: 462, width: 154, height: 110 },
  { id: "kitchen", view: "kitchen", x: 276, y: 375, width: 98, height: 91 },
  { id: "tree", view: "tree", x: 216, y: 466, width: 160, height: 192 },
  { id: "lake", view: "lake", x: 88, y: 610, width: 124, height: 58 },
];

export default function WinterVillageArt({ onEnter, onTrollTap, onMoonTap, litLevel, solvedCount, studyLit, kitchenLit, lakeLit, observatoryLit, finaleReady }: ArtProps) {
  const keyActivate = (event: KeyboardEvent<SVGGElement>, action: () => void) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      action();
    }
  };
  return (
    <svg className="village-map-art" width="390" height="844" viewBox="0 0 390 844" preserveAspectRatio="none" role="img" aria-label="Шөнө дунд цаст тосгон"
      data-lit-level={litLevel} data-solved-count={solvedCount}
      data-study-lit={studyLit} data-kitchen-lit={kitchenLit} data-lake-lit={lakeLit} data-observatory-lit={observatoryLit} data-finale-ready={finaleReady}>
      <style>{REFERENCE_STYLES}</style>
      <defs>
        <linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#070a1f' />
          <stop offset='.22' stopColor='#141a42' />
          <stop offset='.36' stopColor='#352a5e' />
          <stop offset='.47' stopColor='#8d5578' />
          <stop offset='.53' stopColor='#d08a86' />
        </linearGradient>
        <linearGradient id='s1' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#8d86b8' />
          <stop offset='.35' stopColor='#4a4d86' />
        </linearGradient>
        <linearGradient id='s2' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#b4b3dc' />
          <stop offset='.45' stopColor='#5d65a0' />
        </linearGradient>
        <linearGradient id='s3' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#cfd1f0' />
          <stop offset='.3' stopColor='#7a83bb' />
          <stop offset='.8' stopColor='#1c2250' />
        </linearGradient>
        <linearGradient id='pine' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stopColor='#2a4a63' />
          <stop offset='1' stopColor='#0c1a33' />
        </linearGradient>
        <linearGradient id='ice' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#2b3470' />
          <stop offset='1' stopColor='#7f78ac' />
        </linearGradient>
        <linearGradient id='aur' x1='0' y1='0' x2='1' y2='0'>
          <stop offset='0' stopColor='#7a6cff' stopOpacity='0' />
          <stop offset='.45' stopColor='#ff86b0' />
          <stop offset='1' stopColor='#6fd6c4' stopOpacity='0' />
        </linearGradient>
        <radialGradient id='halo'>
          <stop offset='0' stopColor='#fdf0dc' stopOpacity='.55' />
          <stop offset='1' stopColor='#fdf0dc' stopOpacity='0' />
        </radialGradient>
        <radialGradient id='warm'>
          <stop offset='0' stopColor='#ffb45c' stopOpacity='.75' />
          <stop offset='1' stopColor='#ffb45c' stopOpacity='0' />
        </radialGradient>
        <filter id='b' x='-60%' y='-60%' width='220%' height='220%'>
          <feGaussianBlur stdDeviation='14' />
        </filter>
        <filter id='g' x='-60%' y='-60%' width='220%' height='220%'>
          <feGaussianBlur stdDeviation='2.5' result='x' />
          <feMerge>
            <feMergeNode in='x' />
            <feMergeNode in='x' />
            <feMergeNode in='SourceGraphic' />
          </feMerge>
        </filter>
        <mask id='cres'>
          <rect width='390' height='844' fill='#000' />
          <circle cx='306' cy='148' r='24' fill='#fff' />
          <circle cx='295' cy='140' r='22' fill='#000' />
        </mask>
        <symbol id='fir' viewBox='0 0 60 100'>
          <path d='M30 0C34 14 40 22 46 28C42 29 38 28 36 27C40 40 47 48 53 54C48 56 43 54 40 52C45 68 52 76 60 84C48 90 38 87 33 86V100H27V86C22 87 12 90 0 84C8 76 15 68 20 52C17 54 12 56 7 54C13 48 20 40 24 27C22 28 18 29 14 28C20 22 26 14 30 0Z' fill='url(#pine)' />
          <path d='M30 0C33 11 37 17 41 22C34 19 28 22 21 24C25 17 28 10 30 0ZM24 30C30 34 37 30 41 36C34 34 27 39 18 42ZM20 56C28 62 39 56 46 66C35 61 26 68 13 68Z' fill='#c9cdf2' opacity='.55' />
        </symbol>
      </defs>
      <rect width='390' height='844' fill='url(#sky)' />
      <g className='lyr' data-aurora='' opacity='0.62' filter='url(#b)'>
        <path d='M-30 250C60 170 150 290 240 205S360 150 430 185' stroke='url(#aur)' strokeWidth='34' fill='none' />
        <path d='M-30 300C90 250 170 330 270 265S380 250 430 230' stroke='url(#aur)' strokeWidth='16' fill='none' opacity='.7' />
      </g>
      <g fill='#fff6e8'>
        <circle cx='34' cy='112' r='1.4' />
        <circle cx='88' cy='150' r='.9' />
        <circle cx='132' cy='96' r='1' />
        <circle cx='178' cy='178' r='1.5' />
        <circle cx='226' cy='108' r='.8' />
        <circle cx='356' cy='220' r='1.2' />
        <circle cx='56' cy='236' r='.9' />
        <circle cx='258' cy='262' r='1' />
        <circle cx='116' cy='290' r='1.1' />
        <circle cx='364' cy='96' r='.9' />
        <circle cx='20' cy='304' r='1' />
        <circle cx='198' cy='128' r='.7' />
        <path d='M150 236l1.6 6 6 1.6-6 1.6-1.6 6-1.6-6-6-1.6 6-1.6z' style={ { animation: 'twk 3s infinite' } } />
        <path d='M62 180l1.2 4.5 4.5 1.2-4.5 1.2-1.2 4.5-1.2-4.5-4.5-1.2 4.5-1.2z' style={ { animation: 'twk 4s infinite' } } />
      </g>
      <circle cx='306' cy='148' r='66' fill='url(#halo)' />
      <rect width='390' height='844' fill='#fdf3e0' mask='url(#cres)' />
      <path d='M0 372L52 318L88 348L146 292L206 362L262 322L314 360L356 326L390 348V470H0Z' fill='#54447a' opacity='.75' />
      <path d='M146 292L164 313L153 310L146 320L137 309L128 312ZM52 318L66 330L54 329L46 335L40 331Z' fill='#e7c3cf' opacity='.6' />
      <path d='M0 404C70 360 130 410 196 388S320 372 390 396V500H0Z' fill='#353068' />
      <use href='#fir' x='6' y='346' width='30' height='50' />
      <use href='#fir' x='28' y='360' width='24' height='40' />
      <use href='#fir' x='140' y='364' width='18' height='30' />
      <use href='#fir' x='228' y='358' width='24' height='40' />
      <use href='#fir' x='252' y='368' width='18' height='30' />
      <use href='#fir' x='364' y='352' width='34' height='56' />
      <path d='M0 420C60 398 130 432 200 402C270 380 330 410 390 394V844H0Z' fill='url(#s1)' />
      <g>
        <path d='M178 383L194 371L210 383V400H178Z' fill='#2b2550' />
        <path d='M173 386L194 368L215 386' stroke='#dcdcf6' strokeWidth='5' fill='none' strokeLinecap='round' strokeLinejoin='round' />
        <path d='M184 386h7v8h-7zM197 386h7v8h-7z' fill='#141737' />
        <g className='lyr' data-stage='3'>
          <ellipse cx='194' cy='398' rx='44' ry='18' fill='url(#warm)' />
          <path d='M184 386h7v8h-7zM197 386h7v8h-7z' fill='#ffc977' filter='url(#g)' />
        </g>
      </g>
      <path d='M0 498C80 470 170 520 260 476C320 452 360 466 390 456V844H0Z' fill='url(#s2)' />
      <use href='#fir' x='-24' y='408' width='78' height='130' />
      <use href='#fir' x='350' y='400' width='60' height='100' />
      <g transform='translate(0,-34)'>
        <path d='M282 432H330V466H282Z' fill='#3a2d55' />
        <path d='M330 466V432L350 412L370 432V462Z' fill='#54406a' />
        <path d='M289 392h9v20h-9z' fill='#2a2244' />
        <path d='M276 436L294 409H350L332 436Z' fill='#d9daf5' />
        <path d='M328 437L350 410L374 436' stroke='#eeeefc' strokeWidth='7' fill='none' strokeLinecap='round' strokeLinejoin='round' />
        <path d='M290 443h11v12h-11zM310 443h11v12h-11zM343 440h13v14h-13z' fill='#171838' />
        <g className='lyr' data-stage='2'>
          <ellipse cx='322' cy='468' rx='78' ry='26' fill='url(#warm)' />
          <path d='M290 443h11v12h-11zM310 443h11v12h-11zM343 440h13v14h-13z' fill='#ffc06a' filter='url(#g)' />
          <path d='M295.5 443v12M315.5 443v12M349.5 440v14M290 449h11M310 449h11M343 447h13' stroke='#8a4a3a' strokeWidth='1' />
          <path d='M278 437H330L350 414L372 437' stroke='#ffd58c' strokeWidth='3.2' strokeLinecap='round' strokeDasharray='.1 9' fill='none' filter='url(#g)' />
        </g>
      </g>
      <path d='M150 462Q215 478 284 404' stroke='#1d1b42' strokeWidth='1' fill='none' />
      <path d='M150 465Q215 481 284 407' stroke='#7775a8' strokeWidth='5' strokeLinecap='round' strokeDasharray='.1 16' fill='none' />
      <g className='lyr' data-stage='3' fill='none' strokeLinecap='round' filter='url(#g)'>
        <path d='M150 465Q215 481 284 407' stroke='#ffc46b' strokeWidth='6' strokeDasharray='.1 32' />
        <path d='M150 465Q215 481 284 407' stroke='#ff6f86' strokeWidth='6' strokeDasharray='.1 32' strokeDashoffset='-16' />
      </g>
      <path d='M0 604C90 566 170 616 262 594C330 578 366 590 390 582V844H0Z' fill='url(#s3)' />
      <path d='M92 576C96 594 136 600 128 618C118 640 214 646 190 690H262C270 640 150 630 154 612C162 590 114 590 112 576Z' fill='#e9e6fa' opacity='.38' />
      <g>
        <path d='M140 444h17v40h-17z' fill='#43233f' />
        <path d='M137 441h23v7h-23z' fill='#eeeefc' />
        <path d='M48 576V508L90 468L132 508V576Z' fill='#7c3350' />
        <path d='M132 576V508L178 512V568Z' fill='#54223f' />
        <path d='M52 526H132M52 544H132M52 560H132' stroke='#5f2440' strokeWidth='1' opacity='.6' />
        <path d='M90 462H152L190 514L134 510Z' fill='#d6d6f4' />
        <path d='M36 516L90 462L144 516' stroke='#f3f2fd' strokeWidth='11' fill='none' strokeLinecap='round' strokeLinejoin='round' />
        <path d='M134 511L190 515' stroke='#f3f2fd' strokeWidth='8' strokeLinecap='round' />
        <path d='M58 544a9 9 0 0 1 18 0v18H58zM142 526h22v22h-22z' fill='#171838' />
        <circle cx='90' cy='500' r='9' fill='#171838' />
        <path d='M92 576V546a13 13 0 0 1 26 0v30z' fill='#2c1830' />
        <circle cx='112' cy='560' r='2' fill='#d9a96a' />
        <circle cx='105' cy='546' r='7' fill='none' stroke='#1f5443' strokeWidth='4' />
        <path d='M101 553l4-3 4 3-1 5-3-4-3 4z' fill='#d0405a' />
        <path d='M56 564h22M140 550h26' stroke='#f3f2fd' strokeWidth='4' strokeLinecap='round' />
        <g className='lyr' data-stage='1'>
          <ellipse cx='104' cy='580' rx='112' ry='36' fill='url(#warm)' />
          <path d='M58 544a9 9 0 0 1 18 0v18H58zM142 526h22v22h-22z' fill='#ffbd66' filter='url(#g)' />
          <circle cx='90' cy='500' r='9' fill='#ffbd66' filter='url(#g)' />
          <path d='M67 536v26M58 550h18M153 526v22M142 537h22M90 491v18M81 500h18' stroke='#9a4a36' strokeWidth='1.5' />
          <path d='M36 521L90 468L144 521' stroke='#ffd58c' strokeWidth='4' strokeLinecap='round' strokeDasharray='.1 11' fill='none' filter='url(#g)' />
          <g fill='#e8d9ee' filter='url(#b)' style={ { animation: 'smoke 6s ease-in-out infinite' } } opacity='.75'>
            <circle cx='150' cy='420' r='11' />
            <circle cx='162' cy='394' r='15' />
            <circle cx='152' cy='366' r='18' />
          </g>
        </g>
      </g>
      <ellipse cx='150' cy='634' rx='62' ry='17' fill='#e4e2f8' opacity='.8' />
      <ellipse cx='150' cy='634' rx='55' ry='13' fill='url(#ice)' />
      <path d='M112 632h34M156 638h30' stroke='#dfe0ff' strokeWidth='1' opacity='.5' strokeLinecap='round' />
      <g className='lyr' data-stage='4'>
        <path d='M166 630h16M172 635h22M180 640h10M116 637h22' stroke='#ffc977' strokeWidth='2' strokeLinecap='round' filter='url(#g)' />
      </g>
      <g>
        <g className='lyr' data-stage='4'>
          <ellipse cx='296' cy='580' rx='120' ry='130' fill='url(#warm)' opacity='.55' />
          <ellipse cx='296' cy='654' rx='110' ry='28' fill='url(#warm)' />
        </g>
        <path d='M290 636h12v22h-12z' fill='#3a2238' />
        <g fill='url(#pine)'>
          <path d='M296 564C310 596 340 624 376 640C350 650 322 642 296 646C270 642 242 650 216 640C252 624 282 596 296 564Z' />
          <path d='M296 526C308 554 332 580 362 594C340 602 318 594 296 598C274 594 252 602 230 594C260 580 284 554 296 526Z' />
          <path d='M296 494C306 518 324 538 346 548C330 555 312 548 296 551C280 548 262 555 246 548C268 538 286 518 296 494Z' />
          <path d='M296 464C302 484 314 500 330 508C318 512 306 507 296 509C286 507 274 512 262 508C278 500 290 484 296 464Z' />
        </g>
        <path d='M262 508C276 502 286 492 292 480C294 496 282 506 262 508ZM246 548C264 542 276 532 284 520C286 536 270 550 246 548ZM230 594C252 586 266 574 274 562C278 580 258 596 230 594ZM216 640C240 632 256 618 266 604C270 624 248 644 216 640Z' fill='#c9cdf2' opacity='.5' />
        <g fill='none' strokeLinecap='round'>
          <path d='M280 500Q298 510 320 498M262 540Q298 556 338 532M244 586Q298 604 354 572M232 632Q296 652 366 620' stroke='#6b6e9e' strokeWidth='3.5' strokeDasharray='.1 11' />
        </g>
        <g className='lyr' data-stage='4' fill='none' strokeLinecap='round' filter='url(#g)'>
          <path d='M280 500Q298 510 320 498M262 540Q298 556 338 532M244 586Q298 604 354 572M232 632Q296 652 366 620' stroke='#ffd78a' strokeWidth='4' strokeDasharray='.1 11' />
          <path d='M270 523Q300 532 326 515M254 566Q300 578 342 554M240 612Q298 628 356 597' stroke='#ff8fa3' strokeWidth='5' strokeDasharray='.1 23' />
        </g>
        <path d='M296 446l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z' fill='#8d8cb8' />
        <g className='lyr' data-stage='4'>
          <circle cx='296' cy='465' r='44' fill='url(#warm)' />
          <path d='M296 446l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z' fill='#fff1c9' filter='url(#g)' />
        </g>
      </g>
      <g transform='translate(0,-18)'>
        <ellipse cx='52' cy='668' rx='34' ry='7' fill='#2a3068' opacity='.4' />
        <circle cx='50' cy='648' r='22' fill='#eceafc' />
        <circle cx='50' cy='618' r='15' fill='#f7f5ff' />
        <path d='M36 628Q50 638 65 627L66 634Q52 643 36 635ZM58 635L68 658L59 660L52 638Z' fill='#c23a58' />
        <path d='M37 607h27v4H37zM42 591h17v17H42z' fill='#1b1a3a' />
        <path d='M42 603h17v4H42z' fill='#c23a58' />
        <circle cx='47' cy='616' r='1.6' fill='#1b1a3a' />
        <circle cx='57' cy='616' r='1.6' fill='#1b1a3a' />
        <path d='M53 620l13 3-13 2z' fill='#f08a45' />
      </g>
      <g className='lyr' data-stage='4'>
        <text x='195' y='206' textAnchor='middle' fontFamily='Cormorant Garamond, serif' fontStyle='italic' fontWeight='600' fontSize='36' fill='#fff1d6' filter='url(#g)'>
          Шинэ жилийн мэнд
        </text>
        <text x='195' y='236' textAnchor='middle' fontFamily='Manrope, sans-serif' fontWeight='700' fontSize='13' letterSpacing='7' fill='#ffc2cf'>
          2027
        </text>
        <g strokeWidth='2.4' strokeLinecap='round' strokeDasharray='.1 7' fill='none' filter='url(#g)'>
          <path d='M72 272v-30M72 272v30M72 272h-30M72 272h30M72 272l-21-21M72 272l21 21M72 272l21-21M72 272l-21 21' stroke='#ffd78a' />
          <path d='M346 278v-22M346 278v22M346 278h-22M346 278h22M346 278l-15-15M346 278l15 15M346 278l15-15M346 278l-15 15' stroke='#ff8fa3' />
        </g>
        <path d='M40 130L120 166' stroke='#fff1d6' strokeWidth='1.5' strokeLinecap='round' opacity='.8' />
        <circle cx='120' cy='166' r='2.5' fill='#fff' filter='url(#g)' />
      </g>
      <g style={ { animation: 'fall 18s linear infinite' } } fill='#fff'>
        <g id='flakes'>
          <circle cx='24' cy='60' r='1.6' opacity='.8' />
          <circle cx='96' cy='190' r='2.4' opacity='.5' />
          <circle cx='170' cy='40' r='1.2' />
          <circle cx='244' cy='150' r='2' opacity='.7' />
          <circle cx='330' cy='70' r='1.4' />
          <circle cx='372' cy='260' r='3.4' opacity='.3' />
          <circle cx='60' cy='330' r='1.3' />
          <circle cx='208' cy='310' r='2.8' opacity='.35' />
          <circle cx='300' cy='380' r='1.5' opacity='.8' />
          <circle cx='14' cy='470' r='3.6' opacity='.3' />
          <circle cx='130' cy='430' r='1.4' />
          <circle cx='260' cy='520' r='1.8' opacity='.7' />
          <circle cx='358' cy='560' r='1.2' />
          <circle cx='84' cy='590' r='2' opacity='.6' />
          <circle cx='180' cy='680' r='1.5' />
          <circle cx='318' cy='710' r='3' opacity='.3' />
          <circle cx='40' cy='760' r='1.4' />
          <circle cx='226' cy='800' r='2.2' opacity='.5' />
        </g>
        <use href='#flakes' y='844' />
      </g>
      <g role="button" tabIndex={0} aria-label="Сар" className="art-hotspot" onClick={onMoonTap} onKeyDown={(event) => keyActivate(event, onMoonTap)}>
        <rect x="270" y="112" width="72" height="72" fill="transparent" />
      </g>
      <g role="button" tabIndex={0} aria-label="Цасан хүн, ороолтыг үзэх" className="art-hotspot" onClick={() => onTrollTap("snowman")} onKeyDown={(event) => keyActivate(event, () => onTrollTap("snowman"))}>
        <rect x="16" y="580" width="68" height="98" fill="transparent" />
      </g>
      {HOTSPOTS.map((place) => {
        const activate = () => place.view ? onEnter(place.view) : onTrollTap(place.id);
        return (
          <g key={place.id} role="button" tabIndex={0} aria-label={LANDMARK_LABELS[place.id]} className="art-hotspot" onClick={activate} onKeyDown={(event) => keyActivate(event, activate)}>
            <rect x={place.x} y={place.y} width={place.width} height={place.height} fill="transparent" />
          </g>
        );
      })}
    </svg>
  );
}

export const MAIN_SVG = `<svg width="390" height="844" viewBox="0 0 390 844" role="img" aria-label="Snowy village at night with two houses, an observatory, a decorated tree and a snowman" style="position:absolute;left:0;top:0">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a1f"/><stop offset=".22" stop-color="#141a42"/><stop offset=".36" stop-color="#352a5e"/><stop offset=".47" stop-color="#8d5578"/><stop offset=".53" stop-color="#d08a86"/></linearGradient>
<linearGradient id="s1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d86b8"/><stop offset=".35" stop-color="#4a4d86"/></linearGradient>
<linearGradient id="s2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4b3dc"/><stop offset=".45" stop-color="#5d65a0"/></linearGradient>
<linearGradient id="s3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd1f0"/><stop offset=".3" stop-color="#7a83bb"/><stop offset=".8" stop-color="#1c2250"/></linearGradient>
<linearGradient id="pine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a4a63"/><stop offset="1" stop-color="#0c1a33"/></linearGradient>
<linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3470"/><stop offset="1" stop-color="#7f78ac"/></linearGradient>
<linearGradient id="aur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a6cff" stop-opacity="0"/><stop offset=".45" stop-color="#ff86b0"/><stop offset="1" stop-color="#6fd6c4" stop-opacity="0"/></linearGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#fdf0dc" stop-opacity=".55"/><stop offset="1" stop-color="#fdf0dc" stop-opacity="0"/></radialGradient>
<radialGradient id="warm"><stop offset="0" stop-color="#ffb45c" stop-opacity=".75"/><stop offset="1" stop-color="#ffb45c" stop-opacity="0"/></radialGradient>
<filter id="b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="g" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.5" result="x"/><feMerge><feMergeNode in="x"/><feMergeNode in="x"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<mask id="cres"><rect width="390" height="844" fill="#000"/><circle cx="306" cy="148" r="24" fill="#fff"/><circle cx="295" cy="140" r="22" fill="#000"/></mask>
<linearGradient id="tree" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b9273"/><stop offset="1" stop-color="#0e3b42"/></linearGradient>
<symbol id="fir" viewBox="0 0 60 100"><path d="M30 0C34 14 40 22 46 28C42 29 38 28 36 27C40 40 47 48 53 54C48 56 43 54 40 52C45 68 52 76 60 84C48 90 38 87 33 86V100H27V86C22 87 12 90 0 84C8 76 15 68 20 52C17 54 12 56 7 54C13 48 20 40 24 27C22 28 18 29 14 28C20 22 26 14 30 0Z" fill="url(#pine)"/><path d="M30 0C33 11 37 17 41 22C34 19 28 22 21 24C25 17 28 10 30 0ZM24 30C30 34 37 30 41 36C34 34 27 39 18 42ZM20 56C28 62 39 56 46 66C35 61 26 68 13 68Z" fill="#c9cdf2" opacity=".55"/></symbol>
</defs>
<rect width="390" height="844" fill="url(#sky)"/>
<g class="lyr" style="opacity:{{aurora}}" filter="url(#b)"><path d="M-30 250C60 170 150 290 240 205S360 150 430 185" stroke="url(#aur)" stroke-width="34" fill="none"/><path d="M-30 300C90 250 170 330 270 265S380 250 430 230" stroke="url(#aur)" stroke-width="16" fill="none" opacity=".7"/></g>
<g fill="#fff6e8"><circle cx="34" cy="112" r="1.4"/><circle cx="88" cy="150" r=".9"/><circle cx="132" cy="96" r="1"/><circle cx="178" cy="178" r="1.5"/><circle cx="226" cy="108" r=".8"/><circle cx="356" cy="220" r="1.2"/><circle cx="56" cy="236" r=".9"/><circle cx="258" cy="262" r="1"/><circle cx="116" cy="290" r="1.1"/><circle cx="364" cy="96" r=".9"/><circle cx="20" cy="304" r="1"/><circle cx="198" cy="128" r=".7"/><path d="M150 236l1.6 6 6 1.6-6 1.6-1.6 6-1.6-6-6-1.6 6-1.6z" style="animation:twk 3s infinite"/><path d="M62 180l1.2 4.5 4.5 1.2-4.5 1.2-1.2 4.5-1.2-4.5-4.5-1.2 4.5-1.2z" style="animation:twk 4s infinite"/></g>
<circle cx="306" cy="148" r="66" fill="url(#halo)"/>
<rect width="390" height="844" fill="#fdf3e0" mask="url(#cres)"/>
<path d="M0 372L52 318L88 348L146 292L206 362L262 322L314 360L356 326L390 348V470H0Z" fill="#54447a" opacity=".75"/>
<path d="M146 292L164 313L153 310L146 320L137 309L128 312ZM52 318L66 330L54 329L46 335L40 331Z" fill="#e7c3cf" opacity=".6"/>
<path d="M0 404C70 360 130 410 196 388S320 372 390 396V500H0Z" fill="#353068"/>
<use href="#fir" x="6" y="346" width="30" height="50"/><use href="#fir" x="28" y="360" width="24" height="40"/><use href="#fir" x="140" y="364" width="18" height="30"/><use href="#fir" x="228" y="358" width="24" height="40"/><use href="#fir" x="252" y="368" width="18" height="30"/><use href="#fir" x="364" y="352" width="34" height="56"/>
<path d="M0 420C60 398 130 432 200 402C270 380 330 410 390 394V844H0Z" fill="url(#s1)"/>
<g>
<path d="M168 374h56v30h-56z" fill="#5a5890"/><path d="M224 374l8 5v22l-8 3z" fill="#3c3a6c"/>
<path d="M165 374a31 31 0 0 1 62 0z" fill="#c8c9ee"/><path d="M165 372h62v6h-62z" fill="#eeeefc"/><path d="M191 343h11l3 31h-17z" fill="#1b1d48"/>
<path d="M196 362l30-25" stroke="#c9924a" stroke-width="9" stroke-linecap="round"/><path d="M222 340l12-10" stroke="#ffe2a6" stroke-width="12" stroke-linecap="round"/>
<path d="M176 383h9v10h-9zM207 383h9v10h-9zM190 388h12v16h-12z" fill="#171838"/>
<g class="lyr" style="opacity:{{hill}}"><ellipse cx="196" cy="400" rx="60" ry="22" fill="url(#warm)"/><path d="M176 383h9v10h-9zM207 383h9v10h-9zM190 388h12v16h-12z" fill="#ffc977" filter="url(#g)"/><path d="M232 332L272 262L292 288Z" fill="#ffe2a6" opacity=".22"/><circle cx="234" cy="330" r="5" fill="#fff6d8" filter="url(#g)"/></g>
</g>
<path d="M0 498C80 470 170 520 260 476C320 452 360 466 390 456V844H0Z" fill="url(#s2)"/>
<use href="#fir" x="-24" y="408" width="78" height="130"/><use href="#fir" x="350" y="400" width="60" height="100"/>
<g transform="translate(0,-48)"><path d="M282 432H330V466H282Z" fill="#59398c"/><path d="M330 466V432L350 412L370 432V462Z" fill="#7a55ac"/><path d="M289 392h9v20h-9z" fill="#2a2244"/><path d="M276 436L294 409H350L332 436Z" fill="#d9daf5"/><path d="M328 437L350 410L374 436" stroke="#eeeefc" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M290 443h11v12h-11zM310 443h11v12h-11zM343 440h13v14h-13z" fill="#171838"/><g class="lyr" style="opacity:{{right}}"><ellipse cx="322" cy="468" rx="78" ry="26" fill="url(#warm)"/><path d="M290 443h11v12h-11zM310 443h11v12h-11zM343 440h13v14h-13z" fill="#ffc06a" filter="url(#g)"/><path d="M295.5 443v12M315.5 443v12M349.5 440v14M290 449h11M310 449h11M343 447h13" stroke="#8a4a3a" stroke-width="1"/><path d="M278 437H330L350 414L372 437" stroke="#ffd58c" stroke-width="3.2" stroke-linecap="round" stroke-dasharray=".1 9" fill="none" filter="url(#g)"/></g></g>
<path d="M150 462Q215 472 284 390" stroke="#1d1b42" stroke-width="1" fill="none"/>
<path d="M150 465Q215 475 284 393" stroke="#7775a8" stroke-width="5" stroke-linecap="round" stroke-dasharray=".1 16" fill="none"/>
<g class="lyr" style="opacity:{{hill}}" fill="none" stroke-linecap="round" filter="url(#g)"><path d="M150 465Q215 475 284 393" stroke="#ffc46b" stroke-width="6" stroke-dasharray=".1 32"/><path d="M150 465Q215 475 284 393" stroke="#ff6f86" stroke-width="6" stroke-dasharray=".1 32" stroke-dashoffset="-16"/></g>
<path d="M0 604C90 566 170 616 262 594C330 578 366 590 390 582V844H0Z" fill="url(#s3)"/>
<path d="M92 576C96 594 136 600 128 618C118 640 214 646 190 690H262C270 640 150 630 154 612C162 590 114 590 112 576Z" fill="#e9e6fa" opacity=".38"/>
<g>
<path d="M140 444h17v40h-17z" fill="#43233f"/><path d="M137 441h23v7h-23z" fill="#eeeefc"/>
<path d="M48 576V508L90 468L132 508V576Z" fill="#7c3350"/><path d="M132 576V508L178 512V568Z" fill="#54223f"/>
<path d="M52 526H132M52 544H132M52 560H132" stroke="#5f2440" stroke-width="1" opacity=".6"/>
<path d="M90 462H152L190 514L134 510Z" fill="#d6d6f4"/><path d="M36 516L90 462L144 516" stroke="#f3f2fd" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M134 511L190 515" stroke="#f3f2fd" stroke-width="8" stroke-linecap="round"/>
<path d="M58 544a9 9 0 0 1 18 0v18H58zM142 526h22v22h-22z" fill="#171838"/><circle cx="90" cy="500" r="9" fill="#171838"/>
<path d="M92 576V546a13 13 0 0 1 26 0v30z" fill="#2c1830"/><circle cx="112" cy="560" r="2" fill="#d9a96a"/>
<circle cx="105" cy="546" r="7" fill="none" stroke="#1f5443" stroke-width="4"/><path d="M101 553l4-3 4 3-1 5-3-4-3 4z" fill="#d0405a"/>
<path d="M56 564h22M140 550h26" stroke="#f3f2fd" stroke-width="4" stroke-linecap="round"/>
<g class="lyr" style="opacity:{{red}}">
<ellipse cx="104" cy="580" rx="112" ry="36" fill="url(#warm)"/>
<path d="M58 544a9 9 0 0 1 18 0v18H58zM142 526h22v22h-22z" fill="#ffbd66" filter="url(#g)"/><circle cx="90" cy="500" r="9" fill="#ffbd66" filter="url(#g)"/>
<path d="M67 536v26M58 550h18M153 526v22M142 537h22M90 491v18M81 500h18" stroke="#9a4a36" stroke-width="1.5"/>
<path d="M36 521L90 468L144 521" stroke="#ffd58c" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 11" fill="none" filter="url(#g)"/>
<g fill="#e8d9ee" filter="url(#b)" style="animation:smoke 6s ease-in-out infinite" opacity=".75"><circle cx="150" cy="420" r="11"/><circle cx="162" cy="394" r="15"/><circle cx="152" cy="366" r="18"/></g>
</g>
</g>
<ellipse cx="150" cy="634" rx="62" ry="17" fill="#e4e2f8" opacity=".8"/><ellipse cx="150" cy="634" rx="55" ry="13" fill="url(#ice)"/><path d="M112 632h34M156 638h30" stroke="#dfe0ff" stroke-width="1" opacity=".5" stroke-linecap="round"/>
<g class="lyr" style="opacity:{{tree}}"><path d="M166 630h16M172 635h22M180 640h10M116 637h22" stroke="#ffc977" stroke-width="2" stroke-linecap="round" filter="url(#g)"/></g>
<g>
<g class="lyr" style="opacity:{{tree}}"><ellipse cx="298" cy="540" rx="130" ry="150" fill="url(#warm)" opacity=".6"/><ellipse cx="298" cy="634" rx="120" ry="28" fill="url(#warm)"/></g>
<path d="M289 606h18v30h-18z" fill="#4a2a38"/>
<path d="M298 548C316 580 351 602 386 612Q368 622 351 608Q333 622 316 608Q298 622 280 608Q263 622 245 608Q228 622 210 612C245 602 280 580 298 548Z" fill="url(#tree)"/><path d="M386 612Q368 622 351 608Q333 622 316 608Q298 622 280 608Q263 622 245 608Q228 622 210 612" stroke="#eef0ff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/>
<path d="M298 516C313 547 344 568 374 578Q359 588 344 574Q328 588 313 574Q298 588 283 574Q268 588 252 574Q237 588 222 578C252 568 283 547 298 516Z" fill="url(#tree)"/><path d="M374 578Q359 588 344 574Q328 588 313 574Q298 588 283 574Q268 588 252 574Q237 588 222 578" stroke="#eef0ff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/>
<path d="M298 486C310 515 335 534 360 544Q348 554 335 540Q323 554 310 540Q298 554 286 540Q273 554 261 540Q248 554 236 544C261 534 286 515 298 486Z" fill="url(#tree)"/><path d="M360 544Q348 554 335 540Q323 554 310 540Q298 554 286 540Q273 554 261 540Q248 554 236 544" stroke="#eef0ff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/>
<path d="M298 460C308 485 327 500 346 510Q336 520 327 506Q317 520 308 506Q298 520 288 506Q279 520 269 506Q260 520 250 510C269 500 288 485 298 460Z" fill="url(#tree)"/><path d="M346 510Q336 520 327 506Q317 520 308 506Q298 520 288 506Q279 520 269 506Q260 520 250 510" stroke="#eef0ff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/>
<path d="M298 438C304 459 317 470 330 480Q324 490 317 476Q311 490 304 476Q298 490 292 476Q285 490 279 476Q272 490 266 480C279 470 292 459 298 438Z" fill="url(#tree)"/><path d="M330 480Q324 490 317 476Q311 490 304 476Q298 490 292 476Q285 490 279 476Q272 490 266 480" stroke="#eef0ff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/>
<path d="M270 494Q300 512 330 500M250 528Q290 556 344 530M234 560Q300 594 356 566" stroke="#e9b95c" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/>
<circle cx="286" cy="474" r="6" fill="#d4456a"/><circle cx="284" cy="472" r="1.8" fill="#fff" opacity=".8"/><circle cx="312" cy="472" r="6" fill="#e9b95c"/><circle cx="310" cy="470" r="1.8" fill="#fff" opacity=".8"/><circle cx="270" cy="502" r="6" fill="#e9b95c"/><circle cx="268" cy="500" r="1.8" fill="#fff" opacity=".8"/><circle cx="304" cy="500" r="6" fill="#f2a7b8"/><circle cx="302" cy="498" r="1.8" fill="#fff" opacity=".8"/><circle cx="328" cy="504" r="6" fill="#d4456a"/><circle cx="326" cy="502" r="1.8" fill="#fff" opacity=".8"/><circle cx="256" cy="534" r="6" fill="#f2a7b8"/><circle cx="254" cy="532" r="1.8" fill="#fff" opacity=".8"/><circle cx="290" cy="538" r="6" fill="#d4456a"/><circle cx="288" cy="536" r="1.8" fill="#fff" opacity=".8"/><circle cx="324" cy="532" r="6" fill="#e8e4fb"/><circle cx="322" cy="530" r="1.8" fill="#fff" opacity=".8"/><circle cx="346" cy="538" r="6" fill="#e9b95c"/><circle cx="344" cy="536" r="1.8" fill="#fff" opacity=".8"/><circle cx="244" cy="566" r="6" fill="#d4456a"/><circle cx="242" cy="564" r="1.8" fill="#fff" opacity=".8"/><circle cx="276" cy="572" r="6" fill="#e8e4fb"/><circle cx="274" cy="570" r="1.8" fill="#fff" opacity=".8"/><circle cx="312" cy="568" r="6" fill="#e9b95c"/><circle cx="310" cy="566" r="1.8" fill="#fff" opacity=".8"/><circle cx="350" cy="570" r="6" fill="#f2a7b8"/><circle cx="348" cy="568" r="1.8" fill="#fff" opacity=".8"/><circle cx="230" cy="601" r="6" fill="#e9b95c"/><circle cx="228" cy="599" r="1.8" fill="#fff" opacity=".8"/><circle cx="262" cy="605" r="6" fill="#f2a7b8"/><circle cx="260" cy="603" r="1.8" fill="#fff" opacity=".8"/><circle cx="298" cy="602" r="6" fill="#d4456a"/><circle cx="296" cy="600" r="1.8" fill="#fff" opacity=".8"/><circle cx="334" cy="607" r="6" fill="#e8e4fb"/><circle cx="332" cy="605" r="1.8" fill="#fff" opacity=".8"/><circle cx="366" cy="602" r="6" fill="#d4456a"/><circle cx="364" cy="600" r="1.8" fill="#fff" opacity=".8"/>
<g class="lyr" style="opacity:{{tree}}" filter="url(#g)"><circle cx="286" cy="474" r="6.5" fill="#d4456a"/><circle cx="312" cy="472" r="6.5" fill="#e9b95c"/><circle cx="270" cy="502" r="6.5" fill="#e9b95c"/><circle cx="304" cy="500" r="6.5" fill="#f2a7b8"/><circle cx="328" cy="504" r="6.5" fill="#d4456a"/><circle cx="256" cy="534" r="6.5" fill="#f2a7b8"/><circle cx="290" cy="538" r="6.5" fill="#d4456a"/><circle cx="324" cy="532" r="6.5" fill="#e8e4fb"/><circle cx="346" cy="538" r="6.5" fill="#e9b95c"/><circle cx="244" cy="566" r="6.5" fill="#d4456a"/><circle cx="276" cy="572" r="6.5" fill="#e8e4fb"/><circle cx="312" cy="568" r="6.5" fill="#e9b95c"/><circle cx="350" cy="570" r="6.5" fill="#f2a7b8"/><circle cx="230" cy="601" r="6.5" fill="#e9b95c"/><circle cx="262" cy="605" r="6.5" fill="#f2a7b8"/><circle cx="298" cy="602" r="6.5" fill="#d4456a"/><circle cx="334" cy="607" r="6.5" fill="#e8e4fb"/><circle cx="366" cy="602" r="6.5" fill="#d4456a"/><path d="M272 486Q298 500 326 488M256 518Q300 540 342 516M238 550Q298 580 358 548M222 584Q300 620 374 582" stroke="#ffe2a6" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 10" fill="none"/></g>
<path d="M298 420l6 14 15 1.5-11.5 10 3.5 15-13-8-13 8 3.5-15-11.5-10 15-1.5z" fill="#c9b27e"/>
<g class="lyr" style="opacity:{{tree}}"><circle cx="298" cy="442" r="52" fill="url(#warm)"/><path d="M298 396v18M298 472v10M252 442h20M324 442h20M266 410l10 10M330 410l-10 10" stroke="#ffe2a6" stroke-width="2" stroke-linecap="round"/><path d="M298 420l6 14 15 1.5-11.5 10 3.5 15-13-8-13 8 3.5-15-11.5-10 15-1.5z" fill="#fff1c9" filter="url(#g)"/></g>
<path d="M218 624h34v26h-34z" fill="#c23a58"/><path d="M218 624l6-6h34l-6 6z" fill="#e0607c"/><path d="M252 624l6-6v26l-6 6z" fill="#8a2440"/><path d="M232 618h6v32h-6z" fill="#f3d58c"/>
<path d="M336 620h30v32h-30z" fill="#6a4cc0"/><path d="M336 620l7-7h30l-7 7z" fill="#9378e0"/><path d="M366 620l7-7v32l-7 7z" fill="#46308a"/><path d="M348 613h6v39h-6z" fill="#f2a7b8"/>
<g style="opacity:{{envShow}};transition:opacity .3s"><g style="animation:{{shake}}"><ellipse cx="294" cy="648" rx="46" ry="24" fill="url(#warm)"/><path d="M268 628h52v34h-52z" fill="#fbf0dc"/><path d="M268 628l26 20 26-20" stroke="#c9a880" stroke-width="1.5" fill="none"/><path d="M294 654c-9-7-10-14-5-15 3-1 5 1 5 3 0-2 2-4 5-3 5 1 4 8-5 15z" fill="#d4456a"/><circle cx="320" cy="628" r="11" fill="#c23a58"/><text x="320" y="633" text-anchor="middle" font-family="Manrope, sans-serif" font-size="13" font-weight="700" fill="#fff">{{count}}</text></g></g>
</g>
<sc-if value="{{ guiding }}" hint-placeholder-val="{{ true }}"><path d="{{ trail }}" fill="none" stroke="#ffe2a6" stroke-width="5" stroke-linecap="round" stroke-dasharray=".1 20" style="animation:trail 1.2s linear infinite" filter="url(#g)"/></sc-if>
<g style="transform:translate({{ manX }},668px);transition:transform 1.5s ease-in-out"><g style="animation:hop 3s ease-in-out infinite"><g transform="translate(-50,-670)">
<path d="M32 640l-20-16M14 626l-2-9M68 640l18-14M83 629l8 0" stroke="#6b4430" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="52" cy="668" rx="34" ry="7" fill="#2a3068" opacity=".4"/>
<circle cx="50" cy="648" r="22" fill="#eceafc"/><circle cx="50" cy="618" r="15" fill="#f7f5ff"/>
<path d="M36 628Q50 638 65 627L66 634Q52 643 36 635ZM58 635L68 658L59 660L52 638Z" fill="#c23a58"/>
<path d="M37 607h27v4H37zM42 591h17v17H42z" fill="#1b1a3a"/><path d="M42 603h17v4H42z" fill="#c23a58"/>
<circle cx="47" cy="616" r="1.6" fill="#1b1a3a"/><circle cx="57" cy="616" r="1.6" fill="#1b1a3a"/><path d="M53 620l13 3-13 2zM45 626q5 5 10 0l-1-1q-4 3-8 0z" fill="#f08a45"/>
</g>
</g></g>
<g class="lyr" style="opacity:{{finale}}">
<text x="195" y="206" text-anchor="middle" font-family="Cormorant Garamond, serif" font-style="italic" font-weight="600" font-size="36" fill="#fff1d6" filter="url(#g)">Шинэ жилийн мэнд</text>
<text x="195" y="236" text-anchor="middle" font-family="Manrope, sans-serif" font-weight="700" font-size="13" letter-spacing="7" fill="#ffc2cf">2027</text>
<g stroke-width="2.4" stroke-linecap="round" stroke-dasharray=".1 7" fill="none" filter="url(#g)"><path d="M72 272v-30M72 272v30M72 272h-30M72 272h30M72 272l-21-21M72 272l21 21M72 272l21-21M72 272l-21 21" stroke="#ffd78a"/><path d="M346 278v-22M346 278v22M346 278h-22M346 278h22M346 278l-15-15M346 278l15 15M346 278l15-15M346 278l-15 15" stroke="#ff8fa3"/></g>
<path d="M40 130L120 166" stroke="#fff1d6" stroke-width="1.5" stroke-linecap="round" opacity=".8"/><circle cx="120" cy="166" r="2.5" fill="#fff" filter="url(#g)"/>
</g>
<g style="animation:shoot 11s linear infinite"><path d="M40 120l-34-16" stroke="#fff1d6" stroke-width="2" stroke-linecap="round"/><circle cx="40" cy="120" r="2.5" fill="#fff"/></g>
<g style="animation:santa 17s linear 1s infinite both;cursor:pointer" onClick="{{santaTap}}">
<g transform="translate(20,230)">
<rect x="-20" y="-40" width="220" height="80" fill="transparent"/>
<path d="M-70 14h60" stroke="#ffe2a6" stroke-width="3" stroke-linecap="round" stroke-dasharray=".1 11"/>
<path d="M2 6q-4 22 20 22h26q14 0 12-18l-8 4H16z" fill="#c23a58"/><path d="M0 32h54q12 0 10-12" stroke="#e9b95c" stroke-width="3" fill="none" stroke-linecap="round"/>
<circle cx="15" cy="2" r="12" fill="#7a4f8a"/><ellipse cx="36" cy="4" rx="11" ry="12" fill="#d4455e"/><circle cx="39" cy="-11" r="7" fill="#f3c9a8"/><path d="M33-10q6 14 14 0z" fill="#fff"/><path d="M31-15q7-13 17-2z" fill="#d4455e"/><circle cx="30" cy="-16" r="3" fill="#fff"/>
<path d="M46 2Q90-8 176 4" stroke="#e9b95c" stroke-width="1.2" fill="none"/>
<g transform="translate(84,8)" fill="#8a5a3c"><ellipse cx="0" cy="0" rx="14" ry="7"/><path d="M9-3l9-12 6 3-7 12z"/><ellipse cx="22" cy="-15" rx="6" ry="4.5"/><path d="M19-19l-4-11M17-25l-6-2M22-19l3-12M24-26l5-4" stroke="#d9a96a" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-9 4l-9 11M-4 6l-3 12M8 5l9 10M11 2l13 7" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="-14" r="2.4" fill="#2a1c28"/></g><g transform="translate(126,2)" fill="#8a5a3c"><ellipse cx="0" cy="0" rx="14" ry="7"/><path d="M9-3l9-12 6 3-7 12z"/><ellipse cx="22" cy="-15" rx="6" ry="4.5"/><path d="M19-19l-4-11M17-25l-6-2M22-19l3-12M24-26l5-4" stroke="#d9a96a" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-9 4l-9 11M-4 6l-3 12M8 5l9 10M11 2l13 7" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="-14" r="2.4" fill="#2a1c28"/></g><g transform="translate(168,6)" fill="#8a5a3c"><ellipse cx="0" cy="0" rx="14" ry="7"/><path d="M9-3l9-12 6 3-7 12z"/><ellipse cx="22" cy="-15" rx="6" ry="4.5"/><path d="M19-19l-4-11M17-25l-6-2M22-19l3-12M24-26l5-4" stroke="#d9a96a" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-9 4l-9 11M-4 6l-3 12M8 5l9 10M11 2l13 7" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="-14" r="2.4" fill="#ff4d5e"/></g>
</g></g>
<g style="animation:fall 18s linear infinite" fill="#fff">
<g id="flakes"><circle cx="24" cy="60" r="1.6" opacity=".8"/><circle cx="96" cy="190" r="2.4" opacity=".5"/><circle cx="170" cy="40" r="1.2"/><circle cx="244" cy="150" r="2" opacity=".7"/><circle cx="330" cy="70" r="1.4"/><circle cx="372" cy="260" r="3.4" opacity=".3"/><circle cx="60" cy="330" r="1.3"/><circle cx="208" cy="310" r="2.8" opacity=".35"/><circle cx="300" cy="380" r="1.5" opacity=".8"/><circle cx="14" cy="470" r="3.6" opacity=".3"/><circle cx="130" cy="430" r="1.4"/><circle cx="260" cy="520" r="1.8" opacity=".7"/><circle cx="358" cy="560" r="1.2"/><circle cx="84" cy="590" r="2" opacity=".6"/><circle cx="180" cy="680" r="1.5"/><circle cx="318" cy="710" r="3" opacity=".3"/><circle cx="40" cy="760" r="1.4"/><circle cx="226" cy="800" r="2.2" opacity=".5"/></g>
<use href="#flakes" y="844"/>
</g>
<g transform="translate(46,0)"><g style="animation:fall 10s linear infinite" fill="#fff" opacity=".85"><use href="#flakes"/><use href="#flakes" y="844"/></g></g>
<g transform="translate(390,0) scale(-1,1)"><g style="animation:fall 14s linear infinite" fill="#fff" opacity=".7"><use href="#flakes"/><use href="#flakes" y="844"/></g></g>
</svg>`;
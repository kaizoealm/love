export const OBSERVATORY_SVG = `<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" onWheel="{{ wheel }}" style="position:absolute;left:0;top:0">
<defs>
<radialGradient id="os" cy=".6"><stop offset="0" stop-color="#4a3478"/><stop offset="1" stop-color="#070b22"/></radialGradient>
<radialGradient id="mo" cx=".4" cy=".35"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e3cdb8"/></radialGradient>
<radialGradient id="rm" cy=".7"><stop offset="0" stop-color="#c9704e"/><stop offset="1" stop-color="#4a1c36"/></radialGradient>
<radialGradient id="gl"><stop offset="0" stop-color="#ffd78a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd78a" stop-opacity="0"/></radialGradient>
<radialGradient id="edge"><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
<clipPath id="lens"><circle cx="195" cy="330" r="165"/></clipPath>
</defs>
<circle cx="195" cy="330" r="178" fill="#7a4f28"/><circle cx="195" cy="330" r="172" fill="#e9b95c"/>
<g clip-path="url(#lens)">
<g transform="{{ cam }}">
<!-- 1: the village, portal is the moon -->
<rect x="30" y="165" width="330" height="330" fill="url(#os)"/>
<g fill="#fff6e8" style="animation:tw 3s infinite"><circle cx="80" cy="260" r="1.6"/><circle cx="130" cy="200" r="1.2"/><circle cx="200" cy="230" r="1.8"/><circle cx="160" cy="280" r="1"/><circle cx="320" cy="300" r="1.5"/><circle cx="70" cy="350" r="1"/><circle cx="240" cy="180" r="1.3"/></g>
<circle cx="272" cy="235" r="52" fill="url(#gl)"/>
<path d="M30 420L90 340L135 392L200 310L262 392L305 352L360 405V495H30Z" fill="#4a3f74"/><path d="M200 310l18 21-12-3-8 10-8-9-9 3z" fill="#e7d3e0"/>
<path d="M30 438Q120 396 200 436T360 420V495H30Z" fill="#c4c6ea"/>
<path d="M92 418h34v26H92zM224 410h30v24h-30z" fill="#59398c"/><path d="M88 420l21-20 21 20M220 412l19-18 19 18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M102 428h10v10h-10zM234 418h9v9h-9z" fill="#ffc977"/>
<path d="M164 384l18 50h-36zM296 396l15 40h-30zM58 392l14 40H44z" fill="#12374a"/>
<g transform="translate(239.5,180) scale(.1667)" clip-path="url(#lens)">
<!-- 2: the moon, portal is one tiny light -->
<circle cx="195" cy="330" r="165" fill="url(#mo)"/>
<g fill="#d8c3ae"><circle cx="130" cy="260" r="34"/><circle cx="262" cy="248" r="20"/><circle cx="118" cy="392" r="18"/><circle cx="190" cy="448" r="24"/><circle cx="312" cy="318" r="14"/><circle cx="208" cy="196" r="10"/></g>
<g fill="#c9b09c"><circle cx="138" cy="268" r="22"/><circle cx="266" cy="252" r="12"/></g>
<circle cx="232" cy="372" r="60" fill="url(#gl)"/>
<g transform="translate(199.5,317) scale(.1667)" clip-path="url(#lens)">
<!-- 3: a cottage on the moon, portal is its window -->
<rect x="30" y="165" width="330" height="330" fill="url(#os)"/>
<g fill="#fff6e8"><circle cx="80" cy="240" r="2"/><circle cx="120" cy="195" r="1.5"/><circle cx="300" cy="230" r="2"/><circle cx="330" cy="330" r="1.5"/><circle cx="60" cy="330" r="1.5"/></g>
<path d="M30 420Q195 360 360 420V495H30Z" fill="#d9daf5"/>
<path d="M112 306h166v112H112z" fill="#7c3350"/><path d="M94 312L195 222L296 312" stroke="#f3f2fd" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M112 306L195 232L278 306Z" fill="#8e3d5c"/>
<circle cx="195" cy="352" r="33" fill="#ffc977"/><path d="M252 370h22v48h-22z" fill="#2c1830"/><path d="M62 320l28 88H34zM330 334l24 76h-48z" fill="#2f7a63"/>
<g transform="translate(162.5,297) scale(.1667)" clip-path="url(#lens)">
<!-- 4: inside the window, portal is the snow globe -->
<rect x="30" y="165" width="330" height="330" fill="url(#rm)"/>
<path d="M70 165q40 80 0 200V165zM320 165q-40 80 0 200V165z" fill="#c23a58"/>
<path d="M30 420h330v75H30z" fill="#5a2c2a"/><path d="M84 408h222v18H84z" fill="#b97a4c"/>
<path d="M160 396h70l8 14h-86z" fill="#8a5232"/><circle cx="195" cy="372" r="34" fill="#cfe6ff"/>
<path d="M100 408v-46h20v46z" fill="#fff1de"/><path d="M110 356q-9-12 0-26 9 14 0 26z" fill="#ffd58c"/>
<path d="M262 380h30v28h-30z" fill="#fff1de"/><path d="M292 386q16 8 0 16" stroke="#fff1de" stroke-width="5" fill="none"/>
<g transform="translate(162.5,317) scale(.1667)" clip-path="url(#lens)">
<!-- 5: inside the globe -->
<rect x="30" y="165" width="330" height="330" fill="url(#os)"/>
<circle cx="195" cy="330" r="150" fill="url(#gl)" opacity=".5"/>
<path d="M70 340C92 480 298 480 320 340C276 424 114 424 70 340Z" fill="#fdf0cf"/>
<g style="animation:bob 3s ease-in-out infinite">
<g fill="#1d2448"><ellipse cx="166" cy="367" rx="28" ry="38"/><ellipse cx="224" cy="370" rx="26" ry="35"/></g>
<g fill="#fff8ee"><ellipse cx="169" cy="377" rx="19" ry="26"/><ellipse cx="221" cy="379" rx="18" ry="24"/></g>
<g fill="#14142c"><circle cx="162" cy="350" r="3"/><circle cx="178" cy="350" r="3"/><circle cx="213" cy="354" r="3"/><circle cx="228" cy="354" r="3"/></g>
<path d="M165 356h12l-6 8zM215 360h11l-6 7z" fill="#f08a45"/><g fill="#ff9fb0"><circle cx="155" cy="359" r="4"/><circle cx="185" cy="359" r="4"/><circle cx="207" cy="363" r="4"/><circle cx="235" cy="363" r="4"/></g>
<path d="M147 368q22 10 46 0v9q-23 10-46 0z" fill="#c23a58"/><path d="M222 334l-13-8v16zM222 334l13-8v16z" fill="#ff86b0"/>
<path d="M188 382q8 8 16 0" stroke="#1d2448" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M196 302c-20-14-22-31-10-34 6-1 10 3 10 7 0-4 4-8 10-7 12 3 10 20-10 34z" fill="#ff6f86"/>
</g>
<g fill="#fff"><circle cx="90" cy="250" r="3"/><circle cx="140" cy="214" r="2"/><circle cx="250" cy="230" r="3"/><circle cx="300" cy="290" r="2"/><circle cx="110" cy="310" r="2"/></g>
<text x="195" y="465" text-anchor="middle" font-family="Cormorant Garamond, serif" font-style="italic" font-weight="600" font-size="24" fill="#fff1de">Чи бид хоёр</text>
<circle cx="195" cy="330" r="163" fill="none" stroke="#cfe6ff" stroke-width="5" opacity="1"/>
</g><!-- 5 -->
<circle cx="195" cy="330" r="163" fill="none" stroke="#e9b95c" stroke-width="7" opacity="1"/>
</g><!-- 4 -->
<circle cx="195" cy="330" r="163" fill="none" stroke="#e9b95c" stroke-width="7" opacity="1"/>
</g><!-- 3 -->
<circle cx="195" cy="330" r="163" fill="none" stroke="#e9b95c" stroke-width="5" opacity=".7"/>
</g><!-- 2 -->
</g><!-- camera -->
<circle cx="195" cy="330" r="165" fill="url(#edge)"/>
</g><!-- clip -->
<path d="M0 690Q195 660 390 690V844H0Z" fill="#4a3240"/>
</svg>`;
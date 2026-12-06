/* AIEC Lift Customer: icons and drawings made for this app (no outside images, so nothing to licence and nothing
   to download). Lines use the text colour; "g" parts are AIEC gold; "s" is a soft fill, "gl" is glass. */
(function () {
  const I = b => `<svg class="i" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${b}</svg>`;
  window.ICONS = {
    house: I('<path d="M6 22 24 7l18 15M11 19v23h26V19"/><rect class="g" x="20" y="29" width="8" height="13" rx="1"/>'),
    apt: I('<path d="M4 42h40"/><rect x="11" y="6" width="26" height="36" rx="2"/><path d="M17 13h4M27 13h4M17 20h4M27 20h4M17 27h4M27 27h4"/><rect class="g" x="21" y="33" width="6" height="9"/>'),
    shop: I('<path d="M4 42h40M9 20v22h30V20"/><path d="M6 20l4-12h28l4 12z"/><rect class="g" x="14" y="28" width="9" height="14"/><rect x="27" y="28" width="7" height="7"/>'),
    hosp: I('<path d="M4 42h40"/><rect x="8" y="10" width="32" height="32" rx="2"/><path class="g" d="M21 16h6v6h6v6h-6v6h-6v-6h-6v-6h6z"/>'),
    newb: I('<path d="M4 42h40M13 42V8h4v34M8 8h32M17 8l6 6M34 8v9"/><rect class="g" x="30" y="17" width="8" height="6"/><path d="M23 42V29h14v13"/>'),
    oldb: I('<path d="M2 42h44"/><rect x="6" y="16" width="16" height="26"/><rect x="26" y="10" width="16" height="32"/><path d="M11 22h6M11 29h6M31 16h6M31 23h6M31 30h6"/><rect class="g" x="11" y="35" width="6" height="7"/>'),
    lift: I('<rect x="9" y="5" width="30" height="38" rx="3"/><path d="M24 15v28M9 15h30"/><path class="g" d="M13 12l3-4 3 4zM29 8l3 4 3-4z"/>'),
    track: I('<rect x="10" y="8" width="28" height="34" rx="3"/><rect class="g" x="17" y="5" width="14" height="7" rx="2"/><path d="M16 23l3 3 7-7M16 34h16"/>'),
    quotes: I('<path d="M24 7v33M14 42h20M8 12h32M8 12 3 25M8 12l5 13M40 12l-5 13M40 12l5 13"/><path class="g" d="M2 25h12a6 6 0 0 1-12 0zM34 25h12a6 6 0 0 1-12 0z"/>'),
    profile: I('<circle cx="24" cy="16" r="8"/><path d="M8 42c0-9 7-15 16-15s16 6 16 15"/>'),
    help: I('<path d="M7 9h34v23H20l-9 8v-8H7z"/><rect class="g" x="14" y="16" width="20" height="3" rx="1.5"/><rect class="g" x="14" y="23" width="13" height="3" rx="1.5"/>'),
    survey: I('<path d="M5 33 33 5l10 10-28 28z"/><path d="M13 25l4 4M18 20l3 3M23 15l4 4M28 10l3 3"/><circle class="g" cx="38" cy="38" r="5"/>'),
    camera: I('<path d="M5 16h9l4-6h12l4 6h9v25H5z"/><circle cx="24" cy="28" r="7"/><circle class="g" cx="24" cy="28" r="3"/>'),
    pin: I('<path d="M24 44s14-13 14-24a14 14 0 0 0-28 0c0 11 14 24 14 24z"/><circle class="g" cx="24" cy="20" r="5"/>'),
    send: I('<path d="M5 22 43 6 33 42 22 28zM22 28 43 6"/><path class="g" d="M22 28l-1 10 6-6z"/>'),
    retry: I('<path d="M38 18a15 15 0 1 0 2 12M40 8v10H30"/>'),
    edit: I('<path d="M8 40l2-9L32 9l7 7-22 22z"/><path class="g" d="M32 9l3-3 7 7-3 3z"/>'),
    phone: I('<path d="M14 6l6 9-4 4c2 5 6 9 11 11l4-4 9 6-3 7C23 39 9 25 7 9z"/>'),
    chat: I('<path d="M24 7C14 7 6 14 6 23c0 5 3 9 7 12l-2 7 8-4c2 .5 3 .5 5 .5 10 0 18-7 18-16S34 7 24 7z"/><circle class="g" cx="16" cy="23" r="2.5"/><circle class="g" cx="24" cy="23" r="2.5"/><circle class="g" cx="32" cy="23" r="2.5"/>'),
    mail: I('<rect x="5" y="10" width="38" height="28" rx="3"/><path d="M6 12l18 14 18-14"/>'),
    lock: I('<rect x="10" y="21" width="28" height="21" rx="3"/><path d="M16 21v-6a8 8 0 0 1 16 0v6"/><circle class="g" cx="24" cy="31" r="3"/>'),
    key: I('<circle cx="15" cy="31" r="9"/><path d="M21 25 40 6M33 13l5 5M28 18l4 4"/><circle class="g" cx="15" cy="31" r="3"/>'),
    ok: I('<circle cx="24" cy="24" r="18"/><path d="M15 24l6 6 12-13"/>'),
    no: I('<circle cx="24" cy="24" r="18"/><path d="M17 17l14 14M31 17 17 31"/>'),
    clock: I('<circle cx="24" cy="24" r="18"/><path d="M24 13v12l8 5"/>'),
    warn: I('<path d="M24 6 44 40H4z"/><path d="M24 18v10"/><circle class="f" cx="24" cy="34" r="2"/>'),
    info: I('<circle cx="24" cy="24" r="18"/><path d="M24 22v12"/><circle class="f" cx="24" cy="15" r="2.2"/>'),
    rupee: I('<circle cx="24" cy="24" r="18"/><path d="M17 15h14M17 21h14M20 15c8 0 8 12 0 12h-3l11 9"/>'),
    trash: I('<path d="M8 12h32M18 12V7h12v5M12 12l2 30h20l2-30M20 19v16M28 19v16"/>'),
    plus: I('<circle cx="24" cy="24" r="18"/><path d="M24 15v18M15 24h18"/>'),
    siren: I('<path d="M12 36V24a12 12 0 0 1 24 0v12M8 36h32v6H8zM24 4v4M8 10l3 3M40 10l-3 3"/><path class="g" d="M20 36V25a4 4 0 0 1 4-4v15z"/>'),
    doc: I('<path d="M10 4h20l8 8v32H10zM30 4v8h8M16 22h16M16 29h16M16 36h10"/>'),
    sign: I('<path d="M10 4h20l8 8v32H10zM30 4v8h8M16 29l5 5 10-11"/><circle class="g" cx="18" cy="16" r="4"/>'),
    tools: I('<path d="M31 5a10 10 0 0 0-10 14L6 34l8 8 15-15a10 10 0 0 0 14-10l-6 6-6-2-2-6z"/>'),
    up: I('<path d="M24 32V8M14 18 24 8l10 10M8 32v9h32v-9"/>'),
    list: I('<path d="M18 12h24M18 24h24M18 36h24"/><circle class="g" cx="9" cy="12" r="3"/><circle class="g" cx="9" cy="24" r="3"/><circle class="g" cx="9" cy="36" r="3"/>'),
    search: I('<circle cx="21" cy="21" r="13"/><path d="M31 31l11 11"/>'),
    person: I('<circle class="f" cx="24" cy="9" r="5"/><path d="M24 17v13M15 22h18M24 30l-6 12M24 30l6 12"/>'),
    wheel: I('<circle cx="22" cy="8" r="4"/><path d="M21 14v13h12l5 11M21 20h10"/><path d="M15 22a11 11 0 1 0 15 13"/>'),
    bed: I('<path d="M4 27h40M8 27v10M40 27v10"/><circle cx="8" cy="41" r="3"/><circle cx="40" cy="41" r="3"/><rect class="g" x="10" y="20" width="24" height="6" rx="3"/><circle cx="38" cy="18" r="4"/>'),
    crate: I('<rect x="8" y="14" width="32" height="26"/><path d="M8 22h32M20 14v8M28 14v8"/><rect class="g" x="18" y="28" width="12" height="6"/>'),
    car: I('<path d="M6 30l4-11c1-2 2-3 4-3h20c2 0 3 1 4 3l4 11v8H6zM6 30h36"/><circle class="g" cx="14" cy="38" r="4"/><circle class="g" cx="34" cy="38" r="4"/>'),
    dumb: I('<rect x="8" y="5" width="32" height="38" rx="2"/><rect x="14" y="15" width="20" height="18"/><path class="g" d="M16 29h16v4H16z"/><path d="M20 29v-4h8v4"/>'),
    gear: I('<circle cx="24" cy="24" r="7"/><path d="M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5"/>'),
    sun: I('<circle cx="24" cy="24" r="8"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4"/>'),
    moon: I('<path d="M38 31A16 16 0 1 1 19 8a13 13 0 0 0 19 23z"/>'),
    auto: I('<circle cx="24" cy="24" r="16"/><path class="f" d="M24 8a16 16 0 0 1 0 32z"/>'),
    globe: I('<circle cx="24" cy="24" r="18"/><path d="M6 24h36M24 6c-7 6-7 30 0 36M24 6c7 6 7 30 0 36"/>'),
    compare: I('<rect x="4" y="10" width="17" height="28" rx="2"/><rect x="27" y="10" width="17" height="28" rx="2"/><path class="g" d="M21 24h6"/>')
  };

  /* drawings of each lift: viewBox 120 x 90 */
  const D = b => `<svg class="art" viewBox="0 0 120 90" aria-hidden="true" focusable="false">${b}</svg>`;
  const man = (x, y) => `<circle class="f" cx="${x}" cy="${y}" r="3.2"/><path d="M${x} ${y + 4}v10M${x - 4} ${y + 8}h8M${x} ${y + 14}l-3 7M${x} ${y + 14}l3 7"/>`;
  window.ART = {
    passenger: D(`<path d="M6 86h108"/><rect class="s" x="28" y="6" width="64" height="80" rx="2"/><rect x="51" y="14" width="18" height="11" rx="2"/><path class="g" d="M56 22l4-5 4 5z"/>
      <rect class="g" x="46" y="32" width="28" height="54"/><path d="M42 32v54M78 32v54M42 32h36"/>${man(60, 52)}`),
    home: D(`<path d="M4 86h112"/><path class="s" d="M10 50 42 24l32 26v36H10z"/><path d="M6 53 42 20l36 33"/><rect x="34" y="62" width="16" height="24"/><rect x="17" y="56" width="10" height="10"/><rect x="57" y="56" width="10" height="10"/>
      <rect class="gl" x="84" y="12" width="26" height="74" rx="3"/><path d="M84 49h26"/><rect class="g" x="88" y="54" width="18" height="28" rx="2"/>${man(97, 59)}`),
    residential: D(`<path d="M4 86h112"/><rect class="s" x="22" y="4" width="76" height="82"/><path d="M30 14h12M30 28h12M30 42h12M30 56h12M30 70h12M78 14h12M78 28h12M78 42h12M78 56h12M78 70h12"/>
      <rect x="51" y="4" width="18" height="82"/><path d="M58 8v28M62 8v28" stroke-width="1.2"/><rect class="g" x="53" y="36" width="14" height="18" rx="1"/>`),
    commercial: D(`<path d="M4 86h112"/><rect class="s" x="12" y="16" width="96" height="70"/><path d="M12 16h96M12 40h96M12 62h96"/><path d="M24 22v14M36 22v14M84 22v14M96 22v14M24 46v12M36 46v12M84 46v12M96 46v12"/>
      <rect class="gl" x="48" y="10" width="24" height="76" rx="2"/><rect class="g" x="51" y="44" width="18" height="18" rx="1"/><rect class="g" x="14" y="68" width="30" height="18"/><rect class="g" x="76" y="68" width="30" height="18"/>`),
    hospital: D(`<rect class="s" x="8" y="10" width="104" height="72" rx="3"/><path d="M4 82h112"/><path class="g" d="M98 16h6v6h6v6h-6v6h-6v-6h-6v-6h6z"/>
      <path d="M28 60h66M32 60v14M90 60v14"/><circle cx="32" cy="77" r="3"/><circle cx="90" cy="77" r="3"/><rect class="g" x="34" y="52" width="46" height="8" rx="4"/><circle class="f" cx="86" cy="50" r="5"/>${man(18, 50)}`),
    goods: D(`<rect class="s" x="12" y="10" width="96" height="74" rx="2"/><path d="M4 84h112M12 10h96"/><rect class="g" x="22" y="52" width="26" height="32"/><path d="M22 62h26M35 52v10"/><rect class="g" x="52" y="62" width="22" height="22"/><path d="M52 70h22"/>
      <path d="M84 40v40h20M88 84a3 3 0 1 0 0 .01M100 84a3 3 0 1 0 0 .01"/><rect x="88" y="58" width="14" height="22"/>`),
    car: D(`<path d="M4 86h112"/><rect class="s" x="10" y="8" width="100" height="78"/><path d="M10 8h100" stroke-dasharray="4 4"/><rect class="g" x="14" y="76" width="92" height="6"/>
      <path d="M26 72l6-14c1-3 3-4 6-4h40c3 0 5 1 6 4l6 14v4H26z"/><path d="M34 58h52l5 12H29z" class="gl"/><circle cx="40" cy="76" r="5"/><circle cx="80" cy="76" r="5"/>`),
    dumb: D(`<path d="M4 86h112"/><rect class="s" x="8" y="6" width="104" height="80"/><path d="M8 54h104"/><rect x="40" y="18" width="40" height="30" rx="2"/><rect class="g" x="44" y="22" width="32" height="22"/>
      <path d="M50 40h20M54 40c0-6 12-6 12 0M58 34v-2"/><rect x="40" y="60" width="40" height="18"/><path d="M14 54v32M106 54v32"/>`),
    mrl: D(`<path d="M4 86h112"/><rect class="g" x="12" y="6" width="40" height="14"/><rect class="s" x="18" y="20" width="28" height="66"/><rect x="24" y="44" width="16" height="20"/><path d="M30 20v24M34 20v24"/>
      <rect class="s" x="72" y="12" width="28" height="74"/><rect class="g" x="78" y="16" width="16" height="8" rx="2"/><rect x="78" y="44" width="16" height="20"/><path d="M84 24v20M88 24v20"/><path d="M60 10v76" stroke-dasharray="3 4"/>`),
    drive: D(`<path d="M4 86h112"/><rect class="s" x="14" y="8" width="34" height="78"/><circle class="g" cx="31" cy="14" r="5"/><path d="M27 14v30M35 14v40"/><rect x="20" y="44" width="16" height="20"/><rect class="g" x="38" y="54" width="7" height="14"/>
      <rect class="s" x="72" y="8" width="34" height="78"/><rect x="78" y="30" width="22" height="20"/><rect class="g" x="86" y="50" width="6" height="36"/><rect x="60" y="70" width="10" height="16"/><path d="M70 78h16"/><path d="M60 8v78" stroke-dasharray="3 4"/>`),
    external: D(`<path d="M4 86h112"/><rect class="s" x="10" y="14" width="66" height="72"/><path d="M18 24h12M38 24h12M58 24h10M18 42h12M38 42h12M58 42h10M18 60h12M38 60h12M58 60h10"/>
      <rect class="gl" x="80" y="4" width="28" height="82" rx="2"/><path d="M80 32h28M80 60h28M76 32h4M76 60h4"/><rect class="g" x="84" y="36" width="20" height="22" rx="2"/>${man(94, 40)}`)
  };

  /* the parts of a lift, numbered like the list under it: viewBox 200 x 250 */
  const n = (x, y, k) => `<g class="pnum" data-a="part" data-v="${k}"><circle class="g" cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 4}" text-anchor="middle" class="num">${k}</text></g>`;
  window.PARTS_ART = `<svg class="art parts" viewBox="0 0 200 250" role="img" aria-label="lift diagram">
    <rect class="s" x="66" y="8" width="72" height="30"/><circle cx="102" cy="23" r="9"/><circle class="g" cx="102" cy="23" r="4"/>
    <path d="M10 72h60M10 136h60M4 200h196"/><path d="M70 38v188h64V38" /><path d="M70 226h64" />
    <path d="M70 200v26h64v-26" class="s"/><path d="M76 214h52" stroke-dasharray="4 4"/>
    <path d="M98 23v77M106 23v77" stroke-width="1.2"/>
    <rect class="g" x="80" y="100" width="44" height="36" rx="2"/><path d="M102 100v36"/>
    <path d="M70 46v26M70 110v26M70 174v26" stroke-width="5"/>
    <path d="M150 40v32M146 40h8M146 72h8M150 200v26M146 200h8M146 226h8"/>
    ${n(160, 23, 1)}${n(166, 56, 2)}${n(170, 150, 3)}${n(102, 150, 4)}${n(38, 123, 5)}${n(166, 213, 6)}
    <path d="M161 150h-27M47 123h20" stroke-width="1.2"/></svg>`;
})();

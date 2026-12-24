/* Drawn icons for the new look. Each line: my name, where the drawing comes from, which parts are gold, which signs it replaces, colour.
   "l:" = Lucide line icons (ISC licence, see LICENSES.txt). "h:" = AIEC's own drawings on a 48 grid. "c:" = AIEC's own drawings on a 24 grid.
   colour: ok, warn, bad = green, amber, red wherever the icon stands on a light card. */
import fs from 'node:fs';

const H = {
  home: '<path d="M6 22 24 7l18 15M11 19v23h26V19"/><rect class="g" x="20" y="29" width="8" height="13" rx="1"/>',
  sound: '<path d="M6 18v12h8l11 9V9l-11 9z"/><path class="k" d="M32 17a10 10 0 0 1 0 14M37 11a18 18 0 0 1 0 26"/>',
  bell: '<path d="M12 33V21a12 12 0 0 1 24 0v12l4 4H8z"/><path d="M24 9V5"/><path class="g" d="M18 41h12a6 6 0 0 1-12 0z"/>',
  person: '<circle cx="24" cy="16" r="8"/><path d="M8 42c0-9 7-15 16-15s16 6 16 15"/>',
  team: '<circle cx="17" cy="16" r="7"/><path d="M4 40c0-8 6-13 13-13s13 5 13 13"/><path class="k" d="M31 9a7 7 0 0 1 0 14M35 28c5 1 9 6 9 12"/>',
  lift: '<rect x="9" y="5" width="30" height="38" rx="3"/><path d="M24 15v28M9 15h30"/><path class="g" d="M13 12l3-4 3 4zM29 8l3 4 3-4z"/>',
  bank: '<path d="M5 18 24 7l19 11zM9 18v19M39 18v19M5 41h38"/><path class="k" d="M19 18v19M29 18v19"/>',
  sun: '<circle cx="24" cy="24" r="8"/><path class="k" d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4"/>',
  sent: '<path d="M13 38a10 10 0 0 1 0-20 12 12 0 0 1 23-1 10.500 10.500 0 0 1 0 21z"/><path class="k" d="M17 27l5 5 9-10"/>',
  nonet: '<path d="M13 38a10 10 0 0 1 0-20 12 12 0 0 1 23-1 10.500 10.500 0 0 1 0 21z"/><path d="M7 7l34 36"/>',
  calday: '<path d="M8 10h32v32H8zM8 19h32M16 5v9M32 5v9"/><rect class="g" x="14" y="25" width="8" height="8" rx="1.500"/>',
  shaft: '<path d="M10 4v40M38 4v40M24 4v13"/><path d="M15 17h18v18H15z"/><path class="g" d="M20 29l4-6 4 6z"/>'
};
const C = {
  money: '<circle cx="12" cy="12" r="10"/><path class="k" d="M8.500 7.200h7M8.500 10.400h7M9.800 7.200c4.600 0 4.600 6.200 0 6.200H8.700l5 4.200"/>',
  crane: '<path d="M7 22V4M3.500 22h7M7 4h14M7 4l-4 3h4M7 4l5-2 9 2"/><path class="k" d="M17 4v7M14.500 11h5v4h-5z"/>',
  raise: '<circle cx="13.500" cy="8" r="3.600"/><path d="M7 21.500V20c0-3.600 2.500-5.600 6.500-5.600S20 16.400 20 20v1.500"/><path class="k" d="M7 15.800C5.200 12.600 4.400 8.200 5 3"/>',
  ladder: '<path d="M7 2v20M17 2v20"/><path class="k" d="M7 6.500h10M7 11h10M7 15.500h10M7 20h10"/>',
  lights: '<rect x="7" y="2" width="10" height="20" rx="4.500"/><circle class="g" cx="12" cy="7" r="1.700"/><circle class="g" cx="12" cy="12" r="1.700"/><circle class="g" cx="12" cy="17" r="1.700"/>',
  chat: '<path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path class="k" d="M7.500 11h.01M12 11h.01M16.500 11h.01"/>',
  n1: '<circle cx="12" cy="12" r="10"/><path class="k" d="M9.800 9 12.400 7.300v9.400"/>', n2: '<circle cx="12" cy="12" r="10"/><path class="k" d="M9.200 9.700a2.800 2.800 0 1 1 4.900 1.800l-5 5.200h5.700"/>',
  n3: '<circle cx="12" cy="12" r="10"/><path class="k" d="M9.200 7.500h5.300l-3 3.600a2.800 2.800 0 1 1-2.500 4.200"/>', n7: '<circle cx="12" cy="12" r="10"/><path class="k" d="M8.800 7.500h6.300l-4 9.200"/>',
  la: '<circle cx="12" cy="12" r="10"/><path class="k" d="m8.500 16.800 3.500-9.600 3.500 9.600M9.700 13.700h4.600"/>', lb: '<circle cx="12" cy="12" r="10"/><path class="k" d="M9.500 7.300v9.400h3a2.600 2.600 0 0 0 0-5.200h-3 2.700a2.100 2.100 0 0 0 0-4.200z"/>',
  dot: '<circle class="f" cx="12" cy="12" r="7"/>',
  star: '<path class="g" d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500-5.900-3.200-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.9z"/>',
  zap: '<path class="g" d="M13.500 2 4 13.500h7L9.500 22 20 9.800h-7.200z"/><path d="M13.500 2 4 13.500h7L9.500 22 20 9.800h-7.200z"/>',
  dash: '<path d="M2 12h3M8.500 12h3M15 12h3M21 12h1"/>'
};
/* name | source | gold parts | signs | colour */
const LIST = `
ok|l:circle-check||✅|ok
tick|l:check||✔✓☑|ok
no|l:circle-x||❌|bad
x|l:x||✖✕
warn|l:triangle-alert||⚠|warn
siren|l:siren|2,3,4,5,6|🚨🆘🚓|bad
stop|l:octagon-x||🛑⛔|bad
ban|l:ban||🚫🙅|bad
hand|l:hand||✋👋
broken|l:package-x|1,2|💥
right|l:arrow-right||→➡
back|l:arrow-left||←
chev|l:chevron-right||▶▸
chevl|l:chevron-left||◀
cup|l:chevron-up||▲
cdown|l:chevron-down||▼▾
up|l:arrow-up||⬆
down|l:arrow-down||⬇
up2|l:chevrons-up||⏫|bad
undo|l:undo-2||↩↺⏪
reply|l:corner-down-right||↪
again|l:refresh-cw|1,3|🔁🔄
recycle|l:recycle|1,2|♻
skip|l:skip-forward||⏭
phone|l:phone||📞
mobile|l:smartphone|1|📱
install|l:download|0,2|📲
chat|c:chat||💬
say|l:speech|1,2|🗣
sound|h:sound||🔊🔈🔉🎵
mute|l:volume-x||🔇
mic|l:mic|2|🎤🎙
bell|h:bell||🔔
horn|l:megaphone|1,2|📣📢
vibrate|l:vibrate|0,1|📳
pin|l:map-pin|1|📍📌
map|l:map|1,2|🗺
compass|l:compass|1|🧭
route|l:route|1,2|🛤
dash|c:dash||┅
bill|l:receipt-indian-rupee|1,2,3|🧾
paper|l:file-text|2,3,4|📄
papers|l:files|1|📑📃
scroll|l:scroll-text|0,1|📜
write|l:file-pen-line|0|📝
sign|l:signature|1|✍
pencil|l:pencil|1|✏
list|l:clipboard-list|2,3,4,5|📋
folder|l:folder||📂📁🗂
archive|l:archive|2|🗄
book|l:book-open|0|📘📒📖
money|c:money||💰💵
give|l:hand-coins|3,4|💸
card|l:credit-card|1|💳
bank|h:bank||🏦🏛
wait|l:hourglass|0,1|⏳⌛
alarm|l:alarm-clock|1|⏰
clock|l:clock|1|🕰🕒🕑
timer|l:timer|1|⏱
scale|l:scale|1,3|⚖
box|l:package|3|📦
cart|l:shopping-cart|2,3|🛒
truck|l:truck|3,4|🚚🚐
building|l:building-2|0,1,2|🏢🏬🏨🏘
hospital|l:hospital|0,2|🏥
home|h:home||🏠
store|l:warehouse|0,2,3|🏚
crane|c:crane||🏗
factory|l:factory|0,1,3|🏭
person|h:person||👤
team|h:team||👥👪👨‍👩‍👦👨‍👩‍👧‍👦🧑‍🤝‍🧑
helmet|l:hard-hat|3|👷🦺⛑
raise|c:raise||🙋
office|l:briefcase|0|🧑‍💼💼🧳
detective|l:hat-glasses|2|🕵
guard|l:shield-user|2|💂
deal|l:handshake|1|🤝
copy|l:copy|1|👯
crown|l:crown|1|👑
search|l:search||🔍🔎
eye|l:eye|1|👀👁
cal|l:calendar-days|4,5,6,7,8,9|📅🗓📆
help|l:circle-question-mark|1,2|❓❔🤷🤔
info|l:info|1,2|ℹ
wrench|l:wrench||🔧
tools|l:hammer|1|🛠
kit|l:toolbox|0,4|🧰
gear|l:settings|1|⚙
bolt|l:bolt|1|🔩
lock|l:lock||🔒🔐🔏
key|l:key-round|1|🔑
unlock|l:lock-open|1|🔓
shield|l:shield-check|1|🛡
fireext|l:fire-extinguisher|1|🧯
box0|l:square||⬜
contrast|l:contrast|1|🔲
draw|l:drafting-compass|1,4|📐
ruler|l:ruler|1,2,3,4|📏
plus|l:plus||➕
minus|l:minus||➖
id|l:id-card|0,3|🪪
ticket|l:ticket|1,2,3|🎫🎟
camera|l:camera|1|📷🤳📸
video|l:video|0|🎥🎬
image|l:image|1|🖼
hash|l:hash||🔢
aa|l:a-large-small|0,1|🔤
mail|l:mail|0|📨✉
send|l:send|1|📤
inbox|l:inbox|0|📥
star|c:star||⭐★🌟
star0|l:star||☆
spark|l:sparkles|1,2,3|✨🆕
cap|l:graduation-cap|1|🎓
trophy|l:trophy|4|🏆
medal|l:medal|4,5|🏅
medal1|l:medal|4,5|🥇|m1
medal2|l:medal|4,5|🥈|m2
medal3|l:medal|4,5|🥉|m3
party|l:party-popper|0,1,2,3,4,5,8|🎉
target|l:target|1|🎯
flag|l:flag||🏁
gift|l:gift|2|🎁
lift|h:lift||🛗
door|l:door-open|2|🚪
ladder|c:ladder||🪜
bricks|l:brick-wall|5,4|🧱
power|c:zap||⚡
plug|l:plug||🔌
magnet|l:magnet|0,2|🧲
save|l:save|2|💾
cloud|l:cloud||☁
dish|l:satellite-dish|0,2|📡
signal|l:signal|3,4|📶
nonet|h:nonet||📵📴
print|l:printer|2|🖨
chart|l:chart-column|1,2,3|📊
trend|l:trending-up|1|📈
calc|l:calculator|1|🧮
bike|l:motorbike|3,4|🏍🛵
walk|l:footprints|3,2|🚶
bin|l:trash-2|0,1|🗑
clean|l:brush-cleaning|0,3|🧹🧽
bulb|l:lightbulb|1,2|💡
moon|l:moon||🌙💤
sun|h:sun||☀
halfsun|l:sun-moon|0,2,3,4|🌗
palette|l:palette|1,2,3,4|🎨
rainbow|l:rainbow|1|🌈
sad|l:frown||🙁😟
vsad|l:angry||😞
meh|l:meh||😐😮
smile|l:smile||🙂😊
laugh|l:laugh||😄
pause|l:circle-pause|1,2|⏸
halt|l:circle-stop|1|⏹
barrier|l:construction|5,6,7|🚧
lights|c:lights||🚦
ambulance|l:ambulance|0,3|🚑
test|l:test-tube|2|🧪
auto|l:bot|4,5|🤖
puzzle|l:puzzle||🧩
care|l:hand-heart|1|🤲🙏
slow|l:turtle|1,2|🐢
n1|c:n1||1⃣
n2|c:n2||2⃣
n3|c:n3||3⃣
n7|c:n7||7⃣
la|c:la||🅰
lb|c:lb||🅱
gem|l:gem|2|💎
clip|l:paperclip||📎
link|l:link|2|🔗
globe|l:globe|1|🌐
coffee|l:coffee|0,1,3|☕🍽
palm|l:tree-palm|3|🏖
rain|l:cloud-rain|1,2,3|🌧
sprout|l:sprout|2|🌱
vote|l:vote|0|🗳
tag|l:tag|1|🏷
aid|l:bandage|1,2,3,4|🩹
spot|l:circle-dot|0|🔘
qr|l:qr-code|1,3,5,7|🔳
rope|l:cable|2|🪢
weight|l:dumbbell|4|🏋
like|l:thumbs-up|1|👍
dislike|l:thumbs-down|1|👎
fire|l:flame||🔥
full|l:maximize||⛶
sliders|l:sliders-horizontal|3,4,7|🎛
erase|l:delete|1,2|⌫
point|l:pointer|3|👉👆
red|c:dot||🔴|t-bad
orange|c:dot||🟠|t-org
yellow|c:dot||🟡|t-yel
green|c:dot||🟢🟩|t-ok
blue|c:dot||🔵|t-inf
white|c:dot||⚪|t-wht
logout|l:log-out|0,1|
lang|l:languages|4,5|
share|l:share-2|3,4|
locate|l:locate-fixed|5|
sent|h:sent||
today|h:calday||
shaft|h:shaft||
play|l:play||
`;

export function buildIcons(lucideDir) {
  const sym = [], map = {}, tone = {}, used = [];
  for (const line of LIST.trim().split('\n')) {
    const [name, src, gold = '', signs = '', col = ''] = line.split('|'), kind = src.slice(0, 1), id = src.slice(2);
    let body;
    if (kind === 'h') { if (!H[id]) throw new Error('no own drawing ' + id); body = `<g transform="scale(.5)" stroke-width="3.500">${H[id]}</g>`; }
    else if (kind === 'c') { if (!C[id]) throw new Error('no own drawing ' + id); body = C[id]; }
    else {
      used.push(id);
      const g = gold.split(',').filter(Boolean).map(Number); let i = 0;
      body = fs.readFileSync(`${lucideDir}/${id}.svg`, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace('</svg>', '').replace(/\s*\n\s*/g, '').replace(/ \/>/g, '/>')
        .replace(/<(path|circle|rect|line|polyline|polygon|ellipse)\b/g, m => g.includes(i++) ? m + ' class="k"' : m);
      if (g.some(x => x >= i)) throw new Error(`${name}: gold part ${g} but only ${i} parts`);
    }
    sym.push(`<symbol id="n-${name}" viewBox="0 0 24 24">${body}</symbol>`);
    /* one sign can be several code points (families), so split by grapheme */
    for (const { segment } of new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(signs)) { const k = segment.replace(/\uFE0F/g, ''); if (map[k]) throw new Error('twice: ' + k); map[k] = name; }
    if (col) tone[name] = col;
  }
  return { symbols: sym.join(''), map, tone, used: [...new Set(used)] };
}

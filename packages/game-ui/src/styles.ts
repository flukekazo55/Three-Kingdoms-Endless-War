const CSS = `
.tks-ui {
  --ink:#081724; --gold:#f1cb84; --foil:#ffe7af; --line:#c19a5e94; --jade:#7ce3c4;
  --display: Georgia, "Times New Roman", serif;
  --edge:clamp(14px, 3vmin, 44px);
  --top:max(var(--edge),env(safe-area-inset-top));
  --bottom:max(var(--edge),env(safe-area-inset-bottom));
  --left:max(var(--edge),env(safe-area-inset-left));
  --right:max(var(--edge),env(safe-area-inset-right));
  position:absolute; inset:0; z-index:2; color:#fff4de; pointer-events:none;
  font: 15px/1.4 system-ui, sans-serif; user-select:none; -webkit-user-select:none;
}
.tks-ui *, .tks-ui *::before, .tks-ui *::after { box-sizing:border-box }
.tks-ui :is(h1,h2,p) { margin:0 }
.tks-ui button {
  position:relative; cursor:pointer; border:none; color:inherit; background:none;
  font:inherit; padding:0; touch-action:manipulation; pointer-events:auto; transition:filter .18s, background-color .18s;
}
.tks-ui button:hover:enabled { filter:brightness(1.18) }
.tks-ui button:active:enabled { filter:brightness(.89) }
.tks-ui button:disabled { filter:grayscale(.78); opacity:.7; cursor:default }
.tks-ui button:focus-visible { outline:2px solid var(--foil); outline-offset:3px }
.tks-ui button.primary, .tks-ui button.plain {
  min-height:46px; padding:10px 22px; background:linear-gradient(#193046,#0b1c2c);
  font:600 17px var(--display); letter-spacing:.035em; border:1px solid var(--line);
}
.tks-ui button.primary {
  --cut:polygon(10px 0,calc(100% - 10px) 0,100% 10px,100% calc(100% - 10px),calc(100% - 10px) 100%,10px 100%,0 calc(100% - 10px),0 10px);
  isolation:isolate; clip-path:var(--cut); padding-inline:32px; text-shadow:0 2px 2px #681e13;
  border:0; color:#fff2ce; background:linear-gradient(110deg,#be8143,#ffe6a7 28%,#daa35b 70%,#ffdd91);
}
.tks-ui .primary::before, .tks-ui .primary::after {
  content:""; position:absolute; inset:2px; clip-path:var(--cut); z-index:-1;
  background:linear-gradient(110deg,#76201e,#c3402b 45%,#8d231c); box-shadow:inset 0 0 12px #501710;
}
.tks-ui .primary::after { inset:5px; background:transparent; border-block:1px solid #ffcf7670; box-shadow:none }
.tks-ui .primary:focus-visible { filter:brightness(1.22) }
.tks-overlay { position:absolute; inset:0; display:grid; place-items:center; overflow:auto; pointer-events:auto;
  background:radial-gradient(ellipse at center,#0a1925ac,#030c16e8); padding:var(--top) var(--right) var(--bottom) var(--left) }
.tks-overlay.see-through { padding:0; overflow:hidden; background:var(--ink) }

/* The title and the loading screen share an identical composition. */
.tks-title, .tks-roster, .tks-manual, .tks-art { position:absolute; inset:0; width:100%; height:100%; overflow:hidden; isolation:isolate }
.tks-art { object-fit:cover; z-index:-2; pointer-events:none }
.tks-title { background:var(--ink); --scale:min(6.1vw,10.5vh) }
.tks-title .tks-art { object-position:65% 42% }
.tks-title::before { content:""; position:absolute; inset:0; z-index:-1;
  background:linear-gradient(90deg,#0314208c 0%,#06192687 24%,transparent 57%),linear-gradient(transparent 75%,#06111b91) }
.tks-title-content { position:absolute; left:25%; top:52%; transform:translate(-50%,-50%); display:grid; justify-items:center }
.tks-wordmark { position:relative; text-align:center; text-transform:uppercase; font:700 var(--scale)/.9 var(--display);
  letter-spacing:-.045em; filter:drop-shadow(0 3px 1px #533216) drop-shadow(0 5px 13px #03131d); }
.tks-wordmark span { display:block; padding:.06em .04em; color:transparent;
  background:linear-gradient(#fffce3 18%,#ffe6ab 55%,#d99c49 93%); background-clip:text; -webkit-background-clip:text }
.tks-wordmark span:first-child { font-size:1.04em; letter-spacing:.075em; padding-right:.53em; margin-bottom:-.06em }
.tks-wordmark i { position:absolute; right:10%; top:5%; font:700 .29em/1.08 serif; letter-spacing:0; width:1.38em; padding:.13em .08em;
  border:1px solid #f79568; border-radius:3px; color:#fff2ce; background:#b93724; box-shadow:0 0 0 2px #b93724; transform:rotate(5deg) }
.tks-wordmark small { margin-top:.65em; font:600 .305em/1.2 var(--display); color:#ffe0a0; letter-spacing:.32em;
  display:flex; gap:.7em; align-items:center; white-space:nowrap; justify-content:center }
.tks-wordmark small::before, .tks-wordmark small::after, .tks-ribbon::before, .tks-ribbon::after {
  content:""; height:6px; flex:1; background:linear-gradient(90deg,transparent,var(--gold));
  clip-path:polygon(0 43%,92% 35%,96% 0,100% 50%,96% 100%,92% 65%,0 57%) }
.tks-wordmark small::after, .tks-ribbon::after { transform:rotate(180deg) }
.tks-ui .tks-title button.primary { white-space:nowrap; padding-inline:17px }
.tks-ui .tks-title .primary, .tks-loadbar { width:clamp(200px,3.9 * var(--scale),370px); margin-top:clamp(26px,9vh,110px); min-height:clamp(48px,7.7vh,78px); font-size:clamp(18px,1.72vw,28px) }
.tks-ui .tks-help { margin-top:1.4vh; font-size:clamp(13px,1.05vw,18px); font-weight:500; letter-spacing:.1em; padding:12px 20px; text-shadow:0 1px 4px #000 }
.tks-help::before, .tks-help::after { display:inline-block; content:""; width:6px; height:6px; margin:0 14px; background:var(--gold); transform:rotate(45deg); vertical-align:middle }
.tks-loadbar { min-height:0; height:6px; margin-bottom:calc(11vh + 42px); background:#071a27; border:1px solid var(--line) }
.tks-loadbar i, .tks-bars i, .tks-xp i { display:block; height:100%; background:linear-gradient(90deg,#c68e48,#ffe2a1) }
.tks-sparks { position:absolute; inset:0; pointer-events:none }
.tks-sparks i { position:absolute; top:100%; width:3px; height:3px; background:#ffe3a0; border-radius:60%; box-shadow:0 0 6px 1px #ff921d; animation:tks-rise linear infinite }
@keyframes tks-rise { 0%,100% { opacity:0 } 36% { opacity:.9 } 100% { transform:translate(12vw,-93vh) } }
.tks-manual { display:grid; place-items:center; overflow:auto; padding:var(--top) var(--right) var(--bottom) var(--left) }
.tks-manual .tks-title { position:fixed; z-index:-1; filter:brightness(.45) }
.tks-guide p { text-align:left; color:#e2e4e4; line-height:1.55 }
.tks-guide b { display:block; color:var(--gold); font:600 19px var(--display); margin-bottom:4px }

/* Anchor the feet to the painted platform, including on non-16:9 displays. */
.tks-roster { --hero-x:31.25%; --feet:68.5%; --rail:clamp(68px,16vh,175px); --art-width:max(100vw,152vh) }
.tks-roster .tks-art { width:var(--art-width); left:calc(var(--hero-x) - var(--art-width) * .3125); object-fit:fill }
.tks-roster::before { position:absolute; inset:0; content:""; z-index:-1;
  background:linear-gradient(0deg,#06101bf5,transparent 26%,transparent 82%,#061321a6),
  linear-gradient(90deg,transparent 41%,#06121f80 57%,#06121fa8 69%,#06121f5c) }
.tks-roster header { position:absolute; top:var(--top); left:var(--left); right:var(--right); display:flex; gap:18px; align-items:center; text-shadow:0 2px 6px #000 }
.tks-roster h1, .tks-ribbon { font:500 clamp(23px,3.7vh,42px)/1.15 var(--display); letter-spacing:.02em }
.tks-ui .tks-back { height:42px; padding:0 15px; border:1px solid var(--line); background:#071524bc; color:var(--foil); font-size:14px }
.tks-back::before { content:""; display:inline-block; width:8px; height:8px; border:solid; border-width:0 0 1.5px 1.5px; transform:rotate(45deg); margin-right:7px }
.tks-roster header small { margin-left:auto; color:#e4d7bd; font-variant-numeric:tabular-nums }
.tks-stage { position:absolute; left:var(--hero-x); bottom:calc(100% - var(--feet)); height:min(48vh,36vw); transform:translateX(-50%); display:grid; justify-items:center; align-items:end }
.tks-stage::before { position:absolute; content:""; bottom:-1.5%; width:51%; height:11%; border-radius:50%; background:radial-gradient(ellipse,#150911a6,transparent 69%) }
.tks-portrait { display:block; height:100%; max-height:min(48vh,36vw); transform:translateY(8%); filter:drop-shadow(1px 5px 5px #35252059) }
.tks-roster section { position:absolute; top:44%; transform:translateY(-50%); left:57.5%; width:min(37.5%,600px); font-size:clamp(14px,min(1.3vw,2vh),21px) }
.tks-role, .tks-kit small, .tks-tag { font:600 .78em/1.3 system-ui,sans-serif; text-transform:uppercase; letter-spacing:.15em; color:var(--gold) }
.tks-detail h2 { font:500 clamp(36px,min(5.4vw,8.3vh),95px)/1.2 var(--display); color:#fff0ce; margin:.09em 0 .25em }
.tks-detail p { line-height:1.48; color:#ebedf0; min-height:3em; margin:1.2em 0 }
.tks-bars { display:flex; gap:1.35em }
.tks-bars div { display:flex; align-items:center; gap:.55em; flex:1; font-size:.78em; letter-spacing:.08em; color:#adcad2; font-weight:600 }
.tks-bars b { color:var(--foil); font-variant-numeric:tabular-nums; letter-spacing:0 }
.tks-bars span { flex:1; height:5px; background:#d6ebf526 }
.tks-bars i { background:linear-gradient(90deg,#2b9f92,#80e4be) }
.tks-kit { display:grid; grid-template-columns:1fr 1fr; gap:1em; padding:1.05em 0; border-block:1px solid var(--line) }
.tks-kit>div { display:flex; align-items:center; gap:.7em; font:500 1.05em/1.15 var(--display) }
.tks-kit small { display:block; margin-bottom:.35em; font-size:.65em }
.tks-deploy { display:flex; align-items:center; gap:1.3em; margin-top:clamp(17px,4vh,55px) }
.tks-ui .tks-deploy button.primary { flex:0 0 52%; padding-inline:14px; font-size:1.24em; min-height:clamp(46px,7.2vh,78px) }
.tks-deploy small { color:#d7d1c7; max-width:12em }
.tks-lineup { position:absolute; bottom:var(--bottom); left:var(--left); right:var(--right); height:var(--rail);
  display:flex; justify-content:center; gap:clamp(6px,1vw,20px) }
.tks-ui .tks-general { overflow:hidden; width:min(12vw, var(--rail)); border:1px solid #cdaf788a; background:radial-gradient(ellipse at bottom,#437068,#102134 85%); transition:transform .17s, border .17s }
.tks-general img { display:block; position:absolute; top:-5%; left:0; width:100%; height:144%; object-fit:cover; object-position:center top }
.tks-general,.tks-face { position:relative; container-type:size }
.tks-avatar { position:absolute; left:50%; top:50%; width:max(103cqw,103cqh); aspect-ratio:1; transform:translate(-50%,-50%); background-size:400% 200% }
.tks-general span { position:absolute; inset:auto 0 0; padding:23% 0 6%; background:linear-gradient(transparent,#071321ee 58%); font:500 clamp(12px,min(1.26vw,2.1vh),23px) var(--display) }
.tks-ui .tks-general[aria-pressed=true] { border:2px solid #ffe3a0; transform:translateY(-6%); box-shadow:0 0 18px #ffd67d70; background:radial-gradient(#e0a141,#733524) }
.tks-general[aria-pressed=true] span { color:#ffe2a7; background:linear-gradient(transparent,#62221aea 60%) }
.tks-ui .tks-general:hover { border-color:#ffe4b5 }
/* Pause, upgrades and battle results */
.tks-panel {
  width:min(536px,100%); min-width:0; display:flex; flex-direction:column; align-items:center; gap:clamp(12px,2.5vh,24px);
  text-align:center; padding:clamp(20px,4vmin,44px); border:1px solid var(--gold);
  background:radial-gradient(ellipse at top,#1b3747,#0a1c2a 52%,#08131f); outline:1px solid #b68c4f69; outline-offset:-7px;
  box-shadow:0 16px 80px #0009; animation:tks-open .2s ease-out
}
.tks-ribbon { color:#ffdfa2; display:flex; gap:16px; align-items:center; width:100%; justify-content:center }
.tks-stats, .tks-actions { display:flex; width:100%; justify-content:center; gap:8px; flex-wrap:wrap }
.tks-stats { padding:14px 0; border-block:1px solid var(--line); row-gap:12px }
.tks-stats div { flex:1; min-width:62px; display:grid; gap:2px; line-height:1.2 }
.tks-stats b { font:500 clamp(17px,3vh,26px) var(--display); color:var(--foil) }
.tks-stats small { color:#b2c3ce; font-size:12px }
.tks-actions button { flex:auto; white-space:nowrap }
.tks-inventory { display:grid; grid-template-columns:repeat(6,1fr); gap:6px }
.tks-slot { position:relative; flex:none; width:36px; height:36px; display:grid; place-items:center; font:600 18px var(--display);
  background:radial-gradient(ellipse at 42% 80%,#644122,#271d25 65%,#111627); border:1px solid #d9a359; border-radius:13%; color:var(--foil);
  box-shadow:inset 0 0 0 1px #100b19,inset 0 2px 4px #ffaa4a55 }
.tks-slot.big { width:clamp(36px,7.2vmin,64px); height:clamp(36px,7.2vmin,64px) }
.tks-slot.passive, .tks-choice.passive .tks-slot { border-color:#5ebeaa; background:radial-gradient(ellipse at 42% 80%,#18695c,#0a2634 68%,#0e1a2a) }
.tks-kit>div:last-child .tks-slot { border-radius:50%; background:radial-gradient(#305569,#061327 70%); border-color:#f6ca83 }
.tks-slot.empty { background:#07101b6b; border-color:#cadfee26 }
.tks-slot img, .tks-status-icon { width:100%; height:100%; object-fit:contain }
.tks-slot img { border-radius:inherit; filter:drop-shadow(0 1px 1px #07040fbb) }
.tks-slot small { position:absolute; right:-3px; bottom:-3px; color:#fff0c7; font:700 11px/1.3 system-ui; min-width:14px; text-align:center; background:#152231; border:1px solid var(--line); border-radius:3px }
.tks-volume { display:flex; align-items:center; width:100%; gap:15px; font-size:14px }
.tks-volume span { display:flex; align-items:center; gap:7px; width:95px }
.tks-volume img { width:26px; height:26px }
.tks-volume input { flex:1; min-width:40px; accent-color:#f2c479 }
.tks-volume output { width:41px; color:var(--gold); text-align:right }
.tks-reward-icon { width:min(15vh,132px); aspect-ratio:1 }
.tks-cards { display:flex; flex-direction:column; width:100%; gap:clamp(8px,1.5vh,16px) }
.tks-ui .tks-choice { display:flex; align-items:center; gap:16px; padding:clamp(12px,2vh,22px); text-align:left;
  background:linear-gradient(100deg,#513f2b85,#2b2c2c59); border:1px solid #b691605c }
.tks-ui .tks-choice.passive { background:linear-gradient(100deg,#20545180,#16353950); border-color:#4d9c9180 }
.tks-choice strong { font:600 18px/1.12 var(--display); color:var(--foil) }
.tks-choice small { display:block; margin-top:5px; color:#d0dce5; font-size:14px }
.tks-choice small b { color:var(--gold) }
.tks-tag { display:inline-block; padding:2px 5px; background:#0004; font-size:10px; letter-spacing:.04em; vertical-align:2px }
.tks-tag.new { color:var(--jade) }
.tks-ui .tks-choice:hover, .tks-ui .tks-choice:focus-visible { border-color:var(--gold) }

/* The centre of the field stays clear. */
.tks-hud { position:absolute; inset:0; --edge:clamp(10px,2vmin,24px); --face:clamp(54px,8vmin,82px);
  background:radial-gradient(ellipse at center,transparent 53%,#03122840 88%,#040b1d7a); font-variant-numeric:tabular-nums }
.tks-hud-left, .tks-hud-right, .tks-timer { position:absolute; top:var(--top); display:flex; align-items:center; gap:12px }
.tks-hud-left { left:var(--left); background:linear-gradient(90deg,#071524ed 70%,#08152265); padding-right:18px; border-radius:42px 3px 3px 42px }
.tks-face-wrap { position:relative; width:var(--face); height:var(--face) }
.tks-face { height:100%; border-radius:100%; overflow:hidden; border:2px solid var(--gold); background:radial-gradient(#c07043,#3b1822); box-shadow:0 0 0 3px #17222a }
.tks-face img { width:100%; height:176%; object-fit:cover; object-position:center top; transform:translateY(-16%) }
.tks-face.hurt { animation:tks-hurt .42s ease-out }
.tks-lv { position:absolute; font-size:12px; font-weight:700; left:50%; bottom:-5px; white-space:nowrap; transform:translateX(-50%); color:#f8e0a9;
  background:#112331; border:1px solid #edc47d; padding:0 8px; border-radius:3px }
.tks-vitals { width:clamp(135px,15vw,255px) }
.tks-vitals strong { font:600 clamp(16px,2.35vmin,25px)/1.1 var(--display); color:var(--foil) }
.tks-hp,.tks-xp { position:relative; height:16px; background:#08131c; overflow:hidden; margin-top:4px; border:1px solid #bb995e; border-radius:2px }
.tks-hp i,.tks-hp b,.tks-hp span { position:absolute; inset:0; background:linear-gradient(#f56a48,#b32924) }
.tks-hp b { background:#ffe8bc; transition:width .35s .14s }
.tks-hp span { background:none; text-align:center; color:white; font:700 11px/14px system-ui; text-shadow:0 1px 3px #4e101a }
.tks-xp { height:6px; margin:6px 0 1px 6px; border:none; overflow:visible; background:#061828; box-shadow:0 0 0 1px #36728b }
.tks-xp i { width:var(--progress,0%); border-radius:inherit; background:linear-gradient(#a9ffff,#08b8ff 52%,#1869e5) }
.tks-xp img { position:absolute; top:50%; left:-3px; transform:translate(-50%,-50%); width:26px; height:26px }
.tks-skills { position:absolute; display:grid; grid-template-columns:repeat(6,auto); left:0; top:calc(100% + 14px); gap:6px }
.tks-hud-right { right:var(--right); gap:8px }
.tks-kills, .tks-ui .tks-pause-btn, .tks-timer, .tks-abilities>* {
  border:1px solid var(--line); background:linear-gradient(#142739ed,#07131df2); box-shadow:0 2px 8px #02081657; border-radius:4px;
  padding:5px 13px; display:flex; align-items:center; gap:7px; font-weight:600 }
.tks-kills img { width:23px; height:23px }
.tks-ui .tks-pause-btn { width:46px; height:46px; display:grid; place-items:center; padding:8px }
.tks-timer { left:50%; transform:translateX(-50%); padding:4px 24px; color:var(--foil); font:600 clamp(21px,3.55vmin,34px)/1.3 var(--display); letter-spacing:.05em; border-color:#d2ad70 }
.tks-timer::before,.tks-timer::after { content:""; position:absolute; width:9px; height:9px; background:var(--gold); border:2px solid var(--ink); transform:rotate(45deg); left:-5px }
.tks-timer::after { left:auto; right:-5px }
.tks-timer.urgent { color:#ff9275 }
.tks-abilities { position:absolute; right:var(--right); bottom:var(--bottom); display:grid; gap:7px; justify-items:end }
.tks-emergency-item { font-size:12px; color:#f0e2c5; padding:4px 10px }
.tks-emergency-item img { width:22px; height:22px }
.tks-ui .tks-ultimate { display:flex; align-items:center; gap:10px; padding:5px 16px 5px 7px; color:#fff3cc; border-radius:4px;
  background:linear-gradient(125deg,#14433d,#0b2a31); box-shadow:inset 0 0 12px #16715b,0 0 12px #62f9c142; border:1px solid #eec785; font:600 16px var(--display) }
.tks-ui .tks-ultimate:disabled { opacity:.9; box-shadow:none }
.tks-ultimate img { width:43px; height:43px }
.tks-debug { position:absolute; bottom:5px; left:5px; max-width:52%; font:11px/1.3 monospace; padding:5px; white-space:pre-wrap; background:#0009; color:#e5fbff }
.tks-joystick-zone { position:absolute; inset:0; pointer-events:auto; touch-action:none }
.tks-joystick { position:absolute; left:0; top:0; width:112px; height:112px; border-radius:50%; background:#091d2c80; outline:2px solid #e9cd90bc; display:none; pointer-events:none }
.tks-joystick.active { display:block }
.tks-joystick-knob { position:absolute; left:32px; top:32px; width:48px; height:48px; border-radius:50%; background:#a3f3d9bd; border:2px solid #ffdfa4 }
@keyframes tks-open { from { opacity:0; transform:translateY(8px) } }
@keyframes tks-hurt { from { border-color:#ff6847; box-shadow:0 0 12px 5px #ff6847 } }
@media (max-aspect-ratio: 5/4) {
  .tks-roster { --hero-x:26%; --art-width:144vh }
  .tks-roster section { left:50%; width:46% }
  .tks-kit { gap:.6em }
  .tks-kit>div { font-size:1em }
  .tks-title .tks-art { object-position:61% 50% }
  .tks-title-content { left:24% }
}
@media (max-aspect-ratio: 9/10) {
  .tks-title { --scale:min(11.7vw,7.3vh) }
  .tks-title .tks-art { object-position:84% 33%; height:75% }
  .tks-title::before { background:linear-gradient(transparent 31%,#0714205c 46%,#071420f7 71%,#071420 75%) }
  .tks-title-content { top:auto; bottom:var(--bottom); left:50%; transform:translateX(-50%) }
  .tks-ui .tks-title .primary, .tks-loadbar { margin-top:4vh; width:min(65vw,310px) }
  .tks-ui .tks-help { margin-top:.5vh }
  .tks-roster { --feet:39%; --hero-x:50%; --art-width:max(159vw,106vh); --rail:min(12vw,8.5vh) }
  .tks-roster .tks-art { height:57%; left:calc(50% - var(--art-width) * .3125) }
  .tks-roster::before { background:linear-gradient(#06101bc7,transparent 14%,transparent 37%,#071420 51%) }
  .tks-roster header { top:max(10px,env(safe-area-inset-top)); gap:12px }
  .tks-roster header small, .tks-general span { display:none }
  .tks-roster h1 { font-size:clamp(20px,5.5vw,30px) }
  .tks-stage,.tks-portrait { height:29vh; max-height:29vh }
  .tks-roster section { inset:46% var(--right) auto var(--left); width:auto; transform:none; font-size:clamp(13px,1.86vh,18px); text-align:center }
  .tks-detail h2 { font-size:clamp(30px,4.8vh,54px); margin:.04em 0 .17em }
  .tks-detail p { min-height:2.6em; margin:.62em 0; line-height:1.35 }
  .tks-kit { padding:.62em 0; text-align:left }
  .tks-kit>div { justify-content:center }
  .tks-deploy { margin-top:clamp(12px,3.4vh,42px); justify-content:center; gap:12px }
  .tks-deploy small { text-align:left }
  .tks-lineup { bottom:max(12px,env(safe-area-inset-bottom)); gap:1vw }
  .tks-ui .tks-general { flex:1; max-width:10vh }
}
@media (max-width:740px), (max-height:540px) {
  .tks-ui { --edge:12px }
  .tks-ui .tks-deploy button.primary { font-size:16px; padding-inline:12px; min-height:42px }
  .tks-roster header small { display:none }
  .tks-ui .tks-back { height:36px; padding:0 11px }
  .tks-panel { gap:11px; font-size:14px; padding:18px }
  .tks-ui .tks-panel button:is(.plain,.primary) { padding:9px 12px; font-size:15px; min-height:42px }
  .tks-stats { padding:8px 0 }
  .tks-actions { gap:6px }
  .tks-choice strong { font-size:16px }
  .tks-ui .tks-choice { padding:10px; gap:9px }
  .tks-choice small { font-size:13px }
  .tks-hud { --face:44px; --edge:9px }
  .tks-hud-left { gap:7px; padding-right:6px }
  .tks-vitals { width:clamp(76px,21vw,130px) }
  .tks-vitals strong { font-size:13px }
  .tks-lv { font-size:10px; padding:0 5px }
  .tks-hp { height:13px; margin-top:1px }
  .tks-hp span { font-size:10px; line-height:11px }
  .tks-xp { height:4px; margin-top:5px }
  .tks-xp img { width:20px; height:20px }
  .tks-kills, .tks-hud-right { gap:4px }
  .tks-kills { padding:5px; font-size:13px }
  .tks-kills img { width:18px; height:18px }
  .tks-timer { padding:5px 10px; font-size:19px }
  .tks-ui .tks-pause-btn { width:40px; height:40px }
  .tks-skills { gap:4px; top:calc(100% + 11px) }
  .tks-skills .tks-slot { width:24px; height:24px }
  .tks-skills .tks-slot small { font-size:9px; min-width:12px }
  .tks-ui .tks-ultimate { padding:4px 9px 4px 4px; font-size:14px; gap:5px }
  .tks-ultimate img { width:38px; height:38px }
  .tks-emergency-item { font-size:11px; padding:3px 8px }
}
@media (max-width:540px) {
  .tks-timer { top:calc(var(--top) + 3px); left:53%; font-size:17px }
  .tks-hud-left { border-radius:24px 0 0 24px }
  .tks-kills { position:absolute; right:0; top:45px }
  .tks-debug { bottom:110px }
  .tks-volume span { width:82px }
}
@media (min-aspect-ratio:9/10) and (max-height:620px), (min-aspect-ratio:9/10) and (max-width:840px) {
  .tks-roster section { left:53%; top:42%; width:44%; font-size:clamp(12px,2.4vh,14px) }
  .tks-roster { --rail:16vh }
  .tks-roster header { right:auto; top:10px; gap:10px }
  .tks-roster header small { display:none }
  .tks-roster h1 { font-size:20px }
  .tks-detail h2 { font-size:clamp(26px,6vh,36px); margin:0 0 .1em }
  .tks-bars { gap:.75em }
  .tks-detail p { line-height:1.25; margin:.6em 0; min-height:2.5em }
  .tks-kit { padding:.55em 0; gap:.6em }
  .tks-kit>div { gap:.5em; font-size:1em }
  .tks-kit .tks-slot { width:32px; height:32px }
  .tks-deploy { margin-top:2.3vh }
  .tks-general span { font-size:11px }
  .tks-ui .tks-general { width:min(11.5vw,22vh) }
  .tks-ui .tks-title .primary { margin-top:5vh; min-height:44px }
}
@media (max-height:460px) {
  .tks-panel { gap:7px; padding:14px 19px }
  .tks-panel .tks-ribbon { font-size:22px }
  .tks-inventory { grid-template-columns:repeat(12,1fr); gap:4px }
  .tks-inventory .tks-slot { width:clamp(22px,5vw,31px); height:clamp(22px,5vw,31px) }
  .tks-cards { gap:5px }
  .tks-ui .tks-choice { padding:6px 10px }
  .tks-choice small { margin-top:2px; line-height:1.25 }
  .tks-general span { display:none }
  .tks-general img { top:-16% }
  .tks-guide p { font-size:13px; line-height:1.3 }
}
@media (max-height:340px) {
  .tks-roster section { top:40% }
  .tks-roster .tks-kit { padding:.3em 0 }
  .tks-detail p { margin:.45em 0 }
  .tks-deploy { margin-top:6px }
  .tks-roster h1 { font-size:18px }
}
@media (max-height:595px) and (max-aspect-ratio:9/10) {
  .tks-roster section { top:44% }
  .tks-kit { padding:.3em 0 }
  .tks-kit .tks-slot { display:none }
  .tks-detail p { margin:.45em 0 }
  .tks-deploy { margin-top:6px }
}
@media (prefers-reduced-motion:reduce) {
  .tks-ui *, .tks-ui *::after { animation:none!important; transition:none!important }
}
`;

export function injectStyles(doc: Document = document): void {
  let style = doc.getElementById('tks-styles');
  if (!style) {
    style = doc.createElement('style');
    style.id = 'tks-styles';
    doc.head.appendChild(style);
  }
  style.textContent = CSS; // overwrite, so hot reload in dev picks up CSS edits
}

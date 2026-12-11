const CSS = `
.tks-ui { --lacquer: #22150ee0; --lacquer-2: #3a2418; --gold: #f2c230; --gold-dk: #b8862a; --gold-hi: #ffe9a0;
  --jade: #3cc99a; --jade-dk: #1f8a66; --cinnabar: #e04a3a; --cinnabar-dk: #b8322a; --ivory: #fff6e0;
  position: absolute; inset: 0; pointer-events: none; color: var(--ivory);
  font-family: ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", system-ui, "Segoe UI", sans-serif;
  padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); user-select: none; -webkit-user-select: none; }
.tks-ui button { --c1: #ff8a70; --c2: var(--cinnabar); --c3: var(--cinnabar-dk); --lip: #7a1e16; --rise: 6px;
  pointer-events: auto; font: inherit; cursor: pointer; border: 3px solid var(--gold-hi); color: var(--ivory);
  background: radial-gradient(130% 70% at 50% -12%, #ffffff8c 0 36%, #fff0 64%), linear-gradient(var(--c1), var(--c2) 55%, var(--c3));
  border-radius: 18px; padding: 10px 22px; min-height: 44px; font-weight: 900;
  box-shadow: inset 0 -4px 0 #0000002e, 0 var(--rise) 0 var(--lip), 0 calc(var(--rise) + 5px) 12px #0007;
  text-shadow: 0 2px 0 var(--lip); touch-action: manipulation; transition: transform .18s cubic-bezier(.3, 1.6, .5, 1), box-shadow .18s; }
.tks-ui button:hover:not(:disabled) { transform: translateY(-2px); --rise: 8px; }
.tks-ui button:active:not(:disabled) { transform: translateY(5px) scale(.97); --rise: 1px; transition-duration: .06s; }
.tks-ui button.jade { --c1: #8ff5cf; --c2: var(--jade); --c3: var(--jade-dk); --lip: #0f5a42; }
.tks-ui button.plain { --c1: #84593c; --c2: #5a3a26; --c3: var(--lacquer-2); --lip: #170b05; }
.tks-ui button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.tks-ui button:disabled { filter: grayscale(1); opacity: .55; cursor: not-allowed; --rise: 3px; }

/* ---------- HUD */
.tks-hud { position: absolute; inset: 0; padding: inherit; font-weight: 800; text-shadow: 0 2px 2px #000a; }
.tks-xp { position: absolute; top: 0; left: 0; right: 0; height: 10px; background: #0009; border-bottom: 2px solid var(--gold-dk); }
.tks-xp > i { position: relative; display: block; height: 100%; width: 0; overflow: hidden;
  background: linear-gradient(#ffffff80, #fff0 55%), linear-gradient(90deg, var(--jade-dk), var(--jade) 70%, #9ff5d6);
  transition: width .15s ease-out; }
.tks-xp > i::after { content: ''; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 30%, #fff8 50%, transparent 70%); animation: tks-shine 2.4s linear infinite; }
.tks-face-wrap { position: relative; flex: none; }
.tks-lv { position: absolute; bottom: -8px; left: 50%; transform: translateX(-50%); white-space: nowrap; font-size: 11px; padding: 0 7px; border-radius: 999px;
  background: linear-gradient(#ffffff59, #fff0 60%), linear-gradient(var(--jade), var(--jade-dk)); border: 2px solid var(--gold-hi); box-shadow: 0 2px 0 #0f5a42; }
.tks-hud-left { position: absolute; top: 18px; left: 10px; display: flex; gap: 8px; align-items: flex-start; }
.tks-face { width: 48px; height: 48px; border-radius: 50%; border: 3px solid var(--gold); background: radial-gradient(#5a3a26, var(--lacquer-2)); overflow: hidden;
  box-shadow: inset 0 3px 0 #ffffff40, 0 4px 0 var(--gold-dk), 0 7px 10px #0007; flex: none; }
.tks-face img { width: 100%; height: 165%; object-fit: cover; object-position: 50% 4%; }
.tks-face.hurt { animation: tks-hurt .35s ease-out; }
.tks-hp { position: relative; width: 160px; height: 18px; background: #000a; border: 3px solid var(--gold-hi); border-radius: 999px; overflow: hidden;
  box-shadow: inset 0 3px 4px #000c, 0 3px 0 var(--gold-dk), 0 5px 8px #0006; }
.tks-hp > i { position: absolute; inset: 0 auto 0 0; background: linear-gradient(#ffffff80, #fff0 50%), linear-gradient(#ff8a70, var(--cinnabar) 50%, var(--cinnabar-dk)); transition: width .1s; }
.tks-hp > b { position: absolute; inset: 0 auto 0 0; background: #fff9; transition: width .6s ease-in .15s; }
.tks-hp > span { position: relative; display: block; text-align: center; font-size: 11px; line-height: 12px; }
.tks-skills { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; max-width: 220px; }
.tks-status-icon { width: 20px; height: 20px; object-fit: contain; flex-shrink: 0; vertical-align: middle; }
.tks-kills, .tks-emergency-item, .tks-ui .tks-ultimate, .tks-volume span { display: inline-flex; align-items: center; gap: 4px; }
.tks-pause-btn .tks-status-icon { width: 26px; height: 26px; }
.tks-kills { font-size: 13px; margin-top: 4px; }
.tks-timer { position: absolute; top: 18px; left: 50%; transform: translateX(-50%); font-size: 24px; letter-spacing: 1px; padding: 2px 16px;
  border-radius: 999px; background: linear-gradient(#ffffff26, #fff0 55%), var(--lacquer); border: 3px solid var(--gold-hi);
  box-shadow: inset 0 -3px 0 #0005, 0 4px 0 var(--gold-dk), 0 7px 12px #0007; font-variant-numeric: tabular-nums; }
.tks-timer.urgent { --tx: -50%; border-color: var(--cinnabar); color: #ffd0c8; animation: tks-pulse 1s ease-in-out infinite; }
.tks-ui .tks-pause-btn { position: absolute; top: 18px; right: 10px; width: 44px; height: 44px; padding: 0 !important; border-radius: 50% !important;
  --c1: #5a3a26; --c2: #3a2418; --c3: #22150e; --lip: var(--gold-dk); color: var(--gold) !important; }

.tks-abilities { position: absolute; bottom: max(12px, env(safe-area-inset-bottom)); right: max(12px, env(safe-area-inset-right)); display: grid; justify-items: end; gap: 6px; font-size: 12px; }
.tks-emergency-item { background: linear-gradient(#ffffff1f, #fff0 60%), var(--lacquer); border-radius: 999px; padding: 4px 10px; box-shadow: 0 3px 0 #0008; }
.tks-ui .tks-ultimate { padding: 6px 10px; }

 /* ---------- skill / inventory slots */
.tks-slot { position: relative; width: 32px; height: 32px; border-radius: 10px; border: 2px solid var(--gold); background: linear-gradient(#ffffff2e, #fff0 50%), linear-gradient(#6e4a33, var(--lacquer-2));
  box-shadow: inset 0 -3px 0 #0006, 0 3px 0 #0008;
  display: grid; place-items: center; font-size: 16px; color: var(--gold-hi); text-shadow: none; flex: none; }
.tks-slot.weapon { border-color: var(--jade); }
.tks-slot img { width: 108%; height: 108%; object-fit: contain; filter: drop-shadow(0 2px 1px #0008); } /* 3D icons are drawn diagonal already */
.tks-slot > small { position: absolute; right: -3px; bottom: -5px; font-size: 10px; line-height: 13px; min-width: 13px; padding: 0 2px; border-radius: 6px;
  background: linear-gradient(var(--gold-hi), var(--gold)); color: #3a2418; font-weight: 900; box-shadow: 0 2px 0 var(--gold-dk); }
.tks-slot.big { width: 48px; height: 48px; font-size: 22px; border-radius: 14px; }
.tks-slot.empty { opacity: .35; }
.tks-inventory { display: grid; grid-template-columns: repeat(6, 48px); gap: 10px; justify-content: center; margin: 10px 0; }

/* ---------- overlays and panels */
.tks-overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: #120c08a8; pointer-events: auto;
  box-sizing: border-box; overflow: hidden; padding: max(8px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left)); }
.tks-overlay.see-through { background: linear-gradient(#120c0800, #120c0870); }
.tks-panel { position: relative; background: var(--lacquer); border: 4px solid var(--gold); border-radius: 26px; --pad: 20px; padding: calc(var(--pad) + 2px) var(--pad) var(--pad); max-width: min(100%, 900px);
  box-sizing: border-box; max-height: 100%; /* % of the visible overlay, not vh: mobile vh includes the hidden URL bar */ overflow: auto; text-align: center;
  box-shadow: inset 0 0 0 2px #ffe9a066, inset 0 4px 0 2px #ffffff1f, inset 0 -8px 0 #0004, 0 8px 0 var(--gold-dk), 0 14px 0 #0007, 0 22px 44px #000b;
  background-image: linear-gradient(#ffffff1a, #fff0 30%), repeating-linear-gradient(45deg, #ffe9a00f 0 2px, transparent 2px 18px), repeating-linear-gradient(-45deg, #ffe9a00f 0 2px, transparent 2px 18px);
  animation: tks-pop .38s cubic-bezier(.3, 1.5, .5, 1); }
.tks-panel::before, .tks-panel::after { content: ''; position: absolute; top: 6px; width: 22px; height: 22px; border: 3px solid var(--gold); pointer-events: none;
  border-radius: 50% 50% 50% 0; border-color: var(--gold) transparent transparent var(--gold); }
.tks-panel::before { left: 6px; transform: rotate(-45deg); }
.tks-panel::after { right: 6px; transform: rotate(45deg) scaleX(-1); }
.tks-ribbon { display: inline-block; margin: 0 0 12px; padding: 4px 28px; font-size: clamp(18px, 4vw, 24px); color: var(--ivory); text-shadow: 0 2px 0 #0b4a36;
  background: linear-gradient(#ffffff66, #fff0 50%), linear-gradient(#8ff5cf, var(--jade) 45%, var(--jade-dk)); border: 2px solid var(--gold); border-radius: 6px;
  clip-path: polygon(0 0, 100% 0, calc(100% - 12px) 50%, 100% 100%, 0 100%, 12px 50%); }
.tks-wordmark { margin: 4px 0; line-height: 1; font-size: clamp(28px, min(8vw, 11vh), 60px); font-weight: 900; letter-spacing: 1px; color: var(--gold);
  font-family: "Kaiti SC", "STKaiti", "KaiTi", "Ma Shan Zheng", Georgia, serif; text-shadow: 0 3px 0 var(--cinnabar-dk), 0 6px 0 #0007, 0 0 24px #f2c23066; }
.tks-wordmark small { display: block; font-size: .42em; color: var(--ivory); letter-spacing: 6px; text-shadow: 0 2px 0 #0008; margin-top: 6px; }
.tks-logo { margin: 0; line-height: 0; }
.tks-logo img { display: block; width: min(92vw, 640px, 120vh); height: auto; filter: drop-shadow(0 8px 18px #000a); }
.tks-panel p { margin: 6px 0; opacity: .9; }
.tks-cards { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin: 12px 0; }
.tks-ui .tks-card { --c1: #74503a; --c2: #5a3a26; --c3: var(--lacquer-2); --lip: #170b05; }
.tks-card { width: 150px; padding: 8px 10px !important; font-size: 14px; text-align: left;
  display: flex; flex-direction: column; gap: 4px; border-radius: 18px !important; border-color: var(--gold) !important; text-shadow: 0 1px 1px #0009 !important; }
.tks-ui .tks-card:hover:not(:disabled) { transform: translateY(-5px) rotate(-1deg); }
.tks-ui .tks-card.selected { transform: translateY(-6px); --rise: 10px; border-color: #fff !important; box-shadow: 0 0 0 3px var(--gold), 0 var(--rise) 0 var(--gold-dk), 0 16px 22px #000a, 0 0 26px #f2c23088; }
.tks-card small { font-weight: 500; opacity: .85; font-size: 12px; }
.tks-portrait { width: 80px; height: 88px; object-fit: contain; align-self: center; filter: drop-shadow(0 5px 3px #0007); transition: transform .25s cubic-bezier(.3, 1.6, .5, 1); }
.tks-card:hover:not(:disabled) .tks-portrait, .tks-card.selected .tks-portrait { transform: scale(1.08) translateY(-2px); }
.tks-strip { height: auto !important; background-repeat: no-repeat; }
@keyframes tks-strip { to { background-position: 100% 0; } }
.tks-card:disabled .tks-portrait { filter: brightness(.35) grayscale(.6); }
.tks-role { align-self: flex-start; font-size: 10px; font-weight: 900; letter-spacing: 1px; text-transform: uppercase; padding: 1px 6px; border-radius: 999px;
  background: linear-gradient(#ffffff40, #fff0 60%), var(--jade-dk); border: 1px solid var(--jade); box-shadow: 0 2px 0 #0f5a42; }
.tks-bars { display: grid; grid-template-columns: auto 1fr; gap: 2px 6px; align-items: center; font-size: 10px; font-weight: 700; opacity: .9; }
.tks-bars > span { height: 7px; border-radius: 999px; background: #0008; overflow: hidden; box-shadow: inset 0 2px 2px #000a; }
.tks-bars > span > i { display: block; height: 100%; border-radius: 999px; background: linear-gradient(#ffffff80, #fff0 55%), linear-gradient(90deg, var(--gold-dk), var(--gold)); }
.tks-choice { width: 220px; align-items: center; text-align: center !important; gap: 6px !important; }
.tks-choice.weapon { border-color: var(--jade) !important; }
.tks-choice.passive { border-color: var(--ivory) !important; }
.tks-tag { font-size: 11px; font-weight: 900; padding: 1px 8px; border-radius: 999px; background: linear-gradient(var(--gold-hi), var(--gold)); color: #3a2418; text-shadow: none; box-shadow: 0 2px 0 var(--gold-dk); }
.tks-tag.new { background: linear-gradient(#ff8a70, var(--cinnabar)); color: var(--ivory); box-shadow: 0 2px 0 #7a1e16; }
.tks-choice small b { color: var(--gold); }
.tks-reward-icon { width: 96px; height: 96px; margin: 4px auto 8px; border-radius: 50%; display: grid; place-items: center;
  background: radial-gradient(#fff6c0, var(--gold) 45%, #f2c23000 72%); animation: tks-glow 1.6s ease-in-out infinite alternate; }
.tks-reward-icon .tks-status-icon { width: 78px; height: 78px; }
.tks-stats { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin: 8px 0; }
.tks-stats > div { min-width: 72px; padding: 6px 10px; border-radius: 14px; background: linear-gradient(#ffffff14, #fff0 50%), #0005; border: 2px solid var(--gold-dk);
  box-shadow: inset 0 -3px 0 #0005, 0 3px 0 #0007; }
.tks-stats b { display: block; font-size: 20px; color: var(--gold); }
.tks-stats small { font-size: 11px; opacity: .8; }
.tks-panel > .tks-actions:last-child { position: sticky; bottom: calc(-1 * var(--pad)); margin: 12px calc(-1 * var(--pad)) calc(-1 * var(--pad)); padding: 12px; background: linear-gradient(transparent, #22150e 35%); }
.tks-volume { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 8px 0 0; font-weight: 700; pointer-events: auto; }
.tks-volume input { width: min(220px, 50vw); accent-color: var(--gold); cursor: pointer; }
.tks-volume output { min-width: 3.2em; text-align: left; color: var(--gold); }
.tks-volume span { white-space: nowrap; min-width: 6.5em; text-align: left; } /* lines the sliders up */
.tks-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 12px; }

/* ---------- title screen */
.tks-title { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 6vh 16px max(3vh, 16px);
  pointer-events: auto; text-align: center; isolation: isolate; }
.tks-title.covered { justify-content: flex-end; }
.tks-cover { position: absolute; inset: 0; margin: 0; z-index: -1; background: #22150e; }
.tks-cover img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; }
.tks-cover img.fill { filter: blur(18px) brightness(.55); transform: scale(1.1); }
@media (orientation: portrait) { .tks-cover img:not(.fill) { object-fit: contain; } } /* keep the logo and all heroes in frame */
.tks-loadbar { margin-top: auto; width: min(60vw, 360px); height: 12px; border-radius: 999px; background: #0008; border: 2px solid var(--gold-dk); overflow: hidden; }
.tks-loadbar i { display: block; height: 100%; width: 0; border-radius: 999px; background: linear-gradient(#ffffff80, #fff0 55%), linear-gradient(90deg, var(--gold-dk), var(--gold)); transition: width .15s; }
.tks-title button { font-size: 20px; padding: 12px 34px; animation: tks-beckon 1.4s ease-in-out infinite alternate; }

@media (max-width: 600px), (max-height: 520px) {
  .tks-panel { --pad: 12px; border-radius: 12px; }
  .tks-panel p { font-size: 12px; margin: 4px 0; }
  .tks-ribbon { font-size: 17px; margin-bottom: 6px; padding: 3px 22px; }
  .tks-desc, .tks-bars { display: none; }
  .tks-cards { gap: 6px; margin: 8px 0; }
  /* explicit width: inside the shrink-to-fit panel an auto-fit grid would collapse to one column */
  .tks-chars { display: grid; grid-template-columns: repeat(auto-fit, minmax(76px, 100px)); justify-content: center; width: min(88vw, 820px); }
  .tks-chars .tks-card { width: auto; padding: 5px 4px !important; gap: 2px; align-items: center; text-align: center; font-size: 12px; min-height: 0; }
  .tks-chars .tks-card strong { line-height: 1.15; }
  .tks-chars .tks-card small { font-size: 10px; line-height: 1.15; }
  .tks-chars .tks-role { align-self: center; font-size: 8px; padding: 0 4px; }
  .tks-portrait { width: 52px; height: 56px; }
  .tks-choice { width: 100%; flex-direction: row !important; text-align: left !important; }
  .tks-ui button { padding: 8px 16px; }
  .tks-hp { width: 120px; }
  .tks-skills { max-width: 150px; }
  .tks-timer, .tks-timer.urgent { font-size: 20px; top: 18px; left: auto; right: 62px; transform: none; --tx: 0; }
  .tks-inventory { grid-template-columns: repeat(6, 40px); gap: 6px; }
  .tks-inventory .tks-slot.big { width: 40px; height: 40px; }
  .tks-stats > div { min-width: 56px; padding: 4px 8px; }
  .tks-stats b { font-size: 16px; }
}
/* phone in landscape: everything in one row, no scrolling needed */
@media (max-height: 520px) {
  .tks-chars .tks-card small:not(.tks-desc) { display: none; }
  .tks-portrait { width: 44px; height: 48px; }
  .tks-choice { width: calc(33% - 6px); flex-direction: column !important; text-align: center !important; }
  .tks-choice .tks-slot.big { width: 36px; height: 36px; font-size: 18px; }
  .tks-inventory { grid-template-columns: repeat(12, 34px); }
  .tks-inventory .tks-slot.big { width: 34px; height: 34px; }
}

.tks-debug { position: absolute; left: 8px; bottom: 8px; font: 12px/1.35 ui-monospace, monospace; background: #000a; padding: 6px 8px; border-radius: 6px; white-space: pre; }
.tks-joystick-zone { position: absolute; inset: 0; pointer-events: auto; touch-action: none; }
.tks-joystick { position: absolute; left: 0; top: 0; width: 112px; height: 112px; border-radius: 50%; background: #22150e55; border: 3px solid #f2c23088; display: none; pointer-events: none; }
.tks-joystick.active { display: block; }
.tks-joystick-knob { position: absolute; left: 32px; top: 32px; width: 48px; height: 48px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fffbe6, #ffe9a0 25%, #f2c230 60%, var(--gold-dk)); box-shadow: 0 4px 0 #7a5418, 0 7px 10px #0007; }

@keyframes tks-shine { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
@keyframes tks-pulse { 50% { transform: translateX(var(--tx, 0)) scale(1.06); } }
@keyframes tks-hurt { from { border-color: var(--cinnabar); box-shadow: 0 0 12px var(--cinnabar); } }
@keyframes tks-beckon { to { box-shadow: inset 0 -4px 0 #0000002e, 0 var(--rise) 0 var(--lip), 0 0 28px #9ff5d6; } }
@keyframes tks-pop { from { transform: scale(.7) translateY(20px); opacity: 0; } }
@keyframes tks-glow { to { box-shadow: 0 0 32px #f2c230aa; transform: scale(1.04); } }
@media (prefers-reduced-motion: reduce) {
  .tks-ui *, .tks-ui *::after { animation: none !important; transition: none !important; }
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

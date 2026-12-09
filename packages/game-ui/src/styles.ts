const CSS = `
.tks-ui { position: absolute; inset: 0; pointer-events: none; font-family: system-ui, "Segoe UI", sans-serif; color: #fff8e7;
  padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); user-select: none; -webkit-user-select: none; }
.tks-ui button { pointer-events: auto; font: inherit; cursor: pointer; border: 2px solid #f2c230; background: linear-gradient(#b8322a, #7d1d18);
  color: #fff8e7; border-radius: 10px; padding: 10px 18px; font-weight: 700; touch-action: manipulation; }
.tks-ui button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.tks-ui button:disabled { filter: grayscale(1); opacity: .55; cursor: not-allowed; }
.tks-hud { position: absolute; inset: 0; padding: inherit; }
.tks-xp { position: absolute; top: 0; left: 0; right: 0; height: 10px; background: #0008; }
.tks-xp > i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #3fa9f5, #9be3ff); }
.tks-hud-row { position: absolute; top: 16px; left: 12px; right: 12px; display: flex; justify-content: space-between; align-items: flex-start;
  text-shadow: 0 2px 2px #000a; font-weight: 700; }
.tks-timer { font-size: 26px; letter-spacing: 1px; }
.tks-hp { width: 160px; height: 12px; background: #0008; border-radius: 6px; overflow: hidden; margin-top: 4px; }
.tks-hp > i { display: block; height: 100%; background: linear-gradient(90deg, #d94040, #ff7b6b); }
.tks-pause-btn { position: absolute; top: 44px; right: 12px; padding: 6px 12px !important; }
.tks-overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: #120c08b0; pointer-events: auto; }
.tks-panel { background: linear-gradient(#3a2418, #22150e); border: 3px solid #f2c230; border-radius: 16px; padding: 20px; max-width: min(96vw, 900px);
  max-height: 90vh; overflow: auto; text-align: center; box-shadow: 0 10px 40px #000a; }
.tks-panel h1 { margin: 0 0 4px; font-size: clamp(24px, 6vw, 40px); color: #f2c230; text-shadow: 0 3px 0 #7d1d18; }
.tks-panel h2 { margin: 0 0 12px; color: #f2c230; }
.tks-panel p { margin: 6px 0; opacity: .9; }
.tks-cards { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin: 12px 0; }
.tks-card { width: 150px; padding: 8px 10px !important; font-size: 14px; text-align: left; display: flex; flex-direction: column; gap: 4px; background: linear-gradient(#5a3a26, #3a2418) !important; }
.tks-portrait { width: 80px; height: 88px; object-fit: contain; align-self: center; }
.tks-card:disabled .tks-portrait { filter: brightness(.35) grayscale(.6); }
.tks-card small { font-weight: 400; opacity: .85; font-size: 12px; }
.tks-card.selected { border-color: #fff !important; box-shadow: 0 0 0 3px #f2c230; }
.tks-panel > .tks-actions:last-child { position: sticky; bottom: -20px; margin: 12px -20px -20px; padding: 12px; background: linear-gradient(transparent, #22150e 35%); }
@media (max-width: 600px), (max-height: 520px) {
  .tks-desc { display: none; }
  .tks-cards { gap: 8px; }
  .tks-card { width: calc(33% - 8px); min-width: 96px; }
  .tks-portrait { width: 64px; height: 70px; }
}
.tks-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 12px; }
.tks-debug { position: absolute; left: 8px; bottom: 8px; font: 12px/1.35 ui-monospace, monospace; background: #000a; padding: 6px 8px; border-radius: 6px; white-space: pre; }
.tks-joystick-zone { position: absolute; inset: 0; pointer-events: auto; touch-action: none; }
.tks-joystick { position: absolute; left: 0; top: 0; width: 112px; height: 112px; border-radius: 50%; background: #ffffff22; border: 2px solid #ffffff55; display: none; pointer-events: none; }
.tks-joystick.active { display: block; }
.tks-joystick-knob { position: absolute; left: 32px; top: 32px; width: 48px; height: 48px; border-radius: 50%; background: #ffffffaa; }
`;

export function injectStyles(doc: Document = document): void {
  if (doc.getElementById('tks-styles')) return;
  const style = doc.createElement('style');
  style.id = 'tks-styles';
  style.textContent = CSS;
  doc.head.appendChild(style);
}
